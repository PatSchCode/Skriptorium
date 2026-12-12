"""Requests that carry a part of a character card over (roadmap step 12.5, ADR-138).

A card from SillyTavern or Chub is mostly English, and the author may have discarded some of
its traits. One request takes one part of the card (the chosen traits, the lorebook, the example
dialogs or one opening scene) as numbered blocks and does one or both of two jobs: translate
into German, and remove the passages that only depend on the discarded traits. The answer holds
the same blocks in the same numbering; a block that carries nothing after the removal comes back
as ``ENTFÄLLT``.

Nothing is stored; the interface builds the figure, rule and stories from the answers.
"""

import math
import re
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Final, Literal

from skriptorium.canon import InvalidInput
from skriptorium.context.parts import (
    MAX_BUDGET,
    SAFETY_MARGIN,
    BuiltContext,
    ContextTooLarge,
    Part,
    PromptMessage,
    check_budget,
)

# Fence of the answer block; its own word, so an answer of the world builder never passes.
TRANSFER_FENCE: Final = "karte"
# Text of a block that carries nothing after removing the dependent passages.
DROPPED: Final = "ENTFÄLLT"
# Characters of a discarded trait that go along as a hint; the label says the rest.
REMOVED_HINT_CHARS: Final = 300

CardPart = Literal["eigenschaften", "lorebook", "dialoge", "szene"]
_PART_TITLES: Final[dict[CardPart, str]] = {
    "eigenschaften": "Eigenschaften der Figur",
    "lorebook": "Lorebook (Hintergrund der Figur und ihrer Welt)",
    "dialoge": "Beispieldialoge",
    "szene": "Einstiegsszene",
}
_HEADER: Final = re.compile(r"^=== Block (\d+) ===[ \t]*$", re.MULTILINE)
_LABEL: Final = "Beschriftung:"


@dataclass(frozen=True)
class CardBlock:
    """One block of a card part: its label (may be empty) and its text."""

    label: str
    text: str


@dataclass(frozen=True)
class TransferredBlock:
    """One block of the answer; ``dropped``: nothing is left after the removal."""

    label: str
    text: str
    dropped: bool


def build_card_transfer(
    part: CardPart,
    figure: str,
    blocks: Sequence[CardBlock],
    *,
    translate: bool,
    removed: Sequence[str] = (),
    user_word: str = "",
    budget: int = MAX_BUDGET,
) -> BuiltContext:
    """Request that translates and/or cleans one part of a character card.

    ``removed`` are the discarded traits (label and text); without them nothing is removed.
    ``user_word`` is the word the author chose for ``{{user}}``; when translating, the model puts
    it in grammatically (inflected, verbs in the matching person) instead of the placeholder.

    Raises:
        InvalidInput: Budget outside 1-30,000, no blocks, a block without label and text, or
            nothing to do.
        ContextTooLarge: The part does not fit the budget.
    """
    check_budget(budget)
    if not blocks:
        raise InvalidInput("Der Teil hat keine Blöcke")
    # A heading of the card has a label and no text; a block with neither is empty.
    if any(not block.text.strip() and not block.label.strip() for block in blocks):
        raise InvalidInput("Ein Block ist leer")
    hints = [" ".join(text.split())[:REMOVED_HINT_CHARS] for text in removed if text.strip()]
    if not translate and not hints:
        raise InvalidInput("Weder übertragen noch Stellen entfernen: keine Anfrage nötig")
    name = " ".join(figure.split()) or "ohne Namen"
    system = Part(
        "rahmen",
        "Rahmen",
        _frame(name, translate=translate, removed=hints, user_word=" ".join(user_word.split())),
    )
    numbered = "\n\n".join(_block(number, block) for number, block in enumerate(blocks, start=1))
    task = Part(
        "gespraech",
        _PART_TITLES[part],
        f"# {_PART_TITLES[part]}: {len(blocks)} Blöcke\n\n{numbered}",
    )
    needed = system.block.tokens + task.block.tokens
    if needed > math.floor(budget / SAFETY_MARGIN):
        largest = sorted((system.block, task.block), key=lambda block: -block.tokens)
        raise ContextTooLarge(budget, math.ceil(needed * SAFETY_MARGIN), largest)
    return BuiltContext(
        messages=(PromptMessage("system", system.text), PromptMessage("user", task.text)),
        blocks=(system.block, task.block),
        estimated_tokens=math.ceil(needed * SAFETY_MARGIN),
        missing_characters=(),
    )


