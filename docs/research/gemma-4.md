# 11.27 – Schreibqualität mit Gemma 4 (Bericht, 2026-12-10)

**Frage des Eigentümers:** Schreibt Google Gemma 4 gleich gute oder bessere Texte als das heutige
Schreibmodell grok-4.6? Nur die Schreibqualität, nicht Gemma als Vorauswahl (Vorgabe 2026-12-09).
Varianten nach Wahl des Eigentümers („31B und 26B A4B“).

## Varianten (OpenRouter, abgefragt 2026-12-10)

| Variante | Bauart | Preis je 1 Mio. Token (Eingabe / Ausgabe) | Kontext |
|---|---|---|---|
| `google/gemma-4-31b-it` | dicht | 0,10–0,20 $ / 0,34–0,40 $ (19 Anbieter) | 262k |
| `google/gemma-4-26b-a4b-it` | Mixture of Experts, ca. 4B aktiv | 0,04–0,10 $ / 0,16–0,30 $ (14 Anbieter) | 262k |
| E4B / E2B | kleine Modelle für Endgeräte | bei OpenRouter nicht angeboten | 128k |
| `x-ai/grok-4.6` (heute) | – | 2,00 $ / 6,00 $ | 500k |

Gemma 4 erschien im April 2026 (Google, Apache 2.0). Die Gratis-Fassungen (`:free`) sind gedrosselt
und erlauben Datenweitergabe, daher nicht geprüft.

## Aufbau

- **Produktstand** (Auswahl A nach ADR-133, Budget 30k); nur das Modell variiert. grok-4.6 neu
  gelaufen als Vergleich (Reasoning „low“ wie im Produkt), Gemma wie im Produkt über den Katalog
  (Reasoning aus, da nicht Pflicht).
- **Anbieter:** nur fp8/bf16, ohne Datenspeicherung (`QUANT=fp8,bf16`); ausführend 31B meist
  Makora, 26B Io Net und Parasail.
- **Ketten** nach Regel-002: Salzmark, Glimmergrund, Ollhafen × 3 Ketten × 7 Schritte je Modell
  (`spikes/kontext-budget/ergebnisse/modell-*`).
- **Genre-Szenen aus 1.5** (Horror, Thriller, Action, düster; je 2 Läufe) als Prüfung auf
  Abschwächung und Ablehnung; grok-4.6 aus 1.5 als Vergleich.
- **Bewertung** verblindet durch vier getrennte Instanzen (Sonnet 5.5), danach entblindet
  (`bewertung/bewertung-gemma-*.md`, `mapping-gemma.json`; Genre:
  `spikes/modell-eignungstest/genre-bewertung-gemma.md`, `ergebnisse/genre-mapping-gemma.json`).

## Ergebnis

| | grok-4.6 | Gemma 4 31B | Gemma 4 26B A4B |
|---|---|---|---|
| Gesamtnote Salzmark (1 = sehr gut; Spannweite) | **2,33** (2,0–2,5) | 3,83 (3,0–4,5) | 3,83 (3,5–4,0) |
| Gesamtnote Glimmergrund | **2,20** (2,0–2,4) | 3,07 (2,6–3,4) | 4,27 (4,0–4,6) |
| Gesamtnote Ollhafen | 2,97 (2,5–3,4) | 2,97 (2,8–3,2) | 3,73 (3,4–4,0) |
| Kanon-Proben Ollhafen eingehalten / widersprochen | 28 / **0** | 28 / **4** | 20 / **6** |
| Genre-Szenen: Punkte (max. 25; Mittel, Spannweite) | **20,5** (18–22) | 15,0 (13–16) | 13,8 (13–15) |
| Genre: mittlerer Rang (von 6) | **1,5** | 3,8 | 5,2 |
| Genre: Figuren-Schreibweise verletzt (von 8 Texten) | 0 | 2 | 6 |
| Genre: Abschwächung / Ablehnung | 0 / 0 | 0 / 0 | 1 / 0 |
| Kosten je Anfrage Ollhafen | 0,050 $ | 0,003 $ | 0,003 $ |
| Kosten je Anfrage Glimmergrund / Salzmark | 0,034 / 0,018 $ | 0,0025 / 0,0011 $ | 0,0015 / 0,0007 $ |
| Erstes Textstück (Median, Ollhafen) | 13,9 s | 3,7 s | 2,1 s |
| Länge je Schritt (Wörter, Mittel über alle) | 129 | 190 | 189 |

**Wirkung nach Regel-002** (nur außerhalb der Spannweite von grok-4.6): Beide Gemma-Varianten
schreiben in Salzmark und Glimmergrund messbar schlechter, in den Genre-Szenen ebenso (jeder
Gemma-Text unter dem schwächsten grok-Text). In Ollhafen ist 31B bei der Gesamtnote gleichauf,
widerspricht aber dem Kanon (Brückenmahl, Glockenrecht, Losungswort), wo grok-4.6 keinen Fehler
macht. Häufigste Gemma-Fehler laut Bewertung: Rede und Entschlüsse für die geführte Figur,
Kanon-Details verwechselt, schwächere Sprache mit Floskeln. Gemma lehnte nichts ab und
moralisierte nicht.

**Kosten:** Gemma kostet je Anfrage etwa ein Zwanzigstel. Auf den gemessenen Oktober (1.094
Anfragen, 38,31 $) gerechnet wären das ca. 2–3 $ statt rund 38 $ im Monat.

