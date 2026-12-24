"""Flow "Chats auslesen" (roadmap step 11.19, ADR-130, FR-039).

1. ``canon`` reads the chats of a TypingMind export; ``context`` cuts them into sections.
2. Per section, ``context`` builds the reading request and ``ai_gateway`` answers with proposals
   in the import format; the interface sends one section after the other and keeps what was
   found, so a stopped run keeps its proposals.
3. ``canon`` groups the proposals of the run by name and alias, against the world's entries.
4. Per group, ``context`` builds the merge request; versions that do not fit the budget are
   merged in steps (halves first, then the two results).
5. Nothing is stored: the result goes into the import preview, and only the author's
   confirmation there takes it over.

Every request is counted through ``record`` as ``chatauslese`` when its answer is complete.
"""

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
from skriptorium.canon import Category, ChatMessage
from skriptorium.context import (
    PROPOSAL_FENCE,
    BuiltContext,
    ContextBuilder,
    ContextTooLarge,
    estimate_tokens,
    proposal_block,
)
from skriptorium.storage import InvalidInput

KIND: Final[Kind] = "chatauslese"
# An answer without a proposal block: the model did not do the task, mostly a refusal in words.
NO_RESULT: Final = "ohne_ergebnis"
# Room for the proposals of a long section.
READ_MAX_OUTPUT_TOKENS: Final = 4000
# One entry, merged from its versions.
MERGE_MAX_OUTPUT_TOKENS: Final = 3000
# Taking out what is written, not inventing.
TEMPERATURE: Final = 0.2
# Bounds of what the interface may send.
MAX_SECTION_CHARS: Final = 120_000
MAX_FOUND: Final = 2000
MAX_VERSIONS: Final = 64
MAX_VERSION_CHARS: Final = 40_000
MAX_PROPOSALS: Final = 2000
MAX_PROPOSAL_CHARS: Final = 20_000
# All sections of a run (a 10 MB export) and all proposals of a run together.
MAX_RUN_CHARS: Final = 12_000_000
MAX_PROPOSALS_CHARS: Final = 2_000_000
# Requests for merging one entry at most; beyond, the rest goes unmerged into the preview,
# which marks it as double.
MAX_MERGE_REQUESTS: Final = 40
# Assumptions of the estimate before a run: output per section, and how many merges a section
# brings at most (each about a version per section plus an entry from the canon).
ESTIMATED_READ_OUTPUT: Final = 1500
ESTIMATED_MERGE_INPUT: Final = 8000
ESTIMATED_MERGE_OUTPUT: Final = 800
ESTIMATED_MERGES_PER_SECTION: Final = 1.5

UsageRecorder = Callable[[Kind, str, Usage | None, str], None]


@dataclass(frozen=True)
class ChatSections:
    """One chat cut into sections, with its size; the system messages of the chat apart, as
    sections of their own, which the author may read along (owner, 2026-12-24)."""

    id: str
    title: str
    created: str
    messages: int
    tokens: int
    sections: tuple[str, ...]
    system_sections: tuple[str, ...] = ()
    system_tokens: int = 0


@dataclass(frozen=True)
class Answer:
    """Proposals in the import format (possibly empty), what the requests cost, and the kind of
    failure if a request failed (then ``proposals`` is empty)."""

    proposals: str
    requests: int
    input_tokens: int
    output_tokens: int
    cost_usd: float | None
    failure: str | None = None


@dataclass(frozen=True)
class Estimate:
    """What a run will roughly cost: requests and US dollars, ``None`` if prices are unknown."""

    read_requests: int
    merge_requests: int
    low_usd: float | None
    high_usd: float | None


def sections_of(
    builder: ContextBuilder,
    world_id: str,
    chat_id: str,
    title: str,
    created: str,
    messages: Sequence[ChatMessage],
    system: Sequence[ChatMessage] = (),
) -> ChatSections:
    """Cut one chat into sections, and its system messages into sections of their own.

    Raises:
        InvalidInput: The world's frame and names leave no room for a section.
        NotFound: The world does not exist.
    """
    try:
        sections = builder.chat_sections(world_id, messages)
        system_sections = builder.chat_sections(world_id, system) if system else ()
    except ContextTooLarge as error:
        raise InvalidInput(str(error)) from error
    tokens = sum(estimate_tokens(message.text) for message in messages)
    system_tokens = sum(estimate_tokens(message.text) for message in system)
    return ChatSections(
        chat_id,
        title,
        created,
        len(messages),
        tokens,
        sections,
        system_sections,
        system_tokens,
    )


def estimate(
    builder: ContextBuilder, world_id: str, sections: Sequence[str], model: CatalogModel | None
) -> Estimate:
    """Estimate the requests and cost of reading ``sections`` with ``model``.

    Raises:
        InvalidInput: A section does not fit the budget.
        NotFound: The world does not exist.
    """
    total = len(sections)
    try:
        read_input = sum(
            builder.build_chat_reading(world_id, section, (number, total), "").estimated_tokens
            for number, section in enumerate(sections, start=1)
        )
    except ContextTooLarge as error:
        raise InvalidInput(str(error)) from error
    merges = round(total * ESTIMATED_MERGES_PER_SECTION)
    if model is None or model.input_price is None or model.output_price is None:
        return Estimate(total, merges, None, None)
    low = read_input * model.input_price + total * ESTIMATED_READ_OUTPUT * model.output_price
    high = low + merges * (
        ESTIMATED_MERGE_INPUT * model.input_price + ESTIMATED_MERGE_OUTPUT * model.output_price
    )
    return Estimate(total, merges, low / 1_000_000, high / 1_000_000)


