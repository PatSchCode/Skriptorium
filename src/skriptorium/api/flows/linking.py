"""Flow "Kanon abgleichen" (roadmap step 11.20, ADR-131, FR-040).

1. ``canon`` keeps the groups of linked entries and says which entry changed since the group was
   last brought in line, and which entries of different worlds may mean the same.
2. When the author opens the alignment of a group, ``context`` builds the rating request and
   ``ai_gateway`` answers which version is the better basis, with a reason; the interface
   preselects it, the author may choose another.
3. To merge, ``context`` builds the merge request with the chosen basis; the answer is one entry
   in the import format and, apart from it, the contradictions, each with the sentence the
   entry holds and what every version says, so the author chooses per contradiction in the
   preview (step 11.30, ADR-135). Taking the basis over as it is needs no request.
4. Nothing is stored before the author saves the preview; then ``canon`` writes the same entry
   into each chosen world.

Every request is counted through ``record`` as ``abgleich``, without a world (the group spans
several).
"""

import re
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
from skriptorium.canon import Category, EntryRef, proposed_entry
from skriptorium.context import (
    CONFLICT_TAKEN,
    CONFLICT_TOPIC,
    CONTRADICTIONS,
    BuiltContext,
    ContextBuilder,
    ContextTooLarge,
    LinkVersion,
    proposal_block,
)
from skriptorium.storage import InvalidInput

KIND: Final[Kind] = "abgleich"
RATE_MAX_OUTPUT_TOKENS: Final = 600
MERGE_MAX_OUTPUT_TOKENS: Final = 4000
# Weighing and taking over what is written, not inventing.
TEMPERATURE: Final = 0.2
# Assumed output for the estimate before a merge.
ESTIMATED_MERGE_OUTPUT: Final = 1200

UsageRecorder = Callable[[Kind, str, Usage | None, str], None]

_PROPOSAL: Final = re.compile(r"^\s*Vorschlag:\s*(?:Fassung\s*)?(\d+)", re.MULTILINE)
_REASON: Final = re.compile(r"^\s*Begründung:\s*(.+)$", re.MULTILINE)
_NOTE: Final = re.compile(r"^\s*Fassung\s+(\d+)\s*:\s*(.+)$", re.MULTILINE)
_CONFLICT_VERSION: Final = re.compile(r"^Fassung\s+(\d+)\s*:\s*(.*)$")


@dataclass(frozen=True)
class Cost:
    """What the requests of one step cost; ``failure`` names the kind of a failed request."""

    requests: int
    input_tokens: int
    output_tokens: int
    cost_usd: float | None
    failure: str | None = None


@dataclass(frozen=True)
class Rating:
    """The version the AI proposes as the basis (0-based, ``None`` if it named none), why, and a
    note per version (empty where it gave none)."""

    basis: int | None
    reason: str
    notes: tuple[str, ...]
    cost: Cost


@dataclass(frozen=True)
class ConflictVersion:
    """What one version (0-based index into the merged entries) says on a contradiction."""

    index: int
    text: str


@dataclass(frozen=True)
class Conflict:
    """One contradiction the author can decide (step 11.30, ADR-135): its topic, the sentence the
    merged entry holds (empty if it holds none) and what the versions say."""

    topic: str
    taken: str
    versions: tuple[ConflictVersion, ...]


@dataclass(frozen=True)
class Merged:
    """The merged entry (empty name if the answer held none) and the contradictions, which are
    shown but never stored: ``conflicts`` in the form the author can decide, ``contradictions``
    the lines the AI wrote in another form."""

    name: str
    aliases: tuple[str, ...]
    category: Category | None
    body: str
    contradictions: tuple[str, ...]
    cost: Cost
    conflicts: tuple[Conflict, ...] = ()


@dataclass(frozen=True)
class MergeEstimate:
    """Estimated cost of merging in US dollars, ``None`` if the model's prices are unknown."""

    input_tokens: int
    usd: float | None


async def rate(
    builder: ContextBuilder,
    provider: ModelProvider,
    refs: Sequence[EntryRef],
    model: str,
    models: Mapping[str, ModelConfig],
    record: UsageRecorder | None = None,
) -> Rating:
    """Let the AI propose the better version as the basis.

    Raises:
        InvalidInput: Unknown model, fewer than two entries, or they do not fit one request.
        NotFound: An entry or its world does not exist.
    """
    _check_model(model, models)
    versions = builder.link_versions(refs)
    built = _built(lambda: builder.build_link_rating(versions))
    text, cost = await _ask(provider, _request(built, model, RATE_MAX_OUTPUT_TOKENS), record)
    if cost.failure:
        return Rating(None, "", ("",) * len(versions), cost)
    return _rating(text, len(versions), cost)


