# Bewertung bei der Phasen-Wucherung in Phase 11 (getrennte Instanz)

Pflichtfrage „Weiterbauen, umbauen oder neu aufsetzen?“ (`CLAUDE.md` Abschnitt 12) nach STOPP wegen Phasen-Wucherung (Abschnitt 8, Kriterium 9), 2026-12-10, vor dem Bau von Schritt 11.32 (Figurenkarten als Figur importieren). Bewertet von einer getrennten Instanz ohne Gesprächsverlauf, nur lesend. Der Bewertungstext ist für die Ablage unter `docs/research/` gedacht, die Stellungnahme der bauenden KI kommt getrennt dahinter.

Geprüft auf `9d46c05` (Stand `main`, Arbeitsbaum mit einer nicht eingecheckten Änderung an `docs/logbuch.md`, +7 Zeilen, der Sessionstart zu 11.32; nicht von dieser Instanz). Bezugspunkt der Vorbewertung: `docs/research/bewertung-phase-10.md` (HEAD `10a1901`, 2026-11-08). Gemessen wurde in einer Kopie (`git archive HEAD` nach `/tmp/sk`); im Repository wurde nichts geändert. Die Git-Historie im Klon ist flach (229 Commits), die Commit-Zahl der Vorbewertung (1.210) lässt sich deshalb nicht fortschreiben.

## Tatsächlich gelesen

- **`docs/vision.md`:** ganz.
- **`docs/requirements.md`:** ganz (Zeilen auf 600 Zeichen gekürzt gelesen, daher Akzeptanz- und Statusspalten von FR-011, FR-012, FR-017 und einigen weiteren nur zum Teil).
- **`docs/architecture.md`:**
  - Abschnitte 0 bis 3 (Überblick, Modul-Karte, alle Module; der lange `ui`-Absatz bis Schritt 5.13).
  - Abschnitt 6 (NFR, Security, Observability, Datenschutz) und Abschnitt 8, Zeilen auf 1.500 Zeichen gekürzt.
  - Abschnitt 9 nur bis zur Zeile „NFR Kanon-Treue“ (die Ausgabe wurde dort abgeschnitten).
  - Abschnitt 4 (Schnittstellen), 5 und 7 nicht gelesen, nur per grep auf ADR-130 bis ADR-135.
- **`docs/decisions.md`:**
  - Teil A: Kopf, ADR-001 bis 018 (nur die ersten Zeilen) und ADR-098 bis ADR-135 samt Reaktiv-Quote (Zeile auf 1.800 Zeichen gekürzt).
  - Teil C: ganz (Zeilen auf 1.500 Zeichen gekürzt).
  - Teil B: ADR-065, ADR-117, ADR-118, ADR-126, ADR-129, ADR-130 (mit Nachtrag), ADR-131, ADR-132, ADR-133, ADR-134, ADR-135. Von ADR-101 und ADR-102 nur Entscheidung und Kontext.
  - Nicht gelesen: ADR-119 bis ADR-125, ADR-127, ADR-128 (nur Tabellenzeile).
- **`docs/fahrplan.md`:**
  - „Aktueller Stand“ (Zeilen auf 1.200 Zeichen gekürzt), Übersicht ganz.
  - Kopf von Phase 11 und die Schritte 11.1 bis 11.5, 11.9, 11.16, 11.17, 11.21, 11.31 ganz.
  - 11.6 bis 11.8, 11.10 bis 11.15, 11.18 bis 11.30 nur Titel und Statuszeile per grep.
  - V.40, V.44, V.45, V.51, V.59 bis V.63, D.11, D.26 und Replanning-Historie teilweise. Phase 12 gibt es noch nicht.
- **`docs/research/bewertung-phase-10.md`:** ganz.
- **`docs/logbuch.md`:** nur Zeilen 20 bis 60 (Sessionstart 11.32, STOPP, die letzten Einträge).
- **Code, gelesen:**
  - `canon/importers/sillytavern.py` Zeilen 1 bis 300 (Rest per grep der Funktionsköpfe).
  - `canon/imports.py` und `canon/importers/__init__.py` ganz.
  - `api/canon_routes.py` Zeilen 300 bis 367.
  - `canon/sections.py` Zeilen 1 bis 80 und `canon/images.py` `add_entry_image`.
  - `storage/images.py` `inspect_image` (Zeilen 54 bis 110).
  - `api/context.py` (`Services`) und `ui/src/views/Import.tsx` ganz.
- **Code, nur gemessen oder per grep:** `typingmind.py`, `markdown.py`, `proposals.py`, `chat_routes.py`, `link_routes.py`, `api/flows/chat_reading.py`, `api/flows/linking.py`, `context/chat_reading.py`, `context/linking.py`, `context/builder.py`, `canon/links.py` (nur Gliederung), `api/app.py`, `ChatImport.tsx`, `LinkAlign.tsx` (nur Gliederung), `LinkBox.tsx`, `Guests.tsx`, `chatRunner.ts`. Diese Dateien habe ich nicht gelesen; Aussagen dazu stützen sich auf Zeilenzahl, Funktionslängen (AST) und die Beschreibungen in ADR und Fahrplan.
- **Nicht gelesen:** `mockup-11.32.html` (liegt nach Angabe des Logbuchs im Projektordner des Eigentümers, nicht im Repository; das Repository enthält Mockups bis 11.30), `spikes/`, `docs/research/*` außer Bewertung 10, `project-context.md` (nur grep auf Schwellenwerte, Zeilen 174 und 175).

## Tatsächlich ausgeführt (nur in der Kopie unter `/tmp/sk`)

- `uv sync --frozen`, dann `uv run pytest -q -p no:cacheprovider --cov=skriptorium`: **1.484 bestanden** in 128 s. Abdeckung **99,54 %** (7.905 Statements, 14 offen, 2.020 Zweige, 32 teilweise offen); `fail_under = 99` erreicht. Unter 100 % liegen vor allem Phase-11-Dateien: `api/flows/chat_reading.py` 97 %, `api/flows/linking.py` 97 %, `canon/importers/typingmind.py` 95 %, `canon/links.py` 98 %, `canon/importers/proposals.py` 98 %.
- `ruff check`: sauber. `mypy src tests`: 193 Dateien, keine Meldung.
- `npm ci`, `npx vitest run --coverage` (im Wurzelordner): **731 Tests** in 63 Dateien grün. Anweisungen 98,61 %, Zweige **94,33 %**, Funktionen 98,28 %, Zeilen 98,71 %. Die Zweig-Grenze liegt laut Logbuch bei 94 %; der Abstand beträgt 0,33 Punkte.
- `tsc --noEmit` und `eslint . --max-warnings 0 --report-unused-disable-directives`: ohne Meldung.
- Eigene Messungen: Zeilen per `wc -l`, Funktionslängen und Importkanten per AST (Skript unter `/tmp`, mit dem Interpreter des Projekts, weil der Quelltext Python-3.14-Syntax nutzt).
- **Nicht ausgeführt:** Playwright, bandit, pip-audit, npm audit, Build, `ruff format --check`, prettier, markdownlint, Messung auf dem Server (Verbrauch D.26, Kapitelzahl D.25).

## Messwerte (Vorbewertung in Klammern)

