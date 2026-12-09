"""Canon entries linked across worlds (steps 11.20 and 11.22, ADR-131, ADR-132)."""

from pathlib import Path

import pytest

from skriptorium.canon import CanonService, EntryRef, InvalidInput, NotFound, fingerprint
from skriptorium.canon.links import MAX_MEMBERS, PATH
from skriptorium.storage import DocumentStore, HeaderValue
from tests.image_samples import png

SALT = "die-salzmark"
GLIM = "glimmergrund"
NEBEL = "nebelfurt"


@pytest.fixture
def store(tmp_path: Path) -> DocumentStore:
    return DocumentStore(tmp_path / "data")


@pytest.fixture
def canon(store: DocumentStore) -> CanonService:
    service = CanonService(store)
    service.create_world("Die Salzmark", "")
    service.create_world("Glimmergrund", "")
    service.create_world("Nebelfurt", "")
    service.create_entry(SALT, "figur", "Meister Oren", aliases=("Oren",), body="Brückenbauer.")
    service.create_entry(GLIM, "figur", "Oren", body="Alter Mann am Kai.")
    service.create_entry(NEBEL, "figur", "Meister Oren", body="Lehrmeister.")
    service.create_entry(SALT, "regel", "Gezeitengesetz", body="Ebbe zählt.")
    service.create_entry(NEBEL, "regel", "Gezeitengesetz", body="Flut zählt.")
    service.create_entry(GLIM, "ort", "Kupferbrücke", body="Brücke.")
    return service


def ref(world: str, entry: str) -> EntryRef:
    return EntryRef(world, entry)


def test_candidates_join_entries_of_different_worlds_by_name_or_alias(
    canon: CanonService,
) -> None:
    candidates = canon.link_candidates()

    assert [c.name for c in candidates] == ["Gezeitengesetz", "Meister Oren"]
    oren = candidates[1]
    assert [(e.world, e.entry) for e in oren.entries] == [
        (SALT, "meister-oren"),
        (GLIM, "oren"),
        (NEBEL, "meister-oren"),
    ]
    assert oren.group is None


def test_two_entries_of_one_world_are_never_a_candidate(canon: CanonService) -> None:
    canon.create_entry(SALT, "ort", "Kai", aliases=("Gezeitengesetz",), body="")

    rule = next(c for c in canon.link_candidates() if c.category == "regel")

    worlds = [entry.world for entry in rule.entries]
    assert worlds.count(SALT) == 2  # both reach Nebelfurt; the author links one of them
    with pytest.raises(InvalidInput, match="Je Welt"):
        canon.link_entries(
            [ref(SALT, "gezeitengesetz"), ref(SALT, "kai"), ref(NEBEL, "gezeitengesetz")]
        )


def test_archived_worlds_take_no_part_in_the_search(canon: CanonService) -> None:
    canon.archive_world(NEBEL)

    assert [c.name for c in canon.link_candidates()] == ["Meister Oren"]


def test_linking_makes_a_group_that_is_open_until_aligned(canon: CanonService) -> None:
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])

    assert [(e.world_name, e.state) for e in group.entries] == [
        ("Die Salzmark", "offen"),
        ("Glimmergrund", "offen"),
    ]
    assert group.differs
    assert canon.link_group_of(GLIM, "oren") == group
    assert canon.link_group_of(NEBEL, "meister-oren") is None
    # The Nebelfurt entry is still a candidate and would join the group.
    oren = next(c for c in canon.link_candidates() if c.category == "figur")
    assert oren.group == group.id


def test_aligning_writes_the_same_entry_into_each_world_and_keeps_identifiers(
    canon: CanonService,
) -> None:
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])

    aligned = canon.align_entries(
        group.id,
        [ref(SALT, "meister-oren"), ref(GLIM, "oren")],
        name="Meister Oren",
        aliases=["Oren", "Meister Oren", "der Alte vom Kai"],
        category="figur",
        body="Brückenbauer, alt.",
    )

    for world, entry_id in ((SALT, "meister-oren"), (GLIM, "oren")):
        entry = canon.get_entry(world, entry_id)
        assert (entry.name, entry.aliases, entry.body) == (
            "Meister Oren",
            ("Oren", "der Alte vom Kai"),
            "Brückenbauer, alt.",
        )
    assert [e.state for e in aligned.entries] == ["gleich", "gleich"]
    assert not aligned.differs
    assert canon.link_candidates()[0].name == "Gezeitengesetz"


