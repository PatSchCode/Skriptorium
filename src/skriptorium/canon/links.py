"""Canon entries linked across worlds (roadmap step 11.20, ADR-131, FR-040).

The same figure, place or rule is sometimes kept in several worlds, each as an entry of its
own. A *group* links such entries; each world keeps its file, its identifier, its images and
its map markers, and stories still see only the entry of their own world (FR-001). The group
only remembers, per entry, a fingerprint of name, aliases and text as they were when the group
was last brought in line (``stand``). An entry whose fingerprint differs has been changed since.

``system/kanon-verknuepfungen.md`` holds two header fields::

    gruppen:   - kennung: 8 hex characters
                 eintraege: - welt, eintrag, stand (16 hex characters or missing)
    getrennt:  - [welt/eintrag, welt/eintrag]   pairs the author marked as not the same

A member without ``stand`` was linked but never brought in line; ``eigen: true`` marks a member
the author keeps different on purpose (step 11.22, ADR-132). The file is not indexed (only
``worlds/`` is) and is part of the backup like everything below the data directory.

Since 11.22 an entry can be copied into other worlds; the copies join its group with the same
``stand``. A later change shows as a *new state* in the changed entry and an *old state* in the
others, and is taken over without the AI.

Possible doubles are found without the AI, the same way as the doubles of a chat import
(ADR-130): two entries of different worlds belong together if a name or alias of one equals a
name or alias of the other, case and spacing ignored. Archived worlds take no part in the
search; their linked entries stay in their groups.
"""

import hashlib
import re
import secrets
import threading
from collections.abc import Iterable, Mapping, Sequence
from dataclasses import dataclass, replace
from typing import Any, Final, Literal

from skriptorium.canon.categories import Category
from skriptorium.canon.entries import EntryStore
from skriptorium.canon.importers import parse_markdown
from skriptorium.canon.models import CanonEntry
from skriptorium.canon.worlds import WorldStore
from skriptorium.storage import (
    DocumentStore,
    HeaderValue,
    InvalidInput,
    NotFound,
    checked_identifier,
)

PATH: Final = "system/kanon-verknuepfungen.md"
MAX_GROUPS: Final = 500
MIN_MEMBERS: Final = 2
MAX_MEMBERS: Final = 20
MAX_APART: Final = 5000

_ID: Final = re.compile(r"[0-9a-f]{8}")
_STAND: Final = re.compile(r"[0-9a-f]{16}")

State = Literal["gleich", "neu", "alt", "verschieden", "offen", "eigen", "fehlt"]
"""``gleich``: the same as the other entries; ``neu``: changed since the group was last brought
in line, the only change in the group; ``alt``: unchanged while another entry was changed;
``verschieden``: changed while another entry was changed differently; ``offen``: linked but
never brought in line, and not the same as the others; ``eigen``: kept different on purpose;
``fehlt``: the entry or its world is gone (ADR-132)."""

TargetState = Literal["neu", "ersetzt", "verknuepft", "andere_gruppe"]
"""Where a copy would go: ``neu`` a new entry; ``ersetzt`` an entry of the same name or alias,
replaced and linked; ``verknuepft`` already in the group; ``andere_gruppe`` an entry of the
same name in another group (cannot be chosen)."""


@dataclass(frozen=True)
class EntryRef:
    """An entry of a world."""

    world: str
    entry: str


@dataclass(frozen=True)
class LinkedEntry:
    """A member of a group as it stands now."""

    world: str
    world_name: str
    entry: str
    name: str
    category: Category | None
    state: State
    archived: bool = False


@dataclass(frozen=True)
class LinkGroup:
    """A group of linked entries; ``differs`` if one of them is not ``gleich``."""

    id: str
    name: str
    category: Category | None
    entries: tuple[LinkedEntry, ...]
    differs: bool


@dataclass(frozen=True)
class CandidateEntry:
    """An entry that may mean the same as others of a candidate."""

    world: str
    world_name: str
    entry: str
    name: str
    aliases: tuple[str, ...]
    category: Category


@dataclass(frozen=True)
class Candidate:
    """Entries of different worlds with a common name or alias. ``group`` names the group some
    of them already belong to; the others would join it."""

    name: str
    category: Category
    entries: tuple[CandidateEntry, ...]
    group: str | None