Messweise wie in der Vorbewertung (`wc -l` über `src/**/*.py`, `tests/**/*.py`, `ui/src/**/*.{ts,tsx}`).

### Umfang

- Python `src`: **19.078** Zeilen in 98 Dateien (15.336 in 86; +24 %).
- Python `tests`: 17.828 Zeilen in 95 Dateien (15.492 in 84; +15 %). pytest 1.484 (1.293).
- UI ohne Tests: **23.970** Zeilen (18.035; +33 %). UI-Tests 19.760 Zeilen in 63 Dateien (15.613 in 52). vitest 731 (604).
- `ui/src/styles.css` 3.796 (2.837; +34 %). e2e 1.238 Zeilen (1.200).
- Funktionen in `src`: 967 (806; +20 %). **Funktionen mit 50 Zeilen oder mehr: 13** (7).
- Routen: 106 Dekoratoren in `src/skriptorium/api` (Architektur nennt 94 nach ADR-129; +12 seit Runware-Entfernung).
- Öffentliche Methoden: `CanonService` **45** (32), `ManuscriptService` 37 (38). Die Zählweise für `CanonService` habe ich nicht an der Vorbewertung abgeglichen; für `DocumentStore` weicht mein Wert (11 gegen 18) ab, dort ist sie offenbar anders.
- ADRs: 135 (116), also 19 neue in 32 Tagen. Davon `[REAKTIV]`: ADR-129 bis ADR-135 (7).
- Suppressions: `noqa`/`type: ignore` in `src` 12 (12), in `tests` 18 (15). `TODO`/`FIXME`/`HACK`: 0; `TODO(fahrplan-ref …)`: 0. **`eslint-disable`: 2, beide in `LinkAlign.tsx`** (Zeilen 110 und 149; vorher 0).
- Dokumente: `decisions.md` 3.294 Zeilen, 462 kB (2.827, 375 kB); Teil A 24,7 kB (19,6 kB). `fahrplan.md` 2.485 Zeilen, 259 kB (1.904, 194 kB); **Abschnitt Phase 11 allein 57,7 kB** (Phase 10 bei der Vorbewertung: 25,6 kB); „Aktueller Stand“ plus Übersicht 13,7 kB. `logbuch.md` **854 Zeilen**, harter Trigger 800 (Abschnitt 14) überschritten, Auslagerung steht aus.
- `git ls-files`: 6.099 Dateien, davon `spikes/` 5.558 (91 %; vorher 88 %).

### Modulkanten

Per AST, nur `from skriptorium.x import`: `api`→`ai_gateway` 17, `canon` 13, `context` 12, `manuscript` 8, `storage` 23; `canon`→`storage` 14; `context`→`canon` 13, `context`→`manuscript` 7; `manuscript`→`storage` 9. **Alle stehen auf der Modul-Karte, keine neue Kante, keine Kante `canon`↔`manuscript`**, `ai_gateway` und `context` importieren nichts aus `api` oder `storage`. Zyklen und private Importe über Dateigrenzen habe ich diesmal nicht geprüft.

### Größte Dateien und Funktionen

- Python: `canon/links.py` **825** (neu), `canon/service.py` 595, `manuscript/service.py` 591, `api/writing_routes.py` 559, `api/manuscript_routes.py` 517, `context/writing.py` 512, `storage/store.py` 493, `api/flows/writing.py` 473, `ai_gateway/openrouter.py` 468, `canon/importers/sillytavern.py` 445.
- UI: **`LinkAlign.tsx` 805** (Komponente `LinkAlign` Zeilen 51 bis etwa 530, also rund 480 Zeilen, 13 `useState`), `LinkBox.tsx` 520, `FigureLooks.tsx` 501, `chatRunner.ts` 464, `EntryImages.tsx` 425, `ImageGenerate.tsx` 396 (nach 11.2 von 687 auf 281, mit Runware-Entfernung und Rezepten wieder bei 396).
- Funktionen ab 50 Zeilen, neu seit Phase 10: `canon/links.py` `candidates` (77) und `apply` (50), `api/flows/chat_reading.py` `_merge` (63), `canon/importers/proposals.py` `group_proposals` (53), `context/builder.py` `build` (52). Dazu `create_app` 91.

### Reaktiv-Quote und Phasenzahl

- Teil A: 7/10 über ADR-126 bis ADR-135, Zählung gegen die Tags in Teil B stichprobenhaft stimmig (ADR-129 bis ADR-135 tragen `[REAKTIV]`).
- Phase 11: 31 Schritte, ursprünglich 16 (ADR-117, ADR-118). Schwelle: mehr als 32. Mit 11.32 und einer Reflexion 11.33 wären es 33.
- Schicksal der 16 ursprünglichen Schritte: **6 erledigt** (11.1 bis 11.6), **2 verschoben** (11.7, 11.8), **8 offen und nie begonnen** (11.9 bis 11.16). Von den 15 zusätzlichen Schritten sind **5 Reflexionen** (11.21, 11.23, 11.26, 11.29, 11.31, jede mit dem Ergebnis „kein Umbau“), 2 Spikes (11.24, 11.27) und 8 Änderungen (11.17, 11.18, 11.19, 11.20, 11.22, 11.25, 11.28, 11.30).
- Die Schrittzahl untertreibt den Umfang: V.60 (Lesbarkeit aller Seiten, `styles.css` +34 %), V.61 und V.62 (Erkundungen) liefen als V-Schritte neben der Zählung. Dazu sind die Schritte sehr verschieden groß (siehe Befund 1).

## Befunde (beantwortet Frage a)

Kein Befund hat Schwere hoch. Das Fundament trägt. Was nicht trägt, ist das Planungsmodell der Phase, und eine Entscheidung (ausgehende Abrufe), die zweimal vor sich hergeschoben wurde.

### Befund 1 [mittel]: (a) Die Wucherung ist überwiegend Folge von Eigentümer-Wünschen, nicht von schwacher Architektur. Ein Teil ist ein Planungsfehler.

**Was gegen schwache Architektur spricht:**

- Alle Kanten stehen auf der Karte; keiner der sieben reaktiven ADRs hat eine Modulgrenze verschoben (jeweils im Feld „Reifegrad-Wirkung“ vermerkt, und die Messung bestätigt es).
- ADR-129 ist der Belastungstest: Runware fiel am 2026-12-08 aus (401), die Schnittstelle `ImageProvider` hat den Rückbau auf eine Löschung begrenzt. Heute finden sich in `src` und `ui/src` nur noch Hinweise auf ADR-129 und Lesekompatibilität für gespeicherte LoRAs (`api/image_recipes.py`, `api/recipe_routes.py`).
- Die neuen Funktionen sitzen jeweils auf vorhandenen Bausteinen: Chat-Auslesen auf Import-Vorschau und Weltenbauer-Format (ADR-130), Abgleich auf `system/`-Ablage und `update_entry` (ADR-131), Kontext-Auswahl innerhalb von `context` (ADR-133, Schnittstelle `ContextBuilder.build` unverändert).

**Was dafür spricht, dass es Wünsche sind:**

