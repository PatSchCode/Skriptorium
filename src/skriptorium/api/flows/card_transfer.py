"""Flow "Figurenkarte übertragen" (roadmap step 12.5, ADR-138, FR-030).

1. The interface reads the card (12.3) and sends one part after the other: the chosen traits,
   the lorebook, the example dialogs, each chosen scene.
2. Per part, ``context`` builds the request (translate and/or remove the passages that depend on
   discarded traits) and ``ai_gateway`` answers with the same numbered blocks.
3. A refused part goes once to the fallback model; the interface decides that (as for chats,
   ADR-130). Nothing is stored: the interface builds the figure, rule and stories from the
   answers, and only the confirmation in the import preview takes them over.

Every request is counted through ``record`` as ``kartenuebertragung``.
"""

import math
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from typing import Final

from skriptorium.ai_gateway import (
    CatalogModel,
    Completed,
    CompletionRequest,
    GatewayError,
    Message,
    ModelConfig,
    ModelProvider,
    TextChunk,
    Usage,
)
from skriptorium.api.flows.writing import error_kind
from skriptorium.api.usage import Kind
from skriptorium.context import (
    BuiltContext,
    CardBlock,
    CardPart,
    TransferredBlock,
    build_card_transfer,
    estimate_tokens,
    transferred_blocks,
)
from skriptorium.storage import InvalidInput

KIND: Final[Kind] = "kartenuebertragung"
# An answer without the answer block: the model did not do the task, mostly a refusal in words.
NO_RESULT: Final = "ohne_ergebnis"
# Carrying over, not inventing.
TEMPERATURE: Final = 0.2
# Bounds of what the interface may send.
MAX_BLOCKS: Final = 200
# A part's answer must fit the output room: 24,000 characters are about 7,300 tokens, a third
# more in German; the interface cuts longer parts at their blocks. With the hints of the
# discarded traits a part always fits the budget of ``context``.
MAX_BLOCK_CHARS: Final = 24_000
MAX_PART_CHARS: Final = 24_000
MAX_REMOVED: Final = 100
MAX_REMOVED_CHARS: Final = 2_000
MAX_PARTS: Final = 64
# Output room: German runs about a third longer than English, plus the block lines.
OUTPUT_FACTOR: Final = 1.6
OUTPUT_PER_BLOCK: Final = 30
MIN_OUTPUT_TOKENS: Final = 1_000

UsageRecorder = Callable[[Kind, str, Usage | None, str], None]


@dataclass(frozen=True)
class TransferPart:
    """One part of a card as the interface sends it."""

    part: CardPart
    blocks: tuple[CardBlock, ...]


@dataclass(frozen=True)
class TransferAnswer:
    """The blocks of one part in their order, what the request cost, and the kind of failure.

    ``missing`` counts blocks the answer left out; they stay as they were sent. With a failure
    ``blocks`` is empty.
    """

    blocks: tuple[TransferredBlock, ...]
    missing: int
    input_tokens: int
    output_tokens: int
    cost_usd: float | None
    failure: str | None = None


@dataclass(frozen=True)
class TransferEstimate:
    """What a run will roughly cost: requests and US dollars, ``None`` if prices are unknown."""

    requests: int
    low_usd: float | None
    high_usd: float | None


def estimate(
    figure: str,
    parts: Sequence[TransferPart],
    *,
    translate: bool,
    removed: Sequence[str],
    model: CatalogModel | None,
    user_word: str = "",
) -> TransferEstimate:
    """Estimate requests and cost of carrying ``parts`` over with ``model``.

    Nothing to do (neither translate nor remove) costs nothing.

    Raises:
        InvalidInput: Too much.
    """
    _check(parts, removed)
    if not parts or not (translate or any(text.strip() for text in removed)):
        return TransferEstimate(0, 0.0, 0.0)
    built = [_built(figure, part, translate, removed, user_word) for part in parts]
    if model is None or model.input_price is None or model.output_price is None:
        return TransferEstimate(len(parts), None, None)
    read = sum(context.estimated_tokens for context in built)
    written = sum(_text_tokens(part) for part in parts)
    low = read * model.input_price + written * model.output_price
    high = read * model.input_price + _output_room(parts) * model.output_price
    return TransferEstimate(len(parts), low / 1_000_000, high / 1_000_000)


