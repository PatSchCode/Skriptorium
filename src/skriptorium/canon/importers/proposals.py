"""Group proposals of several AI answers before they are merged (step 11.19, ADR-130).

The AI reads a chat section by section; each answer holds proposals in the import format.
This module finds, without the AI, which proposals mean the same entry, and which belong to an
entry already in the canon:

1. Two proposals belong together if a name or alias of one equals a name or alias of the other
   (case and spacing ignored); this is transitive.
2. A proposal belongs to an existing entry if its name yields the entry's identifier or equals
   its name or one of its aliases; failing that, if one of its aliases does. Names win over
   aliases, and two existing entries are never put together: a group that would join two of
   them stays with the one its first proposal names.
3. A group of one new proposal is ready; any other group is merged by the AI, with the text of
   the existing entry as the first version.
"""

from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from typing import Final

from skriptorium.canon.categories import Category
from skriptorium.canon.importers.markdown import ParsedEntry, parse_markdown
from skriptorium.canon.models import CanonEntry
from skriptorium.storage import InvalidInput, slugify

# Group headings of the import format, as the world builder writes them (ADR-064).
GROUP_NAMES: Final[dict[Category, str]] = {
    "figur": "Figuren",
    "ort": "Orte",
    "gegenstand": "Gegenstände",
    "zeitlinie": "Zeitlinie",
    "regel": "Regeln",
    "kultur": "Kultur",
}
# Heading for proposals the AI gave no category.
_WITHOUT_GROUP: Final = "Ohne Kategorie"


@dataclass(frozen=True)
class ProposalGroup:
    """Versions of one entry to merge: name, category, the existing entry's identifier (if
    any), and each version as import Markdown of one entry, the existing one first."""

    name: str
    category: Category | None
    existing: str | None
    versions: tuple[str, ...]


@dataclass(frozen=True)
class GroupedProposals:
    """New entries found once (ready for the preview) and the groups to merge."""

    ready: str
    groups: tuple[ProposalGroup, ...]


def entry_markdown(name: str, aliases: Iterable[str], body: str) -> str:
    """One entry in the import format, without group heading."""
    alias_list = [alias for alias in aliases if alias]
    lines = [f"## {name}"]
    if alias_list:
        lines.append(f"Aliasse: {', '.join(alias_list)}")
    text = "\n".join(lines)
    return f"{text}\n\n{body.strip()}\n" if body.strip() else f"{text}\n"


def material_markdown(entries: Sequence[tuple[Category | None, str]]) -> str:
    """Entries given as ``(category, entry Markdown)`` under their group headings."""
    order: list[Category | None] = [*GROUP_NAMES, None]
    parts: list[str] = []
    for category in order:
        texts = [text.strip() for kind, text in entries if kind == category]
        if texts:
            heading = GROUP_NAMES[category] if category is not None else _WITHOUT_GROUP
            parts.append(f"# {heading}\n\n" + "\n\n".join(texts))
    return "\n\n".join(parts) + ("\n" if parts else "")


def group_proposals(proposals: Sequence[str], existing: Sequence[CanonEntry]) -> GroupedProposals:
    """Group the entries of all ``proposals`` (import Markdown) by name and alias."""
    found: list[ParsedEntry] = [
        entry
        for text in proposals
        for entry in parse_markdown(text).entries
        if _identifier(entry.name) is not None
    ]
    by_id = {entry.id: entry for entry in existing}
    by_name = {_label(entry.name): entry for entry in existing}
    by_alias: dict[str, CanonEntry] = {}
    for entry in existing:
        for alias in entry.aliases:
            by_alias.setdefault(_label(alias), entry)

    # Rule 1: proposals that share a label, joined with union-find.
    parent = list(range(len(found)))

    def root(index: int) -> int:
        while parent[index] != index:
            parent[index] = parent[parent[index]]
            index = parent[index]
        return index

    owner: dict[str, int] = {}
    for index, proposal in enumerate(found):
        for label in _labels(proposal):
            if label in owner:
                parent[root(index)] = root(owner[label])
            else:
                owner[label] = index
    members: dict[int, list[int]] = {}
    for index in range(len(found)):
        members.setdefault(root(index), []).append(index)

    # Rule 2: the existing entry of a group, decided by its first proposal that names one.
    ready: list[tuple[Category | None, str]] = []
    groups: list[ProposalGroup] = []
    for indices in members.values():
        entries = [found[index] for index in indices]
        match = _existing_for(entries, by_id, by_name, by_alias)
        versions = [entry_markdown(e.name, e.aliases, e.body) for e in entries]
        first = entries[0]
        category = next((e.category for e in entries if e.category is not None), None)
        if match is None and len(entries) == 1:
            ready.append((category, versions[0]))
            continue
        if match is not None:
            versions.insert(0, entry_markdown(match.name, match.aliases, match.body))
            groups.append(ProposalGroup(match.name, match.category, match.id, tuple(versions)))
        else:
            groups.append(ProposalGroup(first.name, category, None, tuple(versions)))
    return GroupedProposals(material_markdown(ready), tuple(groups))


def _existing_for(
    entries: Sequence[ParsedEntry],
    by_id: dict[str, CanonEntry],
    by_name: dict[str, CanonEntry],
    by_alias: dict[str, CanonEntry],
) -> CanonEntry | None:
    """The existing entry the group belongs to: by name first, then by alias (rule 2)."""
    for entry in entries:
        identifier = _identifier(entry.name)
        if identifier is not None and identifier in by_id:
            return by_id[identifier]
        for label in _labels(entry):
            if label in by_name:
                return by_name[label]
    for entry in entries:
        for label in _labels(entry):
            if label in by_alias:
                return by_alias[label]
    return None


def _labels(entry: ParsedEntry) -> list[str]:
    return [label for label in (_label(entry.name), *map(_label, entry.aliases)) if label]


def _label(text: str) -> str:
    return " ".join(text.split()).casefold()


def _identifier(name: str) -> str | None:
    try:
        return slugify(name)
    except InvalidInput:
        return None
