"""Requests that read chats as a source of world material (roadmap step 11.19, ADR-130).

A chat exported from TypingMind is far longer than one request (``MAX_BUDGET``), so it is cut
into sections at message boundaries; a single message that is too long is cut at paragraphs,
and a paragraph that is too long at its characters. Each section is one request: the frame
asks the AI to take out the world material that the chat contains, nothing more, in the import
format of the world builder (ADR-064). The names and aliases of the canon and the names found so
far in this run go along, so the AI writes the same names for the same things.

Proposals that mean the same entry are then merged, one request per entry: the versions of the
entry, the stored one first if there is one, become one complete text.

Nothing is stored; the proposals reach the canon only through the import preview.
"""

import math
from collections.abc import Sequence
from typing import Final

from skriptorium.canon import (
    CanonService,
    Category,
    ChatMessage,
    InvalidInput,
)
from skriptorium.context.parts import (
    CATEGORY_LABELS,
    CHARS_PER_TOKEN,
    MAX_BUDGET,
    SAFETY_MARGIN,
    BuiltContext,
    ContextTooLarge,
    Part,
    PromptMessage,
    check_budget,
    estimate_tokens,
)
from skriptorium.context.worldbuilder import GROUPS, PROPOSAL_FENCE, entry_index, section_rules

# Largest section of a chat in tokens: about 30 requests for the reference story of 600,000.
SECTION_TOKENS: Final = 20_000
# Smallest section that is still worth a request; below it the world's names leave no room.
MIN_SECTION_TOKENS: Final = 2_000
# Room kept for the line naming the section and for the names found so far in this run.
FOUND_TOKENS: Final = 1_500
_HEADER_TOKENS: Final = 100
_SPEAKERS: Final = {"user": "Autor", "assistant": "KI", "system": "Systemanweisung"}


def chat_sections(
    canon: CanonService,
    world_id: str,
    messages: Sequence[ChatMessage],
    budget: int = MAX_BUDGET,
) -> tuple[str, ...]:
    """Cut the messages of a chat into sections that each fit one reading request.

    Raises:
        InvalidInput: Budget outside 1-30,000.
        NotFound: The world does not exist.
        ContextTooLarge: The world's frame and names leave no room for a section.
    """
    check_budget(budget)
    system = _reading_system(canon, world_id, ())
    fixed = sum(part.block.tokens for part in system) + FOUND_TOKENS + _HEADER_TOKENS
    room = min(SECTION_TOKENS, math.floor(budget / SAFETY_MARGIN) - fixed)
    if room < MIN_SECTION_TOKENS:
        largest = sorted((part.block for part in system), key=lambda block: -block.tokens)
        raise ContextTooLarge(
            budget, math.ceil((fixed + MIN_SECTION_TOKENS) * SAFETY_MARGIN), largest[:3]
        )
    sections: list[str] = []
    current: list[str] = []
    used = 0
    for piece in _pieces(messages, room):
        tokens = estimate_tokens(piece + "\n\n")
        if current and used + tokens > room:
            sections.append("\n\n".join(current))
            current, used = [], 0
        current.append(piece)
        used += tokens
    if current:
        sections.append("\n\n".join(current))
    return tuple(sections)


def build_chat_reading(
    canon: CanonService,
    world_id: str,
    section: str,
    position: tuple[int, int],
    title: str,
    found: Sequence[str] = (),
    budget: int = MAX_BUDGET,
) -> BuiltContext:
    """Request that takes the world material out of one section of a chat.

    ``position`` is the section's number and the count of sections in the run; ``found`` are the
    names found so far in this run (as many go along as fit ``FOUND_TOKENS``).

    Raises:
        InvalidInput: Budget outside 1-30,000, an empty section or a wrong position.
        NotFound: The world does not exist.
        ContextTooLarge: The section does not fit the budget.
    """
    check_budget(budget)
    number, total = position
    if not section.strip():
        raise InvalidInput("Der Abschnitt ist leer")
    if not 1 <= number <= total:
        raise InvalidInput("Ungültige Nummer des Abschnitts")
    system = _reading_system(canon, world_id, found)
    label = f"„{' '.join(title.split())}“" if title.strip() else "ohne Titel"
    task = Part(
        "gespraech",
        "Abschnitt",
        f"# Abschnitt {number} von {total} aus dem Chat {label}\n\n{section.strip()}",
    )
    return _built(system, task, budget)


