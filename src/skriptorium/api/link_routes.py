"""Endpoints for canon entries linked across worlds (step 11.20, ADR-131, FR-040).

The page "Kanon abgleichen" shows the groups with a difference, the possible doubles and all
groups; the page of an entry shows its group. Linking, keeping a difference, unlinking and
saving an aligned entry go to ``canon``; rating and merging ask the AI and store nothing. Since
step 11.22 (ADR-132) an entry is copied into other worlds, a change is taken over without the
AI and an entry is kept different on purpose. The routes stay thin (ADR-020).
"""

from typing import Annotated, Final

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from skriptorium.ai_gateway import ModelProvider
from skriptorium.api.context import Services, ServicesDep, current_session
from skriptorium.api.flows import DEFAULT_MODEL
from skriptorium.api.flows.linking import (
    Merged,
    MergeEstimate,
    Rating,
    estimate_merge,
    merge,
    rate,
)
from skriptorium.canon import (
    Candidate,
    Category,
    CopyTarget,
    EntryRef,
    InvalidInput,
    LinkGroup,
)
from skriptorium.canon.links import MAX_MEMBERS
from skriptorium.storage import checked_identifier

router = APIRouter(prefix="/api/canon-links", dependencies=[Depends(current_session)])

_MAX_TEXT: Final = 100_000
_MAX_ALIASES: Final = 100
_Id = Annotated[str, Field(min_length=1, max_length=200)]
_Model = Annotated[str, Field(min_length=1, max_length=200)]


class Ref(BaseModel):
    """An entry of a world."""

    world: _Id
    entry: _Id


_Refs = Annotated[list[Ref], Field(min_length=1, max_length=MAX_MEMBERS)]


class Overview(BaseModel):
    """Everything the page shows: groups (those with a difference first) and possible doubles;
    ``differing`` counts the groups with a difference."""

    groups: list[LinkGroup]
    candidates: list[Candidate]
    differing: int


class EntryGroup(BaseModel):
    """The group of an entry, or ``None``."""

    group: LinkGroup | None


class Members(BaseModel):
    """Entries to link or to mark as not the same."""

    entries: _Refs


class Member(BaseModel):
    """One entry of a group."""

    world: _Id
    entry: _Id


class Chosen(BaseModel):
    """The entries of the group to rate, estimate or merge; ``model`` missing: the preset."""

    entries: _Refs
    model: _Model | None = None


class MergeIn(Chosen):
    """``basis`` (0-based, in ``entries``) wins where the versions contradict each other."""

    basis: Annotated[int, Field(ge=0, lt=MAX_MEMBERS)]


class EstimateOut(BaseModel):
    """Estimated cost of merging with ``model``."""

    model: str
    estimate: MergeEstimate


class ApplyIn(BaseModel):
    """The entry as the author saves it into each chosen world."""

    entries: _Refs
    name: Annotated[str, Field(min_length=1, max_length=200)]
    aliases: Annotated[list[Annotated[str, Field(max_length=200)]], Field(max_length=_MAX_ALIASES)]
    category: Category
    body: Annotated[str, Field(max_length=_MAX_TEXT)]


class CopyIn(BaseModel):
    """Copy an entry into ``worlds``; ``images``: its images go along into new entries."""

    world: _Id
    entry: _Id
    worlds: Annotated[list[_Id], Field(min_length=1, max_length=MAX_MEMBERS)]
    images: bool = False


class CopyTargets(BaseModel):
    """The other worlds and what a copy would do there."""

    targets: list[CopyTarget]


class TakeOverIn(BaseModel):
    """Write ``source`` into ``targets``; ``targets`` missing: all not kept different."""

    source: Ref
    targets: Annotated[list[Ref], Field(min_length=1, max_length=MAX_MEMBERS)] | None = None


class GroupOut(BaseModel):
    """A group after a change; ``None`` if it ended."""

    group: LinkGroup | None


@router.get("")
def overview(found: ServicesDep) -> Overview:
    """Groups and possible doubles across all worlds."""
    groups = found.canon.link_groups()
    return Overview(
        groups=groups,
        candidates=found.canon.link_candidates(),
        differing=sum(1 for group in groups if group.differs),
    )


@router.get("/entry/{world_id}/{entry_id}")
def entry_group(world_id: str, entry_id: str, found: ServicesDep) -> EntryGroup:
    """The group of one entry, for the box on its page."""
    return EntryGroup(group=found.canon.link_group_of(world_id, entry_id))


@router.post("")
def link(body: Members, found: ServicesDep) -> LinkGroup:
    """Link entries of different worlds (into the group one of them is in, if any)."""
    return found.canon.link_entries(_refs(body.entries))


@router.post("/apart", status_code=status.HTTP_204_NO_CONTENT)
def mark_apart(body: Members, found: ServicesDep) -> None:
    """Remember that the entries do not mean the same."""
    found.canon.mark_apart(_refs(body.entries))


