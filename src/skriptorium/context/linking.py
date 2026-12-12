"""Requests that bring linked entries of several worlds in line (roadmap step 11.20, ADR-131).

The author links entries that several worlds keep of the same figure, place or rule. Two
requests help to bring them in line:

- **Rating:** which version is the better one? The AI weighs completeness, inner consistency,
  vividness and language (length alone does not count) and proposes one as the basis, with a
  reason and a short note per version. Its answer is plain lines (``RATING_LINES``).
- **Merging:** the versions become one complete entry in the import format of the world
  builder (ADR-064). Where they contradict each other the basis wins; the contradictions are
  named after the block, not in it, so they are shown in the preview and never stored. Each
  names the sentence the entry holds and what every version says, so the author can choose per
  contradiction (step 11.30, ADR-135).

Only the entries go along, each with the name of its world; neither world description nor
rules, because the merged entry is meant for all of them. Nothing is stored here.
"""

import math
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Final

from skriptorium.canon import CanonService, EntryRef, InvalidInput, entry_markdown
from skriptorium.context.parts import (
    CATEGORY_LABELS,
    MAX_BUDGET,
    SAFETY_MARGIN,
    BuiltContext,
    ContextTooLarge,
    Part,
    PromptMessage,
    check_budget,
)
from skriptorium.context.worldbuilder import GROUPS, PROPOSAL_FENCE, section_rules

# Heading of the contradictions after the proposal block, and the lines of one contradiction
# (step 11.30, ADR-135): its topic, the sentence the entry holds, and what each version says.
CONTRADICTIONS: Final = "Widersprüche:"
CONFLICT_TOPIC: Final = "- Thema:"
CONFLICT_TAKEN: Final = "  Im Eintrag:"
RATING_LINES: Final = ("Vorschlag:", "Begründung:", "Fassung")


@dataclass(frozen=True)
class LinkVersion:
    """One entry of the group as it goes into a request."""

    ref: EntryRef
    world_name: str
    markdown: str


def link_versions(canon: CanonService, refs: Sequence[EntryRef]) -> list[LinkVersion]:
    """The chosen entries as versions, in the given order.

    Raises:
        NotFound: An entry or its world does not exist.
    """
    versions = []
    for ref in refs:
        world = canon.get_world(ref.world)
        entry = canon.get_entry(ref.world, ref.entry)
        kind = CATEGORY_LABELS[entry.category]
        text = entry_markdown(entry.name, entry.aliases, entry.body)
        versions.append(LinkVersion(ref, world.name, f"Kategorie: {kind}\n\n{text}"))
    return versions


def build_link_rating(versions: Sequence[LinkVersion], budget: int = MAX_BUDGET) -> BuiltContext:
    """Request that rates the versions and proposes the better one as the basis.

    Raises:
        InvalidInput: Budget outside 1-30,000 or fewer than two versions.
        ContextTooLarge: The versions do not fit the budget.
    """
    check_budget(budget)
    _two_at_least(versions)
    task = Part("gespraech", "Fassungen", _versions_text(versions, None))
    return _built([Part("rahmen", "Rahmen", _rating_frame(len(versions)))], task, budget)


def build_link_merge(
    versions: Sequence[LinkVersion], basis: int, budget: int = MAX_BUDGET
) -> BuiltContext:
    """Request that merges the versions into one entry; ``basis`` (0-based) wins contradictions.

    Raises:
        InvalidInput: Budget outside 1-30,000, fewer than two versions or no such basis.
        ContextTooLarge: The versions do not fit the budget.
    """
    check_budget(budget)
    _two_at_least(versions)
    if not 0 <= basis < len(versions):
        raise InvalidInput("Die Grundlage gehört nicht zu den Fassungen")
    task = Part("gespraech", "Fassungen", _versions_text(versions, basis))
    return _built([Part("rahmen", "Rahmen", _merge_frame())], task, budget)


def _two_at_least(versions: Sequence[LinkVersion]) -> None:
    if len(versions) < 2:
        raise InvalidInput("Es braucht mindestens zwei Fassungen")


def _versions_text(versions: Sequence[LinkVersion], basis: int | None) -> str:
    blocks = []
    for index, version in enumerate(versions):
        mark = ", Grundlage" if index == basis else ""
        blocks.append(
            f"=== Fassung {index + 1} (Welt „{version.world_name}“{mark}) ===\n\n"
            f"{version.markdown.strip()}"
        )
    return f"# {len(versions)} Fassungen desselben Eintrags\n\n" + "\n\n".join(blocks)


