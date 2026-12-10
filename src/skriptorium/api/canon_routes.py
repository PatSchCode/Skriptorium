"""Endpoints for worlds, canon entries, search and import (module ``canon``)."""

import base64
import binascii
from typing import Annotated, Any, Final

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, Field

from skriptorium.api.context import ServicesDep, current_session
from skriptorium.api.flows import (
    EntryDeletion,
    WorldDeletion,
    delete_entry_with_traces,
    delete_world,
    entry_deletion,
    world_deletion,
)
from skriptorium.api.image_routes import ImageOriginIn, ImageOriginOut, origin_from, origin_out
from skriptorium.canon import (
    MAX_MARKERS_PER_MAP,
    CanonEntry,
    CardLore,
    Category,
    FigurePart,
    ImportPreview,
    ImportResult,
    InvalidInput,
    MapMarker,
    TraitSection,
    TranslatedMaterial,
    World,
    figure_markdown,
)
from skriptorium.storage import MAX_IMAGE_BYTES, MAX_MAP_BYTES

router = APIRouter(prefix="/api/worlds", dependencies=[Depends(current_session)])


class WorldCreate(BaseModel):
    """A new world."""

    name: str
    description: str = ""


class WorldChange(BaseModel):
    """Changed fields of a world; missing fields stay."""

    name: str | None = None
    description: str | None = None


class WorldDeletionConfirm(BaseModel):
    """The name of the world, typed by the author to confirm deleting it for good."""

    name: str


class EntryCreate(BaseModel):
    """A new canon entry."""

    category: Category
    name: str
    aliases: list[str] = []
    status: str | None = None
    body: str = ""


class EntryChange(BaseModel):
    """Changed fields of a canon entry; missing fields stay, ``status: null`` clears it."""

    category: Category | None = None
    name: str | None = None
    aliases: list[str] | None = None
    status: str | None = None
    body: str | None = None


class ImportText(BaseModel):
    """Markdown world material for the preview."""

    markdown: str