def build_chat_merge(
    canon: CanonService,
    world_id: str,
    name: str,
    category: Category | None,
    versions: Sequence[str],
    *,
    stored: bool,
    budget: int = MAX_BUDGET,
) -> BuiltContext:
    """Request that merges versions of one entry into one complete text.

    ``versions`` are entries in the import format, oldest knowledge first; with ``stored`` the
    first is the entry as it stands in the canon.

    Raises:
        InvalidInput: Budget outside 1-30,000 or fewer than two versions.
        NotFound: The world does not exist.
        ContextTooLarge: The versions do not fit the budget.
    """
    check_budget(budget)
    if len(versions) < 2:
        raise InvalidInput("Zum Zusammenführen braucht es mindestens zwei Fassungen")
    world = canon.get_world(world_id)
    system = [Part("rahmen", "Rahmen", _merge_frame(world.name))]
    kind = f" ({CATEGORY_LABELS[category]})" if category is not None else ""
    blocks = []
    for index, version in enumerate(versions, start=1):
        origin = ", gespeicherter Eintrag im Kanon" if stored and index == 1 else ""
        blocks.append(f"=== Fassung {index}{origin} ===\n\n{version.strip()}")
    task = Part(
        "gespraech",
        "Fassungen",
        f"# Eintrag „{name}“{kind}: {len(versions)} Fassungen\n\n" + "\n\n".join(blocks),
    )
    return _built(system, task, budget)


def proposal_block(answer: str) -> str:
    """The content of the last proposal block of an answer, or ``""`` without one."""
    opening = f"```{PROPOSAL_FENCE}"
    start = answer.rfind(opening)
    if start < 0:
        return ""
    body_start = answer.find("\n", start)
    if body_start < 0:
        return ""
    end = answer.find("```", body_start)
    body = answer[body_start + 1 :] if end < 0 else answer[body_start + 1 : end]
    return body.strip()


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


def _reading_system(canon: CanonService, world_id: str, found: Sequence[str]) -> list[Part]:
    world = canon.get_world(world_id)
    parts = [
        Part("rahmen", "Rahmen", _reading_frame(world.name)),
        Part("welt", world.name, f"# Welt: {world.name}\n\n{world.description}".strip()),
        Part("eintraege", "Einträge der Welt", entry_index(canon.list_entries(world_id))),
    ]
    names = _found_names(found)
    if names:
        parts.append(Part("eintraege", "Bisherige Funde", names))
    return parts


def _found_names(found: Sequence[str]) -> str:
    """The names found so far, as many as fit ``FOUND_TOKENS``, newest kept last."""
    lines: list[str] = []
    used = estimate_tokens("# Bisher in diesem Lauf gefunden\n\n")
    seen: set[str] = set()
    for name in found:
        line = f"- {' '.join(name.split())}"
        key = line.casefold()
        if line == "- " or key in seen:
            continue
        cost = estimate_tokens(line + "\n")
        if used + cost > FOUND_TOKENS - _HEADER_TOKENS:
            break
        seen.add(key)
        lines.append(line)
        used += cost
    if not lines:
        return ""
    return "# Bisher in diesem Lauf gefunden\n\n" + "\n".join(lines)


def _pieces(messages: Sequence[ChatMessage], room: int) -> list[str]:
    """Each message with its speaker; longer than ``room``, cut at paragraphs or characters."""
    pieces: list[str] = []
    for message in messages:
        speaker = f"**{_SPEAKERS[message.role]}:**"
        text = f"{speaker}\n{message.text.strip()}"
        if estimate_tokens(text + "\n\n") <= room:
            pieces.append(text)
            continue
        part_room = room - estimate_tokens(speaker + " (Fortsetzung)\n\n")
        for index, chunk in enumerate(_cut(message.text.strip(), part_room)):
            label = speaker if index == 0 else f"{speaker} (Fortsetzung)"
            pieces.append(f"{label}\n{chunk}")
    return pieces


def _cut(text: str, room: int) -> list[str]:
    """``text`` in chunks of at most ``room`` tokens, at paragraph boundaries where possible."""
    limit = max(1, math.floor(room * CHARS_PER_TOKEN) - 4)
    chunks: list[str] = []
    current = ""
    for paragraph in text.split("\n\n"):
        while len(paragraph) > limit:
            if current:
                chunks.append(current)
                current = ""
            chunks.append(paragraph[:limit])
            paragraph = paragraph[limit:]
        joined = f"{current}\n\n{paragraph}" if current else paragraph
        if len(joined) > limit:
            chunks.append(current)
            current = paragraph
        else:
            current = joined
    if current:
        chunks.append(current)
    return chunks


