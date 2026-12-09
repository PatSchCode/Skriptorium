"""Selection by the scene: ranking of entries and passages of earlier chapters (step 11.25)."""

import math
from pathlib import Path

import pytest

import skriptorium.context.builder as builder_module
from skriptorium.canon import CanonEntry, CanonService, Category
from skriptorium.context import MAX_BUDGET, SAFETY_MARGIN, BuiltContext, ContextBuilder
from skriptorium.context.parts import Known
from skriptorium.context.relevance import (
    FINDINGS_HEADING,
    PASSAGE_WORDS,
    Scene,
    findings,
    rank_entries,
    scene,
)
from skriptorium.manuscript import Chapter, ManuscriptService
from skriptorium.storage import DocumentStore

WORLD = "ollhafen"
STORY = "die-zollhaelften"
Services = tuple[CanonService, ManuscriptService]


def entry(
    name: str, category: Category = "figur", body: str = "", aliases: tuple[str, ...] = ()
) -> Known:
    return Known(
        CanonEntry(
            world=WORLD,
            id=name.casefold(),
            category=category,
            name=name,
            aliases=aliases,
            status=None,
            body=body,
        )
    )


def chapter(number: int, text: str) -> Chapter:
    return Chapter(WORLD, STORY, number, f"Kapitel {number}", "in-arbeit", "", "fehlt", text)


def names(known: list[Known]) -> list[str]:
    return [k.entry.name for k in known]


def test_entry_named_in_the_instruction_comes_first_even_inflected() -> None:
    entries = [
        entry("Agathe", body="Weinhändlerin."),
        entry("Zollturm", "ort", body="Turm am Kai."),
        entry("Hafenmeister", "figur", aliases=("der Alte",), body="Er lügt."),
    ]

    ranked = rank_entries(entries, Scene("Mira geht zum Zollturms Tor und fragt den Alten.", ""))

    assert set(names(ranked)[:2]) == {"Hafenmeister", "Zollturm"}


def test_full_text_hit_comes_before_an_earlier_category_without_hit() -> None:
    entries = [
        entry("Agathe", body="Weinhändlerin am Kai."),
        entry("Brückenmahl", "kultur", aliases=("Verlobungsmahl",), body="Das Verlobungsfest."),
    ]

    ranked = rank_entries(entries, Scene("Unterwegs kommt sie an einem Verlobungsfest vorbei.", ""))

    assert names(ranked) == ["Brückenmahl", "Agathe"]


def test_instruction_weighs_more_than_the_end_of_the_page() -> None:
    entries = [
        entry("Glocke", "gegenstand", body="Die Glocke läutet am Abend."),
        entry("Fähre", "gegenstand", body="Die Fähre fährt über die Wenne."),
    ]

    ranked = rank_entries(entries, Scene("Sie will mit der Fähre fahren.", "Die Glocke läutet."))

    assert names(ranked) == ["Fähre", "Glocke"]


def test_entries_without_hit_keep_the_category_order() -> None:
    entries = [entry("Zeta", "ort"), entry("Beta", "kultur"), entry("Alpha", "figur")]

    assert names(rank_entries(entries, Scene("Nichts passt hierher.", ""))) == [
        "Alpha",
        "Zeta",
        "Beta",
    ]


def test_no_terms_and_no_entries() -> None:
    assert rank_entries([], Scene("Weiter", "")) == []
    assert names(rank_entries([entry("Alpha")], Scene("", ""))) == ["Alpha"]


def test_scene_takes_the_end_of_the_current_chapter() -> None:
    current = chapter(3, " ".join(f"w{n}" for n in range(400)))

    at = scene("Weiter", current)

    assert at.instruction == "Weiter"
    assert at.tail.split()[0] == "w150"
    assert at.tail.split()[-1] == "w399"


def test_findings_take_fitting_passages_of_earlier_chapters_in_story_order() -> None:
    filler = "Nebel über dem Wasser. " * 40
    chapters = [
        chapter(1, f"Der Schlüssel liegt im Rücken von Flussrecht.\n\n{filler}"),
        chapter(2, f"{filler}\n\nIm Archiv steht das Flussrecht im obersten Regal."),
        chapter(3, "Mira geht hinunter ins Archiv."),
    ]

    part = findings(chapters, chapters[2], "", Scene("Sie holt das Flussrecht.", ""), 2000)

    assert part is not None
    assert part.kind == "fundstellen"
    assert part.text.startswith(FINDINGS_HEADING)
    assert part.text.index("[Kapitel 1]") < part.text.index("[Kapitel 2]")
    assert "Mira geht hinunter" not in part.text


def test_findings_join_short_paragraphs_to_passages() -> None:
    short = "\n\n".join(f"Flussrecht Satz {n}." for n in range(PASSAGE_WORDS))
    chapters = [chapter(1, short), chapter(2, "Jetzt.")]

    part = findings(chapters, chapters[1], "", Scene("Flussrecht", ""), 10_000)

    assert part is not None
    assert part.text.count("[Kapitel 1]") < PASSAGE_WORDS