# Base64 of the largest accepted file (10 MB, ADR-065).
_MAX_BASE64: Final = 4 * -(-10 * 1024 * 1024 // 3)


class SillyTavernFile(BaseModel):
    """A SillyTavern card (PNG or JSON) or lorebook (JSON), base64-encoded."""

    content: Annotated[str, Field(max_length=_MAX_BASE64)]


_Text = Annotated[str, Field(max_length=40_000)]
_Label = Annotated[str, Field(max_length=200)]


class FigureTraitIn(BaseModel):
    """A chosen property of a character card (step 12.3, ADR-137)."""

    label: _Label
    text: _Text
    section: TraitSection
    labelled: bool = True


class FigureLoreIn(BaseModel):
    """A lorebook entry of a card that goes into the figure as background."""

    name: _Label
    text: _Text


class FigureIn(BaseModel):
    """The chosen parts of a character card, to be built into one figure entry."""

    name: Annotated[str, Field(min_length=1, max_length=200)]
    aliases: Annotated[list[_Label], Field(max_length=50)] = []
    traits: Annotated[list[FigureTraitIn], Field(max_length=400)] = []
    lore: Annotated[list[FigureLoreIn], Field(max_length=400)] = []
    dialogs: Annotated[list[_Text], Field(max_length=400)] = []
    user_word: _Label = ""


class FigureOut(BaseModel):
    """One figure entry in the import format, for the usual preview."""

    markdown: str


class ImageFile(BaseModel):
    """An image (PNG, JPEG or WebP), base64-encoded; the browser shrinks it first (ADR-072)."""

    content: Annotated[str, Field(max_length=4 * -(-MAX_IMAGE_BYTES // 3))]
    # Only for a generated image taken over (step 9.6, ADR-095).
    herkunft: ImageOriginIn | None = None


class MapFile(BaseModel):
    """A new map of a world: its name and the image, base64-encoded (step 7.10, ADR-073)."""

    name: str
    content: Annotated[str, Field(max_length=4 * -(-MAX_MAP_BYTES // 3))]
    herkunft: ImageOriginIn | None = None


class MapChange(BaseModel):
    """A new name for a map."""

    name: str


class MarkerPoint(BaseModel):
    """A point on a map: the entry it leads to and its place as shares of width and height."""

    entry: str
    x: Annotated[float, Field(ge=0, le=1, allow_inf_nan=False)]
    y: Annotated[float, Field(ge=0, le=1, allow_inf_nan=False)]


class MapMarkers(BaseModel):
    """All markers of a map (step 7.14, ADR-079); the list replaces the previous one."""

    markers: Annotated[list[MarkerPoint], Field(max_length=MAX_MARKERS_PER_MAP)]


class ImportApply(BaseModel):
    """Markdown world material to take over, with the author's choices from the preview."""

    markdown: str
    categories: dict[str, Category] = {}
    overwrite: list[str] = []


@router.get("")
def list_worlds(found: ServicesDep) -> list[World]:
    """All worlds."""
    return found.canon.list_worlds()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_world(body: WorldCreate, found: ServicesDep) -> World:
    """Create a world."""
    return found.canon.create_world(body.name, body.description)


@router.get("/{world_id}")
def get_world(world_id: str, found: ServicesDep) -> World:
    """One world."""
    return found.canon.get_world(world_id)


@router.patch("/{world_id}")
def update_world(world_id: str, body: WorldChange, found: ServicesDep) -> World:
    """Change name or description of a world."""
    return found.canon.update_world(world_id, **_given(body))


@router.post("/{world_id}/archive")
def archive_world(world_id: str, found: ServicesDep) -> World:
    """Put a world into the archive (step 9.9, ADR-098)."""
    return found.canon.archive_world(world_id)


@router.post("/{world_id}/restore")
def restore_world(world_id: str, found: ServicesDep) -> World:
    """Take a world back from the archive."""
    return found.canon.restore_world(world_id)


@router.get("/{world_id}/deletion-preview")
def preview_world_deletion(world_id: str, found: ServicesDep) -> WorldDeletion:
    """What deleting the world for good takes with it, also in stories of other worlds."""
    return world_deletion(found.canon, found.manuscript, world_id)


@router.delete("/{world_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_world_for_good(world_id: str, body: WorldDeletionConfirm, found: ServicesDep) -> None:
    """Delete an archived world for good; ``name`` must be exactly its name (ADR-098)."""
    delete_world(found.canon, found.manuscript, world_id, body.name)


@router.post("/{world_id}/maps", status_code=status.HTTP_201_CREATED)
def add_world_map(world_id: str, body: MapFile, found: ServicesDep) -> World:
    """Add a map to a world (step 7.10, ADR-073)."""
    return found.canon.add_world_map(
        world_id, body.name, _decoded(body.content), origin_from(body.herkunft)
    )


@router.get("/{world_id}/maps/{file}")
def get_world_map(world_id: str, file: str, found: ServicesDep) -> Response:
    """One map of a world, with the media type of its checked format."""
    data, media_type = found.canon.world_map(world_id, file)
    return Response(data, media_type=media_type)


@router.get("/{world_id}/maps/{file}/origin")
def get_map_origin(world_id: str, file: str, found: ServicesDep) -> ImageOriginOut | None:
    """How a map was generated; ``null`` for an uploaded map (step 9.6, ADR-095)."""
    return origin_out(found.canon.map_origin(world_id, file))


@router.patch("/{world_id}/maps/{file}")
def rename_world_map(world_id: str, file: str, body: MapChange, found: ServicesDep) -> World:
    """Give a map another name."""
    return found.canon.rename_world_map(world_id, file, body.name)


@router.put("/{world_id}/maps/{file}/markers")
def set_map_markers(world_id: str, file: str, body: MapMarkers, found: ServicesDep) -> World:
    """Replace the markers of a map (step 7.14, ADR-079)."""
    markers = [MapMarker(m.entry, m.x, m.y) for m in body.markers]
    return found.canon.set_map_markers(world_id, file, markers)


@router.delete("/{world_id}/maps/{file}")
def remove_world_map(world_id: str, file: str, found: ServicesDep) -> World:
    """Remove a map from a world and delete it."""
    return found.canon.remove_world_map(world_id, file)


@router.get("/{world_id}/entries")
def list_entries(
    world_id: str, found: ServicesDep, category: Category | None = None
) -> list[CanonEntry]:
    """Canon entries of a world, optionally of one category."""
    return found.canon.list_entries(world_id, category)


@router.post("/{world_id}/entries", status_code=status.HTTP_201_CREATED)
def create_entry(world_id: str, body: EntryCreate, found: ServicesDep) -> CanonEntry:
    """Create a canon entry."""
    return found.canon.create_entry(
        world_id,
        body.category,
        body.name,
        aliases=body.aliases,
        status=body.status,
        body=body.body,
    )


@router.get("/{world_id}/entries/{entry_id}")
def get_entry(world_id: str, entry_id: str, found: ServicesDep) -> CanonEntry:
    """One canon entry."""
    return found.canon.get_entry(world_id, entry_id)


@router.patch("/{world_id}/entries/{entry_id}")
def update_entry(world_id: str, entry_id: str, body: EntryChange, found: ServicesDep) -> CanonEntry:
    """Change a canon entry."""
    return found.canon.update_entry(world_id, entry_id, **_given(body))


@router.get("/{world_id}/entries/{entry_id}/deletion-preview")
def preview_entry_deletion(world_id: str, entry_id: str, found: ServicesDep) -> EntryDeletion:
    """What deleting a canon entry takes with it (step 10.1, ADR-106); changes nothing."""
    return entry_deletion(found.canon, found.manuscript, world_id, entry_id)


@router.delete("/{world_id}/entries/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_entry(world_id: str, entry_id: str, found: ServicesDep) -> None:
    """Delete a canon entry with its images, markers and its traces in stories (ADR-106)."""
    delete_entry_with_traces(found.canon, found.manuscript, world_id, entry_id)


@router.post("/{world_id}/entries/{entry_id}/images", status_code=status.HTTP_201_CREATED)
def add_entry_image(
    world_id: str, entry_id: str, body: ImageFile, found: ServicesDep
) -> CanonEntry:
    """Add an image to a canon entry (step 7.6, ADR-072)."""
    return found.canon.add_entry_image(
        world_id, entry_id, _decoded(body.content), origin_from(body.herkunft)
    )


@router.get("/{world_id}/entries/{entry_id}/images/{image}")
def get_entry_image(world_id: str, entry_id: str, image: str, found: ServicesDep) -> Response:
    """One image of a canon entry, with the media type of its checked format."""
    data, media_type = found.canon.entry_image(world_id, entry_id, image)
    return Response(data, media_type=media_type)


@router.get("/{world_id}/entries/{entry_id}/images/{image}/origin")
def get_entry_image_origin(
    world_id: str, entry_id: str, image: str, found: ServicesDep
) -> ImageOriginOut | None:
    """How an image of an entry was generated; ``null`` for an uploaded one (ADR-095)."""
    return origin_out(found.canon.entry_image_origin(world_id, entry_id, image))


@router.delete("/{world_id}/entries/{entry_id}/images/{image}")
def remove_entry_image(world_id: str, entry_id: str, image: str, found: ServicesDep) -> CanonEntry:
    """Remove an image from a canon entry and delete it."""
    return found.canon.remove_entry_image(world_id, entry_id, image)


@router.post("/{world_id}/entries/{entry_id}/images/{image}/main")
def set_main_image(world_id: str, entry_id: str, image: str, found: ServicesDep) -> CanonEntry:
    """Make an image the main image of its canon entry."""
    return found.canon.set_main_image(world_id, entry_id, image)


@router.get("/{world_id}/search")
def find_entries(world_id: str, text: str, found: ServicesDep) -> list[CanonEntry]:
    """Entries whose name or alias starts with ``text`` (``@`` menu)."""
    return found.canon.find_entries(world_id, text)


@router.post("/{world_id}/import/preview")
def preview_import(world_id: str, body: ImportText, found: ServicesDep) -> ImportPreview:
    """Split Markdown world material into entries without storing anything."""
    return found.canon.preview_import(world_id, body.markdown)


@router.get("/{world_id}/export/sillytavern")
def export_lorebook(world_id: str, found: ServicesDep) -> JSONResponse:
    """The world's canon as a SillyTavern lorebook, as a download (ADR-066)."""
    return _download(found.canon.sillytavern_lorebook(world_id), f"{world_id}.lorebook.json")


@router.get("/{world_id}/entries/{entry_id}/export/sillytavern")
def export_card(world_id: str, entry_id: str, found: ServicesDep) -> JSONResponse:
    """A figure as a SillyTavern character card, as a download (ADR-066)."""
    card = found.canon.sillytavern_card(world_id, entry_id)
    return _download(card, f"{entry_id}.card.json")


def _download(content: dict[str, object], filename: str) -> JSONResponse:
    # Identifiers consist of a-z, 0-9 and hyphens, so the file name needs no quoting.
    return JSONResponse(
        content, headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.post("/{world_id}/import/sillytavern")
def translate_sillytavern(
    world_id: str, body: SillyTavernFile, found: ServicesDep
) -> TranslatedMaterial:
    """Import Markdown from a SillyTavern file (ADR-065), for the import field; stores nothing."""
    return found.canon.translate_sillytavern(world_id, _decoded(body.content))


@router.post("/{world_id}/import/sillytavern/figure")
def build_card_figure(world_id: str, body: FigureIn, found: ServicesDep) -> FigureOut:
    """One figure entry from the chosen parts of a card (step 12.3, ADR-137); stores nothing."""
    found.canon.get_world(world_id)
    markdown = figure_markdown(
        body.name,
        body.aliases,
        [FigurePart(t.label, t.text, t.section, t.labelled) for t in body.traits],
        [CardLore(entry.name, (), entry.text) for entry in body.lore],
        body.dialogs,
        body.user_word,
    )
    return FigureOut(markdown=markdown)


@router.post("/{world_id}/import")
def apply_import(world_id: str, body: ImportApply, found: ServicesDep) -> ImportResult:
    """Take over Markdown world material as shown in the preview."""
    return found.canon.apply_import(
        world_id,
        body.markdown,
        categories=body.categories,
        overwrite=set(body.overwrite),
    )


def _decoded(content: str) -> bytes:
    try:
        return base64.b64decode(content, validate=True)
    except binascii.Error, ValueError:
        raise InvalidInput("Datei nicht lesbar übertragen") from None


def _given(body: BaseModel) -> dict[str, Any]:
    """The fields the client actually sent; the others stay unchanged."""
    return body.model_dump(exclude_unset=True)
