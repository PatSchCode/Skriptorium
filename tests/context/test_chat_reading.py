"""Requests that read chats and merge proposals (roadmap step 11.19, ADR-130)."""

from pathlib import Path

import pytest

from skriptorium.canon import CanonService, ChatMessage, InvalidInput, NotFound
from skriptorium.context import (
    PROPOSAL_FENCE,
    SECTION_TOKENS,
    ContextBuilder,
    ContextTooLarge,
    estimate_tokens,
    proposal_block,
)
from skriptorium.context.chat_reading import FOUND_TOKENS
from skriptorium.manuscript import ManuscriptService
from skriptorium.storage import DocumentStore

WORLD = "die-salzmark"


@pytest.fixture
def builder(tmp_path: Path) -> ContextBuilder:
    store = DocumentStore(tmp_path / "data")
    canon = CanonService(store)
    canon.create_world("Die Salzmark", "Sieben Inseln nach der Flut.")
    canon.create_entry(WORLD, "figur", "Gunda Hollt", aliases=("Gunda",), body="Wirtin am Kai.")
    return ContextBuilder(canon, ManuscriptService(store))


def _chat(count: int, length: int) -> list[ChatMessage]:
    return [
        ChatMessage("user" if index % 2 == 0 else "assistant", f"{index:04d} " + "x" * length)
        for index in range(count)
    ]


def test_short_chat_is_one_section_with_speakers(builder: ContextBuilder) -> None:
    sections = builder.chat_sections(
        WORLD, [ChatMessage("user", "Ein Turm?"), ChatMessage("assistant", "Das Weiße Auge.")]
    )

    assert sections == ("**Autor:**\nEin Turm?\n\n**KI:**\nDas Weiße Auge.",)


def test_long_chat_is_cut_at_message_boundaries_within_the_room(builder: ContextBuilder) -> None:
    messages = _chat(200, 1500)

    sections = builder.chat_sections(WORLD, messages)

    assert len(sections) > 1
    assert all(estimate_tokens(section) <= SECTION_TOKENS for section in sections)
    joined = "\n\n".join(sections)
    assert all(f"{index:04d} " in joined for index in range(200))
    # No message is split: every section starts with a speaker.
    assert all(section.startswith("**") for section in sections)
    for number, section in enumerate(sections, start=1):
        builder.build_chat_reading(WORLD, section, (number, len(sections)), "Lang")


def test_too_long_message_is_cut_at_paragraphs_then_characters(builder: ContextBuilder) -> None:
    paragraph = "y" * 20_000
    huge = "\n\n".join([paragraph] * 6) + "\n\n" + "q" * 100_000

    sections = builder.chat_sections(WORLD, [ChatMessage("assistant", huge)], budget=10_000)

    assert len(sections) > 3
    assert sections[0].startswith("**KI:**\n")
    assert sections[1].startswith("**KI:** (Fortsetzung)\n")
    assert sum(section.count("y") for section in sections) == 120_000
    assert sum(section.count("q") for section in sections) == 100_000
    for section in sections:
        builder.build_chat_reading(WORLD, section, (1, 1), "", budget=10_000)


def test_sections_need_room_for_the_world(builder: ContextBuilder) -> None:
    with pytest.raises(ContextTooLarge):
        builder.chat_sections(WORLD, _chat(2, 10), budget=FOUND_TOKENS)
    with pytest.raises(NotFound):
        builder.chat_sections("fehlt", _chat(2, 10))
    with pytest.raises(InvalidInput):
        builder.chat_sections(WORLD, _chat(2, 10), budget=0)