async def merge(
    builder: ContextBuilder,
    provider: ModelProvider,
    refs: Sequence[EntryRef],
    basis: int,
    model: str,
    models: Mapping[str, ModelConfig],
    record: UsageRecorder | None = None,
) -> Merged:
    """Merge the versions into one entry, the basis winning contradictions.

    Raises:
        InvalidInput: Unknown model, fewer than two entries, no such basis, or the versions do
            not fit one request.
        NotFound: An entry or its world does not exist.
    """
    _check_model(model, models)
    versions = builder.link_versions(refs)
    built = _built(lambda: builder.build_link_merge(versions, basis))
    text, cost = await _ask(provider, _request(built, model, MERGE_MAX_OUTPUT_TOKENS), record)
    if cost.failure:
        return Merged("", (), None, "", (), cost)
    entry = proposed_entry(proposal_block(text))
    conflicts, contradictions = _contradictions(text, len(versions), basis)
    if entry is None:
        return Merged("", (), None, "", contradictions, cost, conflicts)
    return Merged(
        entry.name,
        entry.aliases,
        entry.category,
        entry.body.strip(),
        contradictions,
        cost,
        conflicts,
    )


def estimate_merge(
    builder: ContextBuilder,
    refs: Sequence[EntryRef],
    model: CatalogModel | None,
) -> MergeEstimate:
    """Estimated cost of merging the entries with ``model``.

    Raises:
        InvalidInput: Fewer than two entries, or they do not fit one request.
        NotFound: An entry or its world does not exist.
    """
    versions: list[LinkVersion] = builder.link_versions(refs)
    tokens = _built(lambda: builder.build_link_merge(versions, 0)).estimated_tokens
    if model is None or model.input_price is None or model.output_price is None:
        return MergeEstimate(tokens, None)
    usd = (tokens * model.input_price + ESTIMATED_MERGE_OUTPUT * model.output_price) / 1_000_000
    return MergeEstimate(tokens, usd)


def _rating(text: str, count: int, cost: Cost) -> Rating:
    proposal = _PROPOSAL.search(text)
    basis = int(proposal.group(1)) - 1 if proposal else None
    if basis is not None and not 0 <= basis < count:
        basis = None
    reason = _REASON.search(text)
    notes = [""] * count
    for match in _NOTE.finditer(text):
        number = int(match.group(1))
        if 1 <= number <= count:
            notes[number - 1] = match.group(2).strip()
    return Rating(basis, reason.group(1).strip() if reason else "", tuple(notes), cost)


def _contradictions(
    text: str, count: int, basis: int
) -> tuple[tuple[Conflict, ...], tuple[str, ...]]:
    """The contradictions under ``Widersprüche:`` after the last proposal block: those in the
    asked form (topic, sentence in the entry, one line per version), and every other line.

    Where the AI named no line for the basis, the sentence it took over stands for the basis,
    since the basis wins contradictions."""
    end = text.rfind("```")
    after = text[end + 3 :] if end >= 0 else ""
    start = after.find(CONTRADICTIONS)
    if start < 0:
        return (), ()
    conflicts: list[Conflict] = []
    other: list[str] = []
    topic_mark = CONFLICT_TOPIC.removeprefix("- ")
    taken_mark = CONFLICT_TAKEN.strip()
    for raw in after[start + len(CONTRADICTIONS) :].splitlines():
        line = raw.strip().removeprefix("- ").strip()
        version = _CONFLICT_VERSION.match(line)
        if not line:
            continue
        if line.startswith(topic_mark):
            conflicts.append(Conflict(line.removeprefix(topic_mark).strip(), "", ()))
        elif conflicts and line.startswith(taken_mark):
            last = conflicts[-1]
            taken = line.removeprefix(taken_mark).strip()
            conflicts[-1] = Conflict(last.topic, taken, last.versions)
        elif conflicts and version is not None:
            number = int(version.group(1))
            said = version.group(2).strip()
            last = conflicts[-1]
            if 1 <= number <= count and said:
                versions = (*last.versions, ConflictVersion(number - 1, said))
                conflicts[-1] = Conflict(last.topic, last.taken, versions)
        else:
            other.append(line)
    named = tuple(_with_basis(conflict, basis) for conflict in conflicts if conflict.topic)
    return named, tuple(other)


def _with_basis(conflict: Conflict, basis: int) -> Conflict:
    if not conflict.taken or any(version.index == basis for version in conflict.versions):
        return conflict
    versions = (ConflictVersion(basis, conflict.taken), *conflict.versions)
    return Conflict(conflict.topic, conflict.taken, versions)


def _built(build: Callable[[], BuiltContext]) -> BuiltContext:
    try:
        return build()
    except ContextTooLarge as error:
        raise InvalidInput(f"Die Fassungen passen nicht in eine Anfrage: {error}") from error


def _check_model(model: str, models: Mapping[str, ModelConfig]) -> None:
    if model not in models:
        raise InvalidInput(f"Unbekanntes Modell: {model}")


def _request(built: BuiltContext, model: str, max_output: int) -> CompletionRequest:
    messages = tuple(Message(message.role, message.content) for message in built.messages)
    return CompletionRequest(model, messages, max_output, TEMPERATURE)


async def _ask(
    provider: ModelProvider, request: CompletionRequest, record: UsageRecorder | None
) -> tuple[str, Cost]:
    """Send one request and return the whole answer with what it cost."""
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
        return "", Cost(1, 0, 0, None, outcome)
    return "".join(parts), Cost(
        1, usage.input_tokens or 0, usage.output_tokens or 0, usage.cost_usd
    )