def test_findings_leave_out_what_the_pages_hold_and_respect_the_room() -> None:
    chapters = [
        chapter(1, "Das Flussrecht liegt oben.\n\nAm Kai riecht es nach Teer."),
        chapter(2, "Jetzt."),
    ]
    at = Scene("Flussrecht", "")

    assert (
        findings(
            chapters,
            chapters[1],
            "Das Flussrecht liegt oben.\n\nAm Kai riecht es nach Teer.",
            at,
            2000,
        )
        is None
    )
    assert findings(chapters, chapters[1], "", at, 10) is None
    assert findings(chapters, chapters[1], "", Scene("Ganz anderes", ""), 2000) is None


@pytest.fixture
def services(tmp_path: Path) -> Services:
    store = DocumentStore(tmp_path / "data")
    canon = CanonService(store)
    manuscripts = ManuscriptService(store)
    canon.create_world("Ollhafen", "Hafenstadt an der Wenne.")
    canon.create_entry(WORLD, "figur", "Mira Tessel", aliases=("Mira",), body="Fährschreiberin.")
    for n in range(40):
        canon.create_entry(WORLD, "figur", f"Bürger {n:02d}", body="Ein Bürger der Stadt. " * 60)
    canon.create_entry(
        WORLD,
        "kultur",
        "Brückenmahl",
        aliases=("Verlobungsmahl",),
        body="Beim Verlobungsfest essen die Verlobten Brot von beiden Ufern.",
    )
    manuscripts.create_story(
        WORLD,
        "Die Zollhälften",
        "roman",
        perspective="dritte Person",
        controlled_characters=("mira-tessel",),
    )
    filler = "Nebel liegt auf der Wenne, und die Kähne schaukeln. " * 15
    many = "\n\n".join([filler] * 20)
    manuscripts.save_chapter(
        WORLD,
        STORY,
        1,
        title="Das Archiv",
        text=f"{many}\n\nDer Schlüssel steckt im hohlen Rücken von Flussrecht, Band II.\n\n{many}",
    )
    manuscripts.set_chapter_summary(WORLD, STORY, 1, "Mira zählt im Archiv.", "geprüft")
    manuscripts.save_chapter(WORLD, STORY, 2, title="Der Kai", text=f"{filler}\n\nMira geht los.")
    return canon, manuscripts


def build(services: Services, instruction: str, budget: int = 6000) -> BuiltContext:
    return ContextBuilder(*services).build(WORLD, STORY, 2, instruction, (), budget)


def filled(context: BuiltContext) -> list[str]:
    return [block.label for block in context.blocks if block.kind == "auffuellung"]


def test_entry_of_the_scene_enters_although_many_earlier_categories_would_fill_the_share(
    services: Services,
) -> None:
    context = build(services, "Mira kommt an einem Verlobungsfest vorbei.")

    assert "Brückenmahl" in filled(context)
    assert len(filled(context)) < 41


def test_filled_entries_stand_in_category_order_not_in_rank_order(services: Services) -> None:
    context = build(services, "Mira kommt an einem Verlobungsfest vorbei.", budget=MAX_BUDGET)

    order = filled(context)
    assert order.index("Bürger 00") < order.index("Brückenmahl")


def test_findings_stand_before_the_last_pages(services: Services) -> None:
    context = build(services, "Mira holt das Buch Flussrecht aus dem Archiv.")

    user = context.messages[1].content
    assert "Flussrecht, Band II" in user
    assert user.index(FINDINGS_HEADING) < user.index("# Letzte Manuskript-Seiten")
    assert [b.kind for b in context.blocks].count("fundstellen") == 1


def test_findings_stay_within_their_share(services: Services) -> None:
    _, manuscripts = services
    long = "\n\n".join(
        f"Absatz {n}: Das Flussrecht gilt am Kai. " + "Teer. " * 120 for n in range(300)
    )
    manuscripts.save_chapter(WORLD, STORY, 1, title="Das Archiv", text=long)

    context = build(services, "Mira liest im Flussrecht.", budget=MAX_BUDGET)

    found = sum(b.tokens for b in context.blocks if b.kind == "fundstellen")
    assert 0 < found <= math.floor(MAX_BUDGET / SAFETY_MARGIN * builder_module.FINDINGS_SHARE)


def test_unused_findings_share_goes_to_the_pages(
    services: Services, monkeypatch: pytest.MonkeyPatch
) -> None:
    _, manuscripts = services
    manuscripts.save_chapter(WORLD, STORY, 2, title="Der Kai", text="Mira geht los.")
    instruction = "Etwas völlig Fremdes ohne Treffer."
    with_share = build(services, instruction)
    monkeypatch.setattr(builder_module, "FINDINGS_SHARE", 0.0)
    without = build(services, instruction)

    pages = [sum(b.tokens for b in c.blocks if b.kind == "seiten") for c in (with_share, without)]
    assert "fundstellen" not in [b.kind for b in with_share.blocks]
    assert pages[0] == pages[1]


def test_findings_never_repeat_the_last_pages(services: Services) -> None:
    context = build(services, "Nebel Wenne Kähne", budget=MAX_BUDGET)

    user = context.messages[1].content
    pages = user[user.index("# Letzte Manuskript-Seiten") :]
    if FINDINGS_HEADING in user:
        found = user[user.index(FINDINGS_HEADING) : user.index("# Letzte Manuskript-Seiten")]
        for passage in found.split("[Kapitel ")[1:]:
            assert passage.split("] ", 1)[1].strip()[:200] not in pages
