"""What fits the scene: ranking of canon entries and passages of earlier chapters (ADR-133).

The writing request fills its canon share and its findings share by what the next passage is
about, not by category (step 11.25, experiment V.61). The scene is the author's instruction and
the end of the current chapter. Ranking is full text search with SQLite FTS5 and bm25, built per
request in memory - no AI, nothing stored, no access to ``storage``.

Order of the entries: (1) entries whose name or an alias the instruction names, as a word, also
inflected; (2) the rest by full text score - a hit in name or aliases counts ten times, a term of
the instruction three times as much as a term of the chapter's end; (3) entries without a hit in
category order. Passages are paragraphs of earlier chapters, joined until they hold at least
``PASSAGE_WORDS`` words, ranked by the same score.
"""

import re
import sqlite3
from collections.abc import Sequence
from contextlib import closing
from dataclasses import dataclass
from typing import Final

from skriptorium.canon import CanonEntry
from skriptorium.context.parts import Known, Part, category_rank, estimate_tokens
from skriptorium.manuscript import Chapter

# Words of the chapter's end that describe the scene.
TAIL_WORDS: Final = 250
# Paragraphs are joined to passages of at least this many words.
PASSAGE_WORDS: Final = 120
# Weights: name and aliases against text; instruction against chapter's end.
_TITLE_WEIGHT: Final = 10.0
_INSTRUCTION_WEIGHT: Final = 3.0
_MIN_TERM: Final = 4
_STEM: Final = 6
FINDINGS_HEADING: Final = "# Frühere Stellen der Geschichte (wörtlich, Auszüge)"
_ARTICLES: Final = ("der ", "die ", "das ", "den ", "dem ", "des ")
_WORDS = re.compile(r"[^\W\d_]+")
_STOP: Final = frozenset(
    {
        "aber",
        "alle",
        "allem",
        "allen",
        "aller",
        "alles",
        "also",
        "auch",
        "bevor",
        "bist",
        "dann",
        "darf",
        "dass",
        "dein",
        "deine",
        "dich",
        "dies",
        "diese",
        "dieser",
        "doch",
        "dort",
        "durch",
        "eine",
        "einem",
        "einen",
        "einer",
        "eines",
        "etwas",
        "euch",
        "gegen",
        "hatte",
        "hier",
        "hinter",
        "immer",
        "jede",
        "jeder",
        "jetzt",
        "kann",
        "kein",
        "keine",
        "mich",
        "nach",
        "nicht",
        "noch",
        "ohne",
        "schon",
        "sehr",
        "sein",
        "seine",
        "seinem",
        "seinen",
        "sich",
        "sind",
        "soll",
        "über",
        "unter",
        "wenn",
        "wieder",
        "wird",
        "weil",
        "waren",
        "fragt",
        "geht",
        "kommt",
        "sagt",
        "steht",
    }
)


@dataclass(frozen=True)
class Scene:
    """What the next passage is about: the instruction and the end of the current chapter."""

    instruction: str
    tail: str


def scene(instruction: str, current: Chapter) -> Scene:
    """The scene of a writing request on ``current``."""
    return Scene(instruction, " ".join(current.text.split()[-TAIL_WORDS:]))


def rank_entries(candidates: Sequence[Known], at: Scene) -> list[Known]:
    """``candidates`` in the order they should fill the request (ADR-133)."""
    scores = _scores([(_title(k.entry), k.entry.body) for k in candidates], at)
    keyed = sorted(
        zip(candidates, scores, strict=True),
        key=lambda pair: (
            not _named(pair[0].entry, at.instruction),
            pair[1] == 0.0,
            pair[1],
            category_rank(pair[0].entry),
        ),
    )
    return [known for known, _ in keyed]