- Von den 15 Zusatzschritten sind nur 11.17 und 11.18 an frühere Wetten gebunden (Runware). Alle anderen gehen auf Wünsche des Eigentümers, Erkundungsergebnisse oder Nachbesserungen nach seiner Probe zurück.
- Die ursprünglichen Phasenziele „Schreiben“ und „Weltenbauer“ (11.10 bis 11.15) wurden in 32 Tagen nicht angefasst.

**Was ein Planungsfehler ist und nicht „nur Wunsch“:**

1. **Kein Puffer für Wünsche.** ADR-118 verlangt, neue Wünsche als V-Schritte mit Landeplatz 11.16 anzulegen. Seit 11.17 geschah das nie; jeder Wunsch kam „als nächstes“ direkt in die Phase. Die Reflexion 11.21 hat das Muster benannt („Planungs-, nicht Architekturdruck“), die Folge („bei 11.16 prüfen, ob die Phase Raum vorsieht“) hat nichts geändert.
2. **Die Reflexionen sind zu Ritualen geworden.** Fünfmal dasselbe Ergebnis, jeder Schritt zählt zur Wucherungs-Schwelle. Die Quote kann außerdem nicht sinken, bevor die reaktiven ADRs aus dem Zehner-Fenster fallen: Mit ADR-129 bis ADR-135 reaktiv ist sie erst nach sieben weiteren nicht reaktiven ADRs (ADR-142) wieder bei 30 %, egal was gebaut wird. Die Regel erzeugt Schritte, die nichts erkennen.
3. **Mockup-Abnahme ersetzt keinen Nutzungstest.** Dieselbe Funktion „Kanon über Welten abgleichen“ brauchte 11.20 (abgenommen, dann „sehr fummelig“), 11.22 (Umbau) und 11.30 (Widersprüche einzeln), dazu ADR-131, ADR-132, ADR-135 und zwei Reflexionen. Ähnlich ADR-124 nach ADR-123 und der dreiteilige Nachtrag zu ADR-130. Das Muster „abnehmen, benutzen, nachbessern“ ist legitim, kostet aber Schritte und ADRs.
4. **Schrittgröße.** Gemessen an den Zeilen sind 11.19 (Chat-Auslesen: `chat_routes` 214, `flows/chat_reading` 359, `context/chat_reading` 315, `typingmind` 179, `proposals` 168, `ChatImport` 347, `chatRunner` 464, zusammen rund 2.050 Zeilen) und 11.20/11.22/11.30 (`links` 825, `link_routes` 296, `flows/linking` 313, `context/linking` 183, `LinkAlign` 805, `LinkBox` 520, zusammen rund 2.940 Zeilen) jeweils um ein Vielfaches größer als 11.2 (Formular zerlegen). Die Zählung nach Schritten bewertet alle gleich mit je einem Schritt.
5. **Verlorene Arbeit durch den Anbieterausfall.** 10.8, 11.17 (26 LoRAs recherchiert und eingetragen), 11.8-Vorarbeit, Teile von 11.2 und 11.6 und drei ADRs (114, 115, 125) sind mit ADR-129 hinfällig. Das war kein Planungsfehler, aber es erklärt, warum die Bild-Linie der Phase ihr Ziel nicht erreicht hat.

### Befund 2 [mittel]: Zwei Dateien der Phase folgen dem Muster von `ImageGenerate.tsx` in Phase 9 und 10

- `LinkAlign.tsx`: 805 Zeilen, eine Komponente von rund 480 Zeilen, 13 Zustände, die beiden ersten `eslint-disable` im Projekt. Die Vorbewertung nannte bei `ImageGenerate` 212 Zeilen als Überschreitung des Ziels „unter 200“.
- `canon/links.py`: 825 Zeilen, `LinkStore` allein etwa 490 Zeilen mit 21 Methoden; `candidates` 77 Zeilen. Die Abdeckung ist 98 %, die Gliederung (Gruppen, Zustände, Kopieren, Kandidaten) ist erkennbar, aber nicht getrennt.
- `CanonService` hat 45 öffentliche Methoden (32). Die Fassade delegiert noch dünn, wächst aber mit jeder Funktion.
- Beide Dateien liegen **nicht auf dem Pfad von 11.32**. Der Umbau ist deshalb Pflege vor der nächsten Berührung, keine Vorbedingung.
- Die Vitest-Zweigabdeckung liegt bei 94,33 % bei einer Grenze von 94 %: Die nächste größere Oberfläche reißt sie, wenn sie nicht gut getestet ist.

### Befund 3 [mittel]: Die Entscheidung „Ort ausgehender Abrufe“ steht seit 2026-11-05 offen und wird jetzt von zwei Schritten gebraucht

- V.44 (Schritt 11.14) will, dass der Server selbst Wikipedia (MediaWiki-API) und Open5e abruft. Im Fahrplan steht dazu: „offen sind Ort im Modulschnitt (Kategorie 1/2)“, „Reifegrad-Wirkung: offen (je nach Modulschnitt)“.
- 11.32 will Bilder von fremden Adressen holen. Beides ist dieselbe neue Beziehung in der Modul-Karte (Server → fremde Hosts), die heute nur für OpenRouter (`ai_gateway`) und Pwned Passwords (`api.access.pwned`, ADR-018, seinerzeit `[REAKTIV]`) existiert.
- Die Karte sagt: „Nur die gezeigten Beziehungen sind erlaubt; jede weitere ist ein Architekturbruch.“ Das ist nach `CLAUDE.md` Abschnitt 4 Nr. 1 und Nr. 6 freigabepflichtig (Nr. 3 je nach Auslegung, weil fremde Dienste).
- Es ist sinnvoll, das **einmal** zu entscheiden, vor beiden Schritten (siehe Neuplanung, Schritt 12.2).

### Befund 4 [niedrig bis mittel]: Dokumentation hinkt der Phase hinterher

- `architecture.md` Abschnitt 9 trägt „Stand vom 2026-11-08, nach ADR-119“ und enthält keinen Verweis auf ADR-130 bis ADR-135 (0 Treffer); die Zeilen von `canon`, `context`, `api` nennen die Erweiterungen von Phase 11 nicht (die Module in Abschnitt 3 und die Schnittstellen in Abschnitt 4 sind dagegen nachgezogen).
- `logbuch.md` mit 854 Zeilen über dem harten Trigger 800.
- Mindest-Lektüre: Der Phase-11-Abschnitt ist mit 57,7 kB mehr als doppelt so groß wie bei Phase 10. Eine Auslagerung ist laut Abschnitt 14 erst nach vollständig erledigter Phase erlaubt; offene Schritte halten 18 erledigte im aktiven Dokument.
- `docs/fahrplan.md` enthält noch keinen Schritt 11.32, das Logbuch spricht aber schon davon. Das ist nach `CLAUDE.md` Abschnitt 6 („Keine Implementierung ohne Fahrplan-Referenz“) vor dem Bau zu schließen.

### Befund 5 [niedrig]: Weitere offene Posten mit Terminbezug

