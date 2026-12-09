"""``CanonService``: worlds and canon entries on top of ``DocumentStore``.

Layout below the data directory (docs/architecture.md section 7)::

    worlds/<world>/world.md                          name, optional karten (name, datei,
                                                     optional marken: eintrag, x, y),
                                                     optional archiviert (ADR-098); body:
                                                     description and ground rules
    worlds/<world>/karten/karte-<random>.<ending>    maps of the world (step 7.10, ADR-073)
    worlds/<world>/canon/<category>/<entry>.md       name, aliasse, kategorie, optional status,
                                                     optional bilder (first = main image)
    worlds/<world>/bilder/<entry>-<random>.<ending>  images of the entries (step 7.6, ADR-072)

Identifiers are derived from names (lower case, umlauts transliterated, words joined by
hyphens) and are the file names. An entry identifier is unique within its world across all
categories. The timeline of a world is kept as entries of category ``zeitlinie`` whose body
lists the events in order, as in the test world of step 1.1.

The service is a facade: the work is done by ``WorldStore`` (``worlds``), ``EntryStore``
(``entries``), ``MapStore`` (``maps``), ``ImageStore`` (``images``) and ``ImportStore``
(``imports``); the paths and limits of the files live in ``layout``, their header handling
in ``headers``, the checks of caller input in ``validation``.
"""

from collections.abc import Mapping, Sequence, Set

from skriptorium.canon.categories import Category
from skriptorium.canon.entries import EntryStore
from skriptorium.canon.images import ImageStore
from skriptorium.canon.importers import ChatExport, GroupedProposals, TranslatedMaterial
from skriptorium.canon.imports import ImportStore
from skriptorium.canon.layout import (
    MAX_IMAGES_PER_ENTRY,
    MAX_MAPS_PER_WORLD,
    MAX_MARKERS_PER_MAP,
)
from skriptorium.canon.links import (
    Candidate,
    CopyTarget,
    EntryRef,
    LinkGroup,
    LinkStore,
)
from skriptorium.canon.maps import MapStore
from skriptorium.canon.models import (
    KEEP,
    CanonEntry,
    ImportItem,
    ImportPreview,
    ImportResult,
    Keep,
    MapMarker,
    World,
    WorldContents,
    WorldMap,
)
from skriptorium.canon.worlds import WorldStore
from skriptorium.storage import DocumentStore, ImageOrigin

__all__ = [
    "KEEP",
    "MAX_IMAGES_PER_ENTRY",
    "MAX_MAPS_PER_WORLD",
    "MAX_MARKERS_PER_MAP",
    "CanonEntry",
    "CanonService",
    "ImportItem",
    "ImportPreview",
    "ImportResult",
    "Keep",
    "MapMarker",
    "World",
    "WorldContents",
    "WorldMap",
]


