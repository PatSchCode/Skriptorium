"""Canon entries linked across worlds (step 11.20, ADR-131)."""

from pathlib import Path

import pytest

from skriptorium.canon import CanonService, EntryRef, InvalidInput, NotFound, fingerprint
from skriptorium.canon.links import MAX_MEMBERS, PATH
from skriptorium.storage import DocumentStore, HeaderValue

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


def test_a_later_change_shows_as_a_difference_until_it_is_kept(canon: CanonService) -> None:
    group = canon.link_entries([ref(SALT, "meister-oren"), ref(GLIM, "oren")])
    refs = [ref(SALT, "meister-oren"), ref(GLIM, "oren")]
    canon.align_entries(group.id, refs, name="Oren", aliases=[], category="figur", body="A")

    canon.update_entry(GLIM, "oren", body="B")
    changed = canon.link_group(group.id)
    assert [e.state for e in changed.entries] == ["gleich", "geaendert"]
    assert changed.differs
    assert canon.link_groups()[0].id == group.id

    kept = canon.accept_entry(group.id, ref(GLIM, "oren"))
    assert [e.state for e in kept.entries] == ["gleich", "gleich"]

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
    assert [e.state for e in shown.entries] == ["offen", "fehlt"]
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
        canon.accept_entry(group.id, ref(NEBEL, "meister-oren"))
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