def _built(system: list[Part], task: Part, budget: int) -> BuiltContext:
    parts = [*system, task]
    needed = sum(part.block.tokens for part in parts)
    if needed > math.floor(budget / SAFETY_MARGIN):
        largest = sorted((part.block for part in parts), key=lambda block: -block.tokens)
        raise ContextTooLarge(budget, math.ceil(needed * SAFETY_MARGIN), largest[:3])
    messages = (
        PromptMessage("system", "\n\n".join(part.text for part in system)),
        PromptMessage("user", task.text),
    )
    return BuiltContext(
        messages=messages,
        blocks=tuple(part.block for part in parts),
        estimated_tokens=math.ceil(needed * SAFETY_MARGIN),
        missing_characters=(),
    )


def _rating_frame(count: int) -> str:
    notes = "\n".join(f"Fassung {number}: <kurze Wertung>" for number in range(1, count + 1))
    return (
        "# Rahmen\n\nEin Autor führt dieselbe Figur, denselben Ort oder dieselbe Regel in "
        "mehreren fiktiven Welten als getrennte Kanon-Einträge. Du vergleichst die Fassungen "
        "und schlägst die qualitativ bessere als Grundlage für einen gemeinsamen Eintrag vor.\n\n"
        "- Maßstab: Vollständigkeit (die Abschnitte der Kategorie sind ausgeführt), innere "
        "Stimmigkeit (keine Widersprüche im Eintrag), Anschaulichkeit und Sprache.\n"
        "- Länge allein ist kein Vorzug; Wiederholungen und Füllsätze sind ein Nachteil.\n"
        "- Bewerte nur, was dasteht; erfinde nichts und schreibe den Eintrag nicht neu.\n\n"
        "# Ausgabe\n\n"
        "Genau diese Zeilen, sonst nichts:\n\n"
        "Vorschlag: <Nummer der besseren Fassung>\n"
        "Begründung: <ein bis zwei Sätze>\n"
        f"{notes}\n"
    )


def _merge_frame() -> str:
    return (
        "# Rahmen\n\nEin Autor führt dieselbe Figur, denselben Ort oder dieselbe Regel in "
        "mehreren fiktiven Welten als getrennte Kanon-Einträge. Du führst die Fassungen zu "
        "einem vollständigen Eintrag zusammen, der in allen diesen Welten gelten soll. Die als "
        "Grundlage gekennzeichnete Fassung ist der Ausgangspunkt.\n\n"
        "- Übernimm alles, was in den Fassungen steht; lass nichts weg und erfinde nichts hinzu.\n"
        "- Wiederholungen fasst du zusammen.\n"
        "- Widersprechen sich Fassungen, gilt die Grundlage. Den Widerspruch schreibst du nicht "
        "in den Eintrag, sondern nennst ihn nach dem Block (siehe Ausgabe).\n"
        "- Den Namen der Grundlage behältst du; alle anderen Namen und Aliasse aller Fassungen "
        "werden Aliasse.\n"
        "- Die Kategorie der Grundlage bestimmt die Gruppen-Überschrift.\n\n"
        "# Ausgabe\n\n"
        f"Zuerst genau ein Block, der mit ```{PROPOSAL_FENCE} beginnt und mit ``` endet. Im "
        "Block steht genau ein Eintrag unter seiner Gruppen-Überschrift:\n\n"
        f"- Gruppen-Überschrift der Ebene 1, nur diese Wörter: {GROUPS}.\n"
        "- Der Eintrag ist eine Überschrift der Ebene 2 mit seinem Namen.\n"
        "- Gibt es andere Namen, folgt direkt darunter eine Zeile `Aliasse: Name2, Name3`.\n"
        f"{section_rules()}"
        "- Sachlich, im Präsens. Keine Tabellen, kein HTML.\n\n"
        f"Danach, nur wenn sich Fassungen widersprechen, eine Zeile `{CONTRADICTIONS}` und "
        "darunter je Widerspruch diese Zeilen, damit der Autor ihn selbst entscheiden kann:\n\n"
        f"{CONFLICT_TOPIC} <worum es geht, wenige Wörter>\n"
        f"{CONFLICT_TAKEN} <der Satz, wörtlich und vollständig so, wie er im Eintrag steht>\n"
        "  Fassung <Nummer>: <was diese Fassung dazu sagt, als ganzer Satz, der an derselben "
        "Stelle im Eintrag stehen könnte>\n\n"
        "- Je Fassung, die etwas dazu sagt, eine Zeile `Fassung <Nummer>:`, auch für die "
        "Grundlage; Fassungen, die nichts dazu sagen, lässt du weg.\n"
        f"- Hast du nichts übernommen, schreibst du hinter `{CONFLICT_TAKEN.strip()}` nichts.\n"
        "Gibt es keinen Widerspruch, endet die Antwort mit dem Block.\n"
    )
