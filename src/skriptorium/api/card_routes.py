"""Endpoints for carrying a character card over by AI (roadmap step 12.5, ADR-138) and for
fetching the pictures a card names as addresses (step 12.6, ADR-139).

The interface leads the run: it asks for the estimate, then sends one part of the card after the
other and, if a part is refused, that part once to the fallback model. The routes stay thin
(ADR-020); nothing here stores anything, the result goes into the import preview.
"""

import base64
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, model_validator

from skriptorium.ai_gateway import ModelProvider
from skriptorium.api.context import Services, ServicesDep, current_session
from skriptorium.api.flows import DEFAULT_MODEL
from skriptorium.api.flows.card_transfer import (
    MAX_BLOCK_CHARS,
    MAX_BLOCKS,
    MAX_PARTS,
    MAX_REMOVED,
    MAX_REMOVED_CHARS,
    TransferAnswer,
    TransferEstimate,
    TransferPart,
    estimate,
    transfer_part,
)
from skriptorium.api.remote_images import MAX_ADDRESS, Refused
from skriptorium.context import CardBlock, CardPart
from skriptorium.storage import InvalidInput
from skriptorium.storage.images import IMAGE_SUFFIXES, MEDIA_TYPES

router = APIRouter(prefix="/api/worlds", dependencies=[Depends(current_session)])
remote = APIRouter(prefix="/api/import", dependencies=[Depends(current_session)])

_Model = Annotated[str, Field(min_length=1, max_length=200)]
_Removed = Annotated[
    list[Annotated[str, Field(max_length=MAX_REMOVED_CHARS)]], Field(max_length=MAX_REMOVED)
]


class BlockIn(BaseModel):
    """One block of a card part: label and text, one of them may be empty.

    A heading of a card ("APPEARANCE") has a label and no text; its label is translated too.
    """

    label: Annotated[str, Field(max_length=200)] = ""
    text: Annotated[str, Field(max_length=MAX_BLOCK_CHARS)] = ""

    @model_validator(mode="after")
    def _not_empty(self) -> BlockIn:
        if not self.label.strip() and not self.text.strip():
            raise ValueError("Ein Block braucht Beschriftung oder Text")
        return self


class PartIn(BaseModel):
    """One part of a card: which one and its blocks."""

    part: CardPart
    blocks: Annotated[list[BlockIn], Field(min_length=1, max_length=MAX_BLOCKS)]

    def taken(self) -> TransferPart:
        return TransferPart(
            self.part, tuple(CardBlock(block.label, block.text) for block in self.blocks)
        )


class TransferEstimateIn(BaseModel):
    """The parts of a run and what to do; ``model`` missing: the preset one."""

    figure: Annotated[str, Field(max_length=200)] = ""
    parts: Annotated[list[PartIn], Field(max_length=MAX_PARTS)]
    translate: bool
    removed: _Removed = []
    model: _Model | None = None
    user_word: Annotated[str, Field(max_length=200)] = ""


class TransferEstimateOut(BaseModel):
    """Requests and cost of a run with ``model``."""

    model: str
    estimate: TransferEstimate


class TransferIn(BaseModel):
    """One part to carry over and what to do with it."""

    figure: Annotated[str, Field(max_length=200)] = ""
    part: PartIn
    translate: bool
    removed: _Removed = []
    model: _Model | None = None
    user_word: Annotated[str, Field(max_length=200)] = ""


@router.post("/{world_id}/import/sillytavern/transfer/estimate")
async def estimate_transfer(
    world_id: str, body: TransferEstimateIn, found: ServicesDep
) -> TransferEstimateOut:
    """Requests and cost of carrying the card over with the model (estimate before a run)."""
    found.canon.get_world(world_id)
    await found.catalog.refresh()
    model = body.model or _preset(found)
    if model not in found.catalog:
        raise InvalidInput(f"Unbekanntes Modell: {model}")
    info = next((entry for entry in found.catalog.models() if entry.id == model), None)
    result = estimate(
        body.figure,
        [part.taken() for part in body.parts],
        translate=body.translate,
        removed=body.removed,
        model=info,
        user_word=body.user_word,
    )
    return TransferEstimateOut(model=model, estimate=result)


@router.post("/{world_id}/import/sillytavern/transfer")
async def transfer_card_part(world_id: str, body: TransferIn, found: ServicesDep) -> TransferAnswer:
    """Translate and/or clean one part of a card; counted as ``kartenuebertragung``."""
    provider = _provider(found)
    found.canon.get_world(world_id)
    await found.catalog.refresh()
    return await transfer_part(
        provider,
        body.figure,
        body.part.taken(),
        translate=body.translate,
        removed=body.removed,
        model=body.model or _preset(found),
        models=found.catalog,
        record=found.usage.recorder(world_id),
        user_word=body.user_word,
    )


def _provider(found: Services) -> ModelProvider:
    if found.provider is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "KI-Anbieter nicht eingerichtet")
    return found.provider


def _preset(found: Services) -> str:
    """The model of the task ``kartenuebertragung``; without one that of the world builder."""
    weltenbau = found.favorites.preset("weltenbau", found.catalog, DEFAULT_MODEL)
    return found.favorites.preset("kartenuebertragung", found.catalog, weltenbau)


class RemoteImageIn(BaseModel):
    """The address of one picture named in a card."""

    # A little room above the limit, so that a too long address gets the plain sentence.
    url: Annotated[str, Field(min_length=1, max_length=MAX_ADDRESS * 2)]


class RemoteImageOut(BaseModel):
    """The checked picture, base64-encoded, with the type read from its bytes."""

    content: str
    media_type: str


@remote.post("/image")
async def fetch_remote_image(body: RemoteImageIn, found: ServicesDep) -> RemoteImageOut:
    """Fetch one picture by address following ADR-139; nothing is stored.

    A refusal answers 422 with the plain sentence of rule 10, the limit per minute 429.
    """
    try:
        image = await found.remote_images.fetch(body.url)
    except Refused as refused:
        code = (
            status.HTTP_429_TOO_MANY_REQUESTS
            if refused.reason == "zu_viele_abrufe"
            else status.HTTP_422_UNPROCESSABLE_CONTENT
        )
        raise HTTPException(code, refused.message) from None
    return RemoteImageOut(
        content=base64.b64encode(image.data).decode("ascii"),
        media_type=MEDIA_TYPES[IMAGE_SUFFIXES[image.kind]],
    )
