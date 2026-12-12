"""Assembly of AI requests under a token budget (module ``context``); reads, never writes."""

from skriptorium.context.appearance import NO_APPEARANCE
from skriptorium.context.builder import ContextBuilder
from skriptorium.context.card_transfer import (
    DROPPED,
    TRANSFER_FENCE,
    CardBlock,
    CardPart,
    TransferredBlock,
    build_card_transfer,
    transferred_blocks,
)
from skriptorium.context.chat_reading import SECTION_TOKENS, proposal_block
from skriptorium.context.figure_looks import MIN_AGE, check_answers
from skriptorium.context.linking import CONFLICT_TAKEN, CONFLICT_TOPIC, CONTRADICTIONS, LinkVersion
from skriptorium.context.manuscript_hits import MAX_HITS_TOKENS, HitsQuery, ManuscriptHits
from skriptorium.context.parts import (
    CHARS_PER_TOKEN,
    MAX_BUDGET,
    SAFETY_MARGIN,
    BuiltContext,
    ContextBlock,
    ContextTooLarge,
    PromptMessage,
    Role,
    estimate_tokens,
)
from skriptorium.context.worldbuilder import PROPOSAL_FENCE
from skriptorium.context.writing import (
    CONFLICT_MARKER,
    DEFAULT_LENGTH,
    LENGTHS,
    OPENING_WORDS,
    Length,
)

__all__ = [
    "CHARS_PER_TOKEN",
    "CONFLICT_MARKER",
    "CONFLICT_TAKEN",
    "CONFLICT_TOPIC",
    "CONTRADICTIONS",
    "DEFAULT_LENGTH",
    "DROPPED",
    "LENGTHS",
    "MAX_BUDGET",
    "MAX_HITS_TOKENS",
    "MIN_AGE",
    "NO_APPEARANCE",
    "OPENING_WORDS",
    "PROPOSAL_FENCE",
    "SAFETY_MARGIN",
    "SECTION_TOKENS",
    "TRANSFER_FENCE",
    "BuiltContext",
    "CardBlock",
    "CardPart",
    "ContextBlock",
    "ContextBuilder",
    "ContextTooLarge",
    "HitsQuery",
    "Length",
    "LinkVersion",
    "ManuscriptHits",
    "PromptMessage",
    "Role",
    "TransferredBlock",
    "build_card_transfer",
    "check_answers",
    "estimate_tokens",
    "proposal_block",
    "transferred_blocks",
]
