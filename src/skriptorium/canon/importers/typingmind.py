"""Chats exported from TypingMind, read as a source of world material (step 11.19, ADR-130).

The export is one JSON file (checked on 2026-12-09 at a real export of the owner): an object
``{"data": {"chats": [...]}}``; also read are ``{"chats": [...]}``, a list of chats and a single
chat. A chat carries ``chatID``, ``chatTitle``, ``createdAt`` and ``messages``; a message
carries ``role`` (``user`` or ``assistant``) and ``content``, a list of parts
``{"type": "text", "text": ...}`` (a plain string is read as well).

Taken over are the text of the author and of the AI and, kept apart, the system message of the
chat (``chatParams.systemMessage``) and messages of the role ``system``: they often hold canon,
and the author chooses per run whether they are read (owner, 2026-12-24). Left out and
reported: the thinking of the AI (``reasoning_content``, ``reasoning_summary``, also
encrypted), the reference to a character or agent, parts of another kind (images, files, tool
calls) and messages of other roles. Model settings and costs are never read. Nothing is
stored here; the AI reads the messages section by section (``context``), and the proposals
reach the canon only through the usual import preview.
"""

import json
from dataclasses import dataclass
from typing import Final, Literal

from skriptorium.storage import InvalidInput

MAX_BYTES: Final = 10 * 1024 * 1024
MAX_CHATS: Final = 500
MAX_MESSAGES: Final = 50_000
_TITLE_CHARS: Final = 200

ChatRole = Literal["user", "assistant", "system"]


@dataclass(frozen=True)
class ChatMessage:
    """One message of a chat: who wrote it and its text."""

    role: ChatRole
    text: str


@dataclass(frozen=True)
class Chat:
    """One chat of the export, with the messages that carry text; ``system`` holds the system
    message and the messages of the role ``system``, in their order."""

    id: str
    title: str
    created: str
    messages: tuple[ChatMessage, ...]
    system: tuple[ChatMessage, ...] = ()


@dataclass(frozen=True)
class ChatExport:
    """All chats of the file that carry text, and what was left out, in words for the author."""

    chats: tuple[Chat, ...]
    not_taken_over: tuple[str, ...]


@dataclass
class _Left:
    thinking: int = 0
    system: int = 0
    characters: int = 0
    other_parts: int = 0
    other_roles: int = 0
    empty_chats: int = 0

    def notes(self) -> tuple[str, ...]:
        found = (
            (self.thinking, "Denk-Inhalte der KI"),
            (self.system, "Systemanweisungen (nur mit „Systemanweisungen mit auslesen“)"),
            (self.characters, "Verweise auf Figuren oder Agenten von TypingMind"),
            (self.other_parts, "Teile ohne Text (Bilder, Dateien, Werkzeugaufrufe)"),
            (self.other_roles, "Nachrichten anderer Rollen (z. B. Werkzeug)"),
            (self.empty_chats, "Chats ohne Text"),
        )
        return tuple(f"{label}: {count}" for count, label in found if count)


def read_typingmind(data: bytes) -> ChatExport:
    """Read the chats of a TypingMind export.

    Raises:
        InvalidInput: Too large, not a TypingMind export, broken, or without any text; the
            message names no content.
    """
    if len(data) > MAX_BYTES:
        raise InvalidInput("Datei ist größer als 10 MB")
    try:
        document = json.loads(data.decode("utf-8-sig"))
    except UnicodeDecodeError, ValueError, RecursionError:
        raise InvalidInput("Die Datei ist kein lesbares JSON") from None
    raw_chats = _raw_chats(document)
    if len(raw_chats) > MAX_CHATS:
        raise InvalidInput(f"Die Datei enthält mehr als {MAX_CHATS} Chats")
    left = _Left()
    chats: list[Chat] = []
    total = 0
    for number, raw in enumerate(raw_chats, start=1):
        messages, system = _messages(raw, left)
        total += len(messages) + len(system)
        if total > MAX_MESSAGES:
            raise InvalidInput(f"Die Datei enthält mehr als {MAX_MESSAGES} Nachrichten")
        if not messages:
            left.empty_chats += 1
            continue
        chats.append(
            Chat(
                id=_line(raw.get("chatID") or raw.get("id")) or f"chat-{number}",
                title=_line(raw.get("chatTitle") or raw.get("title"))[:_TITLE_CHARS]
                or f"Chat {number}",
                created=_line(raw.get("createdAt")),
                messages=messages,
                system=system,
            )
        )
    if not chats:
        raise InvalidInput("Die Datei enthält keinen Chat mit Text")
    return ChatExport(tuple(chats), left.notes())


def _raw_chats(document: object) -> list[dict[str, object]]:
    """The chat objects of the export, whichever of the accepted shapes it has."""
    found: object = document
    if isinstance(found, dict) and isinstance(found.get("data"), dict):
        found = found["data"]
    if isinstance(found, dict) and "chats" in found:
        found = found["chats"]
    elif isinstance(found, dict) and "messages" in found:
        found = [found]
    if not isinstance(found, list) or not all(
        isinstance(chat, dict) and isinstance(chat.get("messages"), list) for chat in found
    ):
        raise InvalidInput("Kein Chat-Export aus TypingMind")
    return found


def _messages(
    chat: dict[str, object], left: _Left
) -> tuple[tuple[ChatMessage, ...], tuple[ChatMessage, ...]]:
    """The messages of the author and the AI, and the system messages of the chat."""
    system: list[ChatMessage] = []
    params = chat.get("chatParams")
    if isinstance(params, dict):
        instruction = params.get("systemMessage")
        if isinstance(instruction, str) and instruction.strip():
            left.system += 1
            system.append(ChatMessage("system", instruction.strip()))
    if chat.get("character"):
        left.characters += 1
    raw_messages = chat.get("messages")
    messages: list[ChatMessage] = []
    for raw in raw_messages if isinstance(raw_messages, list) else ():
        if not isinstance(raw, dict):
            continue
        role = raw.get("role")
        if role == "system":
            text = _text_of(raw.get("content"), left)
            if text:
                left.system += 1
                system.append(ChatMessage("system", text))
            continue
        if role not in ("user", "assistant"):
            left.other_roles += 1
            continue
        if _line(raw.get("reasoning_content")) or raw.get("reasoning_summary"):
            left.thinking += 1
        text = _text_of(raw.get("content"), left)
        if text:
            messages.append(ChatMessage("user" if role == "user" else "assistant", text))
    return tuple(messages), tuple(system)


def _text_of(content: object, left: _Left) -> str:
    """The text parts of a message joined by blank lines; other parts are counted."""
    if isinstance(content, str):
        return content.strip()
    if not isinstance(content, list):
        return ""
    texts: list[str] = []
    for part in content:
        if isinstance(part, str):
            texts.append(part)
        elif isinstance(part, dict) and part.get("type") == "text":
            text = part.get("text")
            if isinstance(text, str):
                texts.append(text)
        else:
            left.other_parts += 1
    return "\n\n".join(text.strip() for text in texts if text.strip())


def _line(value: object) -> str:
    """A single line of text from ``value``; anything but a string gives ``""``."""
    return " ".join(value.split()) if isinstance(value, str) else ""