async def read_section(
    builder: ContextBuilder,
    provider: ModelProvider,
    world_id: str,
    section: str,
    position: tuple[int, int],
    title: str,
    found: Sequence[str],
    model: str,
    models: Mapping[str, ModelConfig],
    record: UsageRecorder | None = None,
) -> Answer:
    """Take the world material out of one section of a chat.

    Raises:
        InvalidInput: Unknown model, too long or too much, or the section does not fit.
        NotFound: The world does not exist.
    """
    _check_model(model, models)
    if len(section) > MAX_SECTION_CHARS:
        raise InvalidInput(f"Der Abschnitt hat mehr als {MAX_SECTION_CHARS} Zeichen")
    if len(found) > MAX_FOUND:
        raise InvalidInput(f"Höchstens {MAX_FOUND} bisherige Funde")
    built = _built(lambda: builder.build_chat_reading(world_id, section, position, title, found))
    return await _ask(provider, _request(built, model, READ_MAX_OUTPUT_TOKENS), record)


async def merge_entry(
    builder: ContextBuilder,
    provider: ModelProvider,
    world_id: str,
    name: str,
    category: Category | None,
    versions: Sequence[str],
    stored: bool,
    model: str,
    models: Mapping[str, ModelConfig],
    record: UsageRecorder | None = None,
) -> Answer:
    """Merge the versions of one entry into one complete text, in steps if they do not fit.

    Raises:
        InvalidInput: Unknown model, fewer than two or too many versions, or one version alone
            does not fit the budget.
        NotFound: The world does not exist.
    """
    _check_model(model, models)
    if not 2 <= len(versions) <= MAX_VERSIONS:
        raise InvalidInput(f"Zwei bis {MAX_VERSIONS} Fassungen")
    if any(len(version) > MAX_VERSION_CHARS for version in versions):
        raise InvalidInput(f"Eine Fassung hat mehr als {MAX_VERSION_CHARS} Zeichen")
    totals = _Totals()
    merged = await _merge(
        builder, provider, world_id, name, category, list(versions), stored, model, record, totals
    )
    return totals.answer(merged)


@dataclass
class _Totals:
    requests: int = 0
    input_tokens: int = 0
    output_tokens: int = 0
    cost_usd: float | None = 0.0
    failure: str | None = None

    def add(self, answer: Answer) -> None:
        self.requests += answer.requests
        self.input_tokens += answer.input_tokens
        self.output_tokens += answer.output_tokens
        if self.cost_usd is not None:
            self.cost_usd = None if answer.cost_usd is None else self.cost_usd + answer.cost_usd
        self.failure = self.failure or answer.failure

    def answer(self, proposals: str) -> Answer:
        return Answer(
            "" if self.failure else proposals,
            self.requests,
            self.input_tokens,
            self.output_tokens,
            self.cost_usd,
            self.failure,
        )


async def _merge(
    builder: ContextBuilder,
    provider: ModelProvider,
    world_id: str,
    name: str,
    category: Category | None,
    versions: list[str],
    stored: bool,
    model: str,
    record: UsageRecorder | None,
    totals: _Totals,
) -> str:
    """One request if the versions fit, else the halves first (the stored version stays first).

    A single version needs no request; past ``MAX_MERGE_REQUESTS`` the versions stay unmerged.
    """
    if len(versions) == 1:
        return versions[0]
    if totals.requests >= MAX_MERGE_REQUESTS:
        return "\n\n".join(versions)
    try:
        built = builder.build_chat_merge(world_id, name, category, versions, stored=stored)
    except ContextTooLarge as error:
        if len(versions) <= 2:
            raise InvalidInput(str(error)) from error
        middle = len(versions) // 2
        first = await _merge(
            builder,
            provider,
            world_id,
            name,
            category,
            versions[:middle],
            stored,
            model,
            record,
            totals,
        )
        if totals.failure:
            return ""
        second = await _merge(
            builder,
            provider,
            world_id,
            name,
            category,
            versions[middle:],
            False,
            model,
            record,
            totals,
        )
        if totals.failure:
            return ""
        pair = [text for text in (first, second) if text]
        if len(pair) < 2:
            return pair[0] if pair else ""
        return await _merge(
            builder, provider, world_id, name, category, pair, stored, model, record, totals
        )
    answer = await _ask(provider, _request(built, model, MERGE_MAX_OUTPUT_TOKENS), record)
    totals.add(answer)
    return answer.proposals


def _built(build: Callable[[], BuiltContext]) -> BuiltContext:
    try:
        return build()
    except ContextTooLarge as error:
        raise InvalidInput(str(error)) from error


def _check_model(model: str, models: Mapping[str, ModelConfig]) -> None:
    if model not in models:
        raise InvalidInput(f"Unbekanntes Modell: {model}")


def _request(built: BuiltContext, model: str, max_output: int) -> CompletionRequest:
    messages = tuple(Message(message.role, message.content) for message in built.messages)
    return CompletionRequest(model, messages, max_output, TEMPERATURE)


async def _ask(
    provider: ModelProvider, request: CompletionRequest, record: UsageRecorder | None
) -> Answer:
    """Send one request and take the proposal block out of the whole answer."""
    parts: list[str] = []
    usage: Usage | None = None
    outcome = "abgebrochen"
    events = provider.stream(request)
    try:
        async for event in events:
            if isinstance(event, TextChunk):
                parts.append(event.text)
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
    if outcome != "ok" or usage is None:
        return Answer("", 1, 0, 0, None, outcome)
    text = "".join(parts)
    return Answer(
        proposal_block(text),
        1,
        usage.input_tokens or 0,
        usage.output_tokens or 0,
        usage.cost_usd,
        None if f"```{PROPOSAL_FENCE}" in text else NO_RESULT,
    )