def transferred_blocks(answer: str) -> dict[int, TransferredBlock] | None:
    """The blocks of the answer by their number, or ``None`` without an answer block.

    A number that appears twice keeps its first block; text outside a block is ignored.
    """
    body = _fenced(answer)
    if body is None:
        return None
    found: dict[int, TransferredBlock] = {}
    headers = list(_HEADER.finditer(body))
    for index, header in enumerate(headers):
        end = headers[index + 1].start() if index + 1 < len(headers) else len(body)
        number = int(header.group(1))
        if number in found:
            continue
        found[number] = _parsed(body[header.end() : end])
    return found


def _parsed(chunk: str) -> TransferredBlock:
    text = chunk.strip()
    label = ""
    first, _, rest = text.partition("\n")
    if first.startswith(_LABEL):
        label = first[len(_LABEL) :].strip()
        text = rest.strip()
    dropped = text.strip(" .*_") == DROPPED
    return TransferredBlock(label, "" if dropped else text, dropped)


def _fenced(answer: str) -> str | None:
    opening = f"```{TRANSFER_FENCE}"
    start = answer.rfind(opening)
    if start < 0:
        return None
    body_start = answer.find("\n", start)
    if body_start < 0:
        return ""
    end = answer.find("```", body_start)
    return answer[body_start + 1 :] if end < 0 else answer[body_start + 1 : end]


def _block(number: int, block: CardBlock) -> str:
    label = " ".join(block.label.split())
    head = f"=== Block {number} ==="
    if label:
        head += f"\n{_LABEL} {label}"
    text = block.text.strip()
    return f"{head}\n{text}" if text else head


def _frame(figure: str, *, translate: bool, removed: Sequence[str], user_word: str) -> str:
    jobs: list[str] = []
    if translate:
        jobs.append(
            "- Übertrage jeden Block ins Deutsche, auch die Beschriftungen. Eigennamen von "
            "Personen, Orten und Marken bleiben, wie sie sind. Maße und Gewichte schreibst du "
            "metrisch (z. B. 1,73 m, 60 kg). Inhalt, Ton und Stil bleiben erhalten: Du kürzt "
            "nicht, fügst nichts hinzu und schwächst nichts ab. Wörtliche Rede bleibt wörtliche "
            "Rede."
        )
    if removed:
        listed = "\n".join(f"  - {hint}" for hint in removed)
        language = "" if translate else " und in seiner Sprache"
        jobs.append(
            "- Der Autor hat diese Eigenschaften der Figur verworfen:\n"
            f"{listed}\n"
            "  Entferne aus jedem Block die Stellen, die nur von diesen Eigenschaften handeln "
            "oder sie voraussetzen, und glätte die übrigen Sätze, damit der Text zusammenhängt. "
            f"Alles andere bleibt unverändert{language}. Trägt ein Block danach nichts mehr, "
            f"schreibe als seinen Text nur {DROPPED}."
        )
    return (
        f"# Rahmen\n\nDu bearbeitest einen Teil einer Figurenkarte aus SillyTavern oder Chub "
        f"für die Figur „{figure}“. Die Karte ist Material des Autors für seine eigenen "
        "Geschichten; du gibst sie wieder, wie sie ist, und bewertest sie nicht.\n\n"
        "# Aufgabe\n\n" + "\n".join(jobs) + "\n" + _placeholders(translate, user_word) + "\n\n"
        "# Ausgabe\n\n"
        f"Gib genau einen Block aus, der mit ```{TRANSFER_FENCE} beginnt und mit ``` endet, "
        "sonst nichts. Darin steht jeder Block der Eingabe in derselben Reihenfolge und mit "
        "derselben Nummer:\n\n"
        "- eine Zeile `=== Block N ===`,\n"
        f"- hat der Block eine Beschriftung, darunter eine Zeile `{_LABEL} …`,\n"
        "- darunter sein Text. Ein Block nur mit Beschriftung (eine Zwischenüberschrift der "
        "Karte) bleibt ohne Text.\n"
    )


def _placeholders(translate: bool, user_word: str) -> str:
    if not (translate and user_word):
        return (
            "- Platzhalter in doppelten geschweiften Klammern wie {{user}} bleiben unverändert "
            "stehen."
        )
    return (
        f"- Für {{{{user}}}} (das Gegenüber der Figur) setzt du „{user_word}“ ein, grammatisch "
        "passend: gebeugt (bei „du“ etwa dein, dich, dir) und mit Verben in der passenden Person. "
        "Andere Platzhalter in doppelten geschweiften Klammern bleiben unverändert stehen."
    )