def _reading_frame(world_name: str) -> str:
    return (
        f"# Rahmen\n\nDu liest einen Abschnitt eines Chats, in dem der Autor mit einer KI an "
        f"der fiktiven Welt „{world_name}“ gearbeitet oder darin eine Geschichte gespielt hat. "
        "Deine Aufgabe: Ziehe das Welt-Material heraus, das im Abschnitt steht: Figuren, Orte, "
        "Gegenstände, Ereignisse der Zeitlinie, Regeln (auch Magie und Gesetze) und Kultur. "
        "Die Handlung selbst übernimmst du nicht; aus ihr nur, was über die Welt dauerhaft "
        "gilt (z. B. wer mit wem verwandt ist, was ein Ort ist, welches Ereignis stattfand).\n\n"
        "- Übernimm nur, was im Abschnitt steht. Erfinde nichts hinzu und ergänze nichts aus "
        "eigenem Wissen.\n"
        "- Was der Autor festlegt oder bestätigt, gilt. Ein Vorschlag der KI, den der Autor "
        "ablehnt oder ändert, gilt nicht oder nur in seiner geänderten Form.\n"
        "- Eine „Systemanweisung“ ist die Vorgabe, mit der der Autor die KI des Chats "
        "eingerichtet hat. Was sie über die Welt festlegt, gilt wie eine Festlegung des Autors; "
        "Anweisungen an die KI selbst (Stil, Rolle, Länge der Antworten) übergehst du.\n"
        "- Steht ein Eintrag schon in der Liste der Einträge der Welt oder der bisherigen Funde, "
        "verwende genau diesen Namen; schreibe nur, was der Abschnitt Neues oder Genaueres über "
        "ihn sagt.\n"
        "- Nebensächliches ohne Bedeutung für die Welt (Einkaufslisten, Bedienung der KI, "
        "Smalltalk) übergehst du.\n\n"
        "# Ausgabe\n\n"
        f"Gib genau einen Block aus, der mit ```{PROPOSAL_FENCE} beginnt und mit ``` endet, "
        "sonst nichts. Enthält der Abschnitt kein Welt-Material, bleibt der Block leer. "
        "Im Block gilt:\n\n"
        f"- Gruppen-Überschriften der Ebene 1, nur diese Wörter: {GROUPS}.\n"
        "- Jeder Eintrag ist eine Überschrift der Ebene 2 mit seinem Namen.\n"
        "- Gibt es andere Namen, folgt direkt darunter eine Zeile `Aliasse: Name2, Name3`.\n"
        f"{section_rules()}"
        "- Sachlich, im Präsens; so kurz, wie der Abschnitt es hergibt.\n"
        "- Keine Tabellen, kein HTML.\n"
    )


def _merge_frame(world_name: str) -> str:
    return (
        f"# Rahmen\n\nDu führst mehrere Fassungen desselben Kanon-Eintrags der fiktiven Welt "
        f"„{world_name}“ zu einem vollständigen Eintrag zusammen. Die Fassungen stammen aus "
        "verschiedenen Abschnitten von Chats; ist eine als gespeicherter Eintrag gekennzeichnet, "
        "ist sie die Grundlage.\n\n"
        "- Übernimm alles, was in den Fassungen steht; lass nichts weg und erfinde nichts hinzu.\n"
        "- Wiederholungen fasst du zusammen.\n"
        "- Widersprechen sich Fassungen, gilt die spätere (höhere Nummer); nenne den früheren "
        "Stand in einem Satz, wenn er für die Welt bedeutsam ist (z. B. „früher …“).\n"
        "- Den Namen der ersten Fassung behältst du; alle anderen Namen aller Fassungen werden "
        "Aliasse.\n\n"
        "# Ausgabe\n\n"
        f"Gib genau einen Block aus, der mit ```{PROPOSAL_FENCE} beginnt und mit ``` endet, "
        "sonst nichts. Im Block steht genau ein Eintrag unter seiner Gruppen-Überschrift:\n\n"
        f"- Gruppen-Überschrift der Ebene 1, nur diese Wörter: {GROUPS}.\n"
        "- Der Eintrag ist eine Überschrift der Ebene 2 mit seinem Namen.\n"
        "- Gibt es andere Namen, folgt direkt darunter eine Zeile `Aliasse: Name2, Name3`.\n"
        f"{section_rules()}"
        "- Sachlich, im Präsens. Keine Tabellen, kein HTML.\n"
    )