- D.11 (Sicherungs-Zugangsdaten außerhalb des Servers) ist seit 2026-10-31 überfällig. Das berührt Gate-Punkt 4 und 5, kein Bezug zu 11.32.
- D.33 (Token rotieren) bis 2026-12-15, D.37 (Runware-Reste) nach dem Einspielen von 11.18. Beide liegen beim Eigentümer.
- D.26 und D.25 stehen als „ausgelöst“; ich habe weder Monatszählung noch Kapitelzahl gemessen.
- 11.10 (V.51 Längengrenze) wurde vor 11.28 beschrieben; ADR-134 hat den Zuschlag auf `max_tokens` je Denkstufe eingeführt. 11.10 muss neu gefasst werden, sonst entsteht ein zweiter, widersprüchlicher Mechanismus.

## Passt 11.32 in die bestehende Architektur? (Frage b)

Geplant laut Auftrag: eigene Seite, Gast-Figur in einer Sammel-Welt „Fremde Figuren“, Eigenschaften einzeln wählbar und Abschnitten zugeordnet, KI-Übertragung ins Deutsche mit Folgen beim Verwerfen, Lorebook als Abschnitt oder Regel-Eintrag, Einstiegsszenen als Geschichten, Beispieldialoge als „Sprechproben“, Bilder von Adressen laden.

| Teil | Ort | Passt? | Anmerkung |
|---|---|---|---|
| Karte lesen und in Eigenschaften zerlegen | `canon.importers` (neue Datei neben `sillytavern.py`, Dateileser gemeinsam) | ja | reine Übersetzung ohne Speichern, wie ADR-065 und ADR-130. `sillytavern.py` (445 Zeilen) enthält auch den Export (`card_for`, `lorebook_for`); der Leser sollte nicht in dieselbe Datei wachsen. |
| Sammel-Welt „Fremde Figuren“ | `canon` (`create_world`), Anlegen im Ablauf in `api.flows` | ja, mit offener Frage | Eine Welt ohne Kennzeichen: Es gibt keinen Vorgang „Welt bei Bedarf anlegen“ und keinen Welt-Typ. Findet der Ablauf eine vorhandene Welt „Fremde Figuren“ des Eigentümers, mischt er fremde in eigene Figuren. Kennzeichnung (Kopffeld) oder nur Namenskonvention muss der ADR festlegen (Datenmodell, Kategorie 4). |
| Gast-Figur statt Welt-Material | `manuscript` (Gast-Verbindung, FR-017), Weltbezug (ADR-102) | **ja, besser als der alte Weg** | Gäste bringen Beschreibung, Regeln und Zeitlinie der Heimatwelt nicht mit (Modul `context`, Gäste 3.7). Einpassen durch den Weltenbauer existiert. Das passt zur Vision: Verbindung nur durch eine Geschichte. |
| Eigenschaften wählen, Abschnitten zuordnen | `ui` + `canon.sections` | **teilweise** | Feste Abschnitte der Figur: Aussehen, Wesen, Fähigkeiten, Geschichte, Beziehungen (`SECTIONS`, ADR-092). „Weiteres“ und „Sprechproben“ gibt es nicht. Regel-003 verlangt, dass Server und `ui/src/sections.ts` dieselbe Liste führen, geprüft an `tests/shared/sections.json`. Vorbild für einen benannten Abschnitt außerhalb der Vorlage ist „Bildbeschreibung“ (ADR-123, `drop_sections`). Die Wahl gehört in den ADR, bevor gebaut wird. |
| KI-Übertragung, Folgen beim Verwerfen | `context` (neue Anfrage), `api.flows` (Ablauf), neue Modell-Aufgabe | ja | Muster ADR-130 und ADR-135 (Antwortformat, Kosten vorher, Verbrauchsart). Das Entfernen „abhängiger Stellen“ ist eine KI-Aufgabe, nicht prüfbar; die Vorschau muss bearbeitbar bleiben. |
| Lorebook als Abschnitt der Figur | `canon` | ja, **mit Risiko** | Es gibt keine Größengrenze für Eintragstexte. Ein Gast, der geführt oder per `@` genannt wird, gehört zu den Pflicht-Bausteinen (Vorrang 2); passen Vorrang 1 bis 3 nicht ins Budget, **lehnt der Server die Anfrage ab** (`ContextTooLarge`, `context/parts.py`). Ein Lorebook mit vielen Einträgen in der Figur kann sie unbenutzbar machen. Die Seite muss die Größe in Token zeigen. |
| Lorebook als Regel-Eintrag in einer Welt | `canon` | ja | Schreibt in eine vorhandene Welt: bewusst auf Wahl. |
| Einstiegsszenen als Geschichten | `manuscript` über `api.flows` | ja | Kein Weg `canon`→`manuscript`, der Ablauf in `api` verbindet beide (Muster `removal.py`). Begrüßungen sind Chat-Rollenspieltext mit `{{user}}`; das Vorgehen aus ADR-065 (Platzhalter melden) bleibt anwendbar. |
| Bilder: Porträt aus der PNG-Karte | vorhandener Upload (`ui`) | **ja, ohne neue Architektur** | Bei einer PNG-Karte ist das Porträt die hochgeladene Datei selbst. Der Browser zeichnet jedes Bild vor dem Hochladen neu (ADR-072, längste Seite 2.000 Pixel). Das entfernt auch die tEXt-Abschnitte mit der ganzen Karte (Begrüßungen, Notizen), die sonst mit dem Bild gespeichert und ausgeliefert würden. |
| Bilder von Adressen laden | neu, siehe unten | **nein, Architekturänderung** | siehe unten |

### Wo liegt die Bild-Abholung, und ist sie eine Architekturänderung?

- **Ja.** Es entsteht eine ausgehende HTTPS-Beziehung des Servers zu Hosts, die der Autor nicht gewählt hat und deren Adressen aus einer fremden Datei stammen. Das ist Kategorie 1 (neue Beziehung auf der Karte), Kategorie 6 (Sicherheit: neue Angriffsfläche, ASVS-Niveau 1 verlangt hier Schutz vor serverseitigen Anfragen auf interne Ziele) und im weiten Sinn Kategorie 3. Es braucht einen ADR, einen Nachtrag zum Bedrohungsmodell (`[BELASTBAR]`, wie in 11.1 getrennt geprüft) und die getrennte Prüfung nach Definition of Done.
- **Plausibelster Ort:** ein kleines Untermodul von `api` (etwa `api/remote.py`, Vorbild `api.access.pwned`), aufgerufen aus einem Ablauf in `api.flows`, der die Bytes an `canon.add_entry_image` übergibt. Dort laufen `inspect_image` (Format am Dateikopf, 12 MB, 4.096 Pixel, `MAX_IMAGES_PER_ENTRY` 12) und die vorhandene Ablage. Kein neues Fachmodul, weil nur `api` Netzwerk und Fachmodule verbindet (Leitregel der Karte). `ai_gateway` ist nicht der Ort (kennt „Nachrichten, Modelle und Token“), `canon` darf kein Netzwerk kennen (externe Abhängigkeiten: keine).
- **Unbequemer Teil:** Die Adressen stehen in fremden Dateien. Ein Server in einem Docker-Netz neben Pangolin/Traefik und anderen Diensten des Eigentümers (ADR-025, ADR-128) kann über eine präparierte Adresse zu internen Zielen gelenkt werden. Mindestanforderungen, die der ADR festschreiben müsste: nur `https`, nur Port 443, **feste Liste erlaubter Hosts** statt „jede öffentliche Adresse“ (zunächst `avatars.charhub.io`), keine Weiterleitungen (oder nur auf die Liste), Auflösung des Namens und Ablehnung nicht öffentlicher Adressen mit Bindung der Verbindung an die geprüfte Adresse (gegen DNS-Wechsel), Streaming mit Größengrenze vor dem Dekodieren, kurze Fristen, keine Cookies, keine Kopfzeilen mit Zugangsdaten, neutraler User-Agent, nur auf Klick, höchstens N Bilder je Lauf. Ob `httpx2` die Bindung an eine geprüfte Adresse ohne eigenen Transport zulässt, habe ich nicht geprüft.
- **Nebenfolge:** Der Aufruf verrät dem Betreiber des Hosts die Adresse des Servers und dass die Karte importiert wurde. Zulässig, sollte aber im Bedrohungsmodell stehen.
- **Entlastung:** Für PNG-Karten ist die Abholung nicht nötig (siehe Tabelle). Nur JSON-Karten und Szenenbilder brauchen sie. Der Nutzen sollte nach der ersten Probe von 12.3 gegen die Kosten abgewogen werden; der Eigentümer kann ein Szenenbild auch von Hand speichern und über den vorhandenen Weg hochladen.