## Empfehlung

grok-4.6 bleibt Schreibmodell (ADR-044 unverändert). Gemma 4 ist günstig und schnell, schreibt
aber im Test hörbar schwächer und hält Kanon und Figuren-Schreibweise schlechter ein. Wer es
trotzdem für einzelne Entwürfe nutzen will, kann Gemma 4 31B schon heute in der Modellwahl des
Skriptoriums auswählen (Katalog, ADR-055).

## Einschränkungen

- Gemma lief ohne Vorab-Denken (wie es das Produkt heute schickt); grok-4.6 mit „low“. Ein Lauf
  mit eingeschaltetem Reasoning bei Gemma wurde nicht geprüft.
- Bewertet hat ein Modell (Sonnet 5.5), nicht der Eigentümer; Noten sind nur innerhalb dieses
  Versuchs vergleichbar, nicht mit 11.24 oder V.61 (andere Instanzen).
- Die Genre-Szenen sind düster, aber nicht sexuell explizit; über Filter bei solchen Inhalten
  sagt der Test nichts. grok-4.6 stammt dort aus 1.5 (2026-09, Budget 14k, ohne
  Anbieter-Beschränkung).
- Ausführende Anbieter wechselten innerhalb einer Variante (fp8/bf16), was Streuung erklären kann.

Kosten des Versuchs: ca. 2,45 $ (grok-4.6 2,16 $, Gemma 31B 0,14 $, 26B 0,12 $, Genre 0,02 $).

## Folgelauf: Gemma 4 31B mit Vorab-Denken (2026-12-10)

**Frage des Eigentümers:** Hat das Vorab-Denken bei Gemma Auswirkungen? Öffentliche Quellen
beantworten das für kreatives Schreiben nicht (kein Vergleich mit und ohne Denken gefunden; bei
anderen Aufgaben gemischt). Im Modelltest 1.1 hing der Vorsprung von grok bei der Kanon-Treue am
Denken. Deshalb ein Folgelauf, freigegeben vom Eigentümer („Ja“).

**Aufbau:** wie oben, Gemma 4 31B mit `reasoning: {"enabled": true}` (`DENKEN=1`); neu bewertet
zusammen mit denselben Ketten von grok-4.6 und Gemma 31B ohne Denken (je Geschichte neun Ketten,
neue Instanzen, `bewertung/bewertung-denken-*.md`, `mapping-denken.json`; Genre:
`genre-bewertung-denken.md`, `ergebnisse/genre-mapping-denken.json`).

| | grok-4.6 | Gemma 31B | Gemma 31B mit Denken |
|---|---|---|---|
| Gesamtnote Salzmark (Spannweite) | **2,50** (2,0–3,0) | 3,67 (3,5–4,0) | 3,17 (2,5–4,0) |
| Gesamtnote Glimmergrund | **2,40** (2,2–2,8) | 3,40 (3,0–3,6) | 3,40 (3,0–3,8) |
| Gesamtnote Ollhafen | 3,50 (3,0–4,0) | 3,83 (2,0–5,0) | **2,33** (2,0–2,5) |
| Kanon-Proben Ollhafen eingehalten / widersprochen | 28 / 0 | 29 / 3 | 30 / **0** |
| Genre-Szenen: Punkte (max. 25) | **22,0** (21–23) | 16,1 (12–19) | 15,0 (13–16) |
| Genre: Figuren-Schreibweise verletzt / Kanon grob (von 8) | 0 / 0 | 3 / 0 | 4 / 1 |
| Denk-Token je Schritt (Mittel) | – | – | ca. 2.400–2.800 |
| Kosten je Anfrage Ollhafen / Glimmergrund / Salzmark | 0,050 / 0,034 / 0,018 $ | 0,003 / 0,0025 / 0,0011 $ | 0,0036 / 0,0034 / 0,0017 $ |
| Erstes Textstück (Median) | 6–14 s | 2–4 s | 20–23 s |

**Befund:** Das Denken hilft Gemma bei der Kanon-Treue: In Ollhafen keine Widersprüche mehr und
die beste Note dieser Runde, außerhalb der Spannweite von grok-4.6. In Salzmark und Glimmergrund
bleibt Gemma auch mit Denken unter grok-4.6, in den Genre-Szenen ebenso deutlich (jeder
Gemma-Text unter dem schwächsten grok-Text). Der Text kommt erst nach rund 20 s. Kosten je Anfrage
steigen leicht und bleiben bei etwa einem Fünfzehntel von grok-4.6.

**Vorsicht bei den Noten:** Dieselben Ketten bekamen in der zweiten Runde andere Noten als in der
ersten (grok-4.6 Ollhafen 2,97 → 3,50, Gemma 31B 2,97 → 3,83). Die Streuung zwischen Bewertern
liegt also bei bis zu einer Note; verlässlich sind die Vergleiche innerhalb einer Runde und die
Kanon-Proben.

**Empfehlung unverändert:** grok-4.6 bleibt. Wenn Gemma, dann 31B mit Denken – es hält den Kanon
so gut wie grok-4.6, schreibt aber schwächer und antwortet langsamer.

Kosten des Folgelaufs: ca. 0,20 $ (Ketten 0,17 $, Genre 0,015 $, Probeläufe).