@dataclass(frozen=True)
class CopyTarget:
    """A world an entry can be copied into, with what would happen there."""

    world: str
    world_name: str
    state: TargetState
    entry: str | None
    name: str | None


@dataclass(frozen=True)
class _Member:
    ref: EntryRef
    stand: str | None
    own: bool = False


@dataclass(frozen=True)
class _Group:
    id: str
    members: tuple[_Member, ...]
    latest: str | None = None
    """Fingerprint of the content last written into entries of the group (step 11.22)."""


@dataclass(frozen=True)
class ProposedEntry:
    """One entry read from an AI answer in the import format."""

    name: str
    aliases: tuple[str, ...]
    category: Category | None
    body: str


def proposed_entry(markdown: str) -> ProposedEntry | None:
    """The first entry of ``markdown`` in the import format, or ``None`` without one."""
    entries = parse_markdown(markdown).entries
    if not entries:
        return None
    first = entries[0]
    return ProposedEntry(first.name, first.aliases, first.category, first.body)


def fingerprint(entry: CanonEntry) -> str:
    """Fingerprint of what the group keeps in line: name, aliases and text (not category,
    status, images or maps)."""
    text = "\0".join([entry.name, "\x1f".join(sorted(entry.aliases)), entry.body])
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


class LinkStore:
    """Reads and writes the groups; works on the entries through ``EntryStore``."""

    def __init__(self, store: DocumentStore, worlds: WorldStore, entries: EntryStore) -> None:
        """Use ``store`` for ``system/kanon-verknuepfungen.md``."""
        self._store = store
        self._worlds = worlds
        self._entries = entries
        self._lock = threading.Lock()

    # --- reading ----------------------------------------------------------------------------

    def groups(self) -> list[LinkGroup]:
        """All groups as they stand now, those with a difference first, then by name.

        Raises:
            InvalidInput: The file is broken.
        """
        groups, _ = self._read()
        names = self._world_names()
        shown = [self._shown(group, names) for group in groups]
        return sorted(shown, key=lambda group: (not group.differs, group.name.casefold()))

    def group(self, group_id: str) -> LinkGroup:
        """One group as it stands now.

        Raises:
            NotFound: No such group.
            InvalidInput: The file is broken.
        """
        groups, _ = self._read()
        return self._shown(_find(groups, group_id), self._world_names())

    def group_of(self, world_id: str, entry_id: str) -> LinkGroup | None:
        """The group of an entry, or ``None``.

        Raises:
            InvalidInput: The file is broken or an identifier is invalid.
        """
        ref = _ref(world_id, entry_id)
        groups, _ = self._read()
        for group in groups:
            if any(member.ref == ref for member in group.members):
                return self._shown(group, self._world_names())
        return None

    def candidates(self) -> list[Candidate]:
        """Entries of different worlds that may mean the same, without the AI.

        Two entries are joined if a name or alias of one equals a name or alias of the other;
        never two of the same world, never a pair marked as not the same, and never entries
        that are already together in a group. A candidate that reaches into two groups is left
        out (it would merge them).

        Raises:
            InvalidInput: The file is broken.
        """
        groups, apart = self._read()
        group_of = {member.ref: group.id for group in groups for member in group.members}
        found: list[tuple[CandidateEntry, EntryRef]] = []
        names = {}
        for world in self._worlds.list_worlds():
            if world.archived:
                continue
            names[world.id] = world.name
            for entry in self._entries.list_entries(world.id):
                found.append(
                    (
                        CandidateEntry(
                            world.id,
                            world.name,
                            entry.id,
                            entry.name,
                            entry.aliases,
                            entry.category,
                        ),
                        EntryRef(world.id, entry.id),
                    )
                )
        parent = list(range(len(found)))

        def root(index: int) -> int:
            while parent[index] != index:
                parent[index] = parent[parent[index]]
                index = parent[index]
            return index

        by_label: dict[str, list[int]] = {}
        for index, (candidate, _) in enumerate(found):
            for label in {_label(text) for text in (candidate.name, *candidate.aliases)}:
                if label:
                    by_label.setdefault(label, []).append(index)
        for indices in by_label.values():
            for position, first in enumerate(indices):
                for second in indices[position + 1 :]:
                    a, b = found[first][1], found[second][1]
                    if a.world == b.world or frozenset((a, b)) in apart:
                        continue
                    group_a, group_b = group_of.get(a), group_of.get(b)
                    if group_a is not None and group_a == group_b:
                        continue
                    parent[root(first)] = root(second)
        components: dict[int, list[int]] = {}
        for index in range(len(found)):
            components.setdefault(root(index), []).append(index)
        result = []
        for indices in components.values():
            if len(indices) < 2:
                continue
            members = [found[index] for index in indices]
            linked = {group_of[ref] for _, ref in members if ref in group_of}
            if len(linked) > 1:
                continue
            group = next(iter(linked), None)
            if group is not None and all(ref in group_of for _, ref in members):
                continue
            entries = sorted(
                (candidate for candidate, _ in members),
                key=lambda c: (c.world_name.casefold(), c.name.casefold()),
            )
            lead = entries[0]
            result.append(Candidate(lead.name, lead.category, tuple(entries), group))
        return sorted(result, key=lambda candidate: candidate.name.casefold())

    # --- changing ---------------------------------------------------------------------------

    def link(self, refs: Sequence[EntryRef]) -> LinkGroup:
        """Link the entries: into the group one of them already belongs to, else a new group.
        New members are ``offen`` until the group is brought in line.

        Raises:
            NotFound: An entry or its world does not exist.
            InvalidInput: Fewer than two entries, more than allowed, two of one world, entries
                of two groups, or the file is broken or full.
        """
        wanted = _distinct(refs)
        for ref in wanted:
            self._entries.existing_path(ref.world, ref.entry)
        with self._lock:
            groups, apart = self._read()
            touched = {
                group.id
                for group in groups
                for member in group.members
                if member.ref in set(wanted)
            }
            if len(touched) > 1:
                raise InvalidInput("Die Einträge gehören schon zu zwei verschiedenen Gruppen")
            if touched:
                group = _find(groups, next(iter(touched)))
                known = {member.ref for member in group.members}
                members = (*group.members, *(_Member(r, None) for r in wanted if r not in known))
                changed = replace(group, members=members)
                _check_members(changed.members)
                groups = [changed if g.id == group.id else g for g in groups]
            else:
                if len(wanted) < MIN_MEMBERS:
                    raise InvalidInput("Zum Verknüpfen braucht es mindestens zwei Einträge")
                if len(groups) >= MAX_GROUPS:
                    raise InvalidInput(f"Höchstens {MAX_GROUPS} Gruppen")
                changed = _Group(
                    _new_id({g.id for g in groups}), tuple(_Member(r, None) for r in wanted)
                )
                _check_members(changed.members)
                groups = [*groups, changed]
            pairs = {frozenset(pair) for pair in _pairs([m.ref for m in changed.members])}
            self._write(groups, apart - pairs)
        return self._shown(changed, self._world_names())

    def mark_apart(self, refs: Sequence[EntryRef]) -> None:
        """Remember that the entries do not mean the same: their pairs no longer appear as a
        possible double.

        Raises:
            InvalidInput: Fewer than two entries, or the file is broken or full.
        """
        wanted = _distinct(refs)
        if len(wanted) < MIN_MEMBERS:
            raise InvalidInput("Es braucht mindestens zwei Einträge")
        with self._lock:
            groups, apart = self._read()
            added = apart | {
                frozenset(pair) for pair in _pairs(wanted) if pair[0].world != pair[1].world
            }
            if len(added) > MAX_APART:
                raise InvalidInput(f"Höchstens {MAX_APART} getrennte Paare")
            self._write(groups, added)

    def unlink(self, group_id: str, ref: EntryRef) -> LinkGroup | None:
        """Take an entry out of its group; a group left with one entry ends (``None``).

        Raises:
            NotFound: No such group, or the entry is not in it.
            InvalidInput: The file is broken.
        """
        with self._lock:
            groups, apart = self._read()
            group = _find(groups, group_id)
            if all(member.ref != ref for member in group.members):
                raise NotFound(f"{ref.world}/{ref.entry} gehört nicht zur Gruppe")
            rest = replace(group, members=tuple(m for m in group.members if m.ref != ref))
            keep = len(rest.members) >= MIN_MEMBERS
            groups = [rest if g.id == group_id else g for g in groups if keep or g.id != group_id]
            self._write(groups, apart)
        return self._shown(rest, self._world_names()) if keep else None

    def keep_own(self, group_id: str, ref: EntryRef) -> LinkGroup:
        """Keep the entry different on purpose (``eigen``) until it is brought in line again.

        Raises:
            NotFound: No such group, the entry is not in it, or it no longer exists.
            InvalidInput: The file is broken.
        """
        self._entries.get_entry(ref.world, ref.entry)
        with self._lock:
            groups, apart = self._read()
            group = _find(groups, group_id)
            if all(member.ref != ref for member in group.members):
                raise NotFound(f"{ref.world}/{ref.entry} gehört nicht zur Gruppe")
            changed = replace(
                group,
                members=tuple(
                    _Member(m.ref, m.stand, own=True) if m.ref == ref else m for m in group.members
                ),
            )
            self._write([changed if g.id == group_id else g for g in groups], apart)
        return self._shown(changed, self._world_names())

    def take_over(
        self, group_id: str, source: EntryRef, targets: Sequence[EntryRef] | None = None
    ) -> LinkGroup:
        """Write the source entry into other entries of its group, without the AI: name,
        aliases, category and text. ``targets`` missing: every other entry not kept different
        on purpose. Source and targets count as ``gleich`` afterwards.

        Raises:
            NotFound: No such group, an entry is not in it, or it no longer exists.
            InvalidInput: A target is the source, or the file is broken.
        """
        entry = self._entries.get_entry(source.world, source.entry)
        with self._lock:
            groups, _ = self._read()
            group = _find(groups, group_id)
            members = {member.ref: member for member in group.members}
            if source not in members:
                raise NotFound(f"{source.world}/{source.entry} gehört nicht zur Gruppe")
            if targets is None:
                chosen = [
                    m.ref
                    for m in group.members
                    if m.ref != source
                    and not m.own
                    and self._entries.find_entry_path(m.ref.world, m.ref.entry) is not None
                ]
            else:
                chosen = _distinct(targets)
                if source in chosen:
                    raise InvalidInput("Der Eintrag kann sich nicht selbst übernehmen")
        return self.apply(
            group_id,
            [source, *chosen],
            name=entry.name,
            aliases=entry.aliases,
            category=entry.category,
            body=entry.body,
        )

    def copy_targets(self, source: EntryRef) -> list[CopyTarget]:
        """The other worlds (not archived) and what a copy of the entry would do there.

        Raises:
            NotFound: The entry does not exist.
            InvalidInput: The file is broken.
        """
        entry = self._entries.get_entry(source.world, source.entry)
        groups, _ = self._read()
        group_of = {member.ref: group.id for group in groups for member in group.members}
        own = group_of.get(source)
        labels = {_label(text) for text in (entry.name, *entry.aliases)}
        result = []
        for world in self._worlds.list_worlds():
            if world.archived or world.id == source.world:
                continue
            in_group = next(
                (
                    ref
                    for ref, group in group_of.items()
                    if own is not None and group == own and ref.world == world.id
                ),
                None,
            )
            if in_group is not None:
                linked = self._entries.find_entry_path(world.id, in_group.entry)
                name = (
                    None
                    if linked is None
                    else self._entries.get_entry(world.id, in_group.entry).name
                )
                result.append(CopyTarget(world.id, world.name, "verknuepft", in_group.entry, name))
                continue
            match = _match(self._entries.list_entries(world.id), labels)
            if match is None:
                result.append(CopyTarget(world.id, world.name, "neu", None, None))
            elif EntryRef(world.id, match.id) in group_of:
                result.append(
                    CopyTarget(world.id, world.name, "andere_gruppe", match.id, match.name)
                )
            else:
                result.append(CopyTarget(world.id, world.name, "ersetzt", match.id, match.name))
        return sorted(result, key=lambda target: target.world_name.casefold())

    def copy(self, source: EntryRef, worlds: Sequence[str]) -> tuple[LinkGroup, list[EntryRef]]:
        """Copy the entry into the worlds and link the copies with it: a new entry where
        there is none of the same name or alias, else that one is replaced. Returns the group
        and the entries that were newly created (for copying images).

        Raises:
            NotFound: The entry or a world does not exist.
            InvalidInput: No world, the entry's own world, a world whose matching entry is in
                another group, an archived world, too many entries, or the file is broken.
        """
        wanted = list(dict.fromkeys(checked_identifier(world) for world in worlds))
        if not wanted:
            raise InvalidInput("Keine Welt gewählt")
        targets = {target.world: target for target in self.copy_targets(source)}
        entry = self._entries.get_entry(source.world, source.entry)
        refs: list[EntryRef] = []
        created: list[EntryRef] = []
        for world in wanted:
            target = targets.get(world)
            if target is None:
                self._worlds.get_world(world)
                raise InvalidInput(f"In die Welt {world} kann nicht kopiert werden")
            if target.state == "andere_gruppe":
                raise InvalidInput(
                    f"„{target.name}“ in {target.world_name} gehört schon zu einer anderen Gruppe"
                )
            if target.state == "neu":
                made = self._entries.create_entry(
                    world, entry.category, entry.name, aliases=entry.aliases, body=entry.body
                )
                created.append(EntryRef(world, made.id))
                refs.append(EntryRef(world, made.id))
            else:
                refs.append(EntryRef(world, target.entry or ""))
        group = self.link([source, *refs])
        return self.take_over(group.id, source, refs), created

    def apply(
        self,
        group_id: str,
        refs: Sequence[EntryRef],
        *,
        name: str,
        aliases: Sequence[str],
        category: Category,
        body: str,
    ) -> LinkGroup:
        """Bring the chosen entries of a group in line: the same name, aliases, category and
        text in each of their worlds; identifiers, images and maps stay. Each counts as
        ``gleich`` afterwards; entries of the group not chosen keep their state.

        Raises:
            NotFound: No such group, an entry is not in it, or it no longer exists.
            InvalidInput: No entry, an empty name, a name that is also an alias, or the file
                is broken.
        """
        wanted = _distinct(refs)
        if not wanted:
            raise InvalidInput("Keine Einträge gewählt")
        with self._lock:
            groups, apart = self._read()
            group = _find(groups, group_id)
            members = {member.ref for member in group.members}
            for ref in wanted:
                if ref not in members:
                    raise NotFound(f"{ref.world}/{ref.entry} gehört nicht zur Gruppe")
                self._entries.existing_path(ref.world, ref.entry)
            stands = {}
            for ref in wanted:
                updated = self._entries.update_entry(
                    ref.world,
                    ref.entry,
                    category=category,
                    name=name,
                    aliases=[alias for alias in aliases if _label(alias) != _label(name)],
                    body=body,
                )
                stands[ref] = fingerprint(updated)
            changed = _Group(
                group.id,
                tuple(
                    _Member(m.ref, stands[m.ref]) if m.ref in stands else m for m in group.members
                ),
                next(iter(stands.values())),
            )
            self._write([changed if g.id == group_id else g for g in groups], apart)
        return self._shown(changed, self._world_names())

    def forget_entry(self, world_id: str, entry_id: str) -> None:
        """Take a deleted entry out of its group and its pairs.

        Raises:
            InvalidInput: The file is broken.
        """
        self._forget(lambda ref: ref == EntryRef(world_id, entry_id))

    def forget_world(self, world_id: str) -> None:
        """Take every entry of a deleted world out of its group and its pairs.

        Raises:
            InvalidInput: The file is broken.
        """
        self._forget(lambda ref: ref.world == world_id)

    # --- internals --------------------------------------------------------------------------

    def _forget(self, gone: Any) -> None:
        with self._lock:
            groups, apart = self._read()
            kept = []
            for group in groups:
                members = tuple(m for m in group.members if not gone(m.ref))
                if len(members) >= MIN_MEMBERS:
                    kept.append(replace(group, members=members))
            pairs = {pair for pair in apart if not any(gone(ref) for ref in pair)}
            if kept != groups or pairs != apart:
                self._write(kept, pairs)

    def _shown(self, group: _Group, names: Mapping[str, tuple[str, bool]]) -> LinkGroup:
        present: dict[EntryRef, CanonEntry] = {}
        for member in group.members:
            try:
                present[member.ref] = self._entries.get_entry(member.ref.world, member.ref.entry)
            except NotFound:
                continue
        now = {ref: fingerprint(entry) for ref, entry in present.items()}
        states = _states(group.members, now, group.latest)
        entries = []
        for member in group.members:
            world_name, archived = names.get(member.ref.world, (member.ref.world, False))
            found = present.get(member.ref)
            entries.append(
                LinkedEntry(
                    member.ref.world,
                    world_name,
                    member.ref.entry,
                    member.ref.entry if found is None else found.name,
                    None if found is None else found.category,
                    states[member.ref],
                    archived,
                )
            )
        lead = next((e for e in entries if e.state != "fehlt"), entries[0])
        return LinkGroup(
            group.id,
            lead.name,
            lead.category,
            tuple(entries),
            any(entry.state in _DIFFERING for entry in entries),
        )

    def _world_names(self) -> dict[str, tuple[str, bool]]:
        return {world.id: (world.name, world.archived) for world in self._worlds.list_worlds()}

    def _read(self) -> tuple[list[_Group], set[frozenset[EntryRef]]]:
        try:
            header: Mapping[str, Any] = self._store.read(PATH).header
        except NotFound:
            return [], set()
        raw_groups = header.get("gruppen", [])
        raw_apart = header.get("getrennt", [])
        if not isinstance(raw_groups, list) or not isinstance(raw_apart, list):
            raise InvalidInput(f"{PATH}: Felder 'gruppen' und 'getrennt' müssen Listen sein")
        groups = [_group(item) for item in raw_groups]
        if len({group.id for group in groups}) != len(groups):
            raise InvalidInput(f"{PATH}: Eine Kennung steht doppelt")
        return groups, {_pair(item) for item in raw_apart}

    def _write(self, groups: Sequence[_Group], apart: Iterable[frozenset[EntryRef]]) -> None:
        pairs: list[HeaderValue] = [
            list(names)
            for names in sorted(
                sorted(f"{ref.world}/{ref.entry}" for ref in pair) for pair in apart
            )
        ]
        stored: list[HeaderValue] = [_group_mapping(group) for group in groups]
        self._store.write(PATH, {"gruppen": stored, "getrennt": pairs}, "")


