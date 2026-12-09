"""Grouping proposals of a chat run by name and alias (step 11.19, ADR-130)."""

from pathlib import Path

import pytest

from skriptorium.canon import CanonService, entry_markdown, material_markdown
from skriptorium.canon.importers import group_proposals, parse_markdown
from skriptorium.storage import DocumentStore

WORLD = "die-salzmark"


@pytest.fixture
def canon(tmp_path: Path) -> CanonService:
    service = CanonService(DocumentStore(tmp_path / "data"))
    service.create_world("Die Salzmark", "")
    service.create_entry(WORLD, "figur", "Kael Brann", aliases=("Kael",), body="Fährmann.")
    service.create_entry(WORLD, "ort", "Grauwasser", aliases=("Hafen",), body="Hafen im Nebel.")
    return service


def test_entry_and_material_markdown_read_back_by_the_import() -> None:
    text = material_markdown(
        [
            ("ort", entry_markdown("Weißes Auge", ["Leuchtturm"], "Turm am Riff.")),
            (None, entry_markdown("Salzglocke", [], "")),
            ("figur", entry_markdown("Tilde Marr", [], "Fährfrau.\n\n### Wesen\nruhig")),
        ]
    )

    assert text.startswith("# Figuren\n\n## Tilde Marr\n\nFährfrau.")
    parsed = parse_markdown(text).entries
    assert [(e.name, e.category, e.aliases) for e in parsed] == [
        ("Tilde Marr", "figur", ()),
        ("Weißes Auge", "ort", ("Leuchtturm",)),
        ("Salzglocke", None, ()),
    ]
    assert material_markdown([]) == ""


def test_new_entries_found_once_are_ready(canon: CanonService) -> None:
    grouped = group_proposals(
        ["# Figuren\n\n## Tilde Marr\n\nFährfrau.", "# Orte\n\n## Weißes Auge\n\nLeuchtturm."],
        canon.list_entries(WORLD),
    )

    assert grouped.groups == ()
    names = [entry.name for entry in parse_markdown(grouped.ready).entries]
    assert names == ["Tilde Marr", "Weißes Auge"]


def test_same_name_or_shared_alias_joins_proposals_across_sections(
    canon: CanonService,
) -> None:
    grouped = group_proposals(
        [
            "# Figuren\n\n## Tilde Marr\nAliasse: Alte Tilde\n\nFährfrau.",
            "# Figuren\n\n## alte  tilde\n\nWohnt im Winter im Leuchtturm.",
            "# Figuren\n\n## TILDE MARR\n\nHat eine Narbe.",
            "# Orte\n\n## Weißes Auge\n\nLeuchtturm.",
        ],
        canon.list_entries(WORLD),
    )

    assert len(grouped.groups) == 1
    group = grouped.groups[0]
    assert (group.name, group.category, group.existing) == ("Tilde Marr", "figur", None)
    assert len(group.versions) == 3
    assert group.versions[0].startswith("## Tilde Marr\nAliasse: Alte Tilde\n\nFährfrau.")
    assert [e.name for e in parse_markdown(grouped.ready).entries] == ["Weißes Auge"]


def test_a_find_about_a_stored_entry_is_merged_with_it(canon: CanonService) -> None:
    grouped = group_proposals(
        [
            "# Figuren\n\n## Kael\n\nTrägt einen grauen Mantel.",
            "# Orte\n\n## Grauwasser\n\nHat einen Leuchtturm.",
        ],
        canon.list_entries(WORLD),
    )

    assert grouped.ready == ""
    by_name = {group.name: group for group in grouped.groups}
    kael = by_name["Kael Brann"]
    assert (kael.existing, kael.category) == ("kael-brann", "figur")
    assert kael.versions[0] == "## Kael Brann\nAliasse: Kael\n\nFährmann.\n"
    assert kael.versions[1].startswith("## Kael\n")
    assert by_name["Grauwasser"].existing == "grauwasser"


def test_name_wins_over_alias_and_two_stored_entries_are_never_joined(
    canon: CanonService,
) -> None:
    # "Hafen" is an alias of Grauwasser; the proposal names Kael Brann first.
    grouped = group_proposals(
        ["# Figuren\n\n## Kael Brann\nAliasse: Hafen\n\nLebt am Hafen."],
        canon.list_entries(WORLD),
    )

    assert [group.existing for group in grouped.groups] == ["kael-brann"]
    assert len(grouped.groups[0].versions) == 2


def test_proposals_without_usable_name_are_left_out(canon: CanonService) -> None:
    grouped = group_proposals(["# Figuren\n\n## ???\n\nNichts."], canon.list_entries(WORLD))
    assert grouped.ready == ""
    assert grouped.groups == ()


def test_service_groups_against_the_world(canon: CanonService) -> None:
    grouped = canon.group_proposals(WORLD, ["# Figuren\n\n## Kael\n\nNeu."])
    assert grouped.groups[0].existing == "kael-brann"