def test_a_later_change_shows_as_new_and_old_until_taken_over(canon: CanonService) -> None:
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    refs = [ref(SALT, "meister-oren"), ref(GLIM, "oren")]
    canon.align_entries(group.id, refs, name="Oren", aliases=[], category="figur", body="A")

    canon.update_entry(GLIM, "oren", body="B")
    changed = canon.link_group(group.id)
    assert [e.state for e in changed.entries] == ["alt", "neu"]
    assert changed.differs
    assert canon.link_groups()[0].id == group.id

    taken = canon.take_over_entry(group.id, ref(GLIM, "oren"))
    assert [e.state for e in taken.entries] == ["gleich", "gleich"]
    assert canon.get_entry(SALT, "meister-oren").body == "B"

    # Category and status do not count.
    canon.update_entry(SALT, "meister-oren", category="kultur", status="entwurf")
    assert not canon.link_group(group.id).differs


def test_marking_apart_hides_the_pair_for_good(canon: CanonService) -> None:
    canon.mark_apart([ref(SALT, "gezeitengesetz"), ref(NEBEL, "gezeitengesetz")])

    assert [c.name for c in canon.link_candidates()] == ["Meister Oren"]
    # Linking them anyway forgets the mark.
    canon.link_entries([ref(SALT, "gezeitengesetz"), ref(NEBEL, "gezeitengesetz")])
    assert canon._links._read()[1] == set()


def test_unlinking_the_second_last_entry_ends_the_group(canon: CanonService) -> None:
    group = canon.link_entries(
        [ref(SALT, "meister-oren"), ref(GLIM, "oren"), ref(NEBEL, "meister-oren")]
    )

    rest = canon.unlink_entry(group.id, ref(NEBEL, "meister-oren"))
    assert rest is not None
    assert len(rest.entries) == 2
    assert canon.unlink_entry(group.id, ref(GLIM, "oren")) is None
    assert canon.link_groups() == []
    with pytest.raises(NotFound):
        canon.link_group(group.id)


def test_deleting_an_entry_or_a_world_takes_it_out_of_its_group(canon: CanonService) -> None:
    group = canon.link_entries(
        [ref(SALT, "meister-oren"), ref(GLIM, "oren"), ref(NEBEL, "meister-oren")]
    )
    canon.mark_apart([ref(SALT, "gezeitengesetz"), ref(NEBEL, "gezeitengesetz")])

    canon.delete_entry(GLIM, "oren")
    assert [e.world for e in canon.link_group(group.id).entries] == [SALT, NEBEL]

    canon.archive_world(NEBEL)
    canon.delete_world(NEBEL, "Nebelfurt")
    assert canon.link_groups() == []
    assert canon._links._read() == ([], set())


def test_an_entry_gone_by_hand_shows_as_missing(canon: CanonService, store: DocumentStore) -> None:
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    store.delete("worlds/glimmergrund/canon/figur/oren.md")

    shown = canon.link_group(group.id)
    assert [e.state for e in shown.entries] == ["gleich", "fehlt"]
    assert shown.name == "Meister Oren"


def test_a_group_joins_new_entries_but_never_two_groups(canon: CanonService) -> None:
    oren = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    rule = canon.link_entries([ref(SALT, "gezeitengesetz"), ref(NEBEL, "gezeitengesetz")])

    joined = canon.link_entries([ref(GLIM, "oren"), ref(NEBEL, "meister-oren")])
    assert joined.id == oren.id
    assert len(joined.entries) == 3
    with pytest.raises(InvalidInput, match="zwei verschiedenen Gruppen"):
        canon.link_entries([ref(GLIM, "oren"), ref(NEBEL, "gezeitengesetz")])
    assert rule.id != oren.id