### Was an 11.32 nicht zur bestehenden Entscheidungslage passt

1. **ADR-065 wird teilweise überholt.** Regeln 1 und 2 („Figur als ein Block, Lorebook ohne Kategorie, Begrüßungen, Szenen, Beispieldialoge verworfen“) und der Satz „Bilder werden nicht gespeichert“ (auch im Bedrohungsmodell, Zeile „Präparierte Dateien aus SillyTavern“) gelten für den neuen Weg nicht mehr. Ein neuer ADR muss sagen, was gilt: Der alte Weg über das Import-Feld bleibt für Lorebooks (und Markdown), Karten gehen auf die neue Seite. Zwei parallele Wege für dieselbe Datei wären der schlechtere Ausgang.
2. **`Import.tsx` ist weltgebunden** (Prop `world`), die Übernahme läuft über Markdown und eine gemeinsame Vorschau (ADR-012). Die neue Seite schreibt in eine andere Welt, in Geschichten und Bilder; sie ist kein weiterer Zweig des Import-Felds, sondern ein eigener Ablauf mit eigenen Routen (additiv).
3. **Mehrere Datenmodell-Entscheidungen sind nicht vom Mockup gedeckt:** Kennzeichnung der Sammel-Welt, Abschnitte „Weiteres“ und „Sprechproben“ (Regel-003), ob „Sprechproben“ wie „Bildbeschreibung“ aus jeder Schreib-Anfrage fallen (Kosten, Stil), Größe in Token.
4. **Querwirkung auf `canon.links`:** Die Suche nach möglichen Doppelungen über alle nicht archivierten Welten (ADR-131) würde jede fremde Figur mit gleichnamigen eigenen Einträgen als Kandidaten zeigen. Die Sammel-Welt sollte davon ausgenommen sein oder die Folge bewusst akzeptiert werden.
5. **Inhalt fremder Karten geht an die KI** (Übertragung, später Schreiben als Gast). Prompt-Injektion über Karteninhalte ist im Bedrohungsmodell bewusst nicht abgedeckt, weil die KI keine Werkzeuge ausführt; mit Systemanweisung, Nach-Verlauf-Anweisung und Notizen (heute verworfen) wäre das heikler. Sie sollten verworfen bleiben.
6. **Schrittgröße.** Als ein Schritt wäre 11.32 mit acht Teilfunktionen und fünf Berührungspunkten (`canon`, `manuscript`, `context`, `api`, `ui`) der größte der Phase. Nach den Vergleichswerten oben (11.19 etwa 2.050, 11.20 bis 11.30 etwa 2.940 Zeilen ohne Tests) ist grob mit 2.500 bis 3.500 Zeilen plus Tests zu rechnen. Das ist eine Schätzung aus Analogie, nicht gemessen.

## Optionen mit Kosten und Risiko

### Option 1: Weiterbauen (11.32 wie freigegeben, Phase 11 läuft weiter)

- **Kosten:** kein Vorlauf. Eine Neuplanung bleibt trotzdem Pflicht, weil die Schwelle gerissen wäre (Abschnitt 8, Kriterium 9); „weiterbauen“ heißt hier, die Phase mit neuem ursprünglichen Plan fortzuführen.
- **Risiko:** mittel bis hoch für das Vorhaben, gering für das Fundament.
  - Der ausgehende Abruf würde in einem Funktionsschritt entschieden, mit einem weiteren `[REAKTIV]`-ADR (Quote dann 8/10) und der Entscheidung zu V.44 doppelt getroffen.
  - Der größte Schritt der Phase in einem Stück; nach dem Muster 11.20, 11.22, 11.30 sind zwei bis drei Nachbesserungsrunden zu erwarten. Phase 11 landete bei etwa 36 Schritten.
  - Mindest-Lektüre bleibt bei rund 58 kB für die Phase und wächst.
- **Dafür:** alle Gates grün (1.484 und 731 Tests, 99,54 % und 98,61 %), 0 Platzhalter, alle Kanten auf der Karte.

### Option 2: Gezielt umbauen (empfohlen)

Umgebaut wird nicht der Code, sondern vor allem Planung und Schnitt von 11.32; Code-Umbau nur an zwei Stellen und nicht auf dem kritischen Pfad.

- **U.1 Phase 11 sauber abschließen** (Planung): 11.18, 11.28 und 11.30 fertig machen (alle drei sind gebaut oder in Nachbesserung), Vision-Abgleich (Abschnitt „Vision-Abgleich“ unten), Phasenbilanz, Logbuch-Verdichtung (löst auch den 800-Zeilen-Trigger), Fahrplan-Auslagerung von Phase 11 nach `docs/archiv/fahrplan-phase-11.md` (spart rund 40 bis 45 kB Mindest-Lektüre), Onboarding-Pfad gegen einen frischen Klon prüfen (Trigger 3), `architecture.md` Abschnitt 9 und die `canon`/`context`/`api`-Zeilen nachziehen. Aufwand: etwa eine Session, Routine bis Entscheidung.
- **U.2 Ausgehende Abrufe einmal entscheiden** (Vorlage und ADR, kein Bau): Ort (`api`-Untermodul), Regeln (feste Hostliste, Weiterleitungen, Größen, Fristen), Bedrohungsmodell-Nachtrag, getrennte Prüfung der Vorlage. Gilt für V.44 (Recherche) und die Bild-Abholung. Aufwand: etwa eine Session plus Prüfung; Klasse Entscheidung.
- **U.3 11.32 in vier Schritte teilen**, an der Risikogrenze: (1) Karte lesen, zuordnen, als Gast-Figur ablegen, Porträt aus der PNG, ohne Netz und ohne KI; (2) Lorebook als Regel-Eintrag und Szenen als Geschichten; (3) KI-Übertragung; (4) Bilder von Adressen, erst nach U.2 und nur auf Wunsch. Nach (1) probt der Eigentümer mit einer echten Karte, bevor (2) bis (4) beginnen (Lehre aus Befund 1, Punkt 3).
- **U.4 `LinkAlign.tsx` entlasten** (Routine, wie 11.2): Komponente von rund 480 Zeilen in Teile, die beiden `eslint-disable` wegbringen, Zweigabdeckung stützen. Nicht blockierend; spätestens bei der nächsten Berührung von „Kanon abgleichen“.
- **U.5 Regel für Reflexion und Wünsche** (Methodenparameter, Entscheidung des Eigentümers): Reflexion als Pflichtfeld „Ursache geprüft“ im ADR statt als eigener Schritt, solange das Ergebnis „kein Umbau“ ist; eigener Schritt nur bei auffälliger Ursache. Außerdem Wunsch-Plätze in der Phase statt Direkteinschub. Das ändert Regeln in `docs/project-context.md` Abschnitt 6, nicht `CLAUDE.md`. Achtung: Die Änderung darf nicht wie ein Absenken der Messlatte wirken; der Eigentümer sollte sie ausdrücklich beschließen.
- **Nicht jetzt:** Aufteilung von `canon/links.py` (nur bei nächster Berührung oder ab etwa 900 Zeilen), Registry für Bildanbieter (kein Anbieter), Neubau des Verbrauchsspeichers (D.26, Auslöser ungemessen).
- **Kosten gesamt:** etwa drei Sessions Vorlauf (U.1, U.2 und U.4 zusammen), dazu die Teilung von 11.32. Der Gesamtaufwand für die Figurenkarten ändert sich nicht, er verteilt sich.
- **Risiko:** gering. Die Gefahr ist, dass die Vorbereitung selbst wuchert; deshalb höchstens U.1 bis U.4 mit je einer Schritt-ID.

