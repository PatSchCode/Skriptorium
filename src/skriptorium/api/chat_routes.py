"""Endpoints for reading TypingMind chats as a source of world material (step 11.19, ADR-130).

The interface leads the run: it uploads the export, picks chats, asks for the estimate, sends
one section after the other, then the proposals for grouping and each group for merging. The
routes stay thin (ADR-020); nothing here stores anything, the result goes into the import
preview.
"""

import base64
import binascii
from typing import Annotated, Final

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import AfterValidator, BaseModel, Field

from skriptorium.ai_gateway import ModelProvider
from skriptorium.api.context import Services, ServicesDep, current_session
from skriptorium.api.flows import DEFAULT_MODEL
from skriptorium.api.flows.chat_reading import (
    MAX_FOUND,
    MAX_PROPOSAL_CHARS,
    MAX_PROPOSALS,
    MAX_PROPOSALS_CHARS,
    MAX_RUN_CHARS,
    MAX_SECTION_CHARS,
    MAX_VERSION_CHARS,
    MAX_VERSIONS,
    Answer,
    ChatSections,
    Estimate,
    estimate,
    merge_entry,
    read_section,
    sections_of,
)
from skriptorium.canon import Category, GroupedProposals
from skriptorium.storage import InvalidInput

router = APIRouter(prefix="/api/worlds", dependencies=[Depends(current_session)])

# Base64 of at most 10 MB.
_MAX_BASE64: Final = 4 * -(-10 * 1024 * 1024 // 3)
_MAX_SECTIONS: Final = 2000
_Model = Annotated[str, Field(min_length=1, max_length=200)]
_Name = Annotated[str, Field(max_length=200)]


def _at_most(limit: int) -> AfterValidator:
    """Bounds the characters of all texts of a list together."""

    def check(texts: list[str]) -> list[str]:
        if sum(len(text) for text in texts) > limit:
            raise ValueError(f"Zusammen höchstens {limit} Zeichen")
        return texts

    return AfterValidator(check)


class TypingMindFile(BaseModel):
    """A chat export of TypingMind (JSON), base64-encoded."""

    content: Annotated[str, Field(max_length=_MAX_BASE64)]


class ChatList(BaseModel):
    """The chats of the file cut into sections, and what was left out."""

    chats: list[ChatSections]
    not_taken_over: list[str]


class EstimateIn(BaseModel):
    """The sections of the chats chosen for a run; ``model`` missing: the preset one."""

    sections: Annotated[
        list[Annotated[str, Field(max_length=MAX_SECTION_CHARS)]],
        Field(max_length=_MAX_SECTIONS),
        _at_most(MAX_RUN_CHARS),
    ]
    model: _Model | None = None


class EstimateOut(BaseModel):
    """Requests and cost of a run with ``model``."""

    model: str
    estimate: Estimate


class SectionIn(BaseModel):
    """One section to read, its place in the run and the names found so far."""

    section: Annotated[str, Field(min_length=1, max_length=MAX_SECTION_CHARS)]
    number: Annotated[int, Field(ge=1, le=_MAX_SECTIONS)]
    total: Annotated[int, Field(ge=1, le=_MAX_SECTIONS)]
    title: _Name = ""
    found: Annotated[list[_Name], Field(max_length=MAX_FOUND)] = []
    model: _Model | None = None


class ProposalsIn(BaseModel):
    """The proposals of all sections of a run, in the import format."""

    proposals: Annotated[
        list[Annotated[str, Field(max_length=MAX_PROPOSAL_CHARS)]],
        Field(max_length=MAX_PROPOSALS),
        _at_most(MAX_PROPOSALS_CHARS),
    ]


class MergeIn(BaseModel):
    """The versions of one entry; ``existing`` names the stored entry that comes first."""

    name: Annotated[str, Field(min_length=1, max_length=200)]
    category: Category | None = None
    existing: _Name | None = None
    versions: Annotated[
        list[Annotated[str, Field(max_length=MAX_VERSION_CHARS)]],
        Field(min_length=2, max_length=MAX_VERSIONS),
    ]
    model: _Model | None = None


@router.post("/{world_id}/import/typingmind")
def read_typingmind(world_id: str, body: TypingMindFile, found: ServicesDep) -> ChatList:
    """The chats of a TypingMind export, cut into sections (ADR-130); stores nothing."""
    export = found.canon.read_typingmind(world_id, _decoded(body.content))
    chats = [
        sections_of(
            found.context,
            world_id,
            chat.id,
            chat.title,
            chat.created,
            chat.messages,
            chat.system,
        )
        for chat in export.chats
    ]
    return ChatList(chats=chats, not_taken_over=list(export.not_taken_over))


@router.post("/{world_id}/chats/estimate")
async def estimate_run(world_id: str, body: EstimateIn, found: ServicesDep) -> EstimateOut:
    """Requests and cost of reading the sections with the model (estimate before a run)."""
    await found.catalog.refresh()
    model = body.model or _preset(found)
    _check_model(found, model)
    info = next((entry for entry in found.catalog.models() if entry.id == model), None)
    return EstimateOut(model=model, estimate=estimate(found.context, world_id, body.sections, info))


@router.post("/{world_id}/chats/read")
async def read_chat_section(world_id: str, body: SectionIn, found: ServicesDep) -> Answer:
    """Take the world material out of one section; counted as ``chatauslese``."""
    provider = _provider(found)
    await found.catalog.refresh()
    if body.number > body.total:
        raise InvalidInput("Ungültige Nummer des Abschnitts")
    return await read_section(
        found.context,
        provider,
        world_id,
        body.section,
        (body.number, body.total),
        body.title,
        body.found,
        body.model or _preset(found),
        found.catalog,
        found.usage.recorder(world_id),
    )


@router.post("/{world_id}/chats/group")
def group_chat_proposals(world_id: str, body: ProposalsIn, found: ServicesDep) -> GroupedProposals:
    """Group the proposals of a run by name and alias, against the world's entries."""
    return found.canon.group_proposals(world_id, body.proposals)


@router.post("/{world_id}/chats/merge")
async def merge_chat_entry(world_id: str, body: MergeIn, found: ServicesDep) -> Answer:
    """Merge the versions of one entry into one text; counted as ``chatauslese``."""
    provider = _provider(found)
    await found.catalog.refresh()
    if body.existing is not None:
        found.canon.get_entry(world_id, body.existing)
    return await merge_entry(
        found.context,
        provider,
        world_id,
        body.name,
        body.category,
        body.versions,
        body.existing is not None,
        body.model or _preset(found),
        found.catalog,
        found.usage.recorder(world_id),
    )


def _provider(found: Services) -> ModelProvider:
    if found.provider is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "KI-Anbieter nicht eingerichtet")
    return found.provider


def _preset(found: Services) -> str:
    """The model of the task ``chatauslese``; without one that of the world builder (ADR-130)."""
    weltenbau = found.favorites.preset("weltenbau", found.catalog, DEFAULT_MODEL)
    return found.favorites.preset("chatauslese", found.catalog, weltenbau)


def _check_model(found: Services, model: str) -> None:
    if model not in found.catalog:
        raise InvalidInput(f"Unbekanntes Modell: {model}")


def _decoded(content: str) -> bytes:
    try:
        return base64.b64decode(content, validate=True)
    except binascii.Error, ValueError:
        raise InvalidInput("Datei nicht lesbar übertragen") from None