def test_wrong_input_is_refused(canon: CanonService) -> None:
    with pytest.raises(InvalidInput, match="mindestens zwei"):
        canon.link_entries([ref(SALT, "meister-oren")])
    with pytest.raises(NotFound):
        canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "fehlt")])
    with pytest.raises(InvalidInput):
        canon.link_entries([ref(SALT, "../x"), ref(GLIM, "oren")])
    with pytest.raises(InvalidInput, match="mindestens zwei"):
        canon.mark_apart([ref(SALT, "meister-oren")])
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    with pytest.raises(NotFound):
        canon.keep_entry_own(group.id, ref(NEBEL, "meister-oren"))
    with pytest.raises(NotFound):
        canon.take_over_entry(group.id, ref(NEBEL, "meister-oren"))
    with pytest.raises(InvalidInput, match="selbst"):
        canon.take_over_entry(group.id, ref(GLIM, "oren"), [ref(GLIM, "oren")])
    with pytest.raises(NotFound):
        canon.unlink_entry(group.id, ref(NEBEL, "meister-oren"))
    with pytest.raises(NotFound):
        canon.align_entries(
            group.id, [ref(NEBEL, "meister-oren")], name="X", aliases=[], category="figur", body=""
        )
    with pytest.raises(InvalidInput, match="Keine Einträge"):
        canon.align_entries(group.id, [], name="X", aliases=[], category="figur", body="")
    with pytest.raises(NotFound):
        canon.link_group("00000000")


def test_a_group_holds_at_most_max_members(canon: CanonService) -> None:
    refs = []
    for number in range(MAX_MEMBERS + 1):
        world = canon.create_world(f"Welt {number}", "")
        canon.create_entry(world.id, "figur", "Oren", body="")
        refs.append(ref(world.id, "oren"))

    with pytest.raises(InvalidInput, match=f"Höchstens {MAX_MEMBERS}"):
        canon.link_entries(refs)


@pytest.mark.parametrize(
    "header",
    [
        {"gruppen": "x"},
        {"gruppen": [{"kennung": "zz", "eintraege": []}]},
        {"gruppen": [{"kennung": "0a0a0a0a", "eintraege": "x"}]},
        {"gruppen": [{"kennung": "0a0a0a0a", "eintraege": [{"welt": "a"}]}]},
        {
            "gruppen": [
                {
                    "kennung": "0a0a0a0a",
                    "eintraege": [
                        {"welt": "a", "eintrag": "b", "stand": "x"},
                        {"welt": "c", "eintrag": "b"},
                    ],
                }
            ]
        },
        {"gruppen": [{"kennung": "0a0a0a0a", "eintraege": [{"welt": "a", "eintrag": "b"}]}]},
        {"gruppen": ["x"]},
        {
            "gruppen": [
                {
                    "kennung": "0a0a0a0a",
                    "eintraege": [
                        {"welt": "a", "eintrag": "b", "eigen": "ja"},
                        {"welt": "c", "eintrag": "b"},
                    ],
                }
            ]
        },
        {
            "gruppen": [
                {
                    "kennung": "0a0a0a0a",
                    "stand": "x",
                    "eintraege": [{"welt": "a", "eintrag": "b"}, {"welt": "c", "eintrag": "b"}],
                }
            ]
        },
        {"getrennt": [["a/b"]]},
        {"getrennt": [["a/b", "a-b"]]},
        {"getrennt": [["a/b", "a/b"]]},
    ],
)
def test_a_broken_file_is_reported(
    canon: CanonService, store: DocumentStore, header: dict[str, object]
) -> None:
    store.write(PATH, header, "")  # type: ignore[arg-type]  # deliberately broken header

    with pytest.raises(InvalidInput):
        canon.link_groups()


def test_two_groups_with_one_identifier_are_reported(
    canon: CanonService, store: DocumentStore
) -> None:
    members: list[HeaderValue] = [{"welt": "a", "eintrag": "b"}, {"welt": "c", "eintrag": "d"}]
    group: HeaderValue = {"kennung": "0a0a0a0a", "eintraege": members}
    store.write(PATH, {"gruppen": [group, group]}, "")

    with pytest.raises(InvalidInput, match="doppelt"):
        canon.link_groups()


def test_the_fingerprint_covers_name_aliases_and_text_only(canon: CanonService) -> None:
    entry = canon.get_entry(SALT, "meister-oren")
    before = fingerprint(entry)

    canon.update_entry(SALT, "meister-oren", status="entwurf")
    assert fingerprint(canon.get_entry(SALT, "meister-oren")) == before
    canon.update_entry(SALT, "meister-oren", aliases=["Orenmeister"])
    assert fingerprint(canon.get_entry(SALT, "meister-oren")) != before


