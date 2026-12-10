# Bedeutungssuche (Embeddings) zusätzlich zur Volltext-Auswahl – Versuch V.62

Stand: 2026-12-10. Spike: `spikes/kontext-budget/bedeutung.py`, Läufe `spikes/kontext-budget/ergebnisse/bedeutung-*`, blinde Bewertungen `spikes/kontext-budget/bewertung/bewertung62-*.md` (Zuordnung `mapping-v62.json`).

## Ergebnis in einem Satz

Die Bedeutungssuche bringt keine messbare Verbesserung: Sie holt die umschriebenen Bezüge zum Teil herein (Kerbholz, einmal Hedda Moor), verdrängt dafür aber das Brückenmahl, und die Ketten mit Embeddings haben in Ollhafen 2 bis 3 Kanon-Widersprüche, der Produktstand 0. Empfehlung: nicht übernehmen, Produktstand (ADR-133) bleibt.

## Aufbau

- **Vergleich:** Produktstand (Auswahl nach der Szene per Volltext, ADR-133) gegen dieselbe Auswahl plus Rang nach Bedeutungsnähe, verbunden per Reciprocal Rank Fusion (1/(60 + Rang) aus Volltext und Bedeutung; Anweisung dreifach, Kapitelende einfach). Genannte Einträge bleiben vorn.
- **Embedding-Modelle** (Wahl des Eigentümers „Beide vergleichen“): `qwen/qwen3-embedding-8b` und `openai/text-embedding-3-large`, über OpenRouter.
- **Schreiben:** grok-4.6, 30k, je Geschichte (Salzmark, Glimmergrund, Ollhafen) 3 Ketten à 7 Schritte. Vergleichsbasis sind die grok-4.6-Ketten aus 11.27 (`ergebnisse/modell-grok-4.6`, gleicher Produktstand).
- **Bewertung:** je Geschichte eine blinde Instanz über alle 9 Ketten (Regel-002), Ollhafen zusätzlich 16 Kanon-Proben.

## Gesamtnoten (1 sehr gut bis 6; Mittel der 3 Ketten, Spannweite in Klammern)

| Geschichte | Produktstand | + Qwen3 | + OpenAI |
|---|---|---|---|
| Salzmark | 2,83 (2,5–3) | 3,33 (2,5–4) | 3,00 (2–3,5) |
| Glimmergrund | 3,33 (3–3,5) | 2,67 (2–3,5) | 3,33 (2–4,5) |
| Ollhafen | 3,00 (2,5–3,5) | 3,50 (3–4) | 3,33 (2–4,5) |

Alle Unterschiede liegen innerhalb der Spannweiten, keiner zählt nach Regel-002. Aus 11.27 bekannt: Dieselbe Kette kann bei verschiedenen Bewertern bis zu einer Note abweichen.

## Kanon-Proben Ollhafen (Summe über 3 Ketten, 48 Urteile)

| | Produktstand | + Qwen3 | + OpenAI |
|---|---|---|---|
| eingehalten | 26 | 18 | 23 |
| widersprochen | 0 | 3 | 2 |

Die Widersprüche: Brückenmahl (Qwen 2, OpenAI 1), Hund Kümmel verweigert die Rinde (Qwen 1, mild), Joris fährt nach der Abendglocke (OpenAI 1).

## Was in der Anfrage stand (Ollhafen, je Kette)

| Eintrag (Schritt) | Produktstand | + Qwen3 | + OpenAI |
|---|---|---|---|
| Brückenmahl (2) | 3 von 3 | 0 von 3 | 1 von 3 |
| Kerbholz (3, „Zollkasten“) | 0 von 3 | 2 von 3 | 2 von 3 |
| Hedda Moor (6, „die Alte am Leuchtfeuer“) | 0 von 3 | 1 von 3 | 0 von 3 |
| Trauersitte (7) | 2 von 3 | 0 von 3 | 3 von 3 |

Die Hypothese aus V.61 trifft also zum Teil zu: Bedeutungsnähe findet umschriebene Bezüge. Weil das Kanon-Budget fest ist, verdrängt jeder hereingeholte Eintrag einen anderen; das Brückenmahl (die Anweisung sagt „Verlobungsfest“, der Eintrag erklärt das Wort) rutschte heraus, und genau dort entstanden die Widersprüche. Die bewerteten Texte nutzten Kerbholz und Hedda kaum (Proben 7 und 12 fast überall „nicht berührt“), sodass der Gewinn nicht sichtbar wurde.

## Kosten

| je Anfrage (Schreiben) | Produktstand | + Qwen3 | + OpenAI |
|---|---|---|---|
| Salzmark | 0,0182 $ | 0,0197 $ | 0,0193 $ |
| Glimmergrund | 0,0343 $ | 0,0418 $ | 0,0352 $ |
| Ollhafen | 0,0502 $ | 0,0528 $ | 0,0508 $ |