def _group_mapping(group: _Group) -> HeaderValue:
    mapping: dict[str, HeaderValue] = {
        "kennung": group.id,
        "eintraege": [_member_mapping(member) for member in group.members],
    }
    if group.latest is not None:
        mapping["stand"] = group.latest
    return mapping


def _member_mapping(member: _Member) -> HeaderValue:
    mapping: dict[str, HeaderValue] = {"welt": member.ref.world, "eintrag": member.ref.entry}
    if member.stand is not None:
        mapping["stand"] = member.stand
    if member.own:
        mapping["eigen"] = True
    return mapping


_DIFFERING: Final = frozenset({"neu", "alt", "verschieden", "offen"})


def _states(
    members: Sequence[_Member], now: Mapping[EntryRef, str], latest: str | None
) -> dict[EntryRef, State]:
    """The state of each member from its stand, its fingerprint now and the content last
    written into the group (ADR-132)."""
    states: dict[EntryRef, State] = {}
    active = []
    for member in members:
        if member.ref not in now:
            states[member.ref] = "fehlt"
        elif member.own:
            states[member.ref] = "eigen"
        else:
            active.append(member)
    if len({now[member.ref] for member in active}) <= 1:
        states.update({member.ref: "gleich" for member in active})
        return states
    changed = [m for m in active if m.stand is not None and now[m.ref] != m.stand]
    if changed:
        newest = {now[m.ref] for m in changed}
        for member in active:
            if member in changed:
                states[member.ref] = "neu" if len(newest) == 1 else "verschieden"
            elif len(newest) == 1 and now[member.ref] in newest:
                states[member.ref] = "neu"
            else:
                states[member.ref] = "alt"
        return states
    current = latest if any(now[m.ref] == latest for m in active) else None
    for member in active:
        if current is not None and now[member.ref] == current:
            states[member.ref] = "neu"
        elif member.stand is None:
            states[member.ref] = "offen"
        else:
            states[member.ref] = "alt" if current is not None else "verschieden"
    return states