def findings(
    chapters: Sequence[Chapter], current: Chapter, covered: str, at: Scene, room: int
) -> Part | None:
    """Passages of chapters before ``current`` that fit the scene, within ``room`` tokens.

    Passages contained in ``covered`` (the last pages already in the request) are left out.
    They enter in the order of the story, each marked with its chapter; ``None`` if none fits.
    """
    passages = [
        (chapter.number, passage)
        for chapter in chapters
        if chapter.number < current.number
        for passage in _passages(chapter.text)
        if passage not in covered
    ]
    scores = _scores([("", text) for _, text in passages], at)
    ranked = sorted((i for i, score in enumerate(scores) if score < 0), key=lambda i: scores[i])
    room -= estimate_tokens(FINDINGS_HEADING + "\n\n")
    chosen: list[int] = []
    for i in ranked:
        cost = estimate_tokens(_marked(passages[i]) + "\n\n")
        if cost <= room:
            chosen.append(i)
            room -= cost
    if not chosen:
        return None
    text = "\n\n".join(_marked(passages[i]) for i in sorted(chosen))
    return Part("fundstellen", "Frühere Stellen", f"{FINDINGS_HEADING}\n\n{text}")


def _marked(passage: tuple[int, str]) -> str:
    return f"[Kapitel {passage[0]}] {passage[1]}"


def _passages(text: str) -> list[str]:
    passages: list[str] = []
    current: list[str] = []
    for paragraph in (p.strip() for p in text.split("\n\n")):
        if not paragraph:
            continue
        current.append(paragraph)
        if sum(len(p.split()) for p in current) >= PASSAGE_WORDS:
            passages.append("\n\n".join(current))
            current = []
    if current:
        passages.append("\n\n".join(current))
    return passages


def _title(entry: CanonEntry) -> str:
    return " ".join([entry.name, *entry.aliases])


def _labels(entry: CanonEntry) -> list[str]:
    labels = []
    for label in (entry.name, *entry.aliases):
        low = label.casefold().strip()
        for article in _ARTICLES:
            low = low.removeprefix(article)
        if len(low) >= _MIN_TERM:
            labels.append(low)
    return labels


def _named(entry: CanonEntry, text: str) -> bool:
    """Name or alias stands in ``text`` as a word; up to two more letters allow inflection."""
    low = text.casefold()
    return any(re.search(rf"\b{re.escape(label)}\w{{0,2}}\b", low) for label in _labels(entry))


def _terms(text: str) -> list[str]:
    """Search terms: words of at least four letters without stop words, long ones cut to a stem."""
    terms: list[str] = []
    for word in _WORDS.findall(text.casefold()):
        if len(word) < _MIN_TERM or word in _STOP:
            continue
        stem = word[:_STEM] if len(word) > _STEM + 1 else word
        if stem not in terms:
            terms.append(stem)
    return terms


def _scores(docs: Sequence[tuple[str, str]], at: Scene) -> list[float]:
    """Score per document (title, text): smaller fits better, 0.0 no hit."""
    focus = _bm25(docs, at.instruction)
    end = _bm25(docs, at.tail)
    return [_INSTRUCTION_WEIGHT * a + b for a, b in zip(focus, end, strict=True)]


def _bm25(docs: Sequence[tuple[str, str]], query: str) -> list[float]:
    terms = _terms(query)
    if not terms or not docs:
        return [0.0] * len(docs)
    scores = [0.0] * len(docs)
    with closing(sqlite3.connect(":memory:")) as con:
        con.execute(
            "CREATE VIRTUAL TABLE d USING fts5"
            "(title, body, tokenize='unicode61 remove_diacritics 0')"
        )
        con.executemany(
            "INSERT INTO d(rowid, title, body) VALUES (?, ?, ?)",
            [(i, title, body) for i, (title, body) in enumerate(docs, start=1)],
        )
        match = " OR ".join(f'"{term}"*' for term in terms)
        rows = con.execute(
            "SELECT rowid, bm25(d, ?, 1.0) FROM d WHERE d MATCH ?", (_TITLE_WEIGHT, match)
        )
        for rowid, score in rows:
            scores[rowid - 1] = score
    return scores