### Option 3: Neu aufsetzen

- **Kosten:** rund 19.100 Zeilen Python, 24.000 Zeilen UI, 17.800 und 19.800 Zeilen Tests, 1.238 Zeilen e2e, 135 ADRs und der Betrieb mit den echten Daten des Eigentümers.
- **Risiko:** hoch, nichts im Code spricht dafür. Keine neue Kante, Abdeckung 99,54 % und 98,61 %, 0 Platzhalter, ein Anbieterausfall (Runware) wurde ohne Umbau aufgefangen.

## Empfehlung

**Gezielt umbauen, klein, danach weiterbauen: Phase 11 mit den drei laufenden Schritten abschließen, 11.32 geteilt als Anfang der nächsten Phase planen, die Entscheidung über ausgehende Abrufe vorziehen.**

- **Konfidenz:** mittel bis hoch gegen den Neuaufbau, mittel für die konkrete Teilung. Die Aufteilung beruht auf Analogie zu 11.19 und 11.20, nicht auf einem Spike.
- **Umkehrbarkeit:** billig. Alles Vorgeschlagene ist Planung, Dokumentation oder additiver Code. Der teure Fall (Abruf von Fremdhosts) wird gerade nicht als Nebenwirkung eines Funktionsschritts entschieden.
- **Warum nicht Option 1:** Die Wucherung ist kein Schaden am Code, aber die Methode erzeugt in dieser Form Schritte ohne Erkenntnis (fünf Reflexionen) und lässt eine Sicherheitsentscheidung im Funktionsschritt verschwinden. 11.32 ist die erste Funktion der Phase, die die Modul-Karte um eine Beziehung erweitern würde.
- **Was ich ausdrücklich nicht empfehle:** die Schwelle in `project-context.md` anzuheben oder 11.32 als „Teil von 11.16“ unter die Schwelle zu rechnen. Ein neuer ursprünglicher Plan entsteht nach Regel nur durch diese Neuplanung; er soll ehrlich bilanzieren (6 von 16 erledigt, 8 nie begonnen).
- **Nicht geprüft und daher offen:** Wirkung der KI-Übertragung und des „Verwerfens mit abhängigen Stellen“ auf echte Chub-Karten, Größe echter Karten und Lorebooks in Token, ob `httpx2` Bindung an eine geprüfte Adresse erlaubt, Nutzungsdaten des Servers (D.25, D.26), Playwright und die Sicherheits-Audits.

## Neuplanung (Vorschlag, Frage c)

### Was mit den offenen Schritten von Phase 11 geschieht

| Schritt | Vorschlag | Begründung |
|---|---|---|
| 11.18 Runware entfernen | **bleibt in Phase 11**, abschließen (Einspielen durch den Eigentümer, danach D.37) | gebaut, geprüft, gemergt |
| 11.28 Vorab-Denken | **bleibt in Phase 11**, Nachbesserung am Schreibfeld, dann abschließen | in Arbeit, ADR-134 |
| 11.30 Widersprüche einzeln | **bleibt in Phase 11**, Merge, Probe, abschließen | gebaut, PR offen |
| 11.9 Großansicht, Bildmeldungen (V.49, V.50) | wandert → 12.7 | Routine, unabhängig vom Bildanbieter (gilt für hochgeladene Bilder) |
| 11.10 Längengrenze (V.51) | wandert → 12.8, **neu zu fassen** | ADR-134 hat den Zuschlag auf `max_tokens` eingeführt; ein zweiter Mechanismus wäre ein Widerspruch |
| 11.11 Favoriten ohne Anbieter, „Wesen:“ (V.47, V.48) | wandert → 12.9 | klein, Routine |
| 11.12 Gesperrte Antwort im Weltenbauer (V.40) | wandert → 12.10 | unverändert |
| 11.13 Fragenliste (V.46) | wandert → 12.11 | Eigentümer bestätigt Priorität beim Phasenstart; sonst `[VERWORFEN]` mit ADR statt weiteres Verschieben |
| 11.14 Recherche (V.44) | wandert → 12.12, **hinter 12.2** | braucht dieselbe Entscheidung wie die Bild-Abholung |
| 11.15 Namenshilfe (V.45, FR-038) | wandert → 12.13 | einzige Anforderung ohne erledigten Schritt; Eigentümer bestätigt Priorität |
| 11.7 Schlagworte (V.52), 11.8 Bild-Erkenntnisse (V.56) | bleiben `[VERSCHOBEN]` → 12.15 | hängen an V.59 (neuer Bildanbieter), kein Auslöser |
| V.59 neuer Bildanbieter, V.55 MOSS, V.21 Veröffentlichung | Eigentümer entscheidet jetzt: V.55 **verwerfen** (dritter Anbieter ohne ersten, zweimal zurückgestellt), V.21 Schritt oder `[VERWORFEN]` mit ADR, V.59 → 12.15 | 11.16 entfällt als Landeplatz; ein Landeplatz „Planung“ ohne Schritt-ID ist nach Abschnitt 6 kein gültiger |
| 11.16 Planung | **entfällt**, ersetzt durch diese Bewertung und ADR | Aufgabe erfüllt |

### Vorschlag eines neuen ursprünglichen Schrittplans (Phase 12 „Fremde Figuren, Quellen und Weltenbauer“, 15 Schritte)

Entscheidet der Eigentümer, den Namen Phase 11 beizubehalten, gilt dieselbe Liste mit den IDs 11.32 folgende; ich empfehle Phase 12, weil sich Phase 11 dann archivieren lässt (Befund 4) und ein ehrlicher Neubeginn der Zählung dokumentiert ist (Vorbild: ADR-042, Phase 4 nach Phase 5).

