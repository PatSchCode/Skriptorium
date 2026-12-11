"""A character card taken over as a figure (step 12.3, ADR-137).

A SillyTavern or Chub card is cut into parts the author chooses from, then one figure entry is
built from the chosen parts in the Markdown import format. Nothing is stored here; the result
goes into the usual import preview.

Cutting:

- The description is split into properties at lines ``Label: text`` (label up to 40 characters
  and five words, no sentence marks). Following lines and list lines belong to the property
  before; a paragraph without label after a blank line is a property of its own, named after its
  first words, in the section of the one before. ``personality`` and ``scenario`` become
  properties too. A bracketed line ``[Label= "a", "b"]`` or ``[Label: a, b]`` (a common card
  format) is a property of its own, its quoted values as a plain list.
- Each label proposes a section by word lists (``_SECTION_WORDS``); otherwise "Weiteres".
- Greetings become scenes without HTML; their images, the field ``avatar`` and the images in
  the creator's notes are listed as addresses. Nothing is loaded.
- Example dialogues are split at ``<START>``.
- ``{{char}}`` becomes the name everywhere; ``{{user}}`` stays until the figure is built. Then
  the possessive ``{{user}}'s`` becomes "dein" for the word "du", otherwise the word with "s".

Building: properties under their sections in the order of the figure's template, then
"Weiteres"; the lorebook as section "Hintergrund" and the dialogues as "Sprechproben", both on
choice. Properties of the section "Aliasse" add their values as aliases.
"""

import html
import re
from collections.abc import Sequence
from dataclasses import dataclass, replace
from typing import Final

from skriptorium.canon.importers.sillytavern import (
    _PNG_SIGNATURE,
    CardImage,
    CardLore,
    CardScene,
    CardTrait,
    CharacterCard,
    TraitSection,
    TranslatedMaterial,
    _card,
    _card_from_png,
    _Entry,
    _entry_markdown,
    _json,
    _line,
    _lorebook,
    _protect,
    _replace_char,
    _text,
    _usable,
    translate_sillytavern,
)
from skriptorium.canon.sections import SECTIONS
from skriptorium.storage import InvalidInput

ALIASES: Final = "Aliasse"
OTHER: Final = "Weiteres"
BACKGROUND: Final = "Hintergrund"
SPEECH_SAMPLES: Final = "Sprechproben"
# Bounds of what the author may send back for building.
MAX_PARTS: Final = 400
MAX_TEXT: Final = 40_000
MAX_TOTAL: Final = 400_000