class CanonService:
    """Creates, changes, deletes and finds worlds and canon entries."""

    def __init__(self, store: DocumentStore) -> None:
        """Use ``store`` for all files."""
        self._worlds = WorldStore(store)
        self._entries = EntryStore(store, self._worlds)
        self._maps = MapStore(store, self._worlds, self._entries)
        self._images = ImageStore(store, self._entries)
        self._imports = ImportStore(self._worlds, self._entries)
        self._links = LinkStore(store, self._worlds, self._entries)

    # --- worlds ---------------------------------------------------------------------------

    def list_worlds(self) -> list[World]:
        """All worlds, sorted by name."""
        return self._worlds.list_worlds()

    def get_world(self, world_id: str) -> World:
        """One world.

        Raises:
            NotFound: The world does not exist.
        """
        return self._worlds.get_world(world_id)

    def create_world(self, name: str, description: str = "") -> World:
        """Create a world; its identifier is derived from ``name``.

        Raises:
            AlreadyExists: A world with the same identifier exists.
            InvalidInput: ``name`` is empty or yields no identifier.
        """
        return self._worlds.create_world(name, description)

    def update_world(
        self,
        world_id: str,
        *,
        name: str | Keep = KEEP,
        description: str | Keep = KEEP,
    ) -> World:
        """Change name or description of a world; the identifier stays.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: ``name`` is empty.
        """
        return self._worlds.update_world(world_id, name=name, description=description)

    # --- archive and deleting for good (step 9.9, ADR-098) ---------------------------------

    def archive_world(self, world_id: str) -> World:
        """Put a world into the archive (header ``archiviert: true``).

        Raises:
            NotFound: The world does not exist.
        """
        return self._worlds.set_archived(world_id, True)

    def restore_world(self, world_id: str) -> World:
        """Take a world back from the archive; the header field goes away.

        Raises:
            NotFound: The world does not exist.
        """
        return self._worlds.set_archived(world_id, False)

    def world_contents(self, world_id: str) -> WorldContents:
        """How many entries, entry images and maps go with the world.

        Raises:
            NotFound: The world does not exist.
        """
        world = self._worlds.get_world(world_id)
        entries = self._entries.list_entries(world_id)
        return WorldContents(
            entries=len(entries),
            images=sum(len(entry.images) for entry in entries),
            maps=len(world.maps),
        )

    def check_world_deletion(self, world_id: str, name: str) -> World:
        """The world, if :meth:`delete_world` would accept ``name``; changes nothing.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: The world is not archived, or ``name`` is not exactly its name.
        """
        return self._worlds.check_deletion(world_id, name)

    def delete_world(self, world_id: str, name: str) -> None:
        """Delete an archived world for good: its folder with canon, images, maps, origin
        files and all its stories, and their rows of the search index.

        Links into the world from stories of other worlds are not this module's business;
        the flow in ``api`` removes them first.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: The world is not archived, or ``name`` is not exactly its name.
            StorageError: The folder could not be moved aside; nothing is changed.
        """
        self._worlds.delete_world(world_id, name)
        self._links.forget_world(world_id)

    # --- maps of a world (step 7.10, ADR-073) -----------------------------------------------

    def add_world_map(
        self, world_id: str, name: str, data: bytes, origin: ImageOrigin | None = None
    ) -> World:
        """Store a map (up to 6,000 pixels per side and 12 MB) and add it to the world.

        A generated map keeps its ``origin`` next to the file (step 9.6, ADR-095).

        Raises:
            NotFound: The world does not exist.
            InvalidInput: Empty or too long name, not a PNG, JPEG or WebP image, too large,
                or the world already has :data:`MAX_MAPS_PER_WORLD` maps.
        """
        return self._maps.add_world_map(world_id, name, data, origin)

    def world_map(self, world_id: str, file: str) -> tuple[bytes, str]:
        """The bytes and media type of one map of the world.

        Raises:
            NotFound: The world or the map does not exist.
        """
        return self._maps.world_map(world_id, file)

    def map_origin(self, world_id: str, file: str) -> ImageOrigin | None:
        """The origin of one map of the world, ``None`` if it has none (ADR-095).

        Raises:
            NotFound: The world or the map does not exist.
            InvalidInput: The origin file is unreadable.
        """
        return self._maps.map_origin(world_id, file)

    def rename_world_map(self, world_id: str, file: str, name: str) -> World:
        """Give a map of the world another name.

        Raises:
            NotFound: The world or the map does not exist.
            InvalidInput: Empty or too long name.
        """
        return self._maps.rename_world_map(world_id, file, name)

    def set_map_markers(self, world_id: str, file: str, markers: Sequence[MapMarker]) -> World:
        """Replace the markers of a map (step 7.14, ADR-079).

        Raises:
            NotFound: The world or the map does not exist.
            InvalidInput: A position outside the map, an entry that does not exist or appears
                twice, or more than :data:`MAX_MARKERS_PER_MAP` markers.
        """
        return self._maps.set_map_markers(world_id, file, markers)

    def remove_world_map(self, world_id: str, file: str) -> World:
        """Remove a map from the world and delete its file.

        Raises:
            NotFound: The world or the map does not exist.
        """
        return self._maps.remove_world_map(world_id, file)

    # --- canon entries --------------------------------------------------------------------

    def list_entries(self, world_id: str, category: Category | None = None) -> list[CanonEntry]:
        """The canon entries of a world, optionally of one category, sorted by name.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: Unknown category.
        """
        return self._entries.list_entries(world_id, category)

    def get_entry(self, world_id: str, entry_id: str) -> CanonEntry:
        """One canon entry.

        Raises:
            NotFound: The world or the entry does not exist.
        """
        return self._entries.get_entry(world_id, entry_id)

    def create_entry(
        self,
        world_id: str,
        category: Category,
        name: str,
        *,
        aliases: Sequence[str] = (),
        status: str | None = None,
        body: str = "",
    ) -> CanonEntry:
        """Create a canon entry; its identifier is derived from ``name``.

        A new entry without body gets the empty sections of its category (FR-003, ADR-092):
        a figure Aussehen, Wesen, Fähigkeiten, Geschichte and Beziehungen, a place Lage,
        Aussehen, Bewohner and Geschichte, an item Aussehen, Zweck, Verwendung and Auswirkung,
        a culture Gesellschaft, Glaube und Bräuche and Geschichte; rules and timeline have none.

        Raises:
            NotFound: The world does not exist.
            AlreadyExists: An entry with the same identifier exists in the world.
            InvalidInput: Empty name, unknown category or empty alias.
        """
        return self._entries.create_entry(
            world_id, category, name, aliases=aliases, status=status, body=body
        )

    def update_entry(
        self,
        world_id: str,
        entry_id: str,
        *,
        category: Category | Keep = KEEP,
        name: str | Keep = KEEP,
        aliases: Sequence[str] | Keep = KEEP,
        status: str | Keep | None = KEEP,
        body: str | Keep = KEEP,
    ) -> CanonEntry:
        """Change a canon entry; the identifier stays, other header fields are kept.

        Raises:
            NotFound: The world or the entry does not exist.
            InvalidInput: Empty name, unknown category or empty alias.
        """
        return self._entries.update_entry(
            world_id,
            entry_id,
            category=category,
            name=name,
            aliases=aliases,
            status=status,
            body=body,
        )

    def delete_entry(self, world_id: str, entry_id: str) -> None:
        """Delete a canon entry together with its images.

        Raises:
            NotFound: The world or the entry does not exist.
        """
        for image in self._entries.delete_entry(world_id, entry_id):
            self._images.delete_image_file(world_id, image)
        self._maps.drop_markers(world_id, entry_id)
        self._links.forget_entry(world_id, entry_id)

    # --- images of canon entries (step 7.6, ADR-072) ------------------------------------

    def add_entry_image(
        self, world_id: str, entry_id: str, data: bytes, origin: ImageOrigin | None = None
    ) -> CanonEntry:
        """Store an image and append it to the entry; the first image is the main image.

        A generated image keeps its ``origin`` next to the file (step 9.6, ADR-095).

        Raises:
            NotFound: The world or the entry does not exist.
            InvalidInput: Not a PNG, JPEG or WebP image, too large, or the entry already has
                :data:`MAX_IMAGES_PER_ENTRY` images.
        """
        return self._images.add_entry_image(world_id, entry_id, data, origin)

    def entry_image(self, world_id: str, entry_id: str, image: str) -> tuple[bytes, str]:
        """The bytes and media type of one image of an entry.

        Raises:
            NotFound: World, entry or image (at this entry) does not exist.
        """
        return self._images.entry_image(world_id, entry_id, image)

    def entry_image_origin(self, world_id: str, entry_id: str, image: str) -> ImageOrigin | None:
        """The origin of one image of an entry, ``None`` if it has none (ADR-095).

        Raises:
            NotFound: World, entry or image (at this entry) does not exist.
            InvalidInput: The origin file is unreadable.
        """
        return self._images.entry_image_origin(world_id, entry_id, image)

    def remove_entry_image(self, world_id: str, entry_id: str, image: str) -> CanonEntry:
        """Remove an image from the entry and delete its file.

        Raises:
            NotFound: World, entry or image (at this entry) does not exist.
        """
        return self._images.remove_entry_image(world_id, entry_id, image)

    def set_main_image(self, world_id: str, entry_id: str, image: str) -> CanonEntry:
        """Make one of the entry's images its main image (first place).

        Raises:
            NotFound: World, entry or image (at this entry) does not exist.
        """
        return self._images.set_main_image(world_id, entry_id, image)

    def find_entries(self, world_id: str, text: str) -> list[CanonEntry]:
        """Entries of a world whose name or alias starts with ``text`` (``@`` menu).

        Raises:
            NotFound: The world does not exist.
        """
        return self._entries.find_entries(world_id, text)

    # --- import of world material (ADR-012, rules confirmed in 2.4) ------------------------

    def translate_sillytavern(self, world_id: str, data: bytes) -> TranslatedMaterial:
        """Import Markdown from a SillyTavern card or lorebook (ADR-065); nothing is stored.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: Not a SillyTavern file, broken or larger than 10 MB.
        """
        return self._imports.translate_sillytavern(world_id, data)

    def read_typingmind(self, world_id: str, data: bytes) -> ChatExport:
        """The chats of a TypingMind export, read as a source of world material (ADR-130).

        Nothing is stored.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: Not a TypingMind export, broken, larger than 10 MB or without text.
        """
        return self._imports.read_typingmind(world_id, data)

    def group_proposals(self, world_id: str, proposals: Sequence[str]) -> GroupedProposals:
        """Group the entries of several proposals (import Markdown) by name and alias, and
        match them to the world's entries (ADR-130); nothing is stored.

        Raises:
            NotFound: The world does not exist.
        """
        return self._imports.group_proposals(world_id, proposals)

    def sillytavern_lorebook(self, world_id: str) -> dict[str, object]:
        """All entries of the world as a SillyTavern lorebook (ADR-066).

        Raises:
            NotFound: The world does not exist.
        """
        return self._imports.sillytavern_lorebook(world_id)

    def sillytavern_card(self, world_id: str, entry_id: str) -> dict[str, object]:
        """A figure as a SillyTavern character card (ADR-066).

        Raises:
            NotFound: World or entry does not exist.
            InvalidInput: The entry is not a figure.
        """
        return self._imports.sillytavern_card(world_id, entry_id)

    def preview_import(self, world_id: str, markdown: str) -> ImportPreview:
        """Split Markdown world material into entries without storing anything.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: A heading yields no identifier.
        """
        return self._imports.preview_import(world_id, markdown)

    def apply_import(
        self,
        world_id: str,
        markdown: str,
        *,
        categories: Mapping[str, Category] | None = None,
        overwrite: Set[str] = frozenset(),
    ) -> ImportResult:
        """Take over the material as previewed by :meth:`preview_import`.

        The introduction is appended to the world description. Entries with a conflict are
        skipped unless their identifier is in ``overwrite``.

        Args:
            categories: Category per entry identifier; overrides the recognised category.
            overwrite: Identifiers whose conflict should be resolved by overwriting.

        Raises:
            NotFound: The world does not exist.
            InvalidInput: An entry that would be stored has no category; nothing is stored.
        """
        return self._imports.apply_import(
            world_id, markdown, categories=categories, overwrite=overwrite
        )

    # --- entries linked across worlds (step 11.20, ADR-131) ---------------------------------

    def link_groups(self) -> list[LinkGroup]:
        """All groups of linked entries, those with a difference first.

        Raises:
            InvalidInput: The file of the groups is broken.
        """
        return self._links.groups()

    def link_group(self, group_id: str) -> LinkGroup:
        """One group of linked entries.

        Raises:
            NotFound: No such group.
            InvalidInput: The file of the groups is broken.
        """
        return self._links.group(group_id)

    def link_group_of(self, world_id: str, entry_id: str) -> LinkGroup | None:
        """The group of an entry, or ``None``.

        Raises:
            InvalidInput: The file of the groups is broken or an identifier is invalid.
        """
        return self._links.group_of(world_id, entry_id)

    def link_candidates(self) -> list[Candidate]:
        """Entries of different worlds with a common name or alias, not yet linked.

        Raises:
            InvalidInput: The file of the groups is broken.
        """
        return self._links.candidates()

    def link_entries(self, refs: Sequence[EntryRef]) -> LinkGroup:
        """Link entries of different worlds (into an existing group of one of them, if any).

        Raises:
            NotFound: An entry or its world does not exist.
            InvalidInput: Fewer than two, too many, two of one world, or of two groups.
        """
        return self._links.link(refs)

    def mark_apart(self, refs: Sequence[EntryRef]) -> None:
        """Remember that the entries do not mean the same.

        Raises:
            InvalidInput: Fewer than two entries, or too many pairs.
        """
        self._links.mark_apart(refs)

    def unlink_entry(self, group_id: str, ref: EntryRef) -> LinkGroup | None:
        """Take an entry out of its group; ``None`` if the group ends.

        Raises:
            NotFound: No such group, or the entry is not in it.
        """
        return self._links.unlink(group_id, ref)

    def keep_entry_own(self, group_id: str, ref: EntryRef) -> LinkGroup:
        """Keep the entry different on purpose until it is brought in line again (ADR-132).

        Raises:
            NotFound: No such group, the entry is not in it or no longer exists.
        """
        return self._links.keep_own(group_id, ref)

    def take_over_entry(
        self, group_id: str, source: EntryRef, targets: Sequence[EntryRef] | None = None
    ) -> LinkGroup:
        """Write the source entry into the targets of its group (all not kept different, if
        none are given), without the AI (step 11.22, ADR-132).

        Raises:
            NotFound: No such group, an entry is not in it or no longer exists.
            InvalidInput: A target is the source.
        """
        return self._links.take_over(group_id, source, targets)

    def copy_targets(self, source: EntryRef) -> list[CopyTarget]:
        """The other worlds and what copying the entry would do in each (ADR-132).

        Raises:
            NotFound: The entry does not exist.
        """
        return self._links.copy_targets(source)

    def copy_entry(
        self, source: EntryRef, worlds: Sequence[str], *, images: bool = False
    ) -> LinkGroup:
        """Copy the entry into other worlds and link the copies with it (step 11.22, ADR-132).

        With ``images`` the images go along into entries that were newly created; an entry
        that is replaced keeps its own images. Map points never go along.

        Raises:
            NotFound: The entry or a world does not exist.
            InvalidInput: No world, the entry's own or an archived world, a world whose entry
                of the same name belongs to another group, or too many entries.
        """
        group, created = self._links.copy(source, worlds)
        if images:
            names = self._entries.get_entry(source.world, source.entry).images
            for target in created:
                for name in names:
                    data, _ = self._images.entry_image(source.world, source.entry, name)
                    origin = self._images.entry_image_origin(source.world, source.entry, name)
                    self._images.add_entry_image(target.world, target.entry, data, origin)
        return group

    def align_entries(
        self,
        group_id: str,
        refs: Sequence[EntryRef],
        *,
        name: str,
        aliases: Sequence[str],
        category: Category,
        body: str,
    ) -> LinkGroup:
        """Write the same name, aliases, category and text into the chosen entries of a group.

        Raises:
            NotFound: No such group, an entry is not in it or no longer exists.
            InvalidInput: No entry or an empty name.
        """
        return self._links.apply(
            group_id, refs, name=name, aliases=aliases, category=category, body=body
        )
