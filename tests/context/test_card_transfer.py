"""Requests that carry a part of a character card over (roadmap step 12.5, ADR-138)."""

import pytest

from skriptorium.canon import InvalidInput
from skriptorium.context import (
    CardBlock,
    ContextTooLarge,
    TransferredBlock,
    build_card_transfer,
    transferred_blocks,
)

BLOCKS = (CardBlock("Age", "31"), CardBlock("", "She smiles at {{user}}."))


def test_translating_numbers_the_blocks_and_keeps_placeholders() -> None:
    built = build_card_transfer("eigenschaften", " Mikayla ", BLOCKS, translate=True)

    system, task = (message.content for message in built.messages)
    assert "„Mikayla“" in system
    assert "ins Deutsche" in system
    assert "verworfen" not in system
    assert "{{user}} bleiben unverändert" in system
    assert task.startswith("# Eigenschaften der Figur: 2 Blöcke")
    assert "=== Block 1 ===\nBeschriftung: Age\n31" in task
    assert "=== Block 2 ===\nShe smiles" in task
    assert built.estimated_tokens > 0
    assert [block.kind for block in built.blocks] == ["rahmen", "gespraech"]


def test_removing_lists_the_discarded_traits_and_keeps_the_language() -> None:
    long = "Body: " + "x " * 400
    built = build_card_transfer(
        "szene", "", BLOCKS, translate=False, removed=["Species:  futa", " ", long]
    )

    system = built.messages[0].content
    assert "„ohne Namen“" in system
    assert "ins Deutsche" not in system
    assert "  - Species: futa" in system
    assert "und in seiner Sprache" in system
    assert "ENTFÄLLT" in system
    hint = next(line for line in system.splitlines() if line.startswith("  - Body:"))
    assert len(hint) == 4 + 300
    both = build_card_transfer("dialoge", "M", BLOCKS, translate=True, removed=["Age: 31"])
    assert "unverändert." in both.messages[0].content


@pytest.mark.parametrize(
    ("blocks", "translate", "removed", "message"),
    [
        ((), True, (), "keine Blöcke"),
        ((CardBlock(" ", " "),), True, (), "leer"),
        (BLOCKS, False, (" ",), "keine Anfrage"),
    ],
)
def test_refuses_what_needs_no_request(
    blocks: tuple[CardBlock, ...], translate: bool, removed: tuple[str, ...], message: str
) -> None:
    with pytest.raises(InvalidInput, match=message):
        build_card_transfer("lorebook", "M", blocks, translate=translate, removed=removed)


def test_a_part_that_does_not_fit_is_refused() -> None:
    with pytest.raises(ContextTooLarge):
        build_card_transfer(
            "lorebook", "M", (CardBlock("", "x" * 5000),), translate=True, budget=500
        )
    with pytest.raises(InvalidInput):
        build_card_transfer("lorebook", "M", BLOCKS, translate=True, budget=0)


def test_answer_blocks_by_number() -> None:
    answer = (
        "Hier:\n```karte\n=== Block 2 ===\nSie lächelt {{user}} an.\n\n"
        "=== Block 1 ===\nBeschriftung: Alter\n31\n"
        "=== Block 3 ===\n**ENTFÄLLT**\n=== Block 1 ===\nDoppelt\n```\nEnde"
    )

    found = transferred_blocks(answer)

    assert found == {
        1: TransferredBlock("Alter", "31", dropped=False),
        2: TransferredBlock("", "Sie lächelt {{user}} an.", dropped=False),
        3: TransferredBlock("", "", dropped=True),
    }


def test_answers_without_or_with_an_open_block() -> None:
    assert transferred_blocks("Das kann ich nicht.") is None
    assert transferred_blocks("```kanon\n## X\n```") is None
    assert transferred_blocks("```karte") == {}
    assert transferred_blocks("```karte\n=== Block 1 ===\nText ohne Ende") == {
        1: TransferredBlock("", "Text ohne Ende", dropped=False)
    }


def test_translating_puts_the_word_for_user_in_grammatically() -> None:
    built = build_card_transfer("eigenschaften", "Emma", BLOCKS, translate=True, user_word="  du ")
    system = built.messages[0].content
    assert "Für {{user}} (das Gegenüber der Figur) setzt du „du“ ein" in system
    assert "dein, dich, dir" in system
    assert "Andere Platzhalter" in system
    kept = build_card_transfer(
        "eigenschaften", "Emma", BLOCKS, translate=False, removed=["Age: 31"], user_word="du"
    )
    assert "{{user}} bleiben unverändert" in kept.messages[0].content