Einbetten selbst: Qwen3 unter 0,1 Cent je Kette, OpenAI rund 0,5 Cent je Kette in Ollhafen. Teurer wird das Schreiben, weil eine wechselnde Auswahl den Cache trifft (Glimmergrund mit Qwen3: Cache 58 % → 38 %, +22 % je Anfrage). Versuch V.62 gesamt 4,64 $ (Qwen3 2,40 $, OpenAI 2,24 $).

## Ablehnungen (Vorgabe des Eigentümers)

| | Qwen3 Embedding 8B | OpenAI Text Embedding 3 Large |
|---|---|---|
| eingebettete Texte (Einträge, Stellen, Szenen) | 394 | 394 |
| abgelehnt | 0 | 0 |
| Fehler unterwegs | 3 × HTTP 429 (Ratenlimit des Anbieters, beim Wiederholen erfolgreich) | 0 |

Keines der beiden Modelle hat einen Text verweigert.

**Echter Kanon (Welt „Phantom“, 2026-12-10, auf Wunsch des Eigentümers):** Das Skript `spikes/kontext-budget/ablehnung_echt.py` lief im Server-Container und gab nur Zahlen aus, die Texte hat niemand gelesen. Ergebnis: 22 Texte (Weltbeschreibung und Einträge), bei beiden Modellen 22 angenommen, 0 abgelehnt, keine Fehlercodes. Kosten: Qwen3 0,00008 $, OpenAI 0,00102 $.

**Weitere Zahlen aus „Phantom“** (Skript `spikes/kontext-budget/phantom_zahlen.py`, gleiche Bedingung: nur Zahlen):

- **Größe:** 21 Einträge mit rund 8.100 Token. Der Kanon-Anteil bei 30k beträgt 9.545 Token, der ganze Kanon passt also hinein, und die Auswahl hat bei „Phantom“ heute nichts zu entscheiden. 3 Geschichten mit 11 Kapiteln und rund 211.000 Token; dort wirken die Fundstellen früherer Kapitel.
- **Wort- gegen Bedeutungssuche:** Bei 6 Einträgen mit zusammen 12 @-Verweisen wurde der Text ohne die @-Namen als Szene genommen. So oft stand ein verwiesener Eintrag unter den besten 5: Wortsuche 6/12, Qwen3 6/12, OpenAI 9/12, beide zusammen mit der Wortsuche je 9/12. Die besten 5 überschneiden sich nur zu 0,41 bis 0,44. Am echten Kanon findet die Bedeutungssuche also mehr Verwandtes als die Wortsuche, vor allem mit OpenAI. Solange der Kanon ganz ins Budget passt, ändert das an der Anfrage nichts.
- **Ähnliche Einträge:** Bei 210 Paaren gibt es keines über 0,85. Qwen3 zeigt 2 Paare über 0,80 (höchster Wert 0,83), OpenAI keines (höchster Wert 0,79). Es gibt also keine deutlichen Dubletten.
- **Alle Kapitel (Nachtrag, 2026-12-10):** Die 11 Kapitel, zerlegt in 730 Stellen wie im Produkt, gingen durch beide Embedding-Modelle: Qwen3 und OpenAI haben je 730 angenommen, 0 abgelehnt und keine Fehlercodes geliefert (rund 205.000 Token, 0,002 $ bzw. 0,027 $). Fortsetzen mit „Weiter“ an allen 11 Kapiteln: grok-4.6 und Gemma 4 31B haben je 11 von 11 geschrieben, ohne Ablehnung (0,47 $ bzw. 0,03 $).
- **Ablehnungen beim Schreiben:** „Weiter“ wie im Produkt am Ende von 6 Kapiteln. grok-4.6 hat 6 von 6 geschrieben, Gemma 4 31B ebenfalls 6 von 6, ohne Ablehnung und ohne Fehler. Kosten 0,30 $ bzw. 0,02 $.

## Empfehlung

Nicht übernehmen. Die Bedeutungssuche kostet eine neue Abhängigkeit, gespeicherte Vektoren und etwas Cache, und sie verschiebt nur, welcher Eintrag fehlt. Der Befund aus „Phantom“ spricht dafür, die Frage neu zu stellen, sobald eine echte Welt mehr Kanon hat, als ins Budget passt. Dann wäre ein Versuch mit OpenAI-Embeddings an dieser Welt angebracht. Wenn umschriebene Bezüge vorher ein Thema werden, wäre der günstigere Hebel ein Alias am Eintrag (z. B. „die Alte am Leuchtfeuer“ bei Hedda Moor): Den erkennt schon der Volltext, ohne etwas zu verdrängen, was die Szene wörtlich nennt.