| ID | Titel | Herkunft | Empfohlene Klasse (Begründung) |
|---|---|---|---|
| 12.1 | Phase 11 abschließen und Dokumente nachziehen (Vision-Abgleich, Bilanz, Logbuch, Archiv, Abschnitt 9 und `canon`/`context`/`api`-Zeilen der Architektur, Onboarding-Prüfung) | U.1 | Routine, Reifegrad-Zeilen Entscheidung (Auslöser 1) |
| 12.2 | Abruf fremder Quellen entscheiden (Ort, Hostliste, Grenzen, Bedrohungsmodell-Nachtrag, getrennte Prüfung der Vorlage) | U.2, Befund 3 | Entscheidung (Kategorien 1, 6) |
| 12.3 | Figurenkarte lesen, Eigenschaften zuordnen, als Gast-Figur in „Fremde Figuren“ ablegen; Porträt aus der PNG-Karte über den vorhandenen Upload; ADR ersetzt ADR-065 Regeln 1 und 2 für Karten; Abschnitte „Weiteres“ und „Sprechproben“ nach Regel-003; Größenanzeige in Token | 11.32 Teil 1 | Entscheidung (ADR, Datenmodell), Bau Routine |
| 12.4 | Lorebook als Regel-Eintrag in einer Welt, Einstiegsszenen als neue Geschichten (jeweils auf Wahl) | 11.32 Teil 2 | Routine |
| 12.5 | KI-Übertragung ins Deutsche, Verwerfen mit abhängigen Stellen (neue Modell-Aufgabe, Kosten vorher, Probe an drei echten Karten) | 11.32 Teil 3 | Entscheidung (neue KI-Aufgabe) |
| 12.6 | Bilder von Adressen laden (nur nach 12.2 und nur, wenn der Eigentümer nach der Probe von 12.3 den Nutzen bestätigt; getrennte Prüfung) | 11.32 Teil 4 | Entscheidung (Kategorie 6) |
| 12.7 | Großansicht und Meldungen bei Bildern | 11.9 | Routine |
| 12.8 | Obergrenze der Antwortlänge je Stufe, neu gefasst mit ADR-134 | 11.10 | Entscheidung (ändert jede Anfrage) |
| 12.9 | Favoriten ohne Anbieter, „Wesen:“ im Fließtext | 11.11 | Routine |
| 12.10 | Gesperrte Antwort im Weltenbauer | 11.12 | Routine |
| 12.11 | Fragenliste je Art | 11.13 | Routine |
| 12.12 | Recherche im Weltenbauer (nach 12.2) | 11.14 | Entscheidung (Datenfluss nach außen) |
| 12.13 | Namenshilfe aus offenen Listen | 11.15 | Entscheidung (Lizenzen, Kategorie 8) |
| 12.14 | `LinkAlign.tsx` und `LinkBox.tsx` entlasten (nicht blockierend) | U.4 | Routine |
| 12.15 | Planung der nächsten Ausbaustufe: Landeplatz für V.59, 11.7, 11.8, V.21 | 11.16 | Entscheidung |

- **Wucherungs-Schwelle nach Regel:** mehr als 30 Schritte (Faktor 2 und mindestens 5 mehr). Wünsche des Eigentümers während der Phase werden Schritte mit ID; ob dafür ein fester Puffer vorgesehen werden soll (U.5), entscheidet der Eigentümer. Ohne Puffer ist dieselbe Wucherung beim nächsten Wunschschub wieder zu erwarten.
- **Reihenfolge:** 12.1 und 12.2 zuerst; 12.3 vor 12.4 bis 12.6, mit Probe des Eigentümers an einer echten Karte nach 12.3; 12.7 bis 12.11 und 12.14 sind Ausgleichsarbeit zwischen den Wünschen; 12.12 erst nach 12.2.
- **ADR:** Der ADR zu dieser Pflichtfrage ist `[STRATEGISCH]`. Der ADR zu 12.3 ist nach der Vorgabe der Phase geplant und damit nicht zwingend `[REAKTIV]`; das darf nicht als Kunstgriff genutzt werden, um die Quote zu senken, und gehört offen benannt.

## Vision-Abgleich (Frage d)

Quelle: `docs/vision.md`, nicht ein Spiegel-Dokument. Geprüft an Phase 11 und an der Fahrplan-Übersicht. Das Ergebnis lautet: **Kein Vision-Element ist verwaist.** Fünf Punkte brauchen eine ausdrückliche Antwort, bevor Phase 11 geschlossen wird.

| Vision-Element | Schritt oder ADR | Stand |
|---|---|---|
| Kernidee: mehrere Welten als verbindlicher Kanon, Mensch und KI schreiben im Wechsel (Abschnitt 1) | FR-001 bis FR-012, Phasen 2 und 3 | erledigt |
| Zielbild: Kanon-Kategorien Figur, Ort, Gegenstand (Zweck, Verwendung, Wirkung), Zeitlinie, Regel, Kultur (Abschnitt 3) | FR-002, FR-003, FR-004 | erledigt |
| `@`-Verweis als Hauptweg, Vorschläge ohne `@` (Abschnitt 3, 9) | FR-013, FR-014 | erledigt |
| Welten eigenständig; Verbindung nur durch eine Geschichte (Abschnitt 3, 5) | FR-001, FR-017 (3.7, 9.13) | erledigt; **Grenzfall FR-040, siehe unten** |
| Romane, Kurzgeschichten, Fragmente (Abschnitt 3) | FR-007 | erledigt |
| Neuer Fakt in unter 10 Sekunden aus dem Text in den Kanon (Abschnitt 3, 4) | FR-015, FR-024 | erledigt |
| Erfolgskriterium: höchstens ein Kanon-Widerspruch je Kapitel (Abschnitt 4) | FR-011, NFR Kanon-Treue `[BELASTBAR]` | erledigt; grok-4.6 laut 5.26 an der Grenze, Dauerbeobachtung |
| Erfolgskriterium: kein Kontextverlust bei der Referenzgeschichte, günstiger je Anfrage (Abschnitt 4) | FR-010, D.4, ADR-103, ADR-133 | erledigt für bis etwa 30 Kapitel; D.25 (Nachmessen ab 25 Kapiteln) offen |
| Erfolgskriterium: Figuren in anderen Geschichten und Welten ohne Kanon-Verlust (Abschnitt 4) | FR-016, FR-017, FR-024 | erledigt |
| Erfolgskriterium: 30 Minuten bis zur ersten Szene (Abschnitt 4) | FR-022 | erledigt ohne Messung (Einschätzung des Eigentümers) |
| Abgrenzung: Spielbetrieb, Mehrnutzer, Multiversum (Abschnitt 5) | `requirements.md` „Bewusst ausgeschlossen“ | ausgeschlossen; **Grenzfall FR-040** |
| Abgrenzung: Publizieren (Satz, Export, Veröffentlichung) | FR-034 (EPUB, 7.4); **Veröffentlichung = V.21** | Satz und Export erledigt; V.21 `[VERSCHOBEN]` → 11.16, 11.16 entfällt: **Landeplatz fehlt** |
| Abgrenzung: Bilder und Karten (Abschnitt 5) | FR-035 (7.6 bis 7.14, 9.8, 10.6) | Ablegen und Anzeigen erledigt; Erzeugen ruht (ADR-129), V.59 `[VERSCHOBEN]` → 11.16: **Landeplatz fehlt** |
| Hart: Cloud-Anbieter, Modellwechsel möglich, keine restriktiven Filter (Abschnitt 6) | FR-018, ADR-044, ADR-130 (Ausweichmodell), D.13 | erledigt; D.13 (Weigerungen erkennen) offen |
| Hart: Hosting, Datenschutz, Lizenz (Abschnitt 6) | ADR-005 (AGPL), ADR-006/007, Gate in Phase 4 | erledigt |
| Hart: Budget offen; NFR Kosten ≤ 50 € je Monat `[VORLÄUFIG]` | `architecture.md` Abschnitt 6 | Oktober 38,31 $; Dezember nicht gemessen (D.26) |
| Weich: mobil, offene Formate, bestehende Bausteine, freie Modellwahl (Abschnitt 7) | FR-019, FR-020, FR-021, FR-018, FR-028 | erledigt |
| Inspiration SillyTavern: World Info übernehmen, **Chat- und Rollenspiel-Fokus bewusst nicht** (Abschnitt 8) | FR-030, 6.8, 6.9 | erledigt; 11.32 bringt Begrüßungen und Beispieldialoge als Quellen, siehe unten |
| Risiken: manuelle Kanon-Pflege, Kanon-Erkennung, Modellverfügbarkeit, Eigenbau (Abschnitt 9) | FR-015, FR-014, FR-018, ADR-004 | erledigt oder entschieden |
| FR-038 Namenshilfe (aus V.35 H1, Wunsch des Eigentümers) | 11.15 → 12.13 | offen, hat Schritt |
| FR-039 Chats als Kanon-Quelle | 11.19 | erledigt |