def _match(entries: Sequence[CanonEntry], labels: set[str]) -> CanonEntry | None:
    """The first entry whose name or one of whose aliases is among ``labels``."""
    for entry in entries:
        if labels & {_label(text) for text in (entry.name, *entry.aliases)}:
            return entry
    return None


def _group(item: object) -> _Group:
    if not isinstance(item, dict):
        raise InvalidInput(f"{PATH}: Eine Gruppe muss ein Eintrag mit Feldern sein")
    group_id = item.get("kennung")
    members = item.get("eintraege")
    if not isinstance(group_id, str) or not _ID.fullmatch(group_id):
        raise InvalidInput(f"{PATH}: Ungültige Kennung einer Gruppe")
    if not isinstance(members, list):
        raise InvalidInput(f"{PATH}: 'eintraege' muss eine Liste sein")
    latest = item.get("stand")
    if latest is not None and (not isinstance(latest, str) or not _STAND.fullmatch(latest)):
        raise InvalidInput(f"{PATH}: Ungültiger Stand der Gruppe {group_id}")
    group = _Group(group_id, tuple(_member(member) for member in members), latest)
    _check_members(group.members)
    return group


def _member(item: object) -> _Member:
    if not isinstance(item, dict):
        raise InvalidInput(f"{PATH}: Ein Eintrag einer Gruppe braucht 'welt' und 'eintrag'")
    world, entry, stand = item.get("welt"), item.get("eintrag"), item.get("stand")
    own = item.get("eigen", False)
    if not isinstance(own, bool):
        raise InvalidInput(f"{PATH}: 'eigen' muss wahr oder falsch sein bei {world}/{entry}")
    if not isinstance(world, str) or not isinstance(entry, str):
        raise InvalidInput(f"{PATH}: Ein Eintrag einer Gruppe braucht 'welt' und 'eintrag'")
    if stand is not None and (not isinstance(stand, str) or not _STAND.fullmatch(stand)):
        raise InvalidInput(f"{PATH}: Ungültiger Stand bei {world}/{entry}")
    return _Member(_ref(world, entry), stand, own)