@router.get("/copy/{world_id}/{entry_id}")
def copy_targets(world_id: str, entry_id: str, found: ServicesDep) -> CopyTargets:
    """Where the entry can be copied to, for the dialog "In andere Welten kopieren"."""
    return CopyTargets(targets=found.canon.copy_targets(_ref(world_id, entry_id)))


@router.post("/copy")
def copy(body: CopyIn, found: ServicesDep) -> LinkGroup:
    """Copy the entry into the worlds and link the copies with it (ADR-132)."""
    return found.canon.copy_entry(_ref(body.world, body.entry), body.worlds, images=body.images)


@router.get("/{group_id}")
def group(group_id: str, found: ServicesDep) -> LinkGroup:
    """One group as it stands now."""
    return found.canon.link_group(group_id)


@router.post("/{group_id}/unlink")
def unlink(group_id: str, body: Member, found: ServicesDep) -> GroupOut:
    """Take an entry out of its group; the group ends with its second-last entry."""
    return GroupOut(group=found.canon.unlink_entry(group_id, _ref(body.world, body.entry)))


@router.post("/{group_id}/keep")
def keep(group_id: str, body: Member, found: ServicesDep) -> LinkGroup:
    """Keep the entry different on purpose ("Hier bewusst anders lassen")."""
    return found.canon.keep_entry_own(group_id, _ref(body.world, body.entry))


@router.post("/{group_id}/take-over")
def take_over(group_id: str, body: TakeOverIn, found: ServicesDep) -> LinkGroup:
    """Take the source entry over into the others of the group, without the AI."""
    targets = None if body.targets is None else _refs(body.targets)
    return found.canon.take_over_entry(
        group_id, _ref(body.source.world, body.source.entry), targets
    )


@router.post("/{group_id}/rate")
async def rate_versions(group_id: str, body: Chosen, found: ServicesDep) -> Rating:
    """Propose the better version as the basis; counted as ``abgleich``."""
    provider = _provider(found)
    refs = _members(found, group_id, body.entries)
    await found.catalog.refresh()
    return await rate(
        found.context,
        provider,
        refs,
        body.model or _preset(found),
        found.catalog,
        found.usage.recorder(None),
    )


@router.post("/{group_id}/estimate")
async def estimate(group_id: str, body: Chosen, found: ServicesDep) -> EstimateOut:
    """Estimated cost of merging the chosen entries with the model."""
    refs = _members(found, group_id, body.entries)
    await found.catalog.refresh()
    model = body.model or _preset(found)
    if model not in found.catalog:
        raise InvalidInput(f"Unbekanntes Modell: {model}")
    info = next((entry for entry in found.catalog.models() if entry.id == model), None)
    return EstimateOut(model=model, estimate=estimate_merge(found.context, refs, info))


@router.post("/{group_id}/merge")
async def merge_versions(group_id: str, body: MergeIn, found: ServicesDep) -> Merged:
    """Merge the chosen entries into one, the basis winning; counted as ``abgleich``."""
    provider = _provider(found)
    refs = _members(found, group_id, body.entries)
    await found.catalog.refresh()
    return await merge(
        found.context,
        provider,
        refs,
        body.basis,
        body.model or _preset(found),
        found.catalog,
        found.usage.recorder(None),
    )


@router.put("/{group_id}")
def apply(group_id: str, body: ApplyIn, found: ServicesDep) -> LinkGroup:
    """Save the same entry into each chosen world of the group."""
    return found.canon.align_entries(
        group_id,
        _refs(body.entries),
        name=body.name,
        aliases=body.aliases,
        category=body.category,
        body=body.body,
    )


def _members(found: Services, group_id: str, entries: list[Ref]) -> list[EntryRef]:
    """The chosen entries, each a member of the group, at least two."""
    refs = _refs(entries)
    members = {EntryRef(e.world, e.entry) for e in found.canon.link_group(group_id).entries}
    if len(set(refs)) < 2:
        raise InvalidInput("Es braucht mindestens zwei Einträge der Gruppe")
    for ref in refs:
        if ref not in members:
            raise InvalidInput(f"{ref.world}/{ref.entry} gehört nicht zur Gruppe")
    return refs


def _refs(entries: list[Ref]) -> list[EntryRef]:
    return [_ref(entry.world, entry.entry) for entry in entries]


def _ref(world: str, entry: str) -> EntryRef:
    return EntryRef(checked_identifier(world), checked_identifier(entry))


def _provider(found: Services) -> ModelProvider:
    if found.provider is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "KI-Anbieter nicht eingerichtet")
    return found.provider


def _preset(found: Services) -> str:
    """The model of the task ``abgleich``; without one that of the world builder (ADR-131)."""
    weltenbau = found.favorites.preset("weltenbau", found.catalog, DEFAULT_MODEL)
    return found.favorites.preset("abgleich", found.catalog, weltenbau)