def aligned(canon: CanonService) -> str:
    """Oren of three worlds, linked and brought in line with the text "A"."""
    refs = [ref(SALT, "meister-oren"), ref(GLIM, "oren"), ref(NEBEL, "meister-oren")]
    group = canon.link_entries(refs)
    canon.align_entries(group.id, refs, name="Oren", aliases=[], category="figur", body="A")
    return group.id


def test_two_different_changes_show_as_different(canon: CanonService) -> None:
    group_id = aligned(canon)
    canon.update_entry(SALT, "meister-oren", body="B")
    canon.update_entry(GLIM, "oren", body="C")

    states = [e.state for e in canon.link_group(group_id).entries]
    assert states == ["verschieden", "verschieden", "alt"]

    # The same change in two worlds is one change.
    canon.update_entry(GLIM, "oren", body="B")
    assert [e.state for e in canon.link_group(group_id).entries] == ["neu", "neu", "alt"]


def test_an_entry_that_caught_up_by_hand_counts_as_equal(canon: CanonService) -> None:
    group_id = aligned(canon)
    canon.update_entry(SALT, "meister-oren", body="B")
    canon.update_entry(NEBEL, "meister-oren", body="C")
    canon.update_entry(NEBEL, "meister-oren", body="A")

    assert [e.state for e in canon.link_group(group_id).entries] == ["neu", "alt", "alt"]


def test_an_entry_written_alone_is_new_against_open_ones(canon: CanonService) -> None:
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    canon.align_entries(
        group.id, [ref(SALT, "meister-oren")], name="O", aliases=[], category="figur", body="A"
    )

    states = [e.state for e in canon.link_group(group.id).entries]
    assert states == ["neu", "offen"]


def test_keeping_an_entry_different_ends_the_difference(canon: CanonService) -> None:
    group_id = aligned(canon)
    canon.update_entry(GLIM, "oren", body="Hier anders.")

    kept = canon.keep_entry_own(group_id, ref(GLIM, "oren"))
    assert [e.state for e in kept.entries] == ["gleich", "eigen", "gleich"]
    assert not kept.differs

    # A take-over to all leaves it alone; one aimed at it brings it back in line.
    canon.update_entry(SALT, "meister-oren", body="B")
    everyone = canon.take_over_entry(group_id, ref(SALT, "meister-oren"))
    assert [e.state for e in everyone.entries] == ["gleich", "eigen", "gleich"]
    assert canon.get_entry(GLIM, "oren").body == "Hier anders."
    back = canon.take_over_entry(group_id, ref(SALT, "meister-oren"), [ref(GLIM, "oren")])
    assert [e.state for e in back.entries] == ["gleich", "gleich", "gleich"]


def test_copy_targets_tell_what_a_copy_would_do(canon: CanonService) -> None:
    canon.create_world("Aschfeld", "")
    canon.create_world("Alt", "")
    canon.archive_world("alt")

    targets = canon.copy_targets(ref(SALT, "meister-oren"))
    assert [(t.world_name, t.state, t.entry) for t in targets] == [
        ("Aschfeld", "neu", None),
        ("Glimmergrund", "ersetzt", "oren"),
        ("Nebelfurt", "ersetzt", "meister-oren"),
    ]

    canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    canon.create_world("Moor", "")
    canon.create_entry("moor", "figur", "Oren", body="")
    canon.link_entries([ref(NEBEL, "meister-oren"), ref("moor", "oren")])
    states = [(t.world, t.state) for t in canon.copy_targets(ref(SALT, "meister-oren"))]
    assert states == [
        ("aschfeld", "neu"),
        (GLIM, "verknuepft"),
        ("moor", "andere_gruppe"),
        (NEBEL, "andere_gruppe"),
    ]