async def transfer_part(
    provider: ModelProvider,
    figure: str,
    part: TransferPart,
    *,
    translate: bool,
    removed: Sequence[str],
    model: str,
    models: Mapping[str, ModelConfig],
    record: UsageRecorder | None = None,
    user_word: str = "",
) -> TransferAnswer:
    """Translate and/or clean one part of a card.

    Raises:
        InvalidInput: Unknown model, too much, or nothing to do.
    """
    if model not in models:
        raise InvalidInput(f"Unbekanntes Modell: {model}")
    _check((part,), removed)
    built = _built(figure, part, translate, removed, user_word)
    messages = tuple(Message(message.role, message.content) for message in built.messages)
    request = CompletionRequest(model, messages, _output_room((part,)), TEMPERATURE)
    text, usage, outcome = await _ask(provider, request, record)
    if outcome != "ok" or usage is None:
        return TransferAnswer((), 0, 0, 0, None, outcome)
    found = transferred_blocks(text)
    tokens = (usage.input_tokens or 0, usage.output_tokens or 0)
    if found is None:
        return TransferAnswer((), 0, *tokens, usage.cost_usd, NO_RESULT)
    blocks: list[TransferredBlock] = []
    missing = 0
    for number, sent in enumerate(part.blocks, start=1):
        answered = found.get(number)
        # A heading of the card (label, no text) is answered by its label alone.
        heading = not sent.text.strip()
        if (
            answered is None
            or (heading and not (answered.label or answered.dropped))
            or (not heading and not (answered.text or answered.dropped))
        ):
            missing += 1
            blocks.append(TransferredBlock(sent.label, sent.text, dropped=False))
            continue
        label = (answered.label or sent.label) if sent.label.strip() else ""
        blocks.append(TransferredBlock(label, answered.text, answered.dropped))
    return TransferAnswer(tuple(blocks), missing, *tokens, usage.cost_usd)


def _check(parts: Sequence[TransferPart], removed: Sequence[str]) -> None:
    if len(parts) > MAX_PARTS:
        raise InvalidInput(f"Höchstens {MAX_PARTS} Teile")
    if len(removed) > MAX_REMOVED or any(len(text) > MAX_REMOVED_CHARS for text in removed):
        raise InvalidInput(f"Höchstens {MAX_REMOVED} verworfene Eigenschaften")
    for part in parts:
        if len(part.blocks) > MAX_BLOCKS:
            raise InvalidInput(f"Höchstens {MAX_BLOCKS} Blöcke je Teil")
        sizes = [len(block.label) + len(block.text) for block in part.blocks]
        if any(size > MAX_BLOCK_CHARS for size in sizes) or sum(sizes) > MAX_PART_CHARS:
            raise InvalidInput(f"Ein Teil hat mehr als {MAX_PART_CHARS} Zeichen")


def _built(
    figure: str, part: TransferPart, translate: bool, removed: Sequence[str], user_word: str
) -> BuiltContext:
    return build_card_transfer(
        part.part, figure, part.blocks, translate=translate, removed=removed, user_word=user_word
    )


def _text_tokens(part: TransferPart) -> int:
    return sum(estimate_tokens(block.label + block.text) for block in part.blocks)


def _output_room(parts: Sequence[TransferPart]) -> int:
    """Room for the answer of ``parts``: a third longer in German, plus the block lines."""
    room = sum(
        math.ceil(_text_tokens(part) * OUTPUT_FACTOR) + OUTPUT_PER_BLOCK * len(part.blocks)
        for part in parts
    )
    return max(MIN_OUTPUT_TOKENS, room)


async def _ask(
    provider: ModelProvider, request: CompletionRequest, record: UsageRecorder | None
) -> tuple[str, Usage | None, str]:
    """Send one request; the whole answer, its usage and the outcome (``ok`` or an error)."""
    pieces: list[str] = []
    usage: Usage | None = None
    outcome = "abgebrochen"
    events = provider.stream(request)
    try:
        async for event in events:
            if isinstance(event, TextChunk):
                pieces.append(event.text)
            elif isinstance(event, Completed):
                usage, outcome = event.usage, "ok"
    except GatewayError as error:
        outcome = error_kind(error)
    finally:
        close = getattr(events, "aclose", None)
        if close is not None:
            await close()
        if record is not None:
            record(KIND, request.model, usage, outcome)
    return "".join(pieces), usage, outcome
