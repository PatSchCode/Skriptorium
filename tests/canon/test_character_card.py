"""A character card taken over as a figure (step 12.3, ADR-137): cutting and building."""

import json

import pytest

from skriptorium.canon.importers import (
    CardLore,
    FigurePart,
    figure_markdown,
    parse_markdown,
    read_card_file,
)
from skriptorium.canon.importers.character_card import MAX_PARTS, section_for
from skriptorium.canon.importers.sillytavern import _protect
from skriptorium.storage import InvalidInput

DESCRIPTION = "\n".join(
    [
        "Full name: {{char}} Ostwind",
        "Age: 31",
        "Appearance: {{char}} is tall, with grey eyes.",
        "She was born on a salt barge. Nobody forgets it.",
        "Personality: calm and stubborn.",
        "Likes: tea, old maps",
        "Job: harbour pilot",
        "## **Misc**",
        "- Hums when nervous.",
        "- Owns a cat.",
        "Wrapped line without an end",
        "continues here.",
        "",
        "A paragraph after a blank line.",
    ]
)

CARD = {
    "spec": "chara_card_v2",
    "spec_version": "2.0",
    "avatar": "https://example.org/top.png",
    "data": {
        "name": "Mira",
        "nickname": "Miri",
        "creator": "jemand",
        "description": DESCRIPTION,
        "personality": "Loyal to few.",
        "scenario": "{{user}} meets {{char}} at the quay.",
        "first_mes": '<img src="https://example.org/a.png" width="300">\n\n*{{char}} waits.*'
        " Hello &amp; welcome.",
        "alternate_greetings": [
            "<p>![bild](https://example.org/b.png) {{char}} counts coins.</p>",
            "<img src='http://unsafe.example/x.png'>",
            42,
        ],
        "mes_example": "<START>\n{{user}}: Hi\n{{char}}: Hello.\n<START>\n\n<START>\nSecond.",
        "creator_notes": '<img src="https://example.org/a.png"><img src="https://example.org/n.png">',
        "character_book": {
            "entries": [
                {
                    "keys": ["salt", "barge"],
                    "comment": "Salt barges",
                    "content": "Barges carry salt.",
                },
            ]
        },
    },
}


def _card(**changes: object) -> bytes:
    data = {**CARD["data"], **changes}  # type: ignore[dict-item]  # test data is a plain dict
    return json.dumps({**CARD, "data": data}).encode()


def test_a_card_is_cut_into_parts() -> None:
    card = read_card_file(_card()).card
    assert card is not None
    assert (card.name, card.aliases, card.creator) == ("Mira", ("Miri",), "jemand")
    assert [(t.label, t.section, t.labelled) for t in card.traits] == [
        ("Full name", "Aliasse", True),
        ("Age", "Aussehen", True),
        ("Appearance", "Aussehen", True),
        ("„She was born on a …“", "Aussehen", False),
        ("Personality", "Wesen", True),
        ("Likes", "Wesen", True),
        ("Job", "Geschichte", True),
        ("Misc", "Weiteres", True),
        ("„Wrapped line without an end“", "Weiteres", False),
        ("„A paragraph after a blank …“", "Weiteres", False),
        ("Personality", "Wesen", True),
        ("Scenario", "Weiteres", True),
    ]
    assert card.traits[0].text == "Mira Ostwind"
    assert card.traits[7].text == "- Hums when nervous.\n- Owns a cat."
    assert card.traits[8].text == "Wrapped line without an end\ncontinues here."
    assert card.traits[11].text == "{{user}} meets Mira at the quay."
    assert [entry.name for entry in card.lore] == ["Salt barges"]
    assert card.lore[0].keys == ("salt", "barge")
    assert [scene.text for scene in card.scenes] == [
        "*Mira waits.* Hello & welcome.",
        "Mira counts coins.",
    ]
    assert [scene.image for scene in card.scenes] == [
        "https://example.org/a.png",
        "https://example.org/b.png",
    ]
    assert card.dialogs == ("{{user}}: Hi\nMira: Hello.", "Second.")
    assert [(image.url, image.kind) for image in card.images] == [
        ("https://example.org/top.png", "portrait"),
        ("https://example.org/a.png", "scene"),
        ("https://example.org/b.png", "scene"),
        ("https://example.org/n.png", "notes"),
    ]


def test_the_old_markdown_stays_and_a_lorebook_has_no_card() -> None:
    material = read_card_file(_card())
    assert material.markdown.startswith("# Figuren\n\n## Mira\n")
    book = {"entries": {"0": {"key": ["Kai"], "content": "Ein Kai."}}}
    assert read_card_file(json.dumps(book).encode()).card is None


def test_a_card_without_book_avatar_or_greetings() -> None:
    card = read_card_file(
        _card(
            character_book=None,
            first_mes="<img src='https://example.org/only.png'>",
            alternate_greetings=None,
            mes_example="",
            avatar="none",
            description="",
            personality="",
            scenario="",
        )
    ).card
    assert card is not None
    assert not (card.lore or card.scenes or card.dialogs or card.traits)
    assert [(image.url, image.kind) for image in card.images] == [
        ("https://example.org/top.png", "portrait"),
        ("https://example.org/a.png", "notes"),
        ("https://example.org/n.png", "notes"),
    ]