def test_copying_creates_or_replaces_entries_and_links_them(canon: CanonService) -> None:
    canon.create_world("Aschfeld", "")

    group = canon.copy_entry(ref(SALT, "meister-oren"), ["aschfeld", GLIM])

    assert [(e.world, e.entry, e.state) for e in group.entries] == [
        (SALT, "meister-oren", "gleich"),
        ("aschfeld", "meister-oren", "gleich"),
        (GLIM, "oren", "gleich"),
    ]
    for world, entry_id in (("aschfeld", "meister-oren"), (GLIM, "oren")):
        copy = canon.get_entry(world, entry_id)
        assert (copy.name, copy.aliases, copy.body) == ("Meister Oren", ("Oren",), "Brückenbauer.")

    # A later change in the source shows in the copies and is taken over in one go.
    canon.update_entry(SALT, "meister-oren", body="Neu.")
    assert [e.state for e in canon.link_group(group.id).entries] == ["neu", "alt", "alt"]
    canon.take_over_entry(group.id, ref(SALT, "meister-oren"))
    assert canon.get_entry("aschfeld", "meister-oren").body == "Neu."

    # Copying again into a linked world brings it in line, too.
    canon.update_entry(GLIM, "oren", body="Kai.")
    again = canon.copy_entry(ref(SALT, "meister-oren"), [GLIM])
    assert not again.differs


def test_copying_refuses_wrong_worlds(canon: CanonService) -> None:
    canon.link_entries([ref(NEBEL, "meister-oren"), ref(GLIM, "oren")])
    canon.create_world("Alt", "")
    canon.archive_world("alt")

    with pytest.raises(InvalidInput, match="Keine Welt"):
        canon.copy_entry(ref(SALT, "meister-oren"), [])
    with pytest.raises(InvalidInput, match="anderen Gruppe"):
        canon.copy_entry(ref(SALT, "meister-oren"), [NEBEL])
    with pytest.raises(InvalidInput, match="kann nicht kopiert"):
        canon.copy_entry(ref(SALT, "meister-oren"), [SALT])
    with pytest.raises(InvalidInput, match="kann nicht kopiert"):
        canon.copy_entry(ref(SALT, "meister-oren"), ["alt"])
    with pytest.raises(NotFound):
        canon.copy_entry(ref(SALT, "meister-oren"), ["gibt-es-nicht"])
    with pytest.raises(NotFound):
        canon.copy_targets(ref(SALT, "fehlt"))


def test_images_go_along_only_into_new_entries(canon: CanonService) -> None:
    canon.create_world("Aschfeld", "")
    canon.add_entry_image(SALT, "meister-oren", png())

    canon.copy_entry(ref(SALT, "meister-oren"), ["aschfeld", GLIM], images=True)

    assert len(canon.get_entry("aschfeld", "meister-oren").images) == 1
    assert canon.get_entry(GLIM, "oren").images == ()
    canon.create_world("Moor", "")
    canon.copy_entry(ref(SALT, "meister-oren"), ["moor"])
    assert canon.get_entry("moor", "meister-oren").images == ()


def test_a_take_over_into_some_leaves_the_rest_old(canon: CanonService) -> None:
    group_id = aligned(canon)
    canon.update_entry(SALT, "meister-oren", body="B")

    some = canon.take_over_entry(group_id, ref(SALT, "meister-oren"), [ref(GLIM, "oren")])
    assert [e.state for e in some.entries] == ["neu", "neu", "alt"]


def test_entries_brought_in_line_apart_are_different(canon: CanonService) -> None:
    group_id = aligned(canon)
    for world, entry_id, body in ((SALT, "meister-oren", "B"), (NEBEL, "meister-oren", "C")):
        canon.align_entries(
            group_id, [ref(world, entry_id)], name="Oren", aliases=[], category="figur", body=body
        )
    canon.keep_entry_own(group_id, ref(NEBEL, "meister-oren"))

    states = [e.state for e in canon.link_group(group_id).entries]
    assert states == ["verschieden", "verschieden", "eigen"]


def test_an_entry_that_already_holds_the_change_counts_as_new(canon: CanonService) -> None:
    group_id = aligned(canon)
    canon.align_entries(
        group_id, [ref(SALT, "meister-oren")], name="Oren", aliases=[], category="figur", body="B"
    )
    canon.update_entry(GLIM, "oren", body="B")

    assert [e.state for e in canon.link_group(group_id).entries] == ["neu", "neu", "alt"]