_LABEL: Final = re.compile(r"^[ \t]*([^\W\d_][\w '\u2019()/&+-]{0,39}?)[ \t]*:[ \t]*(.*)$")
# A Markdown heading names a property too; the second group stays empty.
_HEADING_LABEL: Final = re.compile(r"^[ \t]*#{1,6}[ \t]+([^#\n]{1,40}?)[ \t#]*()$")
# A bracketed property of the form ``[Label= "a", "b"]`` or ``[Label: a, b]``.
_BRACKET_LABEL: Final = re.compile(
    r"^[ \t]*\[[ \t]*([^\W\d_][\w '\u2019/&+-]{0,39}?)[ \t]*[=:][ \t]*(.*?)[ \t]*\][ \t]*$"
)
_QUOTED: Final = re.compile(r'"([^"]*)"')
_LIST_LINE: Final = re.compile(r"^[ \t]*(?:[-*•]|\d+[.)])[ \t]+")
_IMAGE: Final = re.compile(r"""<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
_MD_IMAGE: Final = re.compile(r"!\[[^\]]*\]\(\s*([^)\s]+)")
_MD_IMAGE_WHOLE: Final = re.compile(r"!\[[^\]]*\]\([^)]*\)")
_TAG: Final = re.compile(r"<[^>]*>")
_START: Final = re.compile(r"<START>", re.IGNORECASE)
_USER: Final = re.compile(r"\{\{\s*user\s*\}\}|<user>", re.IGNORECASE)
_USER_POSSESSIVE: Final = re.compile(r"(?:\{\{\s*user\s*\}\}|<user>)['\u2019]s\b", re.IGNORECASE)
_BLANKS: Final = re.compile(r"\n{3,}")
# A line ending like this closes its paragraph; the next line without label starts a property.
_ENDS_SENTENCE: Final = re.compile(r"[.!?…)\"”*]\s*$")
_FIRST_WORDS: Final = 5
_LABEL_WORDS: Final = 5

# Words in a label and the section they propose, checked in this order (step 12.3).
_ALIAS_LABELS: Final = frozenset(
    {
        "name",
        "full name",
        "nickname",
        "nicknames",
        "alias",
        "aliases",
        "internet tag",
        "username",
        "handle",
        "spitzname",
        "voller name",
    }
)
_SECTION_WORDS: Final[tuple[tuple[TraitSection, tuple[str, ...]], ...]] = (
    (
        "Aussehen",
        (
            "appearance",
            "looks",
            "body",
            "height",
            "hair",
            "eyes",
            "clothing",
            "clothes",
            "outfit",
            "age",
            "species",
            "aussehen",
            "alter",
            "kleidung",
        ),
    ),
    (
        "Fähigkeiten",
        ("skill", "abilit", "power", "talent", "fähigkeit", "stärke"),
    ),
    (
        "Beziehungen",
        ("relationship", "relation", "friends", "family", "beziehung", "familie"),
    ),
    (
        "Geschichte",
        (
            "job",
            "occupation",
            "work",
            "career",
            "hobb",
            "religion",
            "goal",
            "background",
            "backstory",
            "history",
            "education",
            "geschichte",
            "beruf",
            "ziel",
            "herkunft",
        ),
    ),
    (
        "Wesen",
        (
            "personality",
            "like",
            "dislike",
            "talking",
            "speech",
            "speaking",
            "voice",
            "fear",
            "quirk",
            "habit",
            "sex",
            "intimacy",
            "fantas",
            "kink",
            "trait",
            "mannerism",
            "behavio",
            "wesen",
            "persönlichkeit",
            "vorliebe",
            "abneigung",
            "angst",
        ),
    ),
)


@dataclass(frozen=True)
class FigurePart:
    """A chosen property as the author sends it back for building."""

    label: str
    text: str
    section: TraitSection
    labelled: bool


def read_card_file(data: bytes) -> TranslatedMaterial:
    """The import Markdown of a SillyTavern file (ADR-065) and, for a card, its parts.

    Raises:
        InvalidInput: Too large, not a SillyTavern file, or broken; the message names no content.
    """
    material = translate_sillytavern(data)
    document = _json(_card_from_png(data) if data.startswith(_PNG_SIGNATURE) else data)
    card = _card(document) if isinstance(document, dict) else None
    if card is None:
        return material
    top = document if isinstance(document, dict) else {}
    return replace(material, card=read_card(card, top))


def read_card(card: dict[str, object], top: dict[str, object]) -> CharacterCard:
    """Cut the fields of a card (``data`` of V2/V3, or a V1 card) into parts."""
    name = _usable(_line(_text(card.get("name"))), "Figur ohne Namen", "Figur", [])
    nickname = _line(_text(card.get("nickname")))
    traits = _traits(_replace_char(_text(card.get("description")), name))
    extra: tuple[tuple[str, str, TraitSection], ...] = (
        ("personality", "Personality", "Wesen"),
        ("scenario", "Scenario", "Weiteres"),
    )
    for field, label, section in extra:
        text = _replace_char(_text(card.get(field)), name).strip()
        if text:
            traits.append(CardTrait(label, _clean(text), section, labelled=True))
    book = card.get("character_book")
    lore = (
        tuple(
            CardLore(entry.name, entry.aliases, entry.body) for entry in _lorebook(book, name, [])
        )
        if isinstance(book, dict)
        else ()
    )
    images: list[CardImage] = []
    avatars = [_text(card.get("avatar")), _text(top.get("avatar"))]
    images.extend(CardImage(url, "portrait") for url in avatars[:2] if _is_address(url))
    scenes = []
    greetings = [card.get("first_mes"), *_strings(card.get("alternate_greetings"))]
    for greeting in greetings:
        raw = _text(greeting)
        found = _addresses(raw)
        text = _clean(_replace_char(_without_html(raw), name))
        if not text:
            continue
        image = found[0] if found else None
        scenes.append(CardScene(text, image))
        images.extend(CardImage(url, "scene") for url in found[:1])
    images.extend(CardImage(url, "notes") for url in _addresses(_text(card.get("creator_notes"))))
    dialogs = tuple(
        text
        for part in _START.split(_text(card.get("mes_example")))
        if (text := _clean(_replace_char(_without_html(part), name)))
    )
    unique: dict[str, CardImage] = {}
    for found_image in images:
        unique.setdefault(found_image.url, found_image)
    return CharacterCard(
        name=name,
        aliases=(nickname,) if nickname and nickname != name else (),
        creator=_line(_text(card.get("creator"))),
        traits=tuple(traits),
        lore=lore,
        scenes=tuple(scenes),
        dialogs=dialogs,
        images=tuple(unique.values()),
    )


def figure_markdown(
    name: str,
    aliases: Sequence[str],
    traits: Sequence[FigurePart],
    lore: Sequence[CardLore],
    dialogs: Sequence[str],
    user_word: str,
) -> str:
    """One figure entry in the import format, built from the chosen parts.

    Raises:
        InvalidInput: Too many parts or too much text.
    """
    texts = [t.text for t in traits] + [entry.text for entry in lore] + list(dialogs)
    if len(texts) > MAX_PARTS:
        raise InvalidInput(f"Höchstens {MAX_PARTS} Teile")
    if any(len(text) > MAX_TEXT for text in texts) or sum(map(len, texts)) > MAX_TOTAL:
        raise InvalidInput("Zu viel Text für eine Figur")
    own_name = _usable(_line(name), "Figur ohne Namen", "Figur", [])
    names = [*aliases]
    by_section: dict[str, list[str]] = {}
    for trait in traits:
        text = _user(trait.text.strip(), user_word)
        if trait.section == ALIASES:
            names.extend(part for part in re.split(r"[,;]", text))
            continue
        if not text:
            continue
        block = f"{_line(trait.label)}: {text}" if trait.labelled else text
        by_section.setdefault(trait.section, []).append(_protect(block, 4))
    blocks = []
    for section in (*SECTIONS["figur"], OTHER):
        if section in by_section:
            blocks.append(f"### {section}\n" + "\n\n".join(by_section[section]))
    if lore:
        parts = [
            f"#### {_line(entry.name) or 'Eintrag'}\n{_protect(_user(entry.text, user_word), 5)}"
            for entry in lore
        ]
        blocks.append(f"### {BACKGROUND}\n" + "\n\n".join(parts))
    if dialogs:
        samples = [_protect(_user(text, user_word), 4) for text in dialogs]
        blocks.append(f"### {SPEECH_SAMPLES}\n" + "\n\n---\n\n".join(samples))
    kept = []
    for alias in (_line(re.sub(r"[,;]", " ", alias)) for alias in names):
        if alias and alias.casefold() != own_name.casefold() and alias not in kept:
            kept.append(alias)
    entry = _Entry(name=own_name, aliases=tuple(kept), body="\n\n".join(blocks))
    return "# Figuren\n\n" + _entry_markdown(entry) + "\n"


def section_for(label: str) -> TraitSection:
    """The section a label of a card proposes."""
    word = label.casefold().strip()
    if word in _ALIAS_LABELS:
        return "Aliasse"
    for section, words in _SECTION_WORDS:
        if any(part in word for part in words):
            return section
    return "Weiteres"


def _traits(description: str) -> list[CardTrait]:
    traits: list[CardTrait] = []
    lines: list[str] = []
    label = ""
    labelled = False
    section: TraitSection = "Weiteres"
    blank = False

    def close() -> None:
        text = _clean("\n".join(lines))
        if text or labelled:
            traits.append(CardTrait(label, text, section, labelled))

    for line in description.replace("\r\n", "\n").split("\n"):
        if not line.strip():
            blank = True
            continue
        bracket = _BRACKET_LABEL.match(line)
        match = bracket or _LABEL.match(line) or _HEADING_LABEL.match(line)
        starts = match is not None and len(match.group(1).split()) <= _LABEL_WORDS
        if bracket is not None and starts:
            if lines or labelled:
                close()
            label, labelled = bracket.group(1).strip(), True
            section = section_for(label)
            lines = [_unquoted(bracket.group(2))] if bracket.group(2).strip() else []
            # A bracketed property is one line; what follows starts a property of its own.
            close()
            lines, labelled, blank = [], False, False
            continue
        if starts and match is not None:
            if lines or labelled:
                close()
            label, labelled = match.group(1).strip().strip("*_").strip(), True
            section = section_for(label)
            lines = [match.group(2)] if match.group(2).strip() else []
        elif not _LIST_LINE.match(line) and (
            blank or (not lines and not labelled) or (lines and _ENDS_SENTENCE.search(lines[-1]))
        ):
            if lines or labelled:
                close()
            label, labelled = _first_words(line), False
            section = section if traits or labelled else "Weiteres"
            lines = [line]
        else:
            lines.append(line)
        blank = False
    if lines or labelled:
        close()
    return traits


def _unquoted(values: str) -> str:
    """``"a", "b"`` as ``a, b``; values without quotes stay as they are."""
    quoted = _QUOTED.findall(values)
    return ", ".join(value.strip() for value in quoted) if quoted else values.strip()


def _first_words(line: str) -> str:
    words = line.strip().strip("*_").split()
    head = " ".join(words[:_FIRST_WORDS])
    return f"„{head} …“" if len(words) > _FIRST_WORDS else f"„{head}“"


def _clean(text: str) -> str:
    return _BLANKS.sub("\n\n", text.replace("\r\n", "\n")).strip()


def _without_html(text: str) -> str:
    without = _TAG.sub("", _MD_IMAGE_WHOLE.sub("", text.replace("\r\n", "\n")))
    return html.unescape(without)


def _addresses(text: str) -> list[str]:
    found = [*_IMAGE.findall(text), *_MD_IMAGE.findall(text)]
    return [url for url in dict.fromkeys(found) if _is_address(url)]


def _is_address(url: str) -> bool:
    return url.startswith("https://") and len(url) <= 2000 and not any(c.isspace() for c in url)


def _strings(value: object) -> list[str]:
    return [item for item in value if isinstance(item, str)] if isinstance(value, list) else []


def _user(text: str, word: str) -> str:
    if not word.strip():
        return text
    owner = "dein" if word.strip().casefold() == "du" else f"{word}s"
    return _USER.sub(lambda _: word, _USER_POSSESSIVE.sub(lambda _: owner, text))
