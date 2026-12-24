"""Reading TypingMind chat exports (step 11.19, ADR-130); the fixture copies the structure of a
real export of the owner (2026-12-09) with invented content."""

import json
from pathlib import Path

import pytest

from skriptorium.canon import CanonService, ChatMessage, InvalidInput, NotFound
from skriptorium.canon.importers import read_typingmind
from skriptorium.canon.importers.typingmind import MAX_BYTES, MAX_CHATS
from skriptorium.storage import DocumentStore

FIXTURE = Path(__file__).parent / "fixtures" / "typingmind" / "chat-export.json"


def _export() -> dict[str, object]:
    loaded = json.loads(FIXTURE.read_text(encoding="utf-8"))
    assert isinstance(loaded, dict)
    return loaded


def test_reads_the_text_of_author_and_ai_per_chat() -> None:
    export = read_typingmind(FIXTURE.read_bytes())

    assert [(chat.id, chat.title, chat.created) for chat in export.chats] == [
        ("K1", "Die Salzinseln", "2026-03-01T10:00:00.000Z"),
        ("K3", "Der Leuchtturm", "2026-03-03T09:00:00.000Z"),
    ]
    first = export.chats[0].messages
    assert [message.role for message in first] == [
        "user",
        "assistant",
        "user",
        "assistant",
        "user",
    ]
    assert first[1] == ChatMessage(
        "assistant",
        "Die **Salzinseln** sind sieben flache Inseln im Grauen Meer. Die Fährfrau **Tilde Marr** "
        "bringt Reisende zwischen ihnen hin und her; man nennt sie die Alte Tilde.",
    )
    assert first[3].text == (
        "Das **Salzgebot**: Wer Salz ins Meer schüttet, schuldet den Inseln einen Tag Arbeit."
    )


def test_reports_what_is_left_out_and_never_takes_it_over() -> None:
    export = read_typingmind(FIXTURE.read_bytes())

    assert export.not_taken_over == (
        "Denk-Inhalte der KI: 2",
        "Systemanweisungen (nur mit „Systemanweisungen mit auslesen“): 2",
        "Verweise auf Figuren oder Agenten von TypingMind: 1",
        "Teile ohne Text (Bilder, Dateien, Werkzeugaufrufe): 1",
        "Chats ohne Text: 1",
    )
    text = " ".join(m.text for chat in export.chats for m in chat.messages)
    for left_out in ("Ich überlege", "QUJD", "Erzähler", "Werkzeug-Hinweis", "base64", "{local"):
        assert left_out not in text


def test_keeps_system_messages_apart_for_reading_along() -> None:
    export = read_typingmind(FIXTURE.read_bytes())

    systems = [chat.system for chat in export.chats]
    assert ChatMessage("system", "Du bist ein Erzähler. Heute ist {local_date}.") in [
        message for system in systems for message in system
    ]
    assert ChatMessage("system", "Werkzeug-Hinweis") in [
        message for system in systems for message in system
    ]
    assert all(message.role == "system" for system in systems for message in system)


def test_other_roles_are_still_left_out() -> None:
    data = {
        "messages": [
            {"role": "user", "content": "A"},
            {"role": "tool", "content": "B"},
            {"role": "system", "content": [{"type": "text", "text": "Die Welt heißt Salzmark."}]},
        ]
    }
    export = read_typingmind(json.dumps(data).encode())

    assert export.chats[0].system == (ChatMessage("system", "Die Welt heißt Salzmark."),)
    assert export.not_taken_over == (
        "Systemanweisungen (nur mit „Systemanweisungen mit auslesen“): 1",
        "Nachrichten anderer Rollen (z. B. Werkzeug): 1",
    )


@pytest.mark.parametrize(
    "shape",
    [
        lambda export: export["data"],
        lambda export: export["data"]["chats"],
        lambda export: export["data"]["chats"][2],
    ],
    ids=["chats", "list", "single"],
)
def test_reads_other_shapes_of_the_export(shape: object) -> None:
    assert callable(shape)
    data = json.dumps(shape(_export())).encode()

    titles = [chat.title for chat in read_typingmind(data).chats]

    assert "Der Leuchtturm" in titles


def test_plain_string_content_and_missing_title_or_id() -> None:
    chat = {"messages": [{"role": "user", "content": "  Ein Turm aus Salz.  "}]}

    export = read_typingmind(json.dumps([chat]).encode())

    assert export.chats[0].id == "chat-1"
    assert export.chats[0].title == "Chat 1"
    assert export.chats[0].messages == (ChatMessage("user", "Ein Turm aus Salz."),)


@pytest.mark.parametrize(
    "data",
    [
        b"\xff\xfe kein JSON",
        b"{ kaputt",
        b'{"geheim": "Inhalt"}',
        b'{"data": {"chats": [{"chatTitle": "ohne Nachrichten"}]}}',
        b'{"chats": [{"messages": [{"role": "user", "content": ""}]}]}',
        b"[1, 2]",
    ],
)
def test_refuses_what_is_no_export_without_naming_its_content(data: bytes) -> None:
    with pytest.raises(InvalidInput) as raised:
        read_typingmind(data)
    assert "geheim" not in str(raised.value).lower()
    assert "Inhalt" not in str(raised.value)


def test_refuses_too_large_and_too_many_chats() -> None:
    with pytest.raises(InvalidInput, match="10 MB"):
        read_typingmind(b" " * (MAX_BYTES + 1))
    chats: list[dict[str, list[object]]] = [{"messages": []}] * (MAX_CHATS + 1)
    with pytest.raises(InvalidInput, match="Chats"):
        read_typingmind(json.dumps(chats).encode())


def test_refuses_too_many_messages(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("skriptorium.canon.importers.typingmind.MAX_MESSAGES", 3)
    with pytest.raises(InvalidInput, match="Nachrichten"):
        read_typingmind(FIXTURE.read_bytes())


def test_service_checks_the_world(tmp_path: Path) -> None:
    canon = CanonService(DocumentStore(tmp_path / "data"))
    with pytest.raises(NotFound):
        canon.read_typingmind("fehlt", FIXTURE.read_bytes())
    canon.create_world("Die Salzmark", "")
    assert len(canon.read_typingmind("die-salzmark", FIXTURE.read_bytes()).chats) == 2