### Offen, aber nicht verwaist

1. **V.21 (Veröffentlichung) und V.59 (neuer Bildanbieter)** haben als Landeplatz den Schritt 11.16. Wird 11.16 durch diese Neuplanung erfüllt, brauchen beide einen neuen Landeplatz (Vorschlag 12.15) oder `[VERWORFEN]` mit ADR; V.21 steht seit 2026-10-12 auf „verschoben“ und ist der einzige Rest der Vision-Zeile „Publizieren, Veröffentlichung“. V.55, 11.7 und 11.8 hängen an V.59.
2. **FR-040 (Kanon abgleichen, kopieren, nachziehen):** Die Vision sagt „Verbindung nur dort, wo eine Geschichte sie ausdrücklich herstellt“ und schließt eine übergeordnete Ebene aus; `requirements.md` führt die Multiversums-Ebene unter „Bewusst ausgeschlossen, wieder aufgreifen nach Vision-Pivot per ADR“. ADR-131 hat Option C (gemeinsamer Eintrag, Vision-Pivot) verworfen und die Verknüpfung als „Pflegewerkzeug, keine Verbindung für Geschichten“ begründet, der Eigentümer hat gewählt. Das ist eine Auslegung der Vision, sie steht nur im ADR, nicht in `requirements.md`. Vorschlag: im ADR zu dieser Pflichtfrage ein Satz, dass der Eigentümer diese Auslegung bestätigt. Die Gast-Figur aus 11.32 liegt dagegen genau auf der Linie der Vision.
3. **11.32 und „kein Chat- und Rollenspiel-Fokus“:** Importiert werden Begrüßungen und Beispieldialoge als Szenen-Anfänge und Sprechproben, nicht ein Chat-Betrieb. Das ist mit UC-005 (Autor führt eine Figur) und dem Wortlaut der Abgrenzung („kein Spielbetrieb“) verträglich. Es ist aber das erste Mal, dass Rollenspiel-Material in die Schreib-Anfrage geraten kann (Sprechproben), und sollte im ADR als Wahl benannt sein.
4. **FR-030 (SillyTavern-Austausch) und 11.32:** Die Anforderung ist erledigt, 11.32 erweitert sie. `requirements.md` hat noch keine Zeile dafür; vorgeschlagen ist FR-041 (Kann, Wunsch des Eigentümers 2026-12-10) mit den Schritten 12.3 bis 12.6.
5. **Offene Stabilisierungsposten mit Frist** (D.11 überfällig seit 2026-10-31, D.33 bis 2026-12-15) sind keine Vision-Elemente, gehören aber vor einen Phasenabschluss in die Bilanz.

## Zusammenfassung der Handlungsempfehlungen

1. Phase 11 mit 11.18, 11.28, 11.30 abschließen; 11.16 durch diese Neuplanung ersetzen; Vision-Landeplätze für V.21, V.59, V.55 entscheiden.
2. 12.2 (Abruf fremder Quellen, einmal für V.44 und Bilder) vor jedem Bau, der Fremdhosts anfasst.
3. 11.32 in vier Schritte teilen; Schritt 1 ohne Netz und ohne KI mit Porträt aus der PNG über den vorhandenen Upload; Probe an einer echten Karte.
4. ADR-065 ausdrücklich teilweise ablösen; Regel-003 für „Weiteres“ und „Sprechproben“ und Kennzeichnung der Sammel-Welt im ADR festlegen; Token-Größe der Figur anzeigen (Gefahr `ContextTooLarge`).
5. Reflexions-Regel und Wunsch-Plätze vom Eigentümer entscheiden lassen.

## Stellungnahme der bauenden KI (Opus 5.5, 2026-12-10)

Die Bewertung oben ist unverändert. Ich stimme der Empfehlung „gezielt umbauen, klein, danach weiterbauen“ zu und ergänze:

- **Zustimmung zu (b):** Die Bild-Abholung ist eine neue ausgehende Beziehung des Servers und damit Kategorie 1 und 6. Sie gehört nicht still in den Funktionsschritt. Die Abholung für PNG-Karten entfällt tatsächlich: Das Porträt ist die hochgeladene Datei (Beleg: `_card_from_png` liest dieselben Bytes). Für JSON-Karten bleibt nur die Abholung.
- **Ergänzung zur Reihenfolge:** 12.1 (Phase 11 abschließen) hängt an Zügen des Eigentümers (Einspielen 11.18 und 11.28, Merge 11.30). Damit der Charakter-Import nicht wartet, schlage ich vor, 12.3 bis 12.5 parallel zu 12.1 zu beginnen. 12.6 (Bilder) folgt erst nach 12.2.
- **Ergänzung zu „Weiteres“ und „Sprechproben“:** Beide liegen außerhalb von `SECTIONS`. Ich würde sie als freie Abschnitte führen (die Abschnittsregel erlaubt weitere Überschriften, nur die Vorlage kennt sie nicht) und das im ADR zu 12.3 festhalten, statt die Liste der festen Abschnitte zu erweitern.
- **Widerspruch zu einem Punkt:** „Lorebook in der Figur kann `ContextTooLarge` auslösen“ gilt für große Lorebooks. Für die Beispielkarte (4 Einträge, ca. 1.500 Zeichen) nicht. Ich übernehme die vorgeschlagene Größenanzeige in Token und warne ab einem Schwellenwert, statt das Lorebook zu kürzen.