@pytest.mark.parametrize(
    ("label", "section"),
    [
        ("Nickname", "Aliasse"),
        ("Hair", "Aussehen"),
        ("Special Abilities", "Fähigkeiten"),
        ("Relationships", "Beziehungen"),
        ("Backstory", "Geschichte"),
        ("Talking Style", "Wesen"),
        ("Favourite colour", "Weiteres"),
    ],
)
def test_labels_propose_sections(label: str, section: str) -> None:
    assert section_for(label) == section


def test_a_figure_is_built_from_the_chosen_parts() -> None:
    markdown = figure_markdown(
        "Mira",
        ["Miri", "Mira"],
        [
            FigurePart("Full name", "Mira Ostwind, Mira", "Aliasse", True),
            FigurePart("Likes", "tea with {{user}}", "Wesen", True),
            FigurePart("Appearance", "tall\n# Scar\nleft cheek", "Aussehen", True),
            FigurePart("„A paragraph …“", "A paragraph.", "Weiteres", False),
            FigurePart("„Empty …“", "  ", "Weiteres", False),
            FigurePart("Misc", "", "Weiteres", True),
        ],
        [CardLore("Salt barges", (), "Barges carry salt.\n### Detail\nMore.")],
        ["{{user}}: Hi", "Second."],
        "du",
    )
    assert markdown == (
        "# Figuren\n\n## Mira\nAliasse: Miri, Mira Ostwind\n"
        "### Aussehen\nAppearance: tall\n#### Scar\nleft cheek\n\n"
        "### Wesen\nLikes: tea with du\n\n"
        "### Weiteres\nA paragraph.\n\n"
        "### Hintergrund\n#### Salt barges\nBarges carry salt.\n##### Detail\nMore.\n\n"
        "### Sprechproben\ndu: Hi\n\n---\n\nSecond.\n"
    )
    entry = parse_markdown(markdown).entries[0]
    assert (entry.name, entry.category, entry.aliases) == (
        "Mira",
        "figur",
        ("Miri", "Mira Ostwind"),
    )


def test_without_aliases_the_entry_keeps_its_first_heading_and_user_stays() -> None:
    markdown = figure_markdown(
        "Mira", [], [FigurePart("Likes", "{{user}}", "Wesen", True)], [], [], " "
    )
    entry = parse_markdown(markdown).entries[0]
    assert entry.name == "Mira"
    assert "Likes: {{user}}" in entry.body


def test_too_much_is_refused() -> None:
    part = FigurePart("x", "y", "Wesen", True)
    with pytest.raises(InvalidInput):
        figure_markdown("Mira", [], [part] * (MAX_PARTS + 1), [], [], "")
    with pytest.raises(InvalidInput):
        figure_markdown("Mira", [], [], [], ["x" * 40_001], "")


def test_protect_lifts_headings_to_the_given_level() -> None:
    assert _protect("# A\ntext", 4) == "#### A\ntext"


def test_bracketed_properties_are_labelled_with_plain_values() -> None:
    """``[Label= "a", "b"]`` is a common card format (found with a real card, 2026-12-11)."""
    description = "\n".join(
        [
            "({{char}} is 18 years old)",
            '[Personality= "carefree", "teasing"]',
            '[Appearance= "brown hair", "brown eyes"]',
            "[Clothing: unkempt clothes]",
            "[Traits=]",
            "After the brackets.",
        ]
    )
    card = read_card_file(_card(description=description, personality="", scenario="")).card
    assert card is not None
    assert [(t.label, t.text, t.section, t.labelled) for t in card.traits] == [
        ("„(Mira is 18 years old)“", "(Mira is 18 years old)", "Weiteres", False),
        ("Personality", "carefree, teasing", "Wesen", True),
        ("Appearance", "brown hair, brown eyes", "Aussehen", True),
        ("Clothing", "unkempt clothes", "Aussehen", True),
        ("Traits", "", "Wesen", True),
        ("„After the brackets.“", "After the brackets.", "Wesen", False),
    ]


RIGHT_QUOTE = "\N{RIGHT SINGLE QUOTATION MARK}"


@pytest.mark.parametrize(
    ("word", "built"),
    [
        ("du", "Likes: dein bed and du, dein house"),
        ("Patrick", "Likes: Patricks bed and Patrick, Patricks house"),
    ],
)
def test_the_possessive_of_user_reads_as_german(word: str, built: str) -> None:
    markdown = figure_markdown(
        "Mira",
        [],
        [
            FigurePart(
                "Likes",
                f"{{{{user}}}}'s bed and {{{{user}}}}, {{{{ user }}}}{RIGHT_QUOTE}s house",
                "Wesen",
                True,
            )
        ],
        [],
        [],
        word,
    )
    assert built in markdown