def test_reading_request_holds_frame_names_found_and_section(builder: ContextBuilder) -> None:
    built = builder.build_chat_reading(
        WORLD,
        "**Autor:**\nWer ist Tilde?",
        (2, 5),
        "  Die   Salzinseln ",
        found=["Tilde Marr", "tilde marr", "", "Weißes Auge"],
    )

    system, user = (message.content for message in built.messages)
    assert [message.role for message in built.messages] == ["system", "user"]
    assert "Ziehe das Welt-Material heraus" in system
    assert f"```{PROPOSAL_FENCE}" in system
    assert "Sieben Inseln nach der Flut." in system
    assert "- Gunda Hollt (Figur; auch: Gunda)" in system
    assert "# Bisher in diesem Lauf gefunden\n\n- Tilde Marr\n- Weißes Auge" in system
    assert user == "# Abschnitt 2 von 5 aus dem Chat „Die Salzinseln“\n\n**Autor:**\nWer ist Tilde?"
    assert built.estimated_tokens > 0


def test_found_names_are_cut_to_their_room(builder: ContextBuilder) -> None:
    many = [f"Name Nummer {index:05d}" for index in range(5000)]

    built = builder.build_chat_reading(WORLD, "**KI:**\nText", (1, 1), "", found=many)

    listed = built.messages[0].content.split("# Bisher in diesem Lauf gefunden\n\n")[1]
    assert 0 < estimate_tokens(listed) <= FOUND_TOKENS
    assert "Name Nummer 00000" in listed
    assert "Name Nummer 04999" not in listed


def test_reading_request_without_title_and_bad_input(builder: ContextBuilder) -> None:
    built = builder.build_chat_reading(WORLD, "Text", (1, 1), "")
    assert built.messages[1].content.startswith("# Abschnitt 1 von 1 aus dem Chat ohne Titel")
    assert "Bisher in diesem Lauf" not in built.messages[0].content
    with pytest.raises(InvalidInput):
        builder.build_chat_reading(WORLD, "  ", (1, 1), "")
    with pytest.raises(InvalidInput):
        builder.build_chat_reading(WORLD, "Text", (3, 2), "")
    with pytest.raises(ContextTooLarge):
        builder.build_chat_reading(WORLD, "x" * 200_000, (1, 1), "")


def test_merge_request_names_the_stored_version(builder: ContextBuilder) -> None:
    built = builder.build_chat_merge(
        WORLD,
        "Gunda Hollt",
        "figur",
        ["## Gunda Hollt\n\nWirtin am Kai.", "## Gunda\n\nHat eine Katze."],
        stored=True,
    )

    system, user = (message.content for message in built.messages)
    assert "zu einem vollständigen Eintrag zusammen" in system
    assert "gilt die spätere" in system
    assert user.startswith("# Eintrag „Gunda Hollt“ (Figur): 2 Fassungen\n\n")
    assert "=== Fassung 1, gespeicherter Eintrag im Kanon ===\n\n## Gunda Hollt" in user
    assert "=== Fassung 2 ===\n\n## Gunda\n\nHat eine Katze." in user


def test_merge_request_without_category_or_stored_version(builder: ContextBuilder) -> None:
    built = builder.build_chat_merge(WORLD, "Salzglocke", None, ["## A", "## B"], stored=False)
    user = built.messages[1].content
    assert user.startswith("# Eintrag „Salzglocke“: 2 Fassungen")
    assert "gespeicherter" not in user
    with pytest.raises(InvalidInput):
        builder.build_chat_merge(WORLD, "A", None, ["## A"], stored=False)
    with pytest.raises(ContextTooLarge):
        builder.build_chat_merge(WORLD, "A", None, ["x" * 60_000] * 2, stored=False)


@pytest.mark.parametrize(
    ("answer", "block"),
    [
        ("Vorweg.\n```kanon\n# Figuren\n\n## Tilde\n```\nDanach.", "# Figuren\n\n## Tilde"),
        ("```kanon\n# Orte\n## A\n", "# Orte\n## A"),
        ("```kanon\n```", ""),
        ("Nichts gefunden.", ""),
        ("```kanon", ""),
        ("```kanon\nalt\n```\n```kanon\nneu\n```", "neu"),
    ],
)
def test_proposal_block(answer: str, block: str) -> None:
    assert proposal_block(answer) == block