def _pair(item: object) -> frozenset[EntryRef]:
    if not isinstance(item, list) or len(item) != 2:
        raise InvalidInput(f"{PATH}: 'getrennt' braucht Paare aus zwei Einträgen")
    refs = []
    for text in item:
        if not isinstance(text, str) or text.count("/") != 1:
            raise InvalidInput(f"{PATH}: Ein Paar nennt Einträge als 'welt/eintrag'")
        world, entry = text.split("/")
        refs.append(_ref(world, entry))
    if refs[0] == refs[1]:
        raise InvalidInput(f"{PATH}: Ein Paar nennt zweimal denselben Eintrag")
    return frozenset(refs)


def _check_members(members: Sequence[_Member]) -> None:
    if len(members) > MAX_MEMBERS:
        raise InvalidInput(f"Höchstens {MAX_MEMBERS} Einträge je Gruppe")
    if len(members) < MIN_MEMBERS:
        raise InvalidInput(f"{PATH}: Eine Gruppe braucht mindestens zwei Einträge")
    worlds = [member.ref.world for member in members]
    if len(set(worlds)) != len(worlds):
        raise InvalidInput("Je Welt kann nur ein Eintrag zur Gruppe gehören")


def _distinct(refs: Sequence[EntryRef]) -> list[EntryRef]:
    result: list[EntryRef] = []
    for ref in refs:
        checked = _ref(ref.world, ref.entry)
        if checked not in result:
            result.append(checked)
    return result


def _pairs(refs: Sequence[EntryRef]) -> list[tuple[EntryRef, EntryRef]]:
    return [(a, b) for index, a in enumerate(refs) for b in refs[index + 1 :]]


def _ref(world: str, entry: str) -> EntryRef:
    return EntryRef(checked_identifier(world), checked_identifier(entry))


def _find(groups: Sequence[_Group], group_id: str) -> _Group:
    for group in groups:
        if group.id == group_id:
            return group
    raise NotFound(f"Gruppe {group_id}")


def _new_id(taken: set[str]) -> str:
    while True:
        candidate = secrets.token_hex(4)
        if candidate not in taken:
            return candidate


def _label(text: str) -> str:
    return " ".join(text.split()).casefold()
