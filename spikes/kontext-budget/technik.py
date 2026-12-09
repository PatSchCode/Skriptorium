"""Ohne Anbieter: Was steht bei 30k, 40k und 50k in der Anfrage? (Schritt 11.22)

Baut für jede Testgeschichte und jedes Budget die Anfragen der sieben Schritte über
``prepare_request`` am Ausgangstext (ohne KI-Vorschläge) und meldet: geschätzte Token, Token je
Baustein-Art, Zahl der Kanon-Einträge und für Ollhafen je Probe, ob ihre Quelle in der Anfrage
steht (Kanon-Probe: Eintrag als Baustein; Manuskript-Probe: Prüfwort im Text).

Aufruf: uv run python spikes/kontext-budget/technik.py [BUDGETS=30000,40000,50000]
Ausgabe: Markdown auf stdout. Jedes Budget läuft in einem eigenen Prozess (der Schalter wirkt
auf das Modul).
"""

import json
import os
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "grosswelt"))

import auswahl  # noqa: E402
import budget  # noqa: E402
import geruest as g  # noqa: E402
from erzeugen import PRUEFWORT  # noqa: E402
from testgeschichten import ALLE  # noqa: E402

from skriptorium.api.flows.writing import WriteOrder, prepare_request  # noqa: E402

MODEL = "x-ai/grok-4.6"
CHAPTER_OF = {f"kapitel-{i}": k["titel"] for i, k in enumerate(g.KAPITEL, start=1)}


def measure(size: int, variant: str = "heute") -> dict[str, object]:
    budget.apply(size)
    auswahl.apply(variant)
    result: dict[str, object] = {}
    for name, load in ALLE.items():
        steps = []
        with tempfile.TemporaryDirectory() as tmp:
            story = load(Path(tmp))
            names = {e.id: e.name for e in story.canon.list_entries(story.world)}
            for step, instruction in enumerate(story.instructions, start=1):
                order = WriteOrder(
                    story.world, story.story, story.chapter, instruction=instruction, model=MODEL
                )
                if variant == "B":
                    auswahl.STATE["rank"] = []  # ohne KI: B wie A ohne Vorauswahl
                prepared = prepare_request(story.canon, story.manuscripts, story.builder, order)
                text = "\n".join(m.content for m in prepared.completion.messages).casefold()
                built = story.builder.build(
                    story.world, story.story, story.chapter, instruction or "Weiter"
                )
                kinds = Counter()
                for block in built.blocks:
                    kinds[block.kind] += block.tokens
                labels = {b.label for b in built.blocks}
                probes = {}
                if name == "ollhafen":
                    for probe in g.PROBEN:
                        source = probe["quelle"]
                        if source.startswith("kapitel-"):
                            key = PRUEFWORT[CHAPTER_OF[source]]
                            probes[source] = key in text
                        else:
                            probes[source] = names[source] in labels
                steps.append(
                    {
                        "token": prepared.estimated_tokens,
                        "arten": dict(kinds),
                        "eintraege": sum(
                            1
                            for b in built.blocks
                            if b.kind
                            in ("auffuellung", "verweis", "regel", "zeitlinie", "gefuehrte-figur")
                        ),
                        "proben": probes,
                    }
                )
        result[name] = steps
    return result


def report(budgets: list[int], variant: str = "heute") -> None:
    data = {}
    for size in budgets:
        out = subprocess.run(
            [sys.executable, __file__, "--eins", str(size), variant],
            check=True,
            capture_output=True,
            text=True,
        ).stdout
        data[size] = json.loads(out)
    print(f"# Anfragen je Budget, Auswahl {variant} (ohne KI, Ausgangstext)\n")
    for name in ALLE:
        print(f"## {name}\n")
        print(
            "| Budget | Token Schritt 1 (geschätzt) | Kanon-Einträge | letzte Seiten | Auffüllung "
            "| Fundstellen |"
        )
        print("|---|---|---|---|---|---|")
        for size in budgets:
            first = data[size][name][0]
            arten = first["arten"]
            print(
                f"| {size} | {first['token']} | {first['eintraege']} | "
                f"{arten.get('seiten', 0)} | {arten.get('auffuellung', 0)} | "
                f"{arten.get('fundstellen', 0)} |"
            )
        print()
    print("## Ollhafen – Proben in der Anfrage ihres Schritts\n")
    print("| Probe | Art | Schritt | " + " | ".join(str(b) for b in budgets) + " |")
    print("|---|---|---|" + "---|" * len(budgets))
    for probe in g.PROBEN:
        cells = []
        for size in budgets:
            hit = data[size]["ollhafen"][probe["schritt"] - 1]["proben"][probe["quelle"]]
            cells.append("ja" if hit else "–")
        print(
            f"| {probe['quelle']} | {probe['art']} | {probe['schritt']} | "
            + " | ".join(cells)
            + " |"
        )


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "--eins":
        print(json.dumps(measure(int(sys.argv[2]), sys.argv[3])))
    else:
        report(
            [int(b) for b in os.environ.get("BUDGETS", "30000,40000,50000").split(",")],
            os.environ.get("AUSWAHL", "heute"),
        )
