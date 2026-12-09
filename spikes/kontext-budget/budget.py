"""Budget-Schalter für Schritt 11.22: jede Schreib-Anfrage mit einem festen Budget bauen.

Im Produkt liegt die Obergrenze bei 30.000 Token (``MAX_BUDGET``, ADR-010), und
``prepare_request`` übergibt kein Budget. Der Spike hebt nur hier die Grenze an und gibt jedem
``ContextBuilder.build`` das gewählte Budget mit – der Produktcode bleibt unverändert.
"""

from typing import Any

import skriptorium.context.parts as parts
from skriptorium.context import ContextBuilder

_ORIGINAL = ContextBuilder.build


def apply(budget: int) -> None:
    """Alle folgenden Schreib-Anfragen mit ``budget`` Token bauen."""
    parts.MAX_BUDGET = budget  # type: ignore[misc]

    def build(self: ContextBuilder, *args: Any, **kwargs: Any) -> Any:
        kwargs["budget"] = budget
        return _ORIGINAL(self, *args, **kwargs)

    ContextBuilder.build = build  # type: ignore[method-assign]
