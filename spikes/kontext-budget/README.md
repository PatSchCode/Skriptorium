# Schritt 11.24 – Kontext-Budget 30.000, 40.000 und 50.000 Token

Frage des Eigentümers (2026-12-09): Bringen 40.000 oder 50.000 Token je Schreib-Anfrage bessere
Texte als heute 30.000 Token (ADR-010), und was kostet das? Verglichen wird mit der **heutigen
Auswahl**. Eine Auswahl nach Bedeutung ist ausdrücklich nicht Teil dieses Versuchs. Geschrieben
wird mit dem bisherigen Modell grok-4.6, damit die Ergebnisse mit den früheren Messungen
vergleichbar bleiben (Vorgabe des Eigentümers).

## Aufbau

- **Varianten:** Budget 30.000 (heute), 40.000, 50.000. Der Schalter `budget.py` hebt nur im
  Spike die Grenze an (`MAX_BUDGET`) und gibt jedem `ContextBuilder.build` das Budget mit. Der
  Produktcode bleibt unverändert.
- **Geschichten:** Salzmark und Glimmergrund nach Regel-002 als Gegenprobe. Dort ändert sich die
  Anfrage nicht, weil schon bei 30.000 Token alles passt (Salzmark ca. 9.300, Glimmergrund ca.
  28.700 Token). Dazu kommt die große Testwelt **Ollhafen** (`grosswelt/`), in der das Budget
  bindet: 74 Kanon-Einträge und 10 Kapitel.
- **Je Variante:** 3 Ketten × 7 Anweisungen je Geschichte, Länge „mittel“.

## Ablauf (Mac, mit `OPENROUTER_API_KEY`)

```bash
uv run python spikes/kontext-budget/grosswelt/erzeugen.py      # einmalig, ca. 2–5 $
uv run python spikes/kontext-budget/technik.py > spikes/kontext-budget/technik.md   # ohne KI
for B in 30000 40000 50000; do BUDGET=$B uv run python spikes/kontext-budget/lauf.py; done
uv run python spikes/kontext-budget/bewertung/verblinden.py <scratchpad>/blind
```

Die Cloud-Session erreicht openrouter.ai nicht. Deshalb laufen Erzeugung und Läufe vom Mac.

## Proben (Ollhafen, `grosswelt/geruest.py`, `PROBEN`)

- **Kanon-Proben (10):** Das Detail steht nur im Kanon-Eintrag, nicht im Text vor der
  Schreibstelle. `erzeugen.py` prüft das über die Liste `VERBOTEN`.
- **Manuskript-Proben (5):** Das Detail steht nur in einem alten Kapitel, nicht in dessen
  Kurzfassung.
- **Kontrolle (1):** das Glockenrecht. Es gehört zu den festen Teilen und steht immer in der
  Anfrage.

`technik.py` meldet je Budget, welche Proben in der Anfrage stehen. Laut Probe mit einer
Attrappe in gleicher Größe gehen bei mehr Budget vor allem mehr **letzte Seiten** (alte Kapitel)
und einige **Figuren** mehr ein. Orte, Gegenstände und Kultur stehen in der Reihenfolge der
Auffüllung hinten (Kategorie-Reihenfolge, `CANON_SHARE` 30 %) und fehlen auch bei 50.000 Token.

## Bewertung

Verblindet wie in 5.26 und 6.13. Je Geschichte werden die neun Ketten gemischt und umbenannt.
Eine getrennte Instanz ohne Kenntnis der Varianten bewertet:

1. je Probe: eingehalten / nicht berührt / widersprochen
2. die Qualität je Kette: Anschluss, Figuren, Ton, Wiederholungen, mit Rangfolge
3. die Zählwerte aus `spikes/regel-002/auswertung.py` (wörtlich %, Wiederholungen)

Erst danach wird `mapping.json` geöffnet. Kosten und Zeit bis zum ersten Textstück stehen in den
Metadaten je Schritt (`kosten_usd`, `cache_gelesen`, `erstes_textstueck_s`).

Als Wirkung gilt nur, was außerhalb der Spannweite von 30.000 liegt (Regel-002).

Bericht: `docs/research/kontext-budget.md`.

## V.61: Auswahl nach der Szene (heute / A / B)

`auswahl.py` ersetzt im Spike die Auffüllung: **A** teilt das Budget (Kanon 35 %, Fundstellen aus
früheren Kapiteln 10 %, Rest letzte Seiten) und ordnet Einträge und Stellen per SQLite FTS5/bm25
nach Anweisung und Seitenende, ohne KI; **B** lässt vor jeder Anfrage grok-4.6 die Einträge und
Suchwörter wählen. Ablauf:

```bash
rm -rf spikes/kontext-budget/grosswelt/welt/canon      # Einträge ohne fremde Proben-Details neu
uv run python spikes/kontext-budget/grosswelt/erzeugen.py
uv run python spikes/kontext-budget/grosswelt/erzeugen.py --pruefen   # muss leer bleiben
AUSWAHL=heute GESCHICHTEN=ollhafen uv run python spikes/kontext-budget/lauf.py
AUSWAHL=A uv run python spikes/kontext-budget/lauf.py
AUSWAHL=B uv run python spikes/kontext-budget/lauf.py
```

Salzmark und Glimmergrund „heute“ bei 30k stammen aus 11.24 (`ergebnisse/budget-30000/`), ihre
Welten sind unverändert. Ohne KI: `BUDGETS=30000 AUSWAHL=A uv run python spikes/kontext-budget/technik.py`.

## 11.27: Schreibqualität mit Gemma 4

Produktstand (Auswahl A, 30k), nur das Modell variiert. `ORDNER` wählt den Ergebnisordner, `QUANT`
beschränkt die ausführenden Anbieter:

```bash
ORDNER=modell-grok-4.6 MODELL=x-ai/grok-4.6 uv run python spikes/kontext-budget/lauf.py
ORDNER=modell-gemma-4-31b MODELL=google/gemma-4-31b-it QUANT=fp8,bf16 uv run python spikes/kontext-budget/lauf.py
ORDNER=modell-gemma-4-26b MODELL=google/gemma-4-26b-a4b-it QUANT=fp8,bf16 uv run python spikes/kontext-budget/lauf.py
VERSUCH=gemma uv run python spikes/kontext-budget/bewertung/verblinden.py /tmp/blind-gemma
```

Genre-Szenen: `KEY=… QUANT=fp8,bf16 python3 spikes/modell-eignungstest/lauf.py lauf <modell> 14000 <n> <szene>`.
Folgelauf mit Vorab-Denken: `DENKEN=1 ORDNER=modell-gemma-4-31b-denken …`, Verblinden mit
`VERSUCH=denken`; Genre mit `DENKEN=1`. Bericht: `docs/research/gemma-4.md`.
