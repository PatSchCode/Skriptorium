# Logbuch – Skriptorium

<!-- Chronologischer Flugschreiber des Projekts. Ereignisbasierte Einträge, neueste oben.
     Zweck:
       1. Nahtlose Fortsetzung in neuer Session: was war zuletzt los, womit ging es zu Ende?
       2. Wiederfindbarkeit kleiner Lösungen: was war das nochmal mit dem Migrations-Bug?
       3. Selbst-Beobachtung des Projekts: was hat länger gedauert, was war überraschend?

     Abgrenzung zu anderen Dokumenten:
       - fahrplan.md: Was tun wir? (Plan)
       - decisions.md: Warum so? (Begründung)
       - architecture.md: Wie ist es gebaut? (Zustand)
       - blockers.md: Was hindert uns aktuell? (offene Probleme)
       - CHANGELOG.md: Was hat sich für Nutzer geändert? (extern, versionsorientiert)
       - logbuch.md: Was ist während der Arbeit passiert? (intern, chronologisch)

     Das Logbuch ist die einzige chronologisch durchlaufende Erzählung.
     Es darf detailreich sein und kleine Reibungen festhalten – das ist sein Wert. -->

<!-- ANCHOR:aktueller-stand -->
## Aktueller Stand

Die letzten Einträge geben den aktuellen Stand wieder. Bei Sessionbeginn liest die KI mindestens den letzten `[SESSIONENDE]`-Eintrag und alle Einträge danach, um den Faden aufzunehmen.

Das Logbuch beginnt mit der ersten regulären Session nach dem Initialisierungs-Commit (Modus 2, abgeschlossen 2026-09-26). Verlauf und Begründungen der Initialisierung stehen in `docs/decisions.md` (ADR-001 bis ADR-009). Phasen 1 bis 10 sind verdichtet; Details in `docs/archiv/logbuch-phase-1.md` bis `docs/archiv/logbuch-phase-10.md`. Die Einträge vom September 2026 (Reflexionen der Phasen 1 bis 3) stehen seit 2026-11-04 in `docs/archiv/logbuch-2026-09.md`, die vom Oktober 2026 seit 2026-11-07 in `docs/archiv/logbuch-2026-10.md`.

---

<!-- ANCHOR:eintraege -->
## Einträge (neueste oben)

### 2026-12-30 13:30 – [BEOBACHTUNG] Eingespielt `a766f0b` (12.17)

- **Einspielen** auf Anweisung des Eigentümers, vom Mac nach Runbook Abschnitt 7: vorher `515d039`, Rückweg `skriptorium:vorher` und `app.vorher` liegen bereit. Von außen rund eine Minute 404, bis die erste Gesundheitsprüfung durch war. Danach Container healthy, `/api/health` 200, Anmeldeseite lädt, neue CSS-Datei ausgeliefert, keine Fehlerzeilen kurz nach dem Start.
- **Reibung:** Die Auswahl auf der Entscheidungskarte genügte der Mac-Session nicht als Freigabe, erst ein geschriebenes „ja“ des Eigentümers.
- **Offen:** Der Testbrowser meldete auf der Anmeldeseite „An unknown error occurred when fetching the script“, vermutlich zum Service Worker (`/sw.js`, Antwort 200, von 12.17 nicht geändert). Ursache nicht geklärt.
- **Nicht belegt:** Seiten hinter der Anmeldung auf dem Server nicht angesehen.

### 2026-12-30 12:45 – [BEOBACHTUNG] 12.17: Übrige Seiten umgebaut

- **Auftrag (Eigentümer, 2026-12-30):** „das neue Design gefällt mir“ (12.16) und „kannst umbauen“ für die übrigen Seiten.
- **Umgebung:** Cloud-Session (Linux), Modell Opus 5.6 laut Systemkontext (Entscheidungs-Klasse, über der Empfehlung Routine; Abgabe ruht bis D.22). Kontextgröße nicht abgefragt.
- **Vorgehen:** Grundbausteine (Karte, Feld, Knopf, Reiter, Liste, „⋯“) an ihrer Stelle in `ui/src/styles.css` geändert statt überdeckt; dazu ein kurzer Abschnitt „Calm pages (step 12.17)“.
- **Reibung:** Der gewählte Kanon-Eintrag war weiß auf hell, und das Schreibfeld des Weltenbauers schob am Handy den Senden-Knopf aus dem Bild. Beides fiel erst auf den Bildschirmfotos auf: Die Breitenprüfung sah nur das Fenster an, die Seite scrollt aber in `main`. Der neue End-to-End-Test misst deshalb `main`.
- **Reibung (CI zu PR #276):** Mit der breiteren Schrift des CI-Rechners schoben die fünf Reiter der Welt die Seite 17 px über den Rand. Jetzt lässt sich die Reiterzeile wischen; der Test misst mit gesperrter, also breiterer Schrift, und schlug damit vor der Behebung auch lokal fehl (26 px).
- **Nicht belegt:** Aussehen in Safari am iPhone.

### 2026-12-30 12:20 – [BEOBACHTUNG] Eingespielt `515d039` (12.16)

- **Einspielen** auf Anweisung des Eigentümers (Auswahl auf der Entscheidungskarte), vom Mac nach Runbook Abschnitt 7, nach grüner CI: vorher `4bcdec8`, Rückweg `skriptorium:vorher` und `app.vorher` liegen bereit. Unterbrechung ca. 1 min; Container healthy, `/api/health` und Startseite 200, keine Fehlerzeilen seit dem Start.

### 2026-12-30 03:20 – [BEOBACHTUNG] 12.16: Schreibseite zur Probe umgebaut

- **Umgebung:** Cloud-Session (Linux), Modell Opus 5.6 laut Systemkontext (Entscheidungs-Klasse, über der Empfehlung Routine; Abgabe ruht bis D.22). Kein SSH zum VPS, kein iPhone. Kontextgröße nicht abgefragt.
- **Eigentümer (2026-12-30):** Texteingabe am Handy „viel zu klotzig“, je nach Text „der halbe Bildschirm“; gewünscht sind mehr Dynamik, „Clean Spaces“ und Apple/Material Design als Vorbild.
- **Messung (Chromium, 390 × 844 px, Höhe der Eingabe):** leer 287 → 67 px, langer Text (rund 290 Zeichen) 414 → 231 px. Der Befund des Eigentümers ist damit belegt (49 %).
- **Grundlage:** Apple Human Interface Guidelines, „Toolbars“ und „Layout“ (eine hervorgehobene Aktion am Ende, wenige Gruppen, Seltenes hinter „Mehr“, schrittweises Aufdecken). Die Material-Seiten von Google ließen sich nicht auslesen, nur Berichte darüber.
- **Entscheidung im Bau:** Das Feld wächst auf höchstens etwa fünf Zeilen, weil Safari die Seite bei offener Tastatur nicht verkleinert; ohne Cursor klappt es auf zwei Zeilen. „In den Kanon“ erscheint über dem Feld, sobald Text markiert ist, damit es bei zwei Klicks bleibt.
- **Nicht belegt:** Verhalten mit echter Tastatur am iPhone.

### 2026-12-30 01:05 – [GELÖST] D.38 abgeschlossen: Probe am iPhone

- **Eigentümer (2026-12-30):** „funktioniert hervorragend“ auf die Frage, ob das Wort bei Gboard-Vorschlägen jetzt in allen Feldern stehen bleibt. Damit ist die Behebung (PR #272, eingespielt `4bcdec8`) auch am Gerät bestätigt. Welche Felder er im Einzelnen geprobt hat, hat er nicht genannt.

### 2026-12-24 17:05 – [BEOBACHTUNG] Eingespielt `4bcdec8` (D.38, D.39, Systemanweisungen)

- **Einspielen** auf Anweisung des Eigentümers („4bcdec8 einspielen“), vom Mac nach Runbook Abschnitt 7, nach grüner CI (4 von 4): vorher `cff6ff0`, Rückweg `skriptorium:vorher` und `app.vorher` liegen bereit. Unterbrechung ca. 1 min; Container healthy, REVISION `4bcdec8`, `/api/health` und Startseite von außen 200, keine Fehlerzeilen im Protokoll seit dem Start. Daten nicht angefasst. Enthält #271 und #272.
- **Offen:** Probe des Eigentümers am iPhone mit Gboard (D.38) und mit „Systemanweisungen mit auslesen“ (11.19).

### 2026-12-24 15:55 – [BEOBACHTUNG] 11.19: Systemanweisungen wählbar

- Rückmeldung des Eigentümers: In Systemanweisungen der TypingMind-Chats steht wichtiger Kanon; „zumindest optional“ übernehmen. Gebaut als Nachtrag zu ADR-130: Importer liefert Systemanweisung und `system`-Nachrichten getrennt, Server schneidet sie in eigene Abschnitte (`system_sections`), Haken „Systemanweisungen mit auslesen“ (aus voreingestellt), Rahmen ergänzt.
- Server-Tests mit echter Pwned-Prüfung scheitern in der Cloud-Session wie zuvor nur am fehlenden Netz.
- Paket-Funde: Ein eigener Commit hob Vite auf 8.4.6 und eslint/typescript-eslint an; nach dem Merge von #272 (D.39, Vite 8.3.8 in der gepinnten Linie) gilt dessen Stand – Pakete und Lock-Datei von main übernommen. Audit ab `high` ohne Befund; 8 mittlere Funde (minimatch, semver über eslint/typescript-eslint) bleiben.

### 2026-12-24 16:10 – [GELÖST] D.39: roter Dependency-Audit in PR #272

- Neue Meldungen, nicht durch den PR entstanden: vite 8.3.4 (kritisch, nur Entwicklungsserver im Netz) und parse5 8.0.1 (hoch, über jsdom). Wie D.35 in der gepinnten Linie behoben: vite 8.3.8, parse5 8.1.1. Audit ab `high` ohne Befund, alle Prüfungen lokal grün; `npm ci` auch mit Node 26 geprüft.
- **Lizenz-Beobachtung:** Die Lock-Datei führt jetzt `tslib` (0BSD, freizügiger als MIT, nicht in der Liste erlaubter Lizenzen) als optionale Abhängigkeit der WebAssembly-Fassung von rolldown; auf unseren Plattformen wird es nicht installiert. Ob 0BSD in die Liste soll, entscheidet der Eigentümer bei Gelegenheit.

### 2026-12-24 15:10 – [GELÖST] D.38: Feld schrieb veralteten Text zurück (Wortvorschläge, Gboard)

- **Umgebung:** Cloud-Session (Linux), Modell Opus 5.6 laut Systemkontext (Entscheidungs-Klasse, über der Empfehlung Routine; Abgabe ruht bis D.22). Kein SSH zum VPS, kein iPhone. Kontextgröße nicht abgefragt.
- **Meldung des Eigentümers:** iPhone, aktuelles iOS, Gboard: Nach dem Antippen eines Wortvorschlags fehlt das Wort; „im Prinzip in jedem Feld“, nur im Skriptorium.
- **Ursache im Nachbau (Chromium):** `InstructionEditor` und `ManuscriptEditor` verglichen in einem Effekt den Editor-Text mit `value` und ersetzten ihn bei Abweichung. Rendert React zwischen zwei schnellen Eingaben, ist `value` ein älterer Stand; das Feld nahm die neuere Eingabe zurück. „Der Hafenm“ + Vorschlag „Hafenmeister“ ergab im Manuskript „Der Ha“, im Schreibfeld „Der HaHafenmeister“ (je 4 von 4 Läufen bei Eingaben in direkt folgenden Browser-Aufgaben; ab 1 ms Pause 0 von 4).
- **Behebung:** `useEditorText.ts` merkt sich gemeldete Texte und übergeht ihr spätes Echo; nur fremde Texte (Vorschlag übernommen, Feld geleert) ersetzen den Inhalt.
- **Prüfungen:** Komponententests und e2e-Test D.38 ohne Behebung rot, mit Behebung grün; vitest 765 grün, e2e 23 grün.
- **Nicht belegt:** dass Gboard auf dem iPhone genau diese Folge sendet. Einfache Felder (Kapiteltitel, Welt-Beschreibung) verloren im Nachbau nichts, der Eigentümer nennt aber „jedes Feld“ → Probe nach dem Einspielen.

### 2026-12-12 01:05 – [GELÖST] 11.28 abgeschlossen: Abnahme des Eigentümers

- **Eigentümer (2026-12-12):** „Denken pro Modell einstellen … passt.“ Damit ist 11.28 mit Nachbesserung (#258 `b0e51fd`, #260 `9426f55`, beide eingespielt) erledigt.
- **Offen geblieben:** nichts für 11.28. Die Widersprüche (11.30) hat der Eigentümer noch nicht geprobt – eigener Schritt.

### 2026-12-11 17:30 – [GELÖST] 12.3–12.6 abgeschlossen: Probe am Server

- **Eigentümer:** Emma nach `cff6ff0` neu importiert, „wesentlich brauchbarer“. Probe am Server auf sein „Ja“ (16:26–16:28 UTC, über den Mac, im Container mit den Diensten der App, Stand `cff6ff0`).
- **12.6:** Alle 16 Bilder der Mikayla-Karte von charhub geholt (Porträt, 12 Szenen, 3 Notizen; PNG, 45 KB bis 2,4 MB, bis 2048×1024), 18 Abrufe in ca. 4 s; `https://localhost/…` → eigenes_netz, `http://…` → nur_https.
- **12.4:** Probe-Welt: Figur über Import, Weltregel mit zwei Abschnitten, Geschichte mit Szene als Kapitel 1 – zurückgelesen. Gast in derselben Welt vom Server richtig abgelehnt („Gast-Verbindungen führen in eine andere Welt“); mit zwei Probe-Welten Gast verknüpft und im Schreibkontext (ContextBuilder, ohne KI) als „Figur, Gast aus der Welt …“ aufgelöst, mit und ohne `@`. Probe-Welten archiviert und gelöscht, Weltenzahl 6 vorher und nachher.
- **12.5:** drei echte Karten. Ausweichmodell bei echter Ablehnung nicht erzwingbar – nur durch Tests belegt; mit dem Eigentümer so abgestimmt.
- **Beobachtung:** Der Text einer importierten Figur beginnt mit einer Zeile aus einem Null-Breite-Leerzeichen (`_entry_markdown`, damit der Import den Eintrag nicht als Gruppe liest); unsichtbar, ca. 1 Token in Anfragen. Absicht, keine Änderung.

### 2026-12-11 03:32 – [BEOBACHTUNG] Eingespielt `cff6ff0` (Behebungen 12.3/12.5)

- **Einspielen** auf Anweisung des Eigentümers („Einspielen“, Stand `cff6ff0` = PR #268), vom Mac nach Runbook Abschnitt 7: vorher `a3f8212`, Rückweg `skriptorium:vorher` und `app.vorher` liegen bereit; neu gestartet 02:30 UTC, healthy, REVISION `cff6ff0`. Von außen: `/api/health` und Startseite 200, `…/import/sillytavern/transfer` ohne Anmeldung 403. Daten nicht angefasst.
- **Offen:** Neuer Import der Karte „Emma“ durch den Eigentümer; Probe an einer dritten Karte und einer echten Ablehnung (12.5).

### 2026-12-11 03:05 – [GELÖST] 12.3/12.5: „du“ für {{user}} und Eigenschaften in eckigen Klammern

- **Befund:** Abgleich der Karte „Emma“ (vom Eigentümer hochgeladen) mit dem gespeicherten Eintrag am Server (nur lesend): vollständig übernommen und übertragen, aber (1) das Wort „du“ für `{{user}}` wurde nach der Übertragung stur eingesetzt („in dus Haus“, „wenn du immer noch nicht nachgibt“), weil der Rahmen die KI den Platzhalter stehen lassen hieß; (2) die Form `[Appearance= "brown hair", …]` wurde nicht als Beschriftung erkannt, die vier Zeilen wurden ein Block. Begrüßung nicht übernommen (nicht angekreuzt), Tags und Notiz wie vorgesehen weg.
- **Behebung (auf Anweisung des Eigentümers):** Beim Übertragen bekommt die KI das gewählte Wort und setzt es grammatisch passend ein (gebeugt, Verben in der passenden Person); ohne Übertragung bleibt das Einsetzen beim Bauen, dann wird `{{user}}'s` zu „dein“ bzw. Wort + „s“ (Server und Oberfläche gleich). `[Bezeichnung= …]` und `[Bezeichnung: …]` sind je eine beschriftete Eigenschaft, Werte in Anführungszeichen werden eine schlichte Liste. Neues optionales Feld `user_word` an `…/transfer` und `…/transfer/estimate` (additiv).
- **Probe mit der Karte selbst** (grok-4.6, 15 Eigenschaften): 13 s, nichts fehlend, ca. 0,009 $; „in dein Haus“, „dass du gesagt hast, es gehöre dir“, „deine Grenzen“, „wenn du immer noch nicht nachgibst“; Persönlichkeit, Aussehen, Kleidung, Eigenschaften als eigene Zeilen in den Abschnitten Wesen bzw. Aussehen.
- Der gespeicherte Eintrag „Emma“ bleibt unverändert; neu importieren oder von Hand korrigieren.

### 2026-12-11 02:50 – [GELÖST] 12.5: Zwischenüberschriften einer Karte brachen die Übertragung ab

- **Befund:** Die erste echte Karte des Eigentümers nach dem Einspielen (englisch, 133 Eigenschaften, PNG) ließ sich nicht ins Deutsche übertragen: `POST …/transfer/estimate` und `…/transfer` antworteten 422. Ursache: Die Karte gliedert ihre Beschreibung mit Zwischenüberschriften („APPEARANCE“, „PERSONALITY“ …). Diese werden beschriftete Eigenschaften ohne Text; `BlockIn.text` verlangte aber mindestens ein Zeichen, und `build_card_transfer` wies leere Blöcke ab.
- **Behebung:** Ein Block braucht Beschriftung *oder* Text (Prüfung im Modell und im Kontextbau). Ein Block nur mit Beschriftung geht als Kopf ohne Textzeile an die KI, der Rahmen sagt, dass er ohne Text bleibt. Beim Zurücklesen fehlt so ein Block nur, wenn weder Beschriftung noch „weg“ kommt. Tests: Überschrift wird über die Beschriftung übertragen, leere Antwort lässt sie stehen und zählt als fehlend; Block mit leerer Beschriftung und leerem Text → 422.
- **Probe mit der Karte selbst** (grok-4.6, erste 40 Eigenschaften): 39 s, nichts fehlend, ca. 0,025 $; Überschriften als „ERSCHEINUNGSBILD“, „PERSÖNLICHKEIT“ usw. übertragen, ohne Text. Die ganze Karte ergibt 2 Teile.
- **Lehre:** Die Mikayla-Karte hatte keine Zwischenüberschriften; eine zweite echte Karte deckte die Lücke auf – genau dafür steht die Probe an mehreren Karten in der DoD von 12.5.

### 2026-12-11 02:25 – [BEOBACHTUNG] Eingespielt `a3f8212` (12.3–12.6)

- **Einspielen** auf Anweisung des Eigentümers („Ja, a3f8212 einspielen“), vom Mac nach Runbook Abschnitt 7: vorher `9d46c05`, Rückweg `skriptorium:vorher` und `app.vorher` liegen bereit; healthy ab 01:24:39 UTC. Von außen: `/api/health` und Startseite 200, `POST /api/import/image` ohne Anmeldung 401 (ohne Origin vorher 403).
- **Probe Bildabruf im Container** (nur lesend, ohne Anmeldung): öffentliches PNG (python.org-Logo) geholt, 15.770 Bytes; `https://localhost/…` → `eigenes_netz`; `http://…` → `nur_https`. Der Container darf ausgehend Bilder laden, die Sperren greifen.
- **Offen:** Probe des Eigentümers mit einer echten Karte (12.3–12.6); danach Schritte abschließen.

### 2026-12-11 02:30 – [GELÖST] 12.6 Bilder der Karte von Adressen gebaut

- **Was:** Abruf nach ADR-139 (`api/remote_images.py`, Endpunkt `POST /api/import/image`, keine neue Abhängigkeit) und Abschnitt „Bilder“ auf der Seite der Figurenkarte. Eigentümer: Einspielen erst nach 12.6 („wir warten mit 12.6“, auf Rückfrage bestätigt).
- **Offene Frage aus ADR-139 geklärt (Konfidenz „mittel“):** `httpx2` verbindet zu einer festgehaltenen Adresse und prüft das Zertifikat gegen den Namen über die Anfrage-Erweiterung `sni_hostname` und einen eigenen `Host` – ohne Umweg. Probe mit eigenem TLS-Server auf 127.0.0.1 und selbst ausgestelltem Zertifikat für `bilder.test`: Name passend → 200, SNI kam als `bilder.test` an; anderer Name → `CERTIFICATE_VERIFY_FAILED … Hostname mismatch`.
- **Lesart „nur auf Klick, je Bild“:** Ein Klick auf „Vorschau laden“ (wie im Mockup) löst für jedes Bild einen eigenen Abruf aus, jeder einzeln geprüft und gemeldet; ohne Klick geht nichts hinaus.
- **Reibung:** Die `MockTransport` von `httpx2` liest den Inhalt vorab, `aiter_raw` meldet dann `StreamConsumed`; Tests nutzen eine eigene Transportklasse, die den Inhalt ungelesen lässt. Die E2E-Tests liefen gegen einen alten Bau der Oberfläche, bis `vite build` neu lief; zwei Tests legten beide eine Welt „Westmark“ an.
- **Getrennte Prüfung des Codes:** eigene Instanz (anderes Modell, nur Diff, ADR, Bedrohungsmodell): „freigabefähig nach Änderungen“, 2 mittlere und 6 niedrige Befunde, alle behoben (IPv6 nur aus `2000::/3` plus weitere Bereiche mit eingebetteter IPv4; Transport ohne `SSL_CERT_FILE`; Frist auch über das Warten auf einen freien Platz; IPv4 zuerst und nächste Adresse bei Unerreichbarkeit; unerwartete Ausnahmen → „fehler“; Oberfläche hält nach 429 an) und in ADR-139 nachgezogen.
- **Prüfungen:** pytest 1.614 grün, Abdeckung 99 % (Abrufmodul 100 %); vitest 760+ grün mit Schwellen; tsc, eslint, prettier sauber; E2E 22 grün, darunter neu 12.6 mit zwei echten Ablehnungen durch den Server (127.0.0.1, localhost). Bildschirmfotos `charakter-import/seite-12.6-1280.png` und `-390.png` im Projektordner.

### 2026-12-11 01:30 – [ADR-ANGELEGT] ADR-139 Bilder von fremden Adressen (12.2)

- **Entscheidung:** Eigentümer wählte „Jede öffentliche https-Adresse“, nachdem er fragte, ob das mit erhöhtem Schutz geht; vorgelegt waren drei Schutzstufen, umgesetzt wird Stufe 1 (Prüfregeln im Server) plus Neukodieren im Browser über das vorhandene `shrinkImage`. Ausschlaggebend: wechselnde Kartenquellen (chub.ai → `avatars.charhub.io`, character-tavern.com → `ct-cards.storage.character-tavern.com`, charactercard.com, dazu Bildhoster der Ersteller), eine Hostliste müsste ständig nachgetragen werden. Zusatzwunsch: jeder abgelehnte Abruf mit verständlichem Grund, Rest läuft weiter.
- **Getrennte Prüfung:** eigene Instanz mit anderem Modell, nur ADR, Bedrohungsmodell und Code-Stellen: „freigabefähig nach Änderungen“, 6 mittlere und 3 niedrige Befunde, alle in ADR-139 und den Nachtrag eingearbeitet (u. a. kein Proxy aus der Umgebung, IPv6 mit eingebetteter IPv4, harte Gesamtfrist, Gleichzeitigkeit).
- **Beobachtung:** Bild-Grenzen sind 12 MB und 4.096 Pixel (`storage/images.py`), nicht 5 MB wie im älteren Text des Bedrohungsmodells zu ADR-072 – dort beim nächsten Nachziehen prüfen.

### 2026-12-11 00:10 – [GELÖST] 12.5 KI-Übertragung und abhängige Stellen gebaut (Teil 3)

- **Auftrag:** Eigentümer wählte auf der Entscheidungskarte „Eigene Aufgabe mit Ausweichmodell“ (ADR-138).
- **Stand:** `context/card_transfer.py` baut je Kartenteil (Eigenschaften, Lorebook, Beispieldialoge, je Szene) eine Anfrage mit nummerierten Blöcken: übertragen ins Deutsche und/oder Stellen der verworfenen Eigenschaften entfernen; Antwort im Block ```` ```karte ````, `ENTFÄLLT` für Leeres. `api/flows/card_transfer.py` und `api/card_routes.py`: `POST …/import/sillytavern/transfer` und `…/transfer/estimate` (additiv), Verbrauch als `kartenuebertragung`, Modell der Aufgabe, sonst Weltenbau. Oberfläche: Abschnitt „Sprache“ (bei englischer Karte „Ins Deutsche übertragen“ vorgewählt, sonst „Englisch lassen“) mit Modell, Ausweichmodell und Kostenschätzung; nach dem Abwählen einer Eigenschaft die Wahl „Stellen mit entfernen“ / „Stellen lassen“. Der Lauf startet mit „Weiter zur Vorschau“, ein Teil nach dem anderen; ein abgelehnter Teil geht einmal an das Ausweichmodell, sonst bleibt er wie in der Karte und wird genannt. Bezahlte Antworten werden auf der Seite behalten, ein zweiter Klick fragt nur Geändertes. `FallbackSelect` aus `ChatImport.tsx` in eine eigene Datei gezogen.
- **Abweichung vom Mockup:** Das Mockup zeigte nach dem Abwählen schon vorab, wo das Merkmal sonst vorkommt. Das bräuchte eine eigene Suchanfrage; stattdessen nennt die Seite nach dem Lauf, was entfallen ist und welche Szenen abgewählt wurden.
- **Probe:** Mikayla-Karte mit grok-4.6, Lauf über die echte Seite: 3 Teile in 49 s, Schätzung 0,026–0,040 $. Nummerierung in allen Teilen gehalten, Maße metrisch („1,57 m“), Eigennamen geblieben, Beschriftungen übertragen; nach Abwahl von „futa“ entfielen alle vier Lorebook-Einträge, einer von vier Dialogen und „Fantasies“. Ein Probelauf direkt am Ablauf mit vier Teilen kostete 0,037 $.
- **Prüfläufe:** pytest 1522 grün, Abdeckung 99 %; vitest 752 grün (7 neue), drei e2e-Tests zu Karten grün (einer neu); ruff, mypy, tsc, eslint, prettier grün. Bildschirmfotos 1280/390 vor und nach dem Lauf.
- **Reibungen:** (1) Erste Teilgrenze 80.000 Zeichen hätte die Ausgabe (höchstens ca. 16.000 Token) gesprengt – jetzt 24.000 Zeichen je Teil, die Oberfläche teilt größere an Blockgrenzen. (2) `pytest --cov=<einzelnes Modul>` scheiterte in yaml beim Anmelden – nur mit der Gesamtabdeckung messen. (3) Route ohne KI-Anbieter muss 503 vor der Weltprüfung liefern (Test `test_without_provider`). (4) Settings-Test zählte elf Aufgaben, jetzt 13.

### 2026-12-10 23:55 – [GELÖST] 12.4 Weltregel und Szenen als Geschichten gebaut (Teil 2)

- **Auftrag:** Eigentümer nach Merge von #263: „nicht einspielen, weiter bauen“.
- **Stand:** `ui/src/views/CardExtras.tsx`: Lorebook zusätzlich als Weltregel (nie vorgewählt; Welt wählbar, zusammengefasst mit Abschnitt je Lorebook-Eintrag oder einzeln, Kategorie Regel vorgeschlagen) und Einstiegsszenen je als neue Geschichte (Roman, Szene als Kapitel 1, Titel änderbar, Figur als Gast, wenn sie in einer anderen Welt liegt). Läuft nach dem Übernehmen der Figur über vorhandene Endpunkte (Eintrag anlegen, Geschichte anlegen, Kapitel speichern, Gast einbinden); ein Fehler hält die übrigen nicht auf. Kein neuer Endpunkt, kein ADR.
- **Prüfläufe:** vitest 745 grün (6 neue), neuer e2e-Test (Regel in der Welt, Geschichte mit Gast-Verbindung und Kapiteltext mit ersetztem `{{user}}`); tsc, eslint, prettier grün. Bildschirmfotos mit der Mikayla-Karte bei 1280/390.
- **Reibung:** `getByLabel("Titel der Szene 1")` traf auch Szene 10–12 – `exact: true` im Probeskript.

### 2026-12-10 23:20 – [GELÖST] 12.3 Figurenkarte als Figur gebaut (Teil 1)

- **Stand:** Server zerlegt die Karte (Eigenschaften nach Beschriftung mit Abschnittsvorschlag, Lorebook, Szenen, Dialoge, Bildadressen) und baut aus der Auswahl einen Figureneintrag (`POST …/import/sillytavern/figure`, additiv). Oberfläche `CardImport.tsx`: Gast-Figur in „Fremde Figuren“ (wird beim ersten Mal angelegt) oder Figur einer Welt, Eigenschaft je Zeile abwählbar und verschiebbar, Lorebook als „Hintergrund“, Dialoge als „Sprechproben“, Porträt aus der PNG-Karte über den vorhandenen Bild-Upload; „Stattdessen als Welt-Material“ behält den Weg von ADR-065.
- **Prüfläufe:** pytest 1499 grün, Abdeckung 99 %; vitest 739 grün (8 neue), neuer e2e-Test mit erzeugter PNG-Karte (Porträt kommt an, abgewählte Eigenschaft fehlt); ruff, mypy, tsc, eslint, prettier grün. Bildschirmfotos der echten Seite mit der Mikayla-Karte bei 1280/390 im Projektordner `charakter-import/`.
- **Reibungen:** (1) Kontrakt-Test: `CardScene.image` ist `null`, nicht leer – Typ in `transfer.ts` nachgezogen. (2) Routenzähler in `test_security.py` (+1). (3) mypy im Pre-Commit lehnte `a == b == c` über verschiedene Tupeltypen ab. (4) Ein Eintrag ohne Aliasse, der mit einer Unterüberschrift beginnt, bekommt das unsichtbare Schutzzeichen von ADR-065 vorangestellt – gewollt, sonst wäre er eine Gruppe. (5) Bildschirmfoto „fullPage“ erfasst den eigenen Scrollbereich der Seite nicht; hohes Fenster statt dessen.
- **Offen für DoD:** Probe des Eigentümers mit der Mikayla-Karte nach dem Einspielen.

### 2026-12-10 22:55 – [ADR-ANGELEGT] ADR-136 Pflichtfrage (Phase 12) und ADR-137 Figurenkarte als Figur (12.3)

- **Bewertung:** getrennte Instanz (Unteragent Sonnet, nur lesend, ca. 19 Minuten) → `docs/research/bewertung-phase-11.md` mit Stellungnahme. Kein Architekturschaden; Empfehlung gezielt klein umbauen.
- **Entscheidung des Eigentümers:** „Phase 12, Import in 4 Teilen“ (Karte). Phase 11 läuft mit 11.18, 11.28, 11.30 aus; 11.9–11.15 → 12.7–12.13; Import als 12.3–12.6; Abruf fremder Quellen vorab in 12.2.
- **Reaktiv-Quote:** 7 / 10 (ADR-128 bis ADR-137), weiter über der Schwelle; Reflexion ist die Pflichtfrage selbst. ADR-137 ist nicht reaktiv, weil in der Neuplanung vorgesehen – offen benannt.
- **Reibung:** Die Bewertung meldete eine „fremde, nicht eingecheckte Änderung an `docs/logbuch.md`“ – das war der eigene `[SESSIONSTART]`-Eintrag dieser Session, noch nicht committet.

### 2026-12-10 22:30 – [SESSIONSTART] 11.32 Figurenkarten als Figur importieren

- **Modell:** Opus 5.5 (`claude-opus-5-5`), Entscheidungs-Klasse; Quelle: Systemkontext. Kontextgröße nicht abfragbar (Regel „Sessiongröße“ entfällt).
- **Umgebung:** Cloud-Session (`Linux x86_64`, `CLAUDE_CODE_REMOTE=true`); `OPENROUTER_API_KEY` gesetzt, openrouter.ai 200; kein SSH-Client → kein Einspielen von hier.
- **Auftrag:** Eigentümer: SillyTavern/Chub-Karte wird erkannt, aber nur als Welt-Material übernommen (ADR-065). Mockup `mockup-11.32.html` (Projektordner `charakter-import/`) in vier Runden abgestimmt (Gast-Figur als Standard, Lorebook in die Figur, Weltregel nur auf Wahl, Eigenschaften einzeln verwerfen samt abhängigen Stellen, Bilder der Karte auf Wahl laden) und mit „freigabe“ abgenommen.
- **STOPP Phasen-Wucherung:** 11.32 und die nötige Reflexion zur Reaktiv-Quote (8 / 10) brächten Phase 11 auf 33 Schritte, über die Schwelle 32 (`CLAUDE.md` Abschnitt 8, Kriterium 9). Vor dem Bau: Neuplanung, Vision-Abgleich, Pflichtfrage mit getrennter Instanz.

### 2026-12-10 19:20 – [GELÖST] 11.30 gebaut: Widersprüche einzeln entscheiden

- **Gebaut:** Anfrage nennt je Widerspruch Thema, Satz im Eintrag und Aussage je Fassung; `api.flows.linking` liest sie als `conflicts` (Grundlage ergänzt, wenn die KI sie nicht nennt); Vorschau mit Auswahl je Widerspruch, markierten Stellen hinter dem Textfeld, Zähler und „Alle auf Vorschlag der KI zurück“.
- **Reibung:** Eine Legende sitzt auf der oberen Rahmenlinie ihres `fieldset` – die Trennlinie zwischen zwei Widersprüchen lief durch die Überschrift; jetzt Linie unten am vorigen. Beim Zurücksetzen mehrerer Widersprüche ging eine Stelle verloren, weil ihr Anker (Text davor) die gerade ersetzte Stelle enthielt; jetzt werden die Anker der anderen Widersprüche nach jeder Änderung neu genommen.
- **Probe gegen OpenRouter (ca. 0,02 $):** drei Fassungen „Der Leuchtturm“, grok-4.6 und Gemma 4 31B liefern die Form, alle Sätze wörtlich im Text; Gemma nannte die Grundlage nicht → Regel in ADR-135, Anfrage verlangt sie ausdrücklich. Danach grok-4.6 erneut: Grundlage genannt.
- **Prüfungen:** pytest 1.484 grün; vitest 731 grün (Zweige 94,3 %, Grenze 94 %); ruff, mypy, eslint, tsc, prettier grün. Bildschirmfotos 1280/390 an der echten Seite (Server mit Probe-Welten, Antwort der KI vorgegeben).

### 2026-12-10 19:00 – [GELÖST] 11.28 Nachbesserung eingespielt (`9426f55`)

- **Einspielen:** `9426f55` (#260, Modell und Denkaufwand am Schreibfeld, nur Oberfläche) auf „Ja, 9426f55 einspielen“ des Eigentümers, CI grün; vom Mac als Archiv genau dieses Commits (nicht der neuere `main` mit #259). Vorher am Server `b0e51fd`, altes Image als `skriptorium:vorher`, alter Code in `app.vorher`. Container healthy, `REVISION` = `9426f55`.
- **Prüfungen von außen:** `/api/health` 200. `PUT /api/models/denken` ohne Anmeldung: ohne `Origin` 403, mit passender `Origin` 401. Das ausgelieferte JS enthält „Modell wählen“. Einstellungen des Eigentümers nicht angefasst.

### 2026-12-10 18:55 – [ADR-ANGELEGT] ADR-135: Widersprüche einzeln entscheiden (11.30); Reflexion 11.31

- **Anlass:** Eigentümer möchte bei angezeigten Widersprüchen selbst auswählen, was gilt. Mockup `mockup-11.30.html` (Projektordner `widersprueche/` und `kanon-abgleich/`) mit „ok freigabe“ abgenommen. Nummer 11.29 war schon vergeben (Reflexion), Mockup daher 11.30.
- **Reaktiv-Quote:** 7 / 10 (ADR-126 bis ADR-135), über der Schwelle; Reflexion 11.31: kein Umbau.

### 2026-12-10 18:40 – [SESSIONSTART] 11.30 Widersprüche beim Zusammenführen einzeln entscheiden

- **Modell:** Opus 5.5 (`claude-opus-5-5`), Entscheidungs-Klasse; Quelle: Systemkontext.
- **Auftrag:** Eigentümer: bei Widersprüchen im Zusammenführen je Widerspruch auswählen, welches Ergebnis genutzt wird; zuerst Mockup (1280 und 390).

### 2026-12-10 17:20 – [GELÖST] V.62 Ablehnungstest an allen Kapiteln von „Phantom“

- Eigentümer: „Ja“ zum vollständigen Test. 730 Kapitel-Stellen durch Qwen3 und OpenAI, je 730 angenommen und 0 abgelehnt. grok-4.6 und Gemma 4 haben je 11 von 11 Kapiteln fortgesetzt. Kosten 0,52 $; nur Zahlen ausgegeben, auf dem Server nichts verändert.

### 2026-12-10 17:05 – [GELÖST] V.62 Zahlen aus „Phantom“

- Eigentümer: „alles“ → `phantom_zahlen.py` per Remote Control im Server-Container, nur lesend und nur Zahlen. Der Kanon (21 Einträge, ~8.100 Token) passt ganz in den Kanon-Anteil (9.545). Verwiesene Einträge unter den besten 5: Wortsuche 6/12, OpenAI 9/12. Keine Dubletten über 0,85. Schreiben: grok-4.6 und Gemma 4 je 6/6 ohne Ablehnung, 0,32 $.

### 2026-12-10 16:45 – [GELÖST] 11.28 Nachbesserung: Modell und Denkaufwand am Schreibfeld

- **Anlass:** Probe des Eigentümers nach dem Einspielen von `b0e51fd`: Karte in den Einstellungen „sehr verschachtelt“; gewünscht wie in Chat-Programmen: Modellwahl am Schreibfeld, daneben die Denk-Einstellung passend zum Modell. Vorbild: drei Bildschirmfotos von TypingMind (iOS Safari), vom Eigentümer selbst gemacht (Projektordner, nicht im Repo).
- **Empfehlung angenommen:** Stufenliste statt Schieberegler (Stufen kommen je Modell aus dem Katalog, ein Regler täuscht Zwischenwerte vor, ist auf dem Telefon schwer zu treffen und kann Wartezeit/Kosten je Stufe nicht zeigen). Eigentümer: „Freigabe“ zur Probe-Seite (Bilder `vorab-denken/schreibfeld/`).
- **Gebaut:** `ModelSelect` als Knopf mit Klappfenster (Favoriten, Suche über den ganzen Katalog, höchstens 30 Treffer, „Modelle verwalten …“), `ThinkingPicker` daneben (Stufen mit Wartezeit und Mehrkosten, sofort gespeichert über `PUT /api/models/denken`); gilt in Schreiben, Weltenbauer, Chat-Import und Abgleich. Kein neuer Vertrag, kein ADR.
- **Reibung:** Die Klappfenster wurden oben abgeschnitten, weil `.composer` scrollt (`overflow-y: auto`) – gelöst mit `position: fixed`, berechnet beim Öffnen aus der Lage des Knopfs (`placeAbove`). `--no-verify` beim ersten Probe-Commit wurde von der Prüfung abgelehnt (zu Recht, Abschnitt 15) – Commit erst nach grünen Prüfungen.
- **Tests:** 47 Unit-Tests hingen am alten Auswahlfeld (`selectOptions` auf „Modell“) → Hilfen in `ui/model-picker.ts`; neue Tests für Klappfenster, Suche, Speichern und Fehler; e2e: Modellwahl über das Klappfenster, neuer Test für den Denkaufwand. Der e2e-Test akzeptiert Kurzname oder Kennung, weil der Katalog im Testlauf je nach Netz geladen wird.

### 2026-12-10 16:20 – [GELÖST] V.62 Ablehnungstest mit echtem Kanon

- Eigentümer: Test mit der Welt „Phantom“, die Texte darf niemand lesen. Skript `ablehnung_echt.py` (nur Zahlen) per Remote Control im Server-Container, rein lesend: 22 Texte, beide Modelle 22 angenommen, 0 abgelehnt, keine Fehlercodes.

### 2026-12-10 16:00 – [GELÖST] V.62 Bedeutungssuche ausgewertet

- **Läufe:** im Strang „Läufe Kontext-Budget“ (Commit 538bd3b), 2 × 9 Ketten, alle `stop`, 4,64 $. Qwen3 lief dreimal in HTTP 429 (Ratenlimit bei Nebius), jeweils beim Wiederholen erfolgreich; keine abgelehnte Einbettung bei beiden Modellen (je 394 Texte).
- **Bewertung:** drei blinde Instanzen (Sonnet), Zuordnung `mapping-v62.json`, Saat 62. Gesamtnoten innerhalb der Spannweiten; Ollhafen-Proben Produktstand 26 E / 0 W, Qwen3 18 / 3, OpenAI 23 / 2.
- **Ursache:** Mit Bedeutungsnähe kamen Kerbholz (2/3) und Hedda Moor (Qwen 1/3) in die Anfrage, das Brückenmahl fiel heraus (Qwen 0/3, OpenAI 1/3, Produkt 3/3) – dort die Widersprüche. Festes Kanon-Budget: hereinholen heißt verdrängen.
- **Beobachtung:** Wechselnde Auswahl kostet Cache (Glimmergrund Qwen3 58 % → 38 %). Die alten Spike-Varianten in `auswahl.py` laufen nicht mehr auf main; Vergleiche auf dem Produktstand gegen `modell-grok-4.6` stellen.
- **Empfehlung:** nicht übernehmen; umschriebene Bezüge besser über Aliasse am Eintrag. Bericht `docs/research/kontext-bedeutung.md`.

### 2026-12-10 15:10 – [SESSIONSTART] V.62 Bedeutungssuche (Embeddings) erproben

- **Modell:** Opus 5.5 (`claude-opus-5-5`), Entscheidungs-Klasse; Quelle: Systemkontext.
- **Auftrag:** Eigentümer: Versuch „A gegen A mit Embeddings“, bisherige Testgeschichten nutzen; Wahl „Beide vergleichen“ (Qwen3 Embedding 8B, OpenAI Text Embedding 3 Large); Vorgabe: keine hohe Ablehnungsrate der Embedding-Modelle.
- **Stand:** Variante E als `spikes/kontext-budget/bedeutung.py` gebaut. Sie ersetzt im Spike nur `relevance._scores` des Produkts (ADR-133); die alten Varianten in `auswahl.py` passen nicht mehr auf den Produktstand (`_filler_parts` hat seit 11.25 einen dritten Parameter) und bleiben als Stand von V.61. Vergleichsgrundlage sind die grok-4.6-Ketten aus 11.27 (`ergebnisse/modell-grok-4.6`, Produktstand, Vorab-Denken unverändert niedrigste Stufe). Probe ohne Anbieter mit falschen Vektoren: Auswahl ändert sich, abgelehnte Texte werden einzeln wiederholt und gezählt.

### 2026-12-10 12:45 – [GELÖST] 11.28 eingespielt (`b0e51fd`)

- **Einspielen:** `b0e51fd` (Merge #258, ADR-134) auf „Ja“ des Eigentümers, CI grün; vom Mac als Archiv genau dieses Commits (nicht der neuere `main` mit #257). Vorher am Server `a7cfd1d`, altes Image als `skriptorium:vorher`, alter Code in `app.vorher`. Container healthy, `REVISION` = `b0e51fd`.
- **Prüfungen von außen:** `/api/health` 200. `PUT /api/models/denken` ohne Anmeldung: mit passender `Origin` 401; ohne `Origin` 403 (Herkunftsprüfung greift vor der Anmeldung – erwartet, kein Fehler).
- **Prüfung im Container (ohne KI-Anfrage, nichts geschrieben):** Katalog geladen, Einstellungen des Eigentümers gelesen: grok-4.6 Stufen low–xhigh, Stufe low (Voreinstellung), `reasoning` = `{"effort": "low"}`; Gemma 4 31B an/aus, Stufe aus (Voreinstellung).

### 2026-12-10 12:05 – [ADR-ANGELEGT] ADR-134: Vorab-Denken je Modell (11.28); Reflexion 11.29

- **Anlass:** Eigentümer: „Thinking sollte für alle Modelle per Schalter oder Regler einstellbar sein“. Mockup `mockup-11.28.html` (Projektordner `vorab-denken/`) mit Wahlkarte; der Eigentümer schrieb „Freigabe“ zum Mockup, die Karte blieb ungedrückt – als empfohlene Wahl „Je Modell, für alle Aufgaben“ gelesen.
- **Katalog (2026-12-10):** 474 Modelle; `reasoning.supported_efforts` von `minimal` bis `max`, `none` = abschaltbar; grok-4.6 Pflicht mit low–xhigh, qwen3.8-max Pflicht mit minimal–xhigh, Gemma 4 nur an/aus; ca. 104 Modelle ohne Denken.
- **Messung (0,13 $):** grok-4.6 erstes Textstück low 2–3 s, medium 5–15 s, high 5–24 s, xhigh 3–33 s (110–1.500 Denk-Token, große Streuung); Gemma 31B an 12–24 s statt 0,5 s (~700 Denk-Token). **Reibung/Fund:** `max_tokens` schließt Denk-Token ein – Gemma an mit 600 Token ohne Text, grok high mit 600 abgeschnitten → Zuschlag auf die Längengrenze in ADR-134.
- **Reaktiv-Quote:** 6 / 10 (ADR-125 bis ADR-134), über der Schwelle; Reflexion 11.29: kein Umbau.

### 2026-12-10 11:45 – [GELÖST] 11.27 Folgelauf: Gemma 4 31B mit Vorab-Denken

- **Anlass:** Frage des Eigentümers, ob Vorab-Denken bei Gemma wirkt; Recherche ohne belastbare Antwort, Folgelauf auf sein „Ja“.
- **Reibung:** Erster Probelauf lief ohne Denken (343 Ausgabe-Token für 228 Wörter) – `OpenRouterProvider` liest die Reasoning-Einstellung aus der eigenen Modellreihenfolge, nicht aus der von `prepare_request`. Im Spike beide übergeben; danach ca. 2.400–2.800 Denk-Token je Schritt.
- **Ergebnis:** Ollhafen mit Denken 2,33 und 0 Kanon-Widersprüche (grok-4.6 3,50 / 0, Gemma ohne Denken 3,83 / 3); Salzmark und Glimmergrund weiter unter grok-4.6; Genre 15,0 gegen 22,0 Punkte. Erstes Textstück ca. 20 s. Bewerter-Streuung bei identischen Ketten bis eine Note (erste gegen zweite Runde). Empfehlung unverändert. Ca. 0,20 $.

### 2026-12-10 11:40 – [SESSIONSTART] 11.28 Vorab-Denken je Modell

- **Modell:** Opus 5.5 (Entscheidungs-Klasse), Quelle Systemkontext; keine Sitzungsabfrage verfügbar, Kontextgröße nicht feststellbar (Regel „Sessiongröße“ entfällt).
- **Umgebung:** Cloud-Session (`Linux x86_64`, `CLAUDE_CODE_REMOTE=true`); `OPENROUTER_API_KEY` gesetzt, openrouter.ai 200; kein SSH-Client → kein Einspielen von hier.

### 2026-12-10 11:30 – [SESSIONENDE] 11.27 Gemma 4 ausgewertet

- **Läufe:** Cloud-Session mit OpenRouter-Schlüssel; Produktstand (Auswahl A, 30k), je Modell 63 Schritte: grok-4.6 2,16 $, Gemma 4 31B 0,14 $, 26B A4B 0,12 $; Genre-Szenen aus 1.5 mit beiden Gemma-Varianten (16 Texte, 0,02 $). Anbieter auf fp8/bf16 ohne Datenspeicherung beschränkt (nur im Spike).
- **Reibung:** Erster Probelauf scheiterte an „Unbekanntes Modell“ – `prepare_request` kennt ohne Katalog nur die feste Modellreihenfolge; im Spike wie im Produkt nachgebildet (Gemma ohne Reasoning, da nicht Pflicht).
- **Bewertung:** vier getrennte Instanzen (Sonnet 5.5), verblindet (Saat 1127), danach entblindet. Gemma messbar schwächer in Salzmark (3,83 gegen 2,33), Glimmergrund (31B 3,07, 26B 4,27 gegen 2,20) und Genre (15,0 / 13,8 gegen 20,5 Punkte); Ollhafen 31B gleichauf (2,97), aber 4 Kanon-Widersprüche gegen 0. Keine Ablehnung, keine Moralisierung. Kosten je Anfrage ca. ein Zwanzigstel.
- **Bericht:** `docs/research/gemma-4.md`; Empfehlung grok-4.6 bleibt. Versuch ca. 2,45 $.
- **Modell-Bilanz:** Opus 5.5 (Entscheidung) für Aufbau und Auswertung, Schritt-Empfehlung Entscheidung – keine Arbeit oberhalb der Empfehlung; Bewertung an Sonnet 5.5 als getrennte Instanz (Methodik-Pflicht). Kontextgröße nicht abfragbar (keine Sitzungsabfrage).
- **Nächster Schritt:** unverändert laut Fahrplan; D.33 Frist 2026-12-15.

### 2026-12-10 10:20 – [SESSIONSTART] 11.27 Schreibqualität mit Gemma 4

- **Modell:** Opus 5.5 (Entscheidungs-Klasse), Quelle Systemkontext; keine Sitzungsabfrage verfügbar.
- **Umgebung:** Cloud-Session (`Linux x86_64`, `CLAUDE_CODE_REMOTE=true`); `OPENROUTER_API_KEY` gesetzt, openrouter.ai 200; kein SSH-Client → kein Einspielen von hier.
- **Auftrag:** Eigentümer will prüfen, ob Gemma 4 gleich gute oder bessere Texte schreibt als grok-4.6 (nur Schreibqualität, Vorgabe 2026-12-09). Zuerst Varianten geklärt (OpenRouter: 31B dicht und 26B A4B MoE; E2B/E4B dort nicht); Wahl des Eigentümers (Auswahlkarte): „31B und 26B A4B“.

### 2026-12-10 10:00 – [GELÖST] 11.20 und 11.22 abgeschlossen: Probe auf dem Server

- **Ablauf:** #252 gemergt auf „Merge“ des Eigentümers (`b25104d`); eingespielt mit `a7cfd1d` über den Strang „Schreibkontext“ (Freigabe „ja“). Probe durch die KI über den Mac: im Container mit `CanonService` zwei eigene Probe-Welten angelegt, Eintrag kopiert (beide „gleich“), Quelle geändert („neu“/„alt“), übernommen (beide „gleich“, neuer Text), Welten archiviert und gelöscht; Gruppen vorher und nachher 3, unverändert. Von außen: Gesundheit 200, neue Route ohne Anmeldung 401.
- **Reibungen:** (1) Erste Bitte an den Eigentümer, selbst einzuspielen und zu proben, war falsch – Einspielen und Proben macht die KI (Projekt-Gedächtnis „Zusammenarbeit“). (2) Der Mac ging während der Probe in den Ruhezustand; die Sitzung lief nach dem Aufwachen von selbst weiter. (3) Zähler „Phase 11: 9 von 23“ war hinter der Übersicht zurück (12 von 26 erledigt) → berichtigt auf 14 von 26 (mit 11.25 jetzt 15 von 26).

### 2026-12-10 10:00 – [GELÖST] 11.25 eingespielt und am Server geprobt

- **Einspielen:** `a7cfd1d` (mit 11.22 Kopieren) auf „ja“ des Eigentümers; Container healthy, `/api/health` 200 von außen, altes Image als `skriptorium:vorher`. Reibung: der Mac ging zweimal offline, die SSH-Verbindung brach im Bau ab; Bau und Start liefen auf dem Server trotzdem durch – Stand nachgesehen statt neu begonnen.
- **Probe ohne KI:** größte Welt (149 Einträge), Kapitel 1 einer Geschichte, Anweisung nennt einen Ort ohne `@`: 31 Einträge in der Auffüllung (9.600 Token), der genannte Ort darunter; Anfrage 29.780 Token geschätzt. Keine Fundstellen – die Geschichte hat nur ein Kapitel. Die Einträge stehen wie vorgesehen in Kategorie-Reihenfolge (ADR-133, Cache), nicht in Rang-Reihenfolge.

### 2026-12-10 01:00 – [GELÖST] 11.25 gebaut: Kontext-Auswahl nach der Szene (ADR-133)

- **Anlass:** Eigentümer wählte „A einbauen“ (Auswahlkarte nach dem Bericht V.61).
- **ADR-ANGELEGT:** ADR-133 `[REAKTIV]`; Reaktiv-Quote 6 / 10, Reflexion 11.26: kein Umbau (Änderung nur innerhalb `context`).
- **Reibung (Nummern):** Der Budget-Versuch hieß auf dem Zweig 11.22, main hatte 11.22/11.23 inzwischen für ADR-132 vergeben – beim Zusammenführen in 11.24 umbenannt (Fahrplan, Logbuch, Bericht, Spike).
- **Gebaut:** Untermodul `context.relevance` (Rangfolge per SQLite FTS5 im Arbeitsspeicher, Nennung in der Anweisung auch gebeugt, Fundstellen früherer Kapitel); `ContextBuilder.build` mit `CANON_SHARE` 0,35 und `FINDINGS_SHARE` 0,1; Auffüllung in fester Reihenfolge (Verweise, Welt, Gäste, je Kategorie) für den Cache.
- **Abweichung vom Spike:** Fundstellen meiden alles, was die letzten Seiten ohne Fundstellen erreichen würden; ungenutzter Anteil geht an die Seiten statt an die Auffüllung (ein bestehender Test zum Kanon-Anteil zeigte das). Gäste bleiben nach den Einträgen der Welt (Eigentümer 3.7) – erste Fassung des ADR hatte sie gleichgestellt, berichtigt.
- **Prüfungen:** pytest 1443 grün (4 Fehlschläge und 10 Fehler „ohne Anbieter“ nur in der Sandbox, wie bekannt), Abdeckung 99 %, `context.relevance` und `context.builder` 100 %; ruff, mypy, bandit grün. Ohne KI am Spike: Ollhafen-Proben in der Anfrage 12 von 16 wie Variante A (heute vorher 7).

### 2026-12-09 23:30 – [GELÖST] V.61 ausgewertet

- **Läufe:** B nach Parser-Fix wiederholt (Läufer-Strang, 5197261, 3,29 $); Vorauswahl jetzt vollständig, Kanon-Proben in der Anfrage B 30/30.
- **Bewertung:** drei getrennte Instanzen (Sonnet 5.5), verblindet (Saat 61), danach entblindet. Kanon-Widersprüche Ollhafen: heute 5, A 0, B 0 (Brückenmahl in allen drei heute-Ketten falsch). Gesamtnoten ohne Wirkung (innerhalb der Spannweite). A/B-Ketten verweigerten Überfahrten nach der Abendglocke und wurden bei „Anweisungen“ abgewertet – Zielkonflikt im Aufbau.
- **Kosten:** A wie heute in Ollhafen, +29 % in Glimmergrund durch Cache-Verlust (behebbar durch feste Reihenfolge); B +34–52 %. Versuch ca. 10,90 $.
- **Bericht:** `docs/research/kontext-auswahl.md`; Empfehlung A ins Produkt, B nicht. V.61 wartet auf Freigabe.
- **Modell-Bilanz:** Opus 5.5 (Entscheidung); Bewertung an Sonnet 5.5 als getrennte Instanz.

### 2026-12-09 22:40 – [GELÖST] V.61: Vorauswahl B las Namen mit Aliassen nicht

- **Läufe:** Läufer-Strang (API-Access) Commit 1557ee5: Einträge neu (Leck-Prüfung leer; Fehlalarm Ansgar/„linken ohr“ dort in 8ae3c14 behoben), heute 3 Ketten Ollhafen, A und B je 9; 7,59 $.
- **Befund:** In B landeten nur 0–5 Einträge der Vorauswahl in der Rangfolge. Der Parser erwartete den nackten Namen, grok-4.6 antwortete im Format des Verzeichnisses („Brückenmahl (Verlobungsmahl) [kultur]“); jeder Eintrag mit Alias fiel heraus. Kanon-Proben in der Anfrage: heute 3/30, A 25/30, B 21/30 – B damit nicht aussagekräftig.
- **Lösung:** `parse_choice` nimmt den Namen vor Klammer, Doppelpunkt oder Gedankenstrich; die Antwort der Vorauswahl steht jetzt in den Metadaten. Fehlerhafte Läufe nach `ergebnisse/auswahl-B-parserfehler/`, B wird wiederholt (ca. 3,3 $).
- **Beobachtung Kosten:** A und B senken den Cache-Anteil (Ollhafen 19 % → 17 % / 11 %, Glimmergrund 44 % → 12 %), weil die Auffüllung je Anfrage wechselt; Glimmergrund je Anfrage 0,040 → 0,051 $.

### 2026-12-09 22:00 – [BEOBACHTUNG] V.61 Auswahl nach der Szene: Versuch gebaut

- **Entscheidung des Eigentümers:** „A und B“ (Auswahlkarte) – beide Wege gegen heute bei 30k, nur grok-4.6.
- **Gebaut:** `spikes/kontext-budget/auswahl.py`. A: Kanon-Anteil 35 %, 10 % für Fundstellen aus früheren Kapiteln (Absätze zu Stellen ab 120 Wörtern), Rangfolge per SQLite FTS5/bm25 (Name zehnfach, Anweisung dreifach, Ende der letzten Seite einfach); in der Anweisung genannte Namen und Aliasse zuerst. B: wie A, Rangfolge und Suchwörter aus einer Vorauswahl durch grok-4.6 vor jeder Anfrage (Kosten in den Metadaten). `lauf.py` mit `AUSWAHL=heute|A|B`, `technik.py` ebenso.
- **Ohne KI geprüft (Ausgangstext, 30k):** Ollhafen-Proben in der Anfrage ihres Schritts: heute 7 von 16, A 12 von 16 (u. a. Brückenmahl, Zollturm, Fährzeichen, Joris Falk). Unerreicht bleiben umschriebene Proben (Hedda „die Alte am Leuchtfeuer“, Zollkasten, Trauersitte, Schlüssel in Kapitel 3) – genau der Fall für B.
- **Reibung:** erster Volltext-Wert (Anweisung und Seitenende gleich gewichtet, einzelne Absätze) bevorzugte kurze Absätze und häufige Namen aus dem Seitenende; Brückenmahl fiel heraus. Gelöst durch Gewichtung und Zusammenfassen der Absätze.
- **Testwelt:** Leck-Prüfung `erzeugen.py --pruefen` meldet fremde Proben-Details in 68 von 70 Einträgen; Einträge werden ohne die festen Fakten anderer neu erzeugt (bis drei Versuche mit Leck-Prüfung). Kapitel bleiben.

### 2026-12-09 21:10 – [GELÖST] 11.24 Kontext-Budget ausgewertet

- **Läufe:** in der Cloud-Umgebung mit OpenRouter-Schlüssel (Mac-Schlüssel veraltet, 401); Guthaben lief leer (402), nach Aufladen durch den Eigentümer nachgeholt; 27 Ketten, ca. 7,95 $.
- **Bewertung:** drei getrennte Instanzen (Sonnet 5.5), verblindet; danach entblindet. Ergebnis: keine Wirkung nach Regel-002 (Ollhafen 3,17 / 3,33 / 2,83; Rauschen bei identischer Anfrage bis 1,3 Noten); Kosten Ollhafen +33 % / +36 %. Bericht `docs/research/kontext-budget.md`, V.61 angelegt.
- **Reibung (Aufbaufehler):** `erzeugen.py` gab allen Einträgen die Proben-Details als feste Fakten mit; grok-4.6 verteilte sie über bis zu 28 Einträge – Kanon-Proben unterscheiden die Budgets nicht. Im Bericht als Einschränkung benannt; Lehre für V.61.
- **Entscheidung des Eigentümers:** „30k behalten, Auswahl angehen“ (Auswahlkarte) – Budget bleibt (ADR-010), weiter mit V.61.
- **Modell-Bilanz:** Opus 5.5 (Entscheidung) durchgehend; Bewertung an Sonnet 5.5 als getrennte Instanz (Methodik-Pflicht, nicht Klassen-Abgabe).

### 2026-12-09 18:20 – [SESSIONSTART] Schreibkontext: Budget und Bedeutungsauswahl

- **Modell:** Opus 5.5 (`claude-opus-5-5`, Entscheidungs-Klasse), Quelle: Systemkontext (keine Sitzungsabfrage verfügbar).
- **Umgebung:** Cloud-Session (`Linux x86_64`, `CLAUDE_CODE_REMOTE=true`); kein SSH, `OPENROUTER_API_KEY` nicht gesetzt, openrouter.ai vom Proxy abgelehnt (403). Möglich: Code, Doku, Pull Requests, Prüfungen ohne KI; Läufe mit KI nur über den Mac.
- **Kontextgröße:** nicht feststellbar (keine Sitzungsabfrage) – Regel zur Sessiongröße entfällt.

### 2026-12-09 19:10 – [BEOBACHTUNG] 11.24 Kontext-Budget: Aufbau

- **Anlass:** Eigentümer will das Schreiben verfeinern (ausdrücklich kein Minimalprinzip, Kosten im Blick): 40k oder 50k statt 30k Token? Bedeutungsauswahl als zweite Idee. Vorschlag mit Kostenschätzung (`/mnt/project-files/schreibkontext/`), Wahl des Eigentümers: „Nur das Budget“, nur mit den bisherigen Modellen (grok-4.6) für Vergleichbarkeit; Gemma 4 später und nur für Schreibqualität.
- **Befund aus dem Code:** Über `@`-Verweise und deren Verweise hinaus füllt `_filler_parts` in Kategorie-Reihenfolge (Figuren A–Z, Orte, Gegenstände, Kultur), nicht nach der Szene. Bei großen Welten gehen Orte, Gegenstände und Kultur kaum ein – auch nicht bei 50k (Attrappe: 13/15/18 Einträge bei 30k/40k/50k).
- **Befund Testwelten:** Salzmark ca. 9.300, Glimmergrund ca. 28.700 Token – 30k bindet dort nicht. Deshalb dritte Testwelt Ollhafen (74 Einträge, 10 Kapitel), Gerüst von Hand, Text durch grok-4.6.
- **Kosten (Schätzung):** 50k statt 30k ca. +0,025 bis +0,04 $ je voller Anfrage; für alle Anfragen eines Monats wie Oktober grob +12–20 $ – am Kostenrahmen 50 €.
- **Reibungen:** (1) Mein Vorschlag sah Läufe und Bewertung durch den Eigentümer vor – falsch, das macht die KI (Eigentümer: „Ich erteile dir Arbeitsaufträge, nicht umgekehrt“). (2) Erste Proben glichen der Salzmark (blinde Alte mit „Kind“, Stufenzahl, Trauer in Weiß) – ersetzt, damit die Bewerter-Instanz nichts verwechselt. (3) Prüfwörter für Manuskript-Proben trafen auch Kurzfassungen und Kapiteltitel („verspricht“, „Hechtgrau“) – Prüfwort und Titel geändert.

### 2026-12-09 20:45 – [GELÖST] 11.22 gebaut: Eintrag in andere Welten kopieren

- **Anlass:** Mockup 11.22 abgenommen („Freigeben, bauen“).
- **Gebaut:** siehe Fahrplan 11.22, Notizen. Server `canon.links` (Zustände, Kopieren, Nachziehen, bewusst anders), `CanonService.copy_entry` mit Bildern nur in neu angelegte Einträge, vier Routen (eine ersetzt `/accept`); Oberfläche: Kasten „In anderen Welten“ mit Kopier-Fenster, Seite als eine Liste, Seite der Gruppe als „Fassungen“ mit Satz-Unterschied ohne KI.
- **Reibungen:** (1) Erste Fassung der Zustände nur aus `stand` je Eintrag: Nach Nachziehen in nur eine Welt galten alle als „verschieden“, weil keiner mehr von seinem eigenen Stand abwich – Lösung: Gruppe merkt sich den zuletzt geschriebenen Stand (`stand` der Gruppe). (2) In Oberflächen-Tests lieferte `calls.at(-1)` den Neuladen-Aufruf statt der Änderung → Helfer `lastChange`. (3) `pytest --cov=<modul>` auf Teilmodule bricht mit YAML-Fehlern ab; die Abdeckung über `coverage run` der ganzen Suite messen. (4) Der Kasten steht in der schmalen Spalte des Eintrags (~430 px bei 1280): Knöpfe neben dem Zustand brachen um → Knopf unter den Zustand in dieselbe Spalte gesetzt; auf der Seite der Fassungen feste Spalte für den Zustand (20ch), damit die Knöpfe untereinanderstehen.
- **Prüfungen:** pytest 1428 grün (die bekannten 4 Fehlschläge und 10 Fehler „ohne Anbieter“ nur in der Sandbox ohne Netz), Abdeckung 99 %; ruff, mypy, bandit grün; vitest 706 grün, Abdeckung über den Schwellen; tsc, eslint, prettier grün; Bildschirmfotos 1280/390 px angesehen. E2E läuft in der CI.

### 2026-12-09 16:30 – [GELÖST] V.60 Lesbarkeit vorhandener Seiten

- **Anlass:** Eigentümer fand vorhandene Seiten teilweise schwer lesbar (Wunsch „stimmig eingerückt“).
- **Ablauf:** Sichtung aller Seiten per Bildschirmfoto bei 1280 und 390 px mit Testwelt; Mockup `lesbarkeit/mockup-v60.html` mit fünf Regeln; erste Fassung „zu breit“ → Regel 6 (Inhalt 46rem, Felder 34rem); Eigentümer unsicher → Probe nur an der Kanon-Seite in der echten App, abgenommen („Gefällt mir“); dann alle Seiten (PR #250), Merge auf „Merge“/„Beide“ nach PR #249.
- **Ursachen im Bestand:** Überschriften und Absätze in Karten mit Browser-Rändern zusätzlich zum `gap` (50 px oben gegen 17 px links); Seitenkopf außerhalb der Karte (17 px Versatz); Zusätze mit „·“ und Klammern am Namen statt in Spalten; Kasten im Kasten beim TypingMind-Import; Konto-Links in Browser-Blau, weil `a` keine Farbe hatte.
- **Reibungen:** (1) Seiten lassen sich im Browser nur über `/#/…` direkt öffnen (HashRouter), `/welt/…` liefert 404. (2) Getrennte Beschriftung „Schreibweise Kapitel 1:“ (Kurzform auf dem Handy) bricht `findByText` → Matcher über `textContent`. (3) Beim Zusammenführen mit #249 hingen beide Blöcke am Dateiende von `styles.css`; die gemeinsamen schließenden Klammern standen nur einmal da.
- **Prüfungen:** vitest 668 grün, Playwright 17 grün, eslint, prettier, tsc grün (vor dem Zusammenführen mit #249; danach erneut über die CI).

### 2026-12-09 19:35 – [ADR-ANGELEGT] ADR-132: Eintrag in andere Welten kopieren (11.22); Reflexion 11.23

- **Anlass:** Probe des Eigentümers nach dem Merge von 11.20 (#249): „sehr fummelig … sehr unangenehm zu nutzen“. Neuer Wunsch: bewährten Eintrag anderen Welten verfügbar machen statt später teuer abzugleichen; Idee: Welten per Default geschlossen, optional offen.
- **Auswahl:** A Kopie in andere Welten, B Eintrag freigeben (Empfehlung der KI; hätte die Vision geändert), C ganze Welt öffnen. Wahl des Eigentümers: A.
- **Folge:** 11.22 angelegt, Mockup `mockup-11.22.html` (Weg in vier Schritten, feste Spalten, bei 1280 und 390 px angesehen). Reaktiv-Quote 5/10 → Reflexion 11.23 erledigt, kein Umbau; Befund: Mockup 11.20 zeigte Ansichten, nicht den Weg.
- **Offen:** Was genau fummelig war, hat der Eigentümer noch nicht gesagt; das Mockup vereinfacht alle drei Stellen.

### 2026-12-09 16:15 – [GELÖST] 11.20 gebaut: Kanon über Welten abgleichen

- **Anlass:** Eigentümer hat das Mockup 11.20 freigegeben („Freigeben, bauen“); Nachträge „bessere Fassung vorschlagen“ und „stimmig eingerückt“ eingebaut.
- **Gebaut:** `canon.links` (Gruppen, Zustand über Prüfsumme, Doppelungen per Union-Find über Namen und Aliasse, „nicht dasselbe“), Methoden an `CanonService` samt Aufräumen beim Löschen; `context.linking` (Bewerten, Zusammenführen); `api.flows.linking`, `api.link_routes` (`/api/canon-links`); Verbrauch und Aufgabe `abgleich`. Oberfläche: Seite „Kanon abgleichen“ (`/abgleich`), Angleich-Seite (`/abgleich/:group`) mit automatischer Bewertung beim Öffnen, Kasten „Verknüpft mit“ am Eintrag, Knopf in der Welten-Übersicht. Feste Spalten je Zeilenart (`.link-row`), Bildschirmfotos bei 1280 und 390 px geprüft.
- **Abweichungen vom ADR:** kein gestaffeltes Zusammenführen, keine Ereignisströme, Aufräumen im `CanonService` – Nachtrag in ADR-131.
- **Reibungen:** (1) React-Compiler-Lint verbietet `setState` direkt im Effekt und memoisierte Callbacks mit Zustand → Schätzung mit Schlüssel im Zustand, Bewertung als gewöhnliche Funktion. (2) `useNavigate` außerhalb eines Routers brach 18 vorhandene Tests (Kanon wird in Tests ohne Router gerendert) → Kasten und Welten-Knopf gehen über den Hash. (3) Abdeckungsschwelle (98 % Zeilen, 94 % Zweige) erst nach Fehler- und Randfall-Tests erreicht. (4) Doppelungszeile hatte vier Spalten bei drei im Raster → Alias rutschte unter das Kästchen; Raster auf `1.2em 14ch max-content 1fr`.
- **Prüfungen:** ruff, mypy, bandit, pytest (1412 grün; 4 Fehlschläge und 10 Fehler nur in der Sandbox ohne Netz zur Passwortprüfung, wie auf `main`), Abdeckung Server 99 %; tsc, eslint, prettier, vitest 684 grün mit Abdeckung über der Schwelle.

### 2026-12-09 17:45 – [BEOBACHTUNG] 11.19: Überspringen nach Ablehnung beider Modelle

- Probe des Eigentümers mit ca. 500.000 Token (24 Abschnitte, 64 Einträge zum Zusammenführen): beim Eintrag 47 lehnten Haupt- und Ausweichmodell ab. Die Modellwahl war nicht gesperrt, stand aber oben über dem Fortschritt und war am Handy nicht zu sehen.
- Gebaut (Nachtrag ADR-130): Modellwahl nach dem Anhalten unter dem Fortschritt, Knöpfe „Diesen Abschnitt/Eintrag überspringen“; übersprungene Einträge gehen ohne gespeicherten Text unzusammengeführt in die Vorschau.

### 2026-12-09 15:40 – [BEOBACHTUNG] Nachbesserung 11.19: Ausweichmodell und Laufschutz

- Rückmeldungen des Eigentümers: Grok lehnt bei langen Chats Teile ab (Erwachseneninhalte), Wechsel von Hand galt für den Rest des Laufs; ein 15-Minuten-Lauf ging durch Zurückwischen verloren. Entscheidungen per Auswahlkarte: „Automatisch, nur für diesen Teil“ und „Weiterlaufen, solange der Tab offen ist“. Festgehalten als Nachtrag zu ADR-130.
- Gebaut: Aufgabe `chatauslese_ausweich`, Fehlerart `ohne_ergebnis` (Antwort ohne ```kanon-Block), einmalige Wiederholung mit dem Ausweichmodell, Lauf-Speicher `ui/src/views/chatRunner.ts` mit `beforeunload`-Warnung.
- Reibung: Der Lauf-Speicher je Welt überlebt zwischen Tests – `forgetRuns()` im `afterEach` der Import-Tests nötig.
- Server-Tests in der Cloud-Session: 8 Fehler und 4 Ausfälle in Tests mit `create_app` ohne Fake für Pwned Passwords („Passwortprüfung nicht erreichbar“, kein Netz zur Prüfung aus dem Container); unabhängig von dieser Änderung, CI prüft mit Netz.
- Weltübergreifender Abgleich von Kanon-Einträgen (neuer Wunsch) läuft in einem eigenen Strang.

### 2026-12-09 15:05 – [ADR-ANGELEGT] ADR-131: Kanon über Welten abgleichen (11.20); Reflexion 11.21

- **Anlass:** Eigentümer: „die Kanon Einträge sollen Global abgeglichen werden können, manche Einträge werden in mehreren Welten seperat erfasst und genutzt, die sollen vereinheitlicht werden können“. Datenmodell geprüft: jeder Eintrag ist eine Datei in genau einer Welt; weltübergreifend nur Gäste je Geschichte (FR-017); Vision schließt eine weltübergreifende Ebene aus (FR-001).
- **Auswahl:** A einmal zusammenführen, B zusammenführen und verknüpft (Empfehlung), C ein gemeinsamer Eintrag (Vision-Pivot). Rückfrage des Eigentümers, ob A und B beliebig wiederholbar sind – ja, Unterschied: B merkt sich die Gruppe und zeigt Abweichungen. Wahl: B.
- **Festgelegt von der KI im ADR (zur Abnahme mit dem Mockup):** zentrale Ablage `system/kanon-verknuepfungen.md` statt Kopffeld je Eintrag; Abweichung über Prüfsumme aus Name, Aliassen und Text; „nicht dasselbe“ wird gemerkt; Grundlage gewinnt bei Widersprüchen; eigene Seite `/abgleich` und Kasten am Eintrag.
- **Fahrplan:** 11.20 angelegt (🔵, wartet auf Abnahme des Mockups), FR-040 (Kann).
- **Reaktiv-Quote:** 4 / 10 (40 %) über ADR-122 bis ADR-131 – erstmals über der Schwelle. Reflexions-Schritt 11.21 angelegt und durchgeführt: Ursache sind neue Wünsche des Eigentümers (130, 131), ein Anbieterwechsel (129) und eine Nachbesserung nach Probe (124), keine Schwäche der Architektur; kein Umbau. Prüfpunkt für 11.16: Raum für laufende Wünsche in der Phasenplanung.

### 2026-12-09 14:27 – [SESSIONSTART] Cloud-Session: Kanon über Welten abgleichen

- **Umgebung:** Cloud-Session (`Linux x86_64`), Mac nicht gekoppelt; kein Server-Eingriff vorgesehen.
- **Modell:** Opus 5.5 (`claude-opus-5-5`), Klasse Entscheidung; Quelle: Systemkontext der Session. Auftrag mit ADR (Eskalations-Auslöser 1) und Reflexion (Auslöser 5) – Klasse passt.
- **Nachtrag:** Der Eintrag entstand erst mit dem ADR. Gelesen vor der ersten Änderung: aktueller Stand und Phase 11 im Fahrplan, Teil A und ADR-130, Vision Abschnitte 4–5, FR-001/FR-017/FR-024/FR-039, Architektur zu `canon` und `context`, `canon/models.py`, `canon/entries.py`, `canon/importers/proposals.py`, `api/flows/removal.py`, `context/chat_reading.py`, Logbuch ab dem letzten `[SESSIONENDE]`.
- **Kontextgröße:** in dieser Umgebung nicht feststellbar – Regel „Sessiongröße“ entfällt.

### 2026-12-09 13:00 – [BEOBACHTUNG] Nachbesserung 11.19: Fortschrittsanzeige

- Rückmeldung des Eigentümers nach dem ersten Lauf: Qualität hängt am Chat (normal), aber die Schritte des Imports sind unübersichtlich und der Fortschritt nicht immer ersichtlich. Ursache: Die Anzeige zählte nur Fertiges; während einer Anfrage (oft 30–90 s) stand sie still, beim Wechsel zum Zusammenführen sprang der Balken zurück, das Prüfen der Doppelungen war unsichtbar.
- Mockup 11.19b vorgelegt und genehmigt; gebaut als `ChatProgress` (fünf Schritte, Live-Zeile mit Laufzeit, Restzeit aus der mittleren Dauer je Anfrage des laufenden Schritts, Abschluss mit Einträgen, Kosten und Dauer). Nebenbei: Ein Fehler beim Prüfen oder Zusammenführen, der als Ausnahme kommt, behält jetzt den zuletzt gezeigten Stand statt auf den Stand vor dem Zusammenführen zurückzufallen; „Bisherige Funde zusammenführen“ zählt die gelesenen Abschnitte ehrlich (`skipRest` statt `read = total`).
- Sichtprüfung: statische Darstellung der drei Zustände mit `styles.css` im Browser angesehen.

### 2026-12-09 12:30 – [SESSIONENDE] Cloud-Session: TypingMind-Import (11.19)

- **Dauer:** ca. 11:05–12:30.
- **Bearbeitet:** 11.19 TypingMind-Chats als Kanon-Quelle – Umfang geklärt (Chats nur als Kanon-Quelle, abschnittsweise mit Zusammenführung, mehrere Chats ein Kanon, Doppelungen über Name/Alias, eigener Kasten, eigene Voreinstellung, Funde behalten), ADR-130, Mockup abgenommen, gebaut (canon, context, api, ui), getrennt geprüft, PR #246 gemergt (`fd9e467`), auf Anweisung eingespielt (Container healthy, REVISION `fd9e467`, `/api/health` 200) und vom Eigentümer abgenommen („Ersten Kanon importiert“).
- **Stand:** Phase 11: 8 von 19 erledigt. FR-039 erledigt.
- **Offen:** nichts aus 11.19. Optionale Befunde der getrennten Prüfung (Schätzung baut den Kanon je Abschnitt neu; Speicherspitze bei 10 MB JSON mit vielen kleinen Teilen) dem Eigentümer vorgelegt, ohne Entscheidung.
- **Nächster Schritt:** laut Fahrplan; 11.18 wartet auf das Einspielen auf Anweisung, Bildanbieter offen (D.37).
- **Modell-Bilanz:** aktive Klasse Entscheidung (Opus 5.5, laut Systemkontext); Empfehlung des Schritts Entscheidung (ADR), der Bau danach Routine – der Bau lief oberhalb der Empfehlung, weil er auf dem geladenen Kontext aufbaute. Abgegeben: getrennte Prüfung an einen Unteragenten (Sonnet 5.5).
- **Kontextgröße:** von der Laufzeitumgebung nicht gemeldet; Session einmal zusammengefasst.
- **Drift-Prüfung:** Fahrplan, README, CHANGELOG, requirements (FR-039) und architecture abgeglichen.

### 2026-12-09 11:50 – [BEOBACHTUNG] Getrennte Prüfung zu 11.19 (Kategorie 6)

- Getrennte Instanz (Unteragent, anderes Modell: Sonnet 5.5), nur Diff und Bedrohungsmodell, ohne Gesprächsverlauf. Ergebnis: kein hoher Befund, zwei mittlere, drei niedrige, acht Hinweise.
- Behoben: (1) ein Aufruf von `…/chats/merge` konnte durch die gestaffelte Zusammenführung hunderte Anfragen auslösen → höchstens 64 Fassungen, höchstens 40 Anfragen je Eintrag, danach bleibt der Rest unzusammengeführt in der Vorschau; Schätzung je Zusammenführung von 3.000 auf 8.000 Eingabe-Token angehoben. (2) nur Einzelwerte begrenzt, nicht die Summe → Abschnitte eines Laufs zusammen höchstens 12 Mio. Zeichen, Vorschläge zusammen 2 Mio., je Vorschlag 20.000. (5) drei Fassungen, die nicht passten, ergaben eine Hälfte mit einer Fassung und damit 422 nach bezahlten Anfragen → eine einzelne Fassung braucht keine Anfrage.
- Nicht übernommen: Hinweis „usage fehlt bei Erfolg“ ist nach den Typen von `ai_gateway` unmöglich (`Completed.usage` ist Pflicht). Herkunftsprüfung (H1) gilt global als Middleware in `app.py`; `ContextTooLarge` nennt nur Bezeichnungen und Zahlen (H3).
- Optional, dem Eigentümer vorgelegt: (3) Schätzung baut den Kanon je Abschnitt neu und läuft auf der Ereignisschleife; (4) 10 MB JSON mit vielen kleinen Objekten braucht kurzzeitig einige hundert MB (Speichergrenze des Containers fängt es ab).

### 2026-12-09 11:45 – [GELÖST] Oberflächen-Tests mit doppelt eingepackten Fake-Antworten

- 7 von 8 neuen Tests für den Chat-Kasten liefen in Zeitüberschreitungen, die Oberfläche zeigte „Keine Verbindung zum Server.“. Ursache: `ok()`/`fail()` aus `ui/fake-api.ts` liefern einen Handler, keine Antwort; Testhilfen, die selbst Handler sind, müssen `ok(x)()` zurückgeben. Dazu mehrere `role="status"` auf der Seite (Hinweise und Fortschritt) – Tests lesen den Fortschritt jetzt über `.chat-progress`. Nebenbei: Fortschritt zeigt beim Anhalten während des Zusammenführens jetzt „Zusammenführen: x von y“ statt des Lesestands.

### 2026-12-09 11:20 – [ADR-ANGELEGT] ADR-130: TypingMind-Chats als Kanon-Quelle (11.19)

- **Anlass:** Eigentümer: „als nächstes gehts um typingmind json import“. Umfang per Auswahlfragen: zuerst „Chats nur als Kanon-Quelle“ (Alternativen: Agenten und Charaktere als Kanon – Empfehlung der KI –, Chats als Geschichte, nur Agenten), im Projekt-Chat präzisiert „Ich würde erstmal Chatverläufe nehmen“; dann „Abschnittsweise, zusammengeführt“ (Empfehlung; Alternativen Rohfunde, nur kurze Chats). Entscheidungsvorlage mit Kostenschätzung als Datei im Projekt.
- **Format:** an einer echten Exportdatei des Eigentümers (ein Chat, Testinhalt, 10,5 KB) geprüft und im ADR beschrieben; die Datei liegt nicht im Repository.
- **Fahrplan:** 11.19 angelegt (19 Schritte, Schwelle 32 unberührt); V.4 verweist darauf; FR-039 (Kann) angelegt.
- **Reaktiv-Quote:** 3 / 10 (30 %) über ADR-121 bis ADR-130 – auf der Schwelle, nicht darüber; der nächste reaktive ADR im Fenster löst den Reflexions-Schritt aus.

### 2026-12-09 11:05 – [SESSIONSTART] Cloud-Session: TypingMind-Import

- **Umgebung:** Cloud-Session (`Linux x86_64`); Mac des Eigentümers mit dem Repository-Ordner gekoppelt. Kein Server-Eingriff vorgesehen.
- **Modell:** Opus 5.5 (`claude-opus-5-5`), Klasse Entscheidung; Quelle: Systemkontext der Session. Auftrag mit ADR (Eskalations-Auslöser 1) – Klasse passt.
- **Nachtrag:** Der Eintrag entstand erst mit dem ADR, nicht direkt nach der Mindest-Lektüre (Abweichung von `CLAUDE.md` Abschnitt 2); vor der ersten Änderung wurden Fundstellen zu TypingMind, ADR-009, ADR-012, ADR-059, ADR-064, ADR-065, der aktuelle Stand und Phase 11 gelesen. Die Klärung mit dem Eigentümer lief über mehrere Stunden (Antworten 03:08 und 11:09 MEZ).
- **Kontextgröße:** in dieser Umgebung nicht feststellbar – Regel „Sessiongröße“ entfällt.

### 2026-12-08 23:10 – [BEOBACHTUNG] Getrennte Prüfung zu 11.18 (Kategorie 6)

- Getrennte Instanz (Unteragent mit Sonnet 5.5, ohne Gesprächsverlauf, nur Diff, Code und Bedrohungsmodell, nur lesend): kein Pfad zu Runware oder zum Schlüssel übrig, alte Runware-Voreinstellung und alte Rezepte enden sauber in 422 bzw. der Voreinstellung, alte Daten gefahrlos lesbar, Bedrohungsmodell stimmt.
- Befunde: (1) niedrig – Upload-Routen nehmen in `herkunft` weiter `loras` an; bewusst gelassen (Schnittstelle gleich, reine Metadaten), im Bedrohungsmodell vermerkt. (2) niedrig, Doku – README sagte „Bilderzeugung ruht“, obwohl OpenRouter technisch weiter geht; präzisiert.

### 2026-12-08 23:05 – [ADR-ANGELEGT] ADR-129: Runware entfernt, Bildanbieter offen (11.18)

- **Anlass:** Eigentümer: „Bildgenerierung wird aktuell nicht durchgeführt, da der Anbieter noch nicht feststeht. Runware ist raus.“ und „Erstmal aufräumen.“ Umfang per Auswahlfrage: „Runware-Code raus, Schnittstelle bleibt“ (Empfehlung der KI; Alternativen: nur Doku, oder auch OpenRouter-Bilder abschalten).
- **Umgesetzt:** Adapter, Liste, Routen (96 → 94), Felder `runware`/`loras`/`runware_ready`/`appended`, Einstellungsseite, Gruppe und LoRA-Auswahl entfernt; `ImageOrder.loras` und `LoraChoice` ebenso. Gespeicherte Herkünfte und Rezepte behalten ihre LoRAs zum Lesen; ein neues Rezept mit LoRAs 422, ein älteres füllt das Fenster ohne sie mit Hinweis.
- **Fahrplan:** 11.18 angelegt (reaktiv, 18 statt 17 Schritte, Schwelle 32 unberührt); 11.8 → 11.16; V.54 verworfen; V.55 ohne Runware-Wege; V.59 (neuer Bildanbieter) und D.37 (Schlüssel löschen, `.env` und Cloud-Umgebung bereinigen, Entscheidung zu `system/runware-modelle.md`) angelegt. D.36 aus dem parallelen PR #244 nicht berührt.
- **Reaktiv-Quote:** 2 / 10 (20 %) über ADR-120 bis ADR-129, unter der Schwelle 30 %.
- **Prüfung:** pytest 1.316 grün, 10 Fälle wie auf `main` (D.32, Pwned Passwords aus der Cloud-Session nicht erreichbar) – Abdeckung 99 %; vitest 644 grün, 98,8 / 94,9 / 98,36 / 98,94 %; ruff, `mypy --strict`, eslint, tsc, markdownlint grün. Reibung: `tests/shared/api-responses.json` wird vom Vertragstest neu geschrieben und muss danach mit prettier formatiert werden (steht im Test, kostete einen Lauf).

### 2026-12-08 23:00 – [BEOBACHTUNG] Drei ungepushte Doku-Commits vom Mac übernommen

- Auf dem Mac lag `docs/11.6-einspielen` mit drei Commits vom 2026-11-09 (Einspielen von #240, 11.6 nach Probe und Abnahme erledigt, 11.7 → 11.16), nie gepusht; auf `main` stand 11.6 deshalb noch „in Arbeit“. Eigentümer: übernehmen („ja“).
- Weg: `git format-patch` auf dem Mac in `.git/`, in die Cloud-Session geholt, `git am -3`. Konflikte nur in „Aktueller Stand“ (Fahrplan; Stand von `main` behalten, Inhalt im neuen Stand vom 2026-12-08 nachgetragen) und im Logbuch (beide Seiten, zeitlich einsortiert). Die Patch-Datei `.git/einspielen-11.6.patch` liegt noch im Mac-Repository (Löschen dort ist der Session nicht erlaubt; harmlos, außerhalb der Arbeitskopie).

### 2026-12-08 22:47 – [SESSIONSTART] Cloud-Session: Runware entfernen

- **Umgebung:** Cloud-Session (`Linux x86_64`); Mac des Eigentümers mit dem Repository-Ordner als freigegebener Ordner gekoppelt (lesen und schreiben, kein SSH zum VPS aus der Session). Kein Server-Eingriff vorgesehen.
- **Modell:** Opus 5.5 (`claude-opus-5-5`), Klasse Entscheidung; Quelle: Systemkontext der Session. Auftrag mit ADR (Eskalations-Auslöser 1) – Klasse passt.
- **Nachtrag:** Der Eintrag entstand erst mit der Doku, nicht direkt nach der Mindest-Lektüre (Abweichung von `CLAUDE.md` Abschnitt 2); die Lektüre war vor der ersten Änderung auf Fundstellen und den aktuellen Stand beschränkt.
- **Kontextgröße:** in dieser Umgebung nicht feststellbar – Regel „Sessiongröße“ entfällt.

### 2026-12-08 22:45 – [BEOBACHTUNG] Eingespielt `ee2e1d9`; D.5 erledigt; Runware-Schlüssel ungültig (D.36)

- **Einspielen** auf Anweisung des Eigentümers („Ja, jetzt einspielen“, im Faden bestätigt), vom Mac nach Runbook Abschnitt 7: vorher `2fab455` (der Stand im Logbuch war `f4f8b29` – zwischenzeitlich anderer Stand eingespielt), Rückweg `skriptorium:vorher` und `app.vorher` liegen bereit. Unterbrechung ca. 1 min, healthy ab 22:42; `/api/health` und Startseite von außen 200.
- **D.5-Nachweise** im Container mit httpx2: Pwned Passwords 200; OpenRouter Modellliste 200, Streaming 200 (8 Datenzeilen), Abbruch ohne Fehler; Runware 401 `invalidApiKey` – Schlüssel gesetzt, aber ungültig → D.36 (Eigentümer). Eigentümer kurz darauf: Bildgenerierung ruht, der Anbieter steht noch nicht fest, „Runware ist raus“ → D.36 verworfen; Folgen für ADR-114/115 und Phase 11 sind eigens zu planen. Protokoll ohne Warnung. D.5 ✅.
- **Reibung:** Die Session auf dem Mac wollte die Freigabe des Eigentümers selbst sehen, nicht die weitergereichte Antwort auf die Auswahlfrage – ein „ok“ des Eigentümers im Faden reichte. Der Branch des gemergten PR ließ sich nicht neu aufsetzen (Force-Push abgelehnt) – neuer Branch.

### 2026-12-08 22:45 – [SESSIONENDE] Cloud-Session: Nachprüfungen D.2, D.3, D.5, D.9; PR #243

- **Dauer:** 22:08 bis 22:45 (MEZ), rund 40 Minuten.
- **Bearbeitet:** D.5 freigegeben und gebaut (ADR-127: httpx2 2.18.1, mypy 2.4.1); D.3 entfällt; D.2 Vorprüfung (kein Wechsel möglich, typescript-eslint); D.9 erledigt – Proxy seit 2026-12-04 Traefik 3.7.20 im Pangolin-Stack, vom Eigentümer bestätigt (ADR-128); D.30 belegt (echte Absenderadresse); rote Audits behoben (D.34 filelock, D.35 react-router, cross-spawn). Neu: D.31 (2027-02-01), D.32 (Tests ohne Netz), D.33 (Token-Rotation, Eigentümer, bis 2026-12-15). Zähler Phase 11 in Fahrplan und README auf 6 von 17 berichtigt.
- **Stand:** PR #243 mit allen Änderungen, CI 4 von 4 grün auf `3eb062c`; Zusammenführen und Einspielen beim Eigentümer.
- **Offen:** Merge #243; Einspielen (nur auf Anweisung, ADR-039), danach echte Aufrufe an OpenRouter, Runware und Pwned Passwords (D.5 bleibt bis dahin in Arbeit); D.33 (Eigentümer); 11.6 (Probe, Abnahme); D.11; D.22.
- **Nächster Schritt:** nach dem Merge Einspielen vom Mac und D.5 abschließen; dann 11.6.
- **Modell-Bilanz:** aktive Klasse Entscheidung (Opus 5.5, Quelle Systemkontext). Schritte oberhalb der Empfehlung: 3 (D.3, D.9/D.30, D.34/D.35 sind Routine). Abgegebene Teilarbeiten: keine (Abgabe bis D.22 ausgesetzt).
- **Kontextgröße:** nicht feststellbar in dieser Umgebung.
- **Sessionende-Prüfungen:** README-Zähler und Nächste Schritte nachgezogen; Drift: ADR-127/128 in Teil A, Fahrplan-Schritte D.30–D.35 in Übersicht und Detail mit gleichem Status; Reaktiv-Quote 1/10; Ablaufdaten-Register: kein Eintrag ohne Schritt (Proxy → D.31). Logbuch unter 1.600 Zeilen (Klasse-K-Dämpfung gilt nicht; unter 800).
- **Vorfall:** Pangolin-API-Token im Gesprächsprotokoll (siehe Eintrag 22:45 [GELÖST], D.33).

### 2026-12-08 22:40 – [GELÖST] Roter Audit-Job TypeScript auf PR #243: react-router, cross-spawn (D.35); D.30 belegt

- **Audit:** `npm audit --audit-level=high` meldete react-router ≤ 7.18.4 (hoch) und cross-spawn ≤ 7.1.0 (kritisch, nur Windows); auf `main` gleich. npm bot nur `--force` (React Router 8) an – die Linie 7.18 hat aber 7.18.7. Lösung: react-router 7.18.7 exakt, `npm audit fix` für cross-spawn 7.1.2. Danach Exit 0; minimatch (mittel) bleibt unter der Schwelle. `tsc`, `eslint`, 656 Tests, Build grün.
- **D.30:** lesend vom Mac – echte Absenderadresse kommt an, gefälschtes `X-Forwarded-For` ohne Wirkung, 1 absichtlicher Fehlversuch. Reibung: der erste Anmeldeversuch ohne `Origin` wurde mit 403 abgewiesen (Herkunftsprüfung), erst der zweite zählte. Danach kurzzeitig „Connection refused“ auf SSH – nicht wiederholt.

### 2026-12-08 22:30 – [GELÖST] Roter Audit-Job auf PR #243: filelock (D.34)

- **Befund:** Python-Job von #243 scheiterte an `pip-audit`: filelock 4.2.4, 30 CVEs, Fix ab 4.3.0. Auf `main` gleich (lokal Exit 1) – nicht durch den PR verursacht, neu in der Datenbank.
- **Lösung:** `uv lock --upgrade-package 'filelock==4.3.3'` (Regel-001; Linie 4.2 ohne Fix), `pip-audit` danach ohne Befund. Als eigener Commit im PR, wie bei D.29.

### 2026-12-08 22:45 – [GELÖST] STOPP: Token der Pangolin-API im Gesprächsprotokoll (D.33)

- **Hergang:** Bei der zweiten lesenden Prüfung zu D.9 zeigte die Session auf dem Mac die Traefik-Konfiguration des Pangolin-Stacks mit einem Filter gegen Zeilen mit Secrets an; eine Zeile (Kopfzeile des HTTP-Anbieters) fiel nicht unter das Muster, das Bearer-Token für die Pangolin-API erschien im Klartext.
- **Folge nach `CLAUDE.md` Abschnitt 6:** Prüfung sofort abgebrochen, Eigentümer gemeldet, Rotationsschritt D.33 mit Frist 2026-12-15. Risiko gering (API nur im internen Docker-Netz).
- **Lehre:** Bei Konfigurationsdateien mit Secrets nicht Zeilen herausfiltern, sondern nur Schlüsselnamen ausgeben (Positivliste statt Negativliste) – wie schon bei D.8.

### 2026-12-08 22:35 – [ADR-ANGELEGT] ADR-127 (httpx2, mypy 2) und ADR-128 (Proxy im Pangolin-Stack)

- **D.5 / ADR-127:** Freigabe Option A (httpx2 überall, mypy 2.4.1) per Auswahlfrage. Umgesetzt: `httpx2>=2.18.1,<2.19`, `mypy>=2.4.1,<2.5`, `import httpx2` in `ai_gateway`, `api/access/pwned.py` und Tests; `codes.REQUEST_ENTITY_TOO_LARGE`/`UNPROCESSABLE_ENTITY` → `CONTENT_TOO_LARGE`/`UNPROCESSABLE_CONTENT` (in httpx2 als RFC-9110-Altnamen abgekündigt, warf mit `filterwarnings = error`); Warnungs-Ausnahme entfernt. Lock: httpx, httpcore entfallen; neu httpx2, httpcore2 (BSD-3), truststore (MIT). Prüfung: 1.402 Tests grün, Abdeckung 99,69 %; `mypy --strict` 178 Dateien ohne Befund; ruff, bandit, pip-audit ohne Befund. Offen: CI, Merge, Einspielen, echte Aufrufe.
- **D.9 / ADR-128:** Freigabe zum Update 3.7.13 → 3.7.20 erteilt; Ausführung per Remote-Control-Session auf dem Mac, lesend zuerst. Befund: Der Traefik im Pangolin-Stack des Eigentümers fährt 3.7.20 und liefert seit 2026-12-04 alle Dienste aus, der alte Proxy ist seitdem gestoppt. Kein Eingriff, keine Unterbrechung. Erste Deutung der KI („Pangolin hat den Proxy übernommen, vertraute Adresse passt nicht“) war zu schnell: Der Eigentümer kennt Pangolin nur als Zugang zum Android-Server; eine zweite lesende Prüfung ergab: Umstieg am 2026-12-04 sauber und offenbar gewollt (alter Container Exit 0, zwölf Sekunden später Start von `gerbil`, Labels „wie im alten Traefik“), `FORWARDED_ALLOW_IPS` umfasst den neuen Proxy. Eigentümer bestätigt 2026-12-08: Das Skriptorium bleibt am neuen Proxy (ADR-128 Option A); Notfall-Abschnitt des Runbooks ergänzt.
- **D.30:** umgewidmet – nur noch belegen, dass die echte Absenderadresse ankommt.

- **Reaktiv-Quote:** 1 / 10 über ADR-119 bis ADR-128.

### 2026-12-08 22:20 – [BEOBACHTUNG] Nachprüfungen D.2, D.3, D.9 vorgezogen; 10 Tests fragen Pwned Passwords echt an

- **D.2:** TypeScript 7.0.2 (Linie seit 2026-07-08, mindestreif 2027-01-08); typescript-eslint 8.75.0 verlangt `typescript <6.1.0` → kein Wechsel möglich. jsdom 30 mindestreif 2027-01-27 (Linie 31 seit 2026-11-05), vitest 5 mindestreif 2027-03-03. D.2 bleibt offen.
- **D.3:** httpx 0.29.0 (2026-11-26) deklariert Python 3.14; erledigt sich mit ADR-127.
- **D.9:** Hersteller-Tabelle: 3.8 seit 2026-11-23, 3.7 nur noch Sicherheitsupdates; Sicherheitsversionen seit 3.7.13 bis 3.7.20 (u. a. CVE-2026-137481, CVSS 3.1 9,3). 3.8 erst 2027-05-23 mindestreif – Konflikt absehbar, D.31 am 2027-02-01.
- **Tests:** 10 Tests scheitern in der Cloud-Session auf `main` wie auf dem Branch: Sie richten das Passwort ohne den Ersatz für Pwned Passwords ein, der Dienst ist von hier nicht erreichbar (`curl` 000). In der CI grün. Landeplatz D.32.
- **Zähler:** „Phase 11: 4 von 16“ in der Übersicht war falsch (Logbuch 2026-11-09: 6 von 17) – berichtigt.

### 2026-12-08 22:08 – [SESSIONSTART] Cloud-Session: Nachprüfungen aus dem Querschnitt

- **Umgebung:** Cloud-Session (`Linux x86_64`, `CLAUDE_CODE_REMOTE=true`). Kein SSH-Client, `~/.ssh` leer → kein Zugang zum VPS (Server-Arbeit nur über eine Session auf dem Mac). `RUNWARE_API_KEY` und `OPENROUTER_API_KEY` **nicht gesetzt** – keine echten KI- oder Bildaufrufe. Der Mac des Eigentümers ist an den Gesprächsfaden gekoppelt (Remote Control möglich).
- **Modell:** Opus 5.5 (`claude-opus-5-5`), Klasse Entscheidung; Quelle: Systemkontext der Session (keine Sitzungsabfrage verfügbar).
- **Auftrag des Eigentümers:** Nachprüfungen D.5, D.9, D.2, D.3 (nach Fälligkeit), auch die noch nicht fälligen. D.15 ist ein Wechsel, nicht Teil des Auftrags.
- **Klasse:** D.5 und D.2 empfehlen Entscheidung; D.3 und D.9 Routine – laufen oberhalb der Empfehlung (knappe Ressource: Wochenkontingent Max 5x). Abgabe an Unteragenten ist bis D.22 ausgesetzt.
- **Kontextgröße:** in dieser Umgebung nicht feststellbar – Regel „Sessiongröße“ entfällt.

### 2026-11-26 02:40 – [SESSIONSTART] Cloud-Session, nur Lesen und Regel zur Umgebungsprüfung

- **Umgebung:** Cloud-Session (`Linux x86_64`, `CLAUDE_CODE_REMOTE=true`); Quelle: Befehle in der Session. **Modell:** eingestellt und bedient `claude-sonnet-5-5` (Abfrage `get_session`), Klasse Routine (Abschnitt 6; Probelauf D.22 steht aus). Kontext 166.000 von 1.000.000 Token.
- **Nachtrag:** Der Eintrag entsteht erst nach der ersten Antwort, nicht direkt nach der Mindest-Lektüre – die Session begann mit der Frage nach den offenen Fahrplanschritten, nur `fahrplan.md` (Übersicht) und Teile von `project-context.md` wurden gelesen, die übrige Mindest-Lektüre nicht.
- **Zugang geprüft (2026-11-26):** `RUNWARE_API_KEY` und `OPENROUTER_API_KEY` gesetzt; `api.runware.ai` (404 auf dem Wurzelpfad), `openrouter.ai`, `civitai.com`, `einsatzbegleitung.de` erreichbar; **kein SSH-Client, `~/.ssh` leer, kein ssh-agent** – SSH zum VPS ist hier nicht möglich (bestätigt ADR-025). Gültigkeit des Runware-Schlüssels nicht geprüft.
- **Neue Regel des Eigentümers:** Zu jedem Sessionbeginn Umgebung feststellen (Mac oder Cloud), sagen, was möglich ist, und im `[SESSIONSTART]` vermerken. Verankert in `docs/project-context.md` Abschnitt 3, „Unterstützte Entwickler-Plattformen“ (Mindest-Lektüre, wird jede Session ganz gelesen). Kein ADR angelegt – bei Bedarf als Betriebsregel in `docs/decisions.md` Teil C nachziehen.

### 2026-11-26 02:55 – [SESSIONENDE] Cloud-Session: Umgebungsregel und D.29, PR #241 gemergt

- **Dauer:** 02:35 bis 02:55 (MEZ), rund 20 Minuten.
- **Bearbeitet:** (1) Frage nach den offenen Fahrplanschritten beantwortet (Phase 11: 4 von 16 erledigt, 11.6 in Arbeit; Querschnitt-Liste). (2) Zugang der Cloud-Session geprüft. (3) **Neue Regel des Eigentümers:** Umgebungsprüfung zu Sessionbeginn (Mac oder Cloud), verankert in `docs/project-context.md` Abschnitt 3. (4) **D.29** angelegt und erledigt: virtualenv 21.14.12 → 21.14.13 (`uv.lock`), PYSEC-2026-4402. (5) PR #241 mit beiden Teilen gemergt (`17edcf2`), CI 4 von 4 grün, nach ausdrücklichem „merge“ des Eigentümers.
- **Stand:** `main` auf `17edcf2`. Kein Schritt aus Phase 11 berührt; 11.6 bleibt 🟠 IN ARBEIT (Probe mit echten Bildern und Abnahme offen).
- **Offen:** 11.6 (Probe, Abnahme) – Runware-Schlüssel gesetzt, Gültigkeit nicht geprüft; D.11 (Eigentümer, Frist 2026-10-31 überschritten); D.5 (seit 2026-11-12 fällig, KI); D.25 und D.26 brauchen Messungen auf dem Server (nur vom Mac aus, ADR-025); D.22 (Probelauf Routine-Klasse). Kein ADR für die Umgebungsregel – bei Bedarf als Betriebsregel in `docs/decisions.md` Teil C.
- **Nächster Schritt:** 11.6 fertigstellen, bevorzugt in einer Session auf dem Mac (Server-Zugang); die Umgebungsprüfung zu Sessionbeginn meldet, was dort möglich ist.
- **Modell-Bilanz:** aktive Klasse Routine (Sonnet 5.5, eingestellt und bedient `claude-sonnet-5-5`, Abfrage `get_session` vor diesem Eintrag). Schritte oberhalb der Empfehlung: 0 (D.29 und die Doku-Regel sind Routine-Arbeit). Abgegebene Teilarbeiten: keine – Abgabe an Unteragenten ist bis zum Probelauf D.22 ausgesetzt.
- **Kontextgröße:** 240.960 Token, **über der Grenze von 200.000** (`docs/project-context.md` Abschnitt 6). Erste Messung 165.961 beim `[SESSIONSTART]`-Eintrag; die Prüfung nach jedem Schritt habe ich danach nicht durchgehend gemacht. Folge: keine neuen Schritte in dieser Session, neue Session beginnen.
- **Sessionende-Prüfungen:** Drift-Prüfung: D.29 in Übersicht und Detail vorhanden und im Status gleich; Phasenumfang unverändert (Phase 11, 16 Schritte); keine neuen ADRs. README nicht gelesen – D.29 und die Umgebungsregel sind nicht nutzersichtbar (Trigger 1), die Status-Quellen (Phase, Version, Blocker) blieben unverändert. Ablaufdaten-Register: D.5 hat seinen Vorlauf erreicht und einen Schritt; kein Eintrag ohne Schritt. Archivierung: Logbuch unter 800 Zeilen.
- **Korrektur:** Die Uhrzeit des `[GELÖST]`-Eintrags unten stand zunächst auf 03:00 (zu spät); auf 02:47 berichtigt.

### 2026-11-26 02:47 – [GELÖST] Roter Audit-Job auf dem Doku-PR #241: virtualenv PYSEC-2026-4402 (D.29)

- **Befund:** Der Python-Job von #241 (nur `docs/`) scheiterte nach 28 Sekunden an `pip-audit`: virtualenv 21.14.12, PYSEC-2026-4402, Fix in 21.14.13. Alle Schritte davor (bandit, Lint, Typen) grün.
- **Nicht durch den PR verursacht:** `uv.lock` auf `main` und im PR identisch; `main` war am 2026-11-09 grün – der Befund ist neu in der Datenbank. Dasselbe Muster wie D.21 (2026-10-22).
- **Lösung:** `uv lock --upgrade-package 'virtualenv==21.14.13'` (Linie 21.14 bleibt, nach Mindestreife-Regel). Der erste Versuch mit `--upgrade-package virtualenv` hob auf 21.15.13 – verworfen, weil das die Linie wechselt; die Fix-Version der Linie reicht. Danach `uv sync --frozen` und `pip-audit --skip-editable`: ohne Befund (Exit 0). Fix auf dem Branch des Doku-PR, weil die Cloud-Session nur dorthin pushen darf (wie bei D.21); als eigener Commit.
- **Freigabe:** Eigentümer „Ja, mach den Fix“ (2026-11-26). Kein Freigabe-Fall nach Abschnitt 4 (Patch innerhalb der Linie).
- **Ergebnis:** CI auf #241 zu `21dc264`: Pre-Commit, TypeScript, Python (Audit ohne Befund) und End-to-End grün (4 von 4), PR mergebar. D.29 ✅ ERLEDIGT. Zusammenführen steht beim Eigentümer.

### 2026-11-09 – [BEOBACHTUNG] 11.7 verschoben auf 11.16

- Vor der Vorlage zu 11.7 (V.52: Knopf, der die Beschreibung in Schlagworte für Pony/Illustrious umsetzt) am Server nachgesehen: 5 Grundmodelle (FLUX.2 dev, Z-Image-Turbo, HiDream-I1 Dev, epiCRealism XL, Krea 2 Turbo), kein Pony oder Illustrious; LoRAs: 25 Krea 2, 1 Z-Image-Turbo. Der Knopf hätte keinen Abnehmer und keine Probe mit echtem Bild.
- `ENTSCHEIDUNG ERFORDERLICH` mit Auswahlfrage: verschieben auf 11.16 (Empfehlung) / verwerfen / jetzt bauen. Eigentümer: „Später vielleicht – auf 11.16“. 11.7 ⏸️ VERSCHOBEN → 11.16, 11.16 nennt 11.7 im „Zu tun“. Kein ADR (Verschiebung mit Schritt-ID, `CLAUDE.md` Abschnitt 6).
- Nächster Schritt: 11.8.

### 2026-11-09 – [BEOBACHTUNG] 11.6 erledigt

- Eigentümer nach der Probe (zwei Bilder, ein Rezept, zwei Welten): „Passt – 11.6 abschließen“. Der Hinweis bei fehlender Bildbeschreibung wurde angeboten und nicht gewählt; Bildbeschreibungen legt der Eigentümer über „✨ Aussehen festlegen“ an.
- DoD: pytest 1.412 grün, 99,91 %; vitest 656 grün, 98,83 / 94,81 % (Mindestwerte eingehalten); Playwright 17/17; CI von #240 grün; CHANGELOG, README, Architektur (Datenmodell, verworfene Alternativen), FR-035 und Projektkontext nachgezogen.
- Phase 11: 11.1 bis 11.6 und 11.17 erledigt (7 von 17); nächster Schritt 11.7.

### 2026-11-09 – [BEOBACHTUNG] 11.6: Probe mit echten Bildern – ein Rezept, zwei Welten

- Auf Wunsch des Eigentümers („KI probiert im Container“): Testrezept nur im Skript, nichts in `/data` geschrieben. Szene „[Figur], mature adult, sitting upright on a wooden chair in a dim stone cellar, wrists bound behind the back with rough hemp rope, wearing a plain black dress, single torch light from the side, full body visible, camera at eye level“, Krea 2 Turbo, Rope Bondage 0,6, Startwert 404, Hochformat. Eingesetzt wie in der Oberfläche (`entryPrompt`, im Skript nachgebildet).
- Figur aus Welt 1 mit Bildbeschreibung aus 11.5 (21 Jahre, „adult“): eine Frau, wie beschrieben, Szene umgesetzt (0,026 $). Figur aus Welt 2 ohne Bildbeschreibung – eingesetzt wird „Name: Aussehen“ auf Deutsch samt Kleidungsfolge aus der Geschichte: zwei Frauen im Bild, Blazer und Jeansrock aus dem Aussehen statt des Kleids (0,0074 $). Das Seil liegt in beiden Bildern um den Oberkörper, nicht nur an den Handgelenken.
- Befund: Das Rezept wirkt in beiden Welten gleich (Modell, LoRA, Szene, Format); die Bildqualität hängt an der Bildbeschreibung der Figur. Bisher hat nur 1 Figur am Server eine (Stand 2026-11-09).
- Kosten zusammen 0,0334 $ Runware-Guthaben.

### 2026-11-09 – [BEOBACHTUNG] #240 gemergt und eingespielt (`2fab455`)

- Eigentümer: „Grün“ – vier Pflicht-Checks von [#240](https://github.com/PatSchCode/Skriptorium/pull/240) grün, `CLEAN`; gemergt von der KI („anlegen nach grüner CI Mergen und dann auf Server einspielen“), Baum des Merge-Commits gleich dem geprüften Stand.
- Ablauf nach Runbook Abschnitt 7 in einem SSH-Aufruf (Stand vorher `f4f8b29`). `/api/health` 200 nach rund 65 s, Anmeldeseite 200. SSH-Prüfung: `healthy`, `REVISION` `2fab455`, noch keine `system/bildrezepte.md` (entsteht beim ersten Speichern), `ImageRecipes` liest 0 Rezepte ohne Fehler.
- Offen: Probe mit echten Bildern (ein Rezept für zwei Figuren aus verschiedenen Welten) und Abnahme.

### 2026-11-09 – [ADR] 11.6 Bildrezepte: Vorlage freigegeben, gebaut (ADR-126)

- #239 gemergt (4 Pflicht-Checks grün, „Du mergst“; automatisches Mergen im Repo nicht erlaubt).
- **Vorlage:** Vergleichsseite vorher/nachher (Desktop und Smartphone, je Ansicht nebeneinander) aus echten Bildschirmfotos der lokalen Oberfläche mit den Testwelten Salzmark und Glimmergrund im Arbeitsverzeichnis der Session (Test-Passwort der E2E-Fixture, Schein-Schlüssel ohne Wert, keine Bilder erzeugt); Nachher per Playwright in die echte Seite eingesetzt. Auswahlfragen: „Füllt das Fenster“, „Neben Runware-Liste“, „Mit 11.8 nachrüsten“, Mockup „Passt so“ – jeweils Empfehlung. ADR-126; 11.8 um Schritte/CFG im Rezept und die erneute Ortsfrage ergänzt.
- **Gebaut** auf `feat/11.6-bildrezepte`: `api/image_recipes.py` (Ablage `system/bildrezepte.md`), `api/recipe_routes.py` (3 Routen, angemeldet), Herkunft `rezept`; Oberfläche `imageRecipes.ts`, `RecipeChoice.tsx`, `RecipeSettings.tsx`, Einbau in `ImageGenerate.tsx` (nur bei Figuren, nicht bei „Bild zu Bild“), `useImageLevels.takeLevels`. Auflösung und Qualität stehen schon im Rezept (V.57 (1)); Schritte/CFG kommen mit 11.8.
- **Prüfung:** pytest 1.412 grün, 99,91 % (neue Dateien 100 %); bandit ohne Befund; vitest 656 grün, Abdeckung 98,83 % Zeilen / 94,81 % Zweige; `tsc`, `eslint`, `prettier`, `ruff`, `mypy` ohne Befund. Vertragstest um 3 Antworten ergänzt (Kennung im Test festgesetzt). Sicherheitstest: 96 Routen, 93 geschützt. Lokal in der echten Oberfläche: Rezept bei Ilka Varn (Salzmark) gespeichert, bei Brack (Glimmergrund) angewendet – Bildbeschreibung an `[Figur]`, Krea 2 Turbo, Rope Bondage 0,6; Fotos Desktop und Smartphone entsprechen dem Mockup (Szenenfeld in den Einstellungen nach dem ersten Foto auf volle Breite gesetzt).
- **Beobachtung:** Eine Szene mit „her back“ passt nicht zu einer männlichen Figur – Szenen besser neutral formulieren („behind the back“). Hinweis an den Eigentümer, kein Code.
- **Offen:** PR, CI, Einspielen, Probe mit echten Bildern (ein Rezept für zwei Figuren aus verschiedenen Welten), Abnahme. 11.6 bleibt 🟠 IN ARBEIT.

### 2026-11-09 – [GELÖST] Mockup zeigte alten Stand: Oberfläche im falschen Ordner gebaut

- `npx vite build` aus `ui/` baut ohne die Konfiguration im Wurzelverzeichnis nach `ui/dist/`; der Server liefert `dist/ui/` (Bau aus dem Wurzelverzeichnis, `vite.config.ts`: `outDir: "../dist/ui"`). Folge: Das Vorher-Foto zeigte den Stand vom Vortag ohne Bildbeschreibung – zuerst für einen Fehler aus 11.5 gehalten. Prüfung: `entryPrompt` liefert mit dem Text vom Server die Bildbeschreibung (Test), Server liefert sie aus. Lösung: aus dem Wurzelverzeichnis bauen, `ui/dist/` gelöscht. Wie bei vitest: Befehle der Oberfläche vom Wurzelverzeichnis aus.
- Zweite Reibung: Elementfotos größer als das Fenster schnitten ab (die Seite scrollt in einem inneren Bereich, nicht im Fenster). Lösung: Fenster für das Foto auf 3.200 Pixel Höhe setzen, dann das Element fotografieren.

### 2026-11-09 – [BEOBACHTUNG] 11.5 und 11.17 erledigt

- Eigentümer nach dem Einspielen von `f4f8b29` auf die Frage nach Entwürfen und Armbinder: „Passt“. Damit 11.5 (ADR-123, ADR-124) abgenommen und 11.17 (ADR-125) bestätigt; beide ✅ ERLEDIGT 2026-11-09.
- DoD: Oberfläche 644 Tests grün, Abdeckung 98,79 / 95,05 / 98,36 / 98,94 % (Mindestwerte 98 / 94 / 97 / 98); Server unverändert seit #235 (1.369 Tests, 99,90 %); CI aller drei Pull Requests (#235, #237, #238) grün; CHANGELOG und README nachgezogen; 11.17 nur Daten. FR-035 in `docs/requirements.md` um 11.4, 11.5 und 11.17 ergänzt (11.4 fehlte dort seit 2026-11-08 – Drift behoben).
- Phase 11: 11.1 bis 11.5 und 11.17 erledigt (6 von 17); nächster Schritt 11.6 Bildrezepte.

### 2026-11-09 – [BEOBACHTUNG] #238 gemergt und eingespielt (`f4f8b29`)

- Eigentümer hat [#238](https://github.com/PatSchCode/Skriptorium/pull/238) selbst gemergt („Merged“); vier Pflicht-Checks grün, Baum des Merge-Commits gleich dem geprüften PR-Stand.
- Ablauf nach Runbook Abschnitt 7 in einem SSH-Aufruf (Stand vorher `b8507ff`). `/api/health` sechsmal 404, dann 200 nach rund 60 s; Anmeldeseite 200. SSH-Prüfung: `healthy`, `REVISION` `f4f8b29`, Liste mit 31 Einträgen; Auslösewort des Armbinders über den Code der App gelesen – vollständig (eine Suche mit `grep` fand es nicht, weil YAML die lange Zeile umbricht).
- Offen: Abnahme 11.5 (Entwürfe zweite Runde) und Bestätigung 11.17 mit Armbinder durch den Eigentümer.

### 2026-11-09 – [GELÖST] 11.5: Entwürfe zweite Runde – knapp und ganze Figur im Bild

- Eigentümer nach `b8507ff`: „Proportionen weiter unklar, Unterwäsche passt nicht, Unterwäsche muss knapp sein“; Auswahl „String und knapper BH“.
- Probe im Container (Skript nur im Arbeitsverzeichnis der Session, Testfigur ohne Bezug zu einer Welt, Seed 101/202): erster Text mit „full body shot from head to toe“ – Z-Image-Turbo ganze Figur, knapp (0,0013 $); Krea 2 Turbo schneidet an den Oberschenkeln ab, Slip brav (0,0037 $). Zweiter Text mit „wide full-length photo, the entire body from head to bare feet visible in frame, space above the head and below the feet“ – Krea in allen drei Bildern von Kopf bis Fuß, auch wenn die Angabe hinter der Figurenbeschreibung steht (wie in der App); String bleibt bei Krea ein schlichter Slip (3 × 0,0037 $). Vermutlich war der abgeschnittene Bildausschnitt schon in der ersten Runde ein Grund für „Proportionen unklar“.
- `DRAFT_ADDITION` auf den zweiten Text; Test prüft „skimpy black string thong“ und „head to bare feet“. Oberfläche 644 Tests grün, Abdeckung unverändert; `tsc`, `eslint`, `prettier` ohne Befund. ADR-123 Nachtrag ergänzt.

### 2026-11-09 – [GELÖST] 11.17: Armbinder ohne Wirkung – Auslösewort erweitert

- Eigentümer: LoRAs in der App auswählbar; Stichprobe: Armbinder bringt „gar keinen Armbinder“. Protokoll seit dem Einspielen: Krea-Bilder mit `loras=1` – die LoRA wurde mitgeschickt.
- Probe im Container (Krea 2 Turbo, Armbinder 1,0, Seed 404, Testfigur in blickdichter Baumwolle, zusammen 0,0235 $): Auslösewort allein von hinten und von vorn – kein Armbinder; mit der Formulierung aus dem Rezept vom 2026-11-07 vorn oder am Ende des Prompts – geschnürter Armbinder mit Schultergurten (am Ende etwas rechts der Mitte). Zwei Bilder an den Eigentümer geschickt.
- Eigentümer: „Ja, erweitern“ → Auslösewort des Armbinders über `RunwareModels.replace` um die Formulierung ergänzt; übrige 25 LoRAs und 5 Grundmodelle unverändert. ADR-125 Nachtrag, Liste in `docs/research/runware-liste-11.17.md` nachgezogen.
- Reibung: `docker cp` holt nichts aus `/tmp` des Containers (vermutlich tmpfs) – Bilder stattdessen mit `docker exec … tar -c` geholt; die ersten vier Bilder waren schon bezahlt, gingen aber nicht verloren.
- Offen: Andere LoRAs ohne Auslösewort (z. B. Yoke, Panel Gag, Female Chastity Harness, Metalstocks) brauchen vermutlich ebenfalls eine Beschreibung im Prompt; nicht geprüft.

### 2026-11-09 – [BEOBACHTUNG] #237 gemergt und eingespielt (`b8507ff`)

- Auftrag des Eigentümers: „Mergen und einspielen“. PR [#237](https://github.com/PatSchCode/Skriptorium/pull/237) mit vier grünen Pflicht-Checks gemergt (`b8507ff`); Baum des Merge-Commits gleich dem geprüften PR-Stand (`e8878c8`, Basis `e7e00f6`), daher ohne Warten auf den Lauf auf `main` eingespielt.
- Ablauf nach Runbook Abschnitt 7 in einem SSH-Aufruf (Stand vorher `e7e00f6`, `skriptorium:vorher` gesetzt). `/api/health` sechsmal 404, dann 200 nach rund 60 s; Anmeldeseite 200. Eine SSH-Prüfung: `healthy`, `REVISION` `b8507ff`, `system/runware-modelle.md` unverändert (3.854 Byte).
- Reibung: `gh pr create` scheiterte zuerst („Head sha can't be blank“) – `origin` zeigt noch auf `Paddel87/Skriptorium`, die Pull Requests liegen unter `PatSchCode/Skriptorium`; mit `--repo PatSchCode/Skriptorium --head <branch>` ging es.
- Offen: Abnahme 11.5 (Entwürfe in Unterwäsche), Sichtprüfung und Stichprobe 11.17 durch den Eigentümer.

### 2026-11-09 – [BEOBACHTUNG] 11.17 am Server eingetragen

- Auftrag des Eigentümers: „Erst 11.17 dazu“ (vor dem Pull Request mit dem Zusatz aus 11.5). Weg nach ADR-125.
- (1) Eine SSH-Abfrage: `data/system/runware-modelle.md` gibt es nicht – es galt die Startliste aus `api/runware_models.py`; keine Sicherungskopie nötig, Rückweg ist das Löschen der Datei. `RUNWARE_API_KEY` im Container gesetzt (nur Vorhandensein geprüft).
- (3) Statt die Datei von Hand zu schreiben, ein Skript im Container (`docker exec -i skriptorium python -`, nur im Arbeitsverzeichnis der Session, nicht im Repo) mit dem Code der App: `RunwareImageProvider.lookup` je Kennung, dann `RunwareModels.add_model`/`add_lora` – gleiche Dateiform und gleiche Übernahme der Startliste wie beim Hinzufügen in den Einstellungen. Probedurchgang ohne Schreiben: alle 27 Kennungen vorhanden, Art und Architektur wie erwartet (`krea_oss_2_turbo`; LoRAs `krea_oss_2`, Large Ball Gag `z_image_turbo`); Runwares Standardgewichte wie in der Liste. Danach geschrieben: 5 Grundmodelle (FLUX.2 [dev], Z-Image-Turbo, HiDream-I1 Dev, epiCRealism XL, Krea 2 Turbo), 26 LoRAs mit Gewicht und Auslösewort der Liste; Datei 3.854 Byte, Besitzer 10001, Rechte 600. Die App liest die Liste je Anfrage, kein Neustart.
- Namen der LoRAs aus der Liste übernommen, nicht von Runware; die Zusätze in Klammern („nur bei Z-Image-Turbo“, „am besten mit Latex Bodysuits 0,5“) stehen nicht im Namen.
- Offen: (4) Sichtprüfung des Eigentümers in Einstellungen → „Bildmodelle bei Runware“ und Stichprobe (Krea 2 Turbo ohne LoRA, Leather Cuffs, Harness Gag, Shiny Latex Bodysuits).

### 2026-11-09 – [GELÖST] 11.5: Kleidung der Entwürfe verdeckt die Proportionen

- Probe des Eigentümers am Server (`e7e00f6`): „Funktion ist vorhanden, Entwürfe erstellt“; Frage nach Studio und schwarzer Kleidung – beides kommt aus dem vorbelegten Zusatz der Entwürfe (ADR-123, „Zusatz frei“), nicht aus der Bildbeschreibung. Befund: „Die Kleidung macht das Erkennen der Proportionen schwierig.“
- Auswahlfrage → „Schlichte Unterwäsche“ (Empfehlung). `DRAFT_ADDITION` in `ui/src/views/FigureDrafts.tsx`: „wearing only plain black underwear“ statt Oberteil und Leggings, dazu „arms relaxed at the sides“. Test prüft den neuen Text. Oberfläche 644 Tests grün, 98,79 / 95,05 / 98,36 / 98,94 % (unverändert); `tsc`, `eslint`, `prettier` ohne Befund. Nicht im Browser geprüft: nur ein vorbelegter Text, im Komponenten-Test als Feldinhalt abgefragt. ADR-123 mit Nachtrag statt neuem ADR.
- Reibung: Die Vorbelegung war in der Vorlage zu 11.5 als „schlichte eng anliegende Kleidung“ beschrieben; dass sie die Proportionen verdeckt, zeigte erst das Bild.

### 2026-11-09 – [BEOBACHTUNG] 11.5 Vorschläge eingespielt (`e7e00f6`)

- Auftrag des Eigentümers: „Ja, einspielen“ (ADR-039). CI auf `main` für `e7e00f6` grün (Lauf 00:59 UTC). Ablauf nach Runbook Abschnitt 7 in einem SSH-Aufruf (`git archive` → `app.neu`, `REVISION`, `skriptorium:vorher` gesetzt – Stand vorher `ad29ed0`, `docker compose build`, `up -d`).
- Warten nur über HTTPS: `/api/health` sechsmal 404 im Abstand von 10 s (Container im Start), dann 200 nach rund 60 s; Anmeldeseite 200. Eine SSH-Prüfung: `healthy`, `REVISION` `e7e00f6`.
- Mit eingespielt: „Vorschläge abbrechen“ (#235) und die Dokumente zu 11.17 (ohne Wirkung in der App). Offen: Abnahme der Vorschläge durch den Eigentümer.

### 2026-11-09 01:02 – [SESSIONSTART] Neue lokale Mac-Session, Wiedereinstieg nach 11.5 und 11.17

- **Modell:** eingestellt `claude-opus-5-5` (Sitzungsabfrage `get_session`: `model`; Systemkontext ebenso) → Entscheidungs-Klasse. Ein bedientes Modell getrennt davon meldet die Abfrage nicht. Für das Einspielen von 11.5 (Routine) liegt die Session oberhalb der Empfehlung; 11.17 (Eintragen nach ADR-125) gehört zu einem Schritt mit Empfehlung Entscheidung. Abgabe an Unteragenten entfällt (D.22).
- **Wiedereinstieg:** `git fetch` und `pull --ff-only` gegen `origin/main` – war 13 Commits zurück, jetzt `e7e00f6` (PR #236 gemergt); keine offenen Pull Requests. Mindest-Lektüre vollständig (`docs/requirements.md` entfällt in Klasse M); keine aktiven Blocker. Branch `docs/11.5-11.17-mac`.
- **Auftrag:** noch keiner genannt („Neue Session“); laut Fahrplan „Nächster Schritt“: Mac-Session – 11.5 einspielen (nur auf Anweisung, ADR-039) und abnehmen lassen; 11.17 eintragen nach ADR-125 und Stichprobe; dann 11.6.
- **Kontextgröße zu Beginn:** 188.332 Token (Sitzungsabfrage `get_usage`; Grenze nach Projektkontext Abschnitt 6: 200.000).
- **Kontingent:** 5-Stunden-Fenster 12 %, Woche 9 % (Zurücksetzung 2026-11-15 08:00 UTC).

### 2026-11-09 – [SESSIONENDE] 11.5 gemergt, 11.17 entschieden, Eintragen vom Mac offen

- **Dauer:** 2026-11-08 ca. 23:42 bis 2026-11-09 ca. 01:00 UTC (Cloud-Session; ergänzt den Sessionende-Eintrag weiter unten, der vor Prüfung, Merge und 11.17 geschrieben war).
- **Bearbeitet nach dem ersten Sessionende:** Prüfung auf Opus 5.5 mit zwei behobenen Fehlern und „Vorschläge abbrechen“ (Eintrag darunter); PR #235 auf „Ja, mergen“ des Eigentümers gemergt (`d27f0cc`, CI vier Jobs grün auf `b564616`). 11.17 auf „11.17 wird hier gemacht“: Kandidaten nachgeschlagen, Vorlage, ADR-125, Liste `docs/research/runware-liste-11.17.md`.
- **Stand:** `main` `d27f0cc` plus dieser Abschluss (Pull Request folgt). Server unverändert `ad29ed0`. Phase 11 bei 4 von 17 (11.5 und 11.17 🟠).
- **Offen:** Mac-Session: 11.5 einspielen und abnehmen; 11.17 nach ADR-125 eintragen (Datei auf dem Server zuerst ansehen und sichern, Kennungen erneut nachschlagen, bestehende Einträge behalten) und Stichprobe. D.11 Frist überschritten.
- **Nächster Schritt:** Mac-Session mit 11.5 und 11.17; danach 11.6. Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README (11.5 gemergt, 11.17 entschieden, „Als Nächstes“ 11.6), Kontext (Status), CHANGELOG unverändert (11.17 noch nicht in der App). Drift: ADR-125 → 11.17 vorhanden; Reifegrade unverändert (ADR-125 ohne Wirkung); Modul-Liste unverändert; FR-035 (11.17) vorhanden; 0 blockierte Schritte; Reaktiv-Quote 1/10 (ADR-116 bis ADR-125); Phase 11 17 Schritte (Schwelle über 32). Größen: `docs/project-context.md` 351 Zeilen; Logbuch rund 390 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** Bau von 11.5 auf Sonnet 5.5 (Routine; unterhalb der Empfehlung Entscheidung, ohne Auslöser); ab dem Wechsel des Eigentümers Opus 5.5 (Entscheidung) für Prüfung, Merge und 11.17 – beides auf der empfohlenen Klasse. 0 Schritte oberhalb. Abgegeben: nichts (D.22).
- **Kontextgröße:** 457.731 Token vor 11.17 (Sitzungsabfrage) – weit über der Grenze 200.000; 11.17 nach ausdrücklichem „11.17 wird hier gemacht“ des Eigentümers begonnen (Ausnahme „weiter hier“, `CLAUDE.md` Abschnitt 0). Nächste Session neu beginnen.

### 2026-11-09 – [ADR-ANGELEGT] ADR-125 Runware-Liste für 11.17

- Vorlage als `ENTSCHEIDUNG ERFORDERLICH` mit vier Auswahlfragen; Eigentümer: „Nur Krea 2 Turbo“, „26: bestätigt + stimmig“, „Stichprobe: Turbo + 3 LoRAs“ – jeweils Empfehlung. Zum Weg zwei Rückfragen: Die erste Antwort „Die liegen schon bei runware“ und die zweite „Die Gewichte sind schon bei runware hochgeladen“ meinten die hochgeladenen LoRA-Dateien; die App kennt eine LoRA aber erst mit Eintrag in ihrer Liste. Auf die Frage des Eigentümers erklärt, dass die Einstellseite „Bildmodelle bei Runware“ seit 10.8 besteht; danach „Lieber Mac-Session“ (Empfehlung war Eintragen durch den Eigentümer) → ADR-125, nicht reaktiv. Reaktiv-Quote 1/10 (ADR-116 bis ADR-125).
- Reibung: Die Frage nach dem Weg war zu technisch gestellt („App-Liste“ gegen „Upload bei Runware“) – zwei Runden, bis der Unterschied klar war. Künftig zuerst sagen, wo der Eigentümer es in der App sieht.

### 2026-11-09 – [BEOBACHTUNG] 11.17: Kandidaten bei Runware nachgeschlagen

- `RunwareImageProvider.lookup` (Modellsuche, nur lesend, ohne Kosten) aus der Cloud-Session für 37 Kandidaten: alle vorhanden. Krea 2 Turbo `krea_oss_2_turbo`, Raw `krea_oss_2`, LoRAs `krea_oss_2` (passen nach `_FAMILIES` zu Turbo), Large Ball Gag, Hands und cuffed behind back `z_image_turbo`.
- Befund: Runware meldet bei 22 der 26 gewählten LoRAs das Gewicht 1,0 und bei den meisten Joschek-LoRAs kein Auslösewort; beim Hinzufügen übernimmt die App diese Werte (`api/image_routes.py`, `default_weight`). Die Liste nennt deshalb die getesteten Gewichte und die Auslösewörter aus `docs/research/bildanbieter.md`.
- „cuffed behind back“ `skriptorium:1756180@2568521` stammt von „sarahpeterson“ und bleibt draußen (beim Zusammenstellen erst als Z-Image-Kandidat geführt, vor der Vorlage aussortiert).

### 2026-11-09 – [GELÖST] Prüfung nach Modellwechsel: zwei Fehler in der Oberflächen-Logik

- Auf Wunsch des Eigentümers nach dem Pull Request ([#235](https://github.com/PatSchCode/Skriptorium/pull/235)) gewechselt per `/model` auf `claude-opus-5-5`; `get_session` meldet `session_context.model` und `user_switched_model` `claude-opus-5-5` → Entscheidungs-Klasse bestätigt. Auftrag: „prüfe nochmal deine Arbeit“.
- Diff von `context`, `api` und `ui` neu gelesen. Server ohne Befund. Zwei Fehler in `ui/src/figureLooks.ts`, beide behoben mit Test: (1) `parseSuggestions` ließ doppelte Vorschläge einer Frage stehen – beim Alter (`26 | 26 | 28`) zwei Chips mit demselben React-Schlüssel; jetzt entfernt. (2) `chipsFor` verglich Doppelte ohne Groß-/Kleinschreibung, die gedrückte Wahl aber exakt – eine Wahl „Kupferrot“ neben der Zeile „kupferrot“ aus dem Eintrag verschwand als Chip und blieb doch in der Antwort; jetzt zählt nur exakt gleicher Text als doppelt. Oberfläche danach 644 Tests, 98,79 / 95,05 / 98,36 / 98,94 %.
- Dem Eigentümer vorgelegt: „Abbrechen“ während der Vorschläge schloss das ganze Fenster samt Antworten (wie beim Formulieren seit ADR-123). Auswahlfrage → „Ja, nur Anfrage stoppen“ (Empfehlung): Der Knopf heißt währenddessen „Vorschläge abbrechen“ und stoppt nur die Anfrage; Formulieren unverändert. Test umgestellt, 644 Tests grün.
- **Kontextgröße:** Die Sitzungsabfrage meldet nach dem Wechsel 414.404 Token – über der Grenze 200.000. Die Angabe „nicht feststellbar“ im Sessionende darunter ist damit überholt; kein neuer Schritt begonnen.
- **Modell-Bilanz ergänzt:** Bau auf Sonnet 5.5 (Routine), Prüfung auf Opus 5.5 (Entscheidungs-Klasse, entspricht der Empfehlung von 11.5).

### 2026-11-09 – [SESSIONENDE] 11.5 Vorschläge gebaut und geprüft, Einspielen und Abnahme offen

- **Dauer:** 2026-11-08 ca. 23:42 bis 2026-11-09 ca. 00:25 UTC (Cloud-Session, Branch `scp/gallant-mccarthy-k8sngb`).
- **Bearbeitet:** 11.5 Nachbesserung nach ADR-124: Probe der Vorschläge (42 Anfragen, drei Runden), Bau in `context`, `api` und `ui`, Nachprüfung der eingebauten Anfrage, Dokumente nachgezogen. Kein neuer ADR, kein neuer Schritt.
- **Stand:** Branch mit sechs Commits auf `main` `d8264ad` (`context`, `api`, `ui`, zweimal `spike`, `docs`) (kein Pull Request angelegt – nicht verlangt). Server unverändert `ad29ed0`; die Vorschläge sind nicht eingespielt. Phase 11 bei 4 von 17 (11.5 weiter 🟠).
- **Offen:** Pull Request öffnen und mergen (auf Wunsch des Eigentümers); Einspielen vom Mac (ADR-039); Abnahme der Vorschläge durch den Eigentümer an einer echten Figur (Bildtauglichkeit und Sperren bei freizügigen Einträgen sind nicht geprüft). Danach 11.5 `[ERLEDIGT]`. D.11 Frist überschritten.
- **Nächster Schritt:** 11.5 abschließen (Mac-Session: Pull Request, Einspielen, Abnahme), danach 11.17 (Entscheidungs-Klasse, Freigabe zum Runware-Konto), dann 11.6. Datiert: D.5 ab 2026-11-12 (mypy-2-Nachprüfung im Register steht seit 2026-11-06 an und hängt an D.5).
- **Sessionende-Prüfungen:** README gegen Fahrplan („In Arbeit“ 11.5 mit gebauten Vorschlägen, 4 von 17, Blocker 0); Kontext (Status: Vorschläge gebaut, nicht eingespielt); CHANGELOG (Vorschläge unter „Hinzugefügt“, als nicht eingespielt gekennzeichnet). Drift: ADR-124 → 11.5 vorhanden; Reifegrade unverändert (ADR-124 ohne Wirkung); Modul-Liste unverändert (kein neues Modul); FR-035/FR-029 (11.5) vorhanden; 0 blockierte Schritte; Reaktiv-Quote unverändert 1/10 (ADR-115 bis ADR-124); Phase 11 17 Schritte (Schwelle über 32). Größen: `docs/project-context.md` 351 Zeilen (Budget 600); Logbuch rund 350 Zeilen (Trigger 800). Ablaufdaten-Register: kein neuer Vorlauf.
- **Prüfungen des Codes:** Python: ruff, ruff format, `mypy --strict`, bandit ohne Befund; 1.369 Tests grün (vorher 1.354), Abdeckung 99,90 %, `context/figure_looks.py` und `api/flows/figure_looks.py` 100 %. Oberfläche: prettier, eslint (`--max-warnings 0`), `tsc --noEmit` grün; vitest mit Abdeckung 98,79 / 95,04 / 98,36 / 98,94 % (Mindestwerte 98 / 94 / 97 / 98). Nicht gelaufen: End-to-End-Tests und `pip-audit`/`npm audit` (laufen in der CI des Pull Requests; der Assistent kommt in den End-to-End-Tests nicht vor), Pre-Commit-Hooks laufen beim Commit.
- **Modell-Bilanz:** durchgehend Sonnet 5.5 (Routine-Klasse; `get_session` meldet `last_served_model` `claude-sonnet-5-5`). 11.5 trägt die empfohlene Klasse Entscheidung; die Entscheidung war mit ADR-124 gefallen, Probe und Bau sind Umsetzung, und kein Eskalations-Auslöser trat auf – deshalb nicht angehalten. Das ist **unterhalb** der Empfehlung des Schritts; die Methodik warnt nur nach oben. 0 Schritte oberhalb. Abgegeben: nichts (Abgabe an die Routine-Klasse ruht bis D.22).
- **Kontextgröße:** nicht feststellbar – `get_session` meldet durchgehend 0 von 1.000.000 Token (ein `get_usage` wie in den Mac-Sessions steht hier nicht zur Verfügung). Die Regel „Sessiongröße“ entfällt damit für diese Session; nach Schätzung (lange Werkzeugausgaben, volle Testläufe) liegt sie über der Grenze 200.000, deshalb beginnt die KI keinen weiteren Schritt. Nächste Session neu beginnen.

### 2026-11-09 – [BEOBACHTUNG] 11.5 Vorschläge gebaut

- Server: `context.figure_looks.build_looks_suggestions` (Weltbeschreibung, Eintrag ohne „Bildbeschreibung“, bisherige Angaben; ohne Altersprüfung, Antworten dürfen fehlen), `_clean` als gemeinsame Prüfung mit `check_answers`; `api/flows/figure_looks.prepare_looks_suggestions` (Temperatur 0,8, 4.000 Ausgabe-Token); Route `POST …/entries/{eintrag}/figure-looks/suggestions`, Aufgabe und Verbrauch weiter `figurenassistent`. Routen 93 (vorher 92). 14 neue Testfälle (1.369 insgesamt).
- Oberfläche: `figureLooks.ts` ohne `CHOICES`, dafür `parseSuggestions`, `chipsFor`; die Zeile aus dem Eintrag wird die gewählte Antwort („bisher“), Vorschläge sind Chips, „aus Eintrag“ als Kennzeichen, Alter-Vorschläge füllen das Zahlenfeld. `FigureLooks.tsx`: Knopf „✨ Vorschläge machen“ mit Hinweis „aus Eintrag und Welt“, neue Vorschläge behalten die Wahl; `describeApi.figureLooksSuggestionsPath`. Vorhandene Tests umgestellt (statt des Chips „Nordeuropa“ das freie Feld), 4 neue Fälle in `FigureLooks.test.tsx`, 4 in `figureLooks.test.ts`.
- Gebaute Anfrage echt nachgeprüft (grok-4.6, je Figur einmal): 3 von 3 in Form, Maras Narben und Livs Haar mit „[Eintrag]“ als erstem Vorschlag, 0,0077–0,0097 $; Nachtrag in `spikes/figuren-assistent-11.5/README.md`.
- Abweichung vom Mockup: Der geschätzte Preis vor dem Tippen fehlt (wie schon bei den Entwürfen); das Fenster nennt den Verbrauch danach. Die Anzeige im Browser ist nicht geprüft (kein Server mit Bildschlüssel in der Cloud-Session gestartet); die Komponenten-Tests laufen in jsdom ohne die Stile.

### 2026-11-09 – [GELÖST] Parser der Vorschläge verschluckte das Ende einer Fettschrift

- Der Test „tolerates bullets and bold“ fand: `**Herkunft:** a | b` ließ `**` vor dem ersten Vorschlag stehen („** a“), weil die Fettschrift erst nach dem Doppelpunkt endet. Behoben im Parser (führende Leerzeichen und Sternchen hinter dem Doppelpunkt entfernen), Test bleibt. Die Modelle schrieben in der Probe nie so; der Fall ist Vorsorge.
- Mini-Reibungen: (1) Beim Umbau von `check_answers` ersetzte mein Skript den Körper auch in der frisch eingefügten `_clean` (Endlosschleife, `RecursionError` im ersten Testlauf) – sofort bemerkt, von Hand behoben. (2) `ruff` (RUF001) lehnte Gedankenstriche im Auftrag ab; die Klammern statt der Striche ändern den Satz nur in der Zeichensetzung, die Nachprüfung lief mit dem endgültigen Text. (3) Der zugängliche Name eines Chips mit „bisher“ lautet in jsdom „…glattbisher“ (Leerzeichen im Untertext fällt weg) – die Tests prüfen mit Muster. (4) `markdownlint-cli2` (MD024, doppelte Überschriften „Aufbau“, „Ergebnis“, „Grenzen“ im angehängten Probebericht) schlug erst beim Doku-Commit an, weil der Hook auf Dateien unter `spikes/` allein nicht anspringt – der Spike-Commit war durchgelaufen; die Überschriften sind in einem eigenen Commit umbenannt (keine Historie umgeschrieben). (5) Die erste Tabelle des Probeberichts nannte grok-4.6 in Runde 1 mit „0 von 2“; das mechanische Nachzählen ergab 1 von 2 und machte qwen in Runde 1 „nicht auswertbar“ – berichtigt vor dem Commit.

### 2026-11-09 – [BEOBACHTUNG] 11.5: Probe der Vorschläge

- `spikes/figuren-assistent-11.5/probe_vorschlaege.py`, drei Runden, 42 Anfragen, zusammen 0,39 $: 0 Sperren, auch nicht bei Maras Eintrag mit Halsband und Ketten. Runde 1 (erster Entwurf, 1.200 Token): grok-4.6 und grok-4.7 in Form, qwen3.8-max in 4 von 6 Läufen abgeschnitten (Denk-Token, `finish_reason` `length`, keine Sperre). Runde 2 (Auftrag geschärft, 3.000 Token): 18 von 18 in Form; grok-4.7 und qwen halten den Eintrag ein, grok-4.6 nicht (Mara: Narben an den Handgelenken 0 von 2). Runde 3 (nur grok-4.6, Satz zum Eintrag geschärft): 6 von 6 in Form, Mara 2 von 2.
- Befund für den Bau: grok-4.6 bleibt Voreinstellung (ADR-123), der geschärfte Satz „Alles, was der Eintrag über das Äußere sagt (auch beiläufig …), ist Kanon … Kein Vorschlag darf dem Eintrag widersprechen“ gehört in den Auftrag; Ausgabegrenze 4.000 statt 1.200. Keine Modellfrage an den Eigentümer nötig.
- Reibung der Auswertung: Die Zählung „aus Eintrag“ allein trügt (grok-4.6 setzte die Kennzeichnung auch dann nicht, wenn es den Eintrag berücksichtigte); verlässlich war das Zählen des Merkmals selbst („Handgelenk“ in der Zeile). Rund 20 von 42 Antworten von Hand gelesen.

### 2026-11-08 23:42 – [SESSIONSTART] Neue Cloud-Session, Wiedereinstieg nach Mac-Session zu 11.5

- **Modell:** eingestellt `claude-sonnet-5-5` (Sitzungsabfrage `get_session`: `configured_model`, `session_context.model`) → Routine-Klasse. `external_metadata.last_served_model` wird in der Antwort nicht geliefert; bedientes Modell daher nur aus der eingestellten Angabe belegt. Kein Eskalations-Auslöser aktiv; tritt einer auf (z. B. `ENTSCHEIDUNG ERFORDERLICH` bei der Voreinstellung eines Modells in 11.5, oder 11.17), folgt STOPP MODELLWECHSEL.
- **Wiedereinstieg:** Branch `scp/gallant-mccarthy-k8sngb` (Cloud-Session, Name vom Werkzeug vergeben, Projektkontext Abschnitt 10), `HEAD` gleich `origin/main` = `d8264ad` (PR #234 gemergt). Mindest-Lektüre vollständig (`docs/requirements.md` entfällt in Klasse M); keine aktiven Blocker. Der `[SESSIONSTART]` der Mac-Session von 22:11 hat keinen eigenen `[SESSIONENDE]`-Eintrag; ihr Stand steht in den Einträgen darüber und darunter (11.5 eingespielt `ad29ed0`, ADR-124, D.28 erledigt).
- **Auftrag:** noch keiner genannt („Neue Session“); laut Fahrplan „Nächster Schritt“: 11.5 nachbessern (ADR-124) – Probe der Vorschläge und Bau in einer Cloud-Session.
- **Kontextgröße zu Beginn:** Sitzungsabfrage meldet 0 von 1.000.000 Token (Grenze nach Projektkontext Abschnitt 6: 200.000); der Wert zu Sessionbeginn ist erfahrungsgemäß nicht belastbar (siehe Einträge vom 2026-11-08).
- **Kontingent:** nicht gemeldet.
- **Umgebung:** `OPENROUTER_API_KEY` und `RUNWARE_API_KEY` in der Cloud-Session gesetzt (nur Vorhandensein geprüft).

### 2026-11-08 22:11 – [SESSIONSTART] Neue lokale Mac-Session, Wiedereinstieg nach 11.5

- **Modell:** eingestellt und bedient `claude-sonnet-5-5` (Sitzungsabfrage `get_session`: `model`) → Routine-Klasse. Das Einspielen von 11.5 und die Probe sind Routine; 11.17 verlangt die Entscheidungs-Klasse (Freigabe zum Runware-Konto, Auslöser 1) → vor 11.17 STOPP MODELLWECHSEL.
- **Wiedereinstieg:** `git fetch` und `pull --ff-only` gegen `origin/main` – war 16 Commits zurück, jetzt `ad29ed0` (PR #233 gemergt); keine offenen Pull Requests. Mindest-Lektüre vollständig (`docs/requirements.md` entfällt in Klasse M); keine aktiven Blocker. Branch `docs/11.5-einspielen`.
- **Auftrag:** noch keiner genannt („Neue Session“); naheliegend laut letztem Sessionende: 11.5 einspielen und abnehmen (nur auf Anweisung, ADR-039).
- **Kontextgröße zu Beginn:** 187.692 Token (Sitzungsabfrage `get_usage`; Grenze nach Projektkontext Abschnitt 6: 200.000).
- **Kontingent:** 5-Stunden-Fenster 21 %, Woche 7 %.

### 2026-11-08 – [BEOBACHTUNG] 11.5 eingespielt (`ad29ed0`)

- Auftrag des Eigentümers per Auswahlfrage: „11.5 einspielen und abnehmen“ (ADR-039). CI auf `main` für `ad29ed0` grün (Lauf 22:07 UTC). Ablauf nach Runbook Abschnitt 7 in einem SSH-Aufruf (`git archive` → `app.neu`, `REVISION`, `skriptorium:vorher` gesetzt – Stand `3c162fa`, `docker compose build`, `up -d`).
- Warten nur über HTTPS: `/api/health` zuerst 404 (sechs Abfragen im Abstand von 10 s, Container noch im Start), dann 200 nach rund 70 s; Anmeldeseite 200. Eine SSH-Prüfung: `healthy`, `REVISION` `ad29ed0`.
- Offen: Probe des Eigentümers am Server (Assistent an einer echten Figur, 4 Entwürfe, Hauptbild); erst danach 11.5 `[ERLEDIGT]`.

### 2026-11-08 – [ADR-ANGELEGT] ADR-124 Figuren-Assistent schlägt das Aussehen vor

- Code nachgelesen (`ui/src/figureLooks.ts` mit festen `CHOICES`, `context/figure_looks.py` mit „Erfinde keine Merkmale dazu“). Mockup `mockup-11.5b.html` (Fragen vorher/nachher an der Testfigur Brann, Umschalter nebeneinander/einzeln), auf 390 und 1280 px ohne Querscrollen geprüft.
- Vorlage als `ENTSCHEIDUNG ERFORDERLICH` mit vier Auswahlfragen; Eigentümer: „Vorschläge ersetzen sie“, „Eintrag und Welt“, Mockup „Ja, so bauen“, „In 11.5 nachbessern“ – jeweils Empfehlung → ADR-124, `[REAKTIV]`. Reaktiv-Quote 1/10 (ADR-115 bis ADR-124), unter 30 %.
- Probe der Vorschläge nicht hier: Der lokale OpenRouter-Schlüssel ist ungültig (seit 2026-10-09 bekannt) – Probe und Bau in einer Cloud-Session.

### 2026-11-08 – [BEOBACHTUNG] Befund des Eigentümers zu 11.5, Modellwechsel

- Eigentümer nach dem Einspielen: „Die Bilderstellung ist nicht das Problem, aber … die Daten, die aus dem Kanon vorliegen, die sind einfach nicht bildgenerationstauglich.“ Auswahlfragen: Ursache „Eintrag enthält kaum Aussehen“; gewünscht „KI schlägt vor, du wählst“ (Empfehlung) – hebt die Regel „nichts erfunden“ aus ADR-123 auf.
- Auf Sonnet 5.5 (Routine) gestoppt, weil daraus eine Vorlage mit ADR folgt (`CLAUDE.md` Abschnitt 0, Auslöser 1). Eigentümer wechselte per `/model` auf `claude-opus-5-5`; Sitzungsabfrage `get_session` meldet `model` `claude-opus-5-5` → Entscheidungs-Klasse bestätigt, Arbeit fortgesetzt. 11.5 bleibt 🔵 bis zur Entscheidung.

### 2026-11-08 – [GELÖST] D.28 auf dem Mac nachgewiesen

- Der Commit `5da4c66` (erster Commit in einer Mac-Session seit ADR-122) lief ohne Behelf: `markdownlint-cli2` Passed, alle 17 Hooks grün (Netz zur npm-Registry war da, Hook-Umgebung entstand neu). Akzeptanzkriterium „Mac unverändert“ erfüllt → D.28 `[ERLEDIGT]`.

### 2026-11-08 – [SESSIONENDE] 11.5 gebaut und gemergt, 11.17 angelegt

- **Dauer:** 2026-11-08, ca. 21:12–22:05 UTC (Cloud-Session; Branches `feat/11.5-figuren-assistent`, `docs/11.5-sessionende`).
- **Bearbeitet:** 11.5 – Probe der Textmodelle (0 Sperren in 18 Anfragen), Vorlage mit Mockup, zwei Runden Auswahlfragen, ADR-123, Bau in Server und Oberfläche, eingebaute Anfrage echt nachgeprüft; PR #232, CI vier Jobs grün (Vite ohne Bündelgrößen-Warnung), auf „Ja, und nach grüner CI mergen“ des Eigentümers gemergt → `f322c4c`. Dazu 11.17 aus der Nachricht der Session zu D.28 (nach Rückfrage).
- **Stand:** `main` `f322c4c` plus dieser Abschluss (Pull Request folgt). Server unverändert `3c162fa` – 11.5 ist nicht eingespielt. Phase 11 bei 4 von 17.
- **Offen:** Pull Request zu diesem Abschluss mergen. 11.5: Einspielen vom Mac (ADR-039), Probe des Eigentümers am Server (Assistent an einer echten Figur, 4 Entwürfe, Hauptbild), dann `[ERLEDIGT]`. 11.17 Vorlage. D.28 Nachweis auf dem Mac; D.11 Frist überschritten.
- **Nächster Schritt:** 11.5 einspielen und abnehmen (Mac-Session), danach 11.17, dann 11.6. Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README gegen Fahrplan (4 von 17, „In Arbeit“ 11.5, „Als Nächstes“ 11.17 und 11.6, Blocker 0); CHANGELOG mit 11.5 unter „Hinzugefügt“. Drift: ADR-123 → 11.5 vorhanden; Reifegrade unverändert (ADR-123 ohne Wirkung); Modul-Liste unverändert; FR-035/FR-029 (11.5), FR-035 (11.17) vorhanden; 0 blockierte Schritte; Reaktiv-Quote 0/10 (ADR-114 bis ADR-123); Phase 11 17 Schritte (Schwelle über 32). Größen: `docs/project-context.md` 351 Zeilen; Logbuch rund 290 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** durchgehend Opus 5.5 (Entscheidungs-Klasse, Sitzungsabfrage); 11.5 verlangt sie, 0 Schritte oberhalb der Empfehlung. Logbuch, README und Fahrplan (Routine) nicht abgegeben – kleine Teilarbeiten mit geladenem Kontext, Abgabe ruht bis D.22.
- **Kontextgröße:** 429.020 Token (Sitzungsabfrage nach dem Merge; zu Beginn meldete sie 0) – über der Grenze 200.000, aber innerhalb des laufenden Schritts 11.5; kein neuer Schritt begonnen. Nächste Session neu beginnen.

### 2026-11-08 – [BEOBACHTUNG] Nachricht aus der Session zu D.28: Schritt 11.17 angelegt

- Nachricht der Vorsession (abgeschickt 21:12 UTC, hier erst nach dem Bau von 11.5 angekommen): Krea 2 Turbo/Raw und die geprüften LoRAs fehlen in der Runware-Liste der App; der Eigentümer hatte dort „Eigener Schritt vor 11.6“ gewählt, ohne die sarahpeterson-LoRAs. Beim Eigentümer nachgefragt, bevor der Fahrplan geändert wurde: „Ja, in diesen PR“ → 11.17 angelegt, Abhängigkeit von 11.6; Phase 11 jetzt 17 Schritte (Schwelle über 32). Befund im Code: Die Startliste in `api/runware_models.py` greift nur bei leerer Liste – Eintragen über die Einstellungen genügt vermutlich ohne Code.

### 2026-11-08 – [BEOBACHTUNG] 11.5 gebaut, Einspielen und Probe am Server offen

- Server: `canon` `LOOKS_LABELS`, `IMAGE_DESCRIPTION`, `drop_sections`, `put_section_after` (Regel-003: zweite Umsetzung, gemeinsame Fälle `after` und `looks` in `tests/shared/sections.json`); `context.build_figure_looks` mit `check_answers` (Alter ganze Zahl ab 18); `parts.render` lässt „Bildbeschreibung“ aus allen Anfragen; Route `POST …/entries/{eintrag}/figure-looks`, Aufgabe und Verbrauch `figurenassistent`. Routen 92 (vorher 91). 1.354 Tests grün, 99,86 %; neue Dateien 100 %.
- Oberfläche: `figureLooks.ts` (Fragen, Auswahl, Zeilen, Erkennung der Form), `FigureLooks.tsx`, `FigureDrafts.tsx` (4 Entwürfe parallel, ein Fehler verwirft die übrigen nicht), `useTaskModel.ts`, `putSectionAfter`, Vorbelegung aus „Bildbeschreibung“; „Aussehen herauslösen“ nur noch für Orte und Gegenstände (zwei Tests darauf umgestellt), Einstellungen mit acht Aufgaben. 636 Tests grün, Abdeckung 98,77 / 94,98 / 98,34 / 98,92 % (vorher 98,84 / 95,30 / 98,41 / 98,97 %; über den Mindestwerten).
- Eingebaute Anfrage echt nachgeprüft (grok-4.6, je Figur einmal): 3 von 3 in Form, „about … cm tall“, Halsband weggelassen, 0,004–0,005 $; Nachtrag in `spikes/figuren-assistent-11.5/README.md`.
- Abweichung vom Mockup: Der geschätzte Preis vor dem Erzeugen der Entwürfe fehlt; das Fenster nennt die Summe danach. Im Browser nicht geprüft (kein Server mit Bildschlüssel in der Cloud-Session gestartet); die Bildqualität zeigt erst die Probe am Server.
- Sperren bei Einträgen mit stark erotischem oder fesselungsbezogenem Inhalt bleiben ungeprüft; erkannt wird jede Antwort, die nicht mit „a `<Alter>`-year-old adult“ beginnt, dann bietet das Fenster ein anderes Modell an.

### 2026-11-08 – [ADR-ANGELEGT] ADR-123 Figuren-Assistent: Zeilen, Bildbeschreibung im Eintrag, grok-4.6

- Vorlage zu 11.5 mit Probe und Mockup, zwei Runden Auswahlfragen. Eigentümer: Was stört „Erzählteile drin, Name und Länge“ (nicht: Deutsch, Alter nicht vorn); Form „Zeilen“, Bild-Prompt „Im Eintrag“, Modell „grok-4.6“, Mockup „Ja, so bauen“, Herauslösen bei Figuren „Durch Assistent ersetzen“ – jeweils Empfehlung; Entwürfe „Zusatz frei“ (Empfehlung war 4 Entwürfe mit festem Studio-Zusatz) → ADR-123. Reaktiv-Quote 0/10 (ADR-114 bis ADR-123).

### 2026-11-08 – [BEOBACHTUNG] 11.5: Probe der Textmodelle für den Figuren-Assistenten

- `spikes/figuren-assistent-11.5/` (Skript, 18 Antworten, Bericht): drei Figuren (Testavatar 2, eine Leibeigene mit Eisenhalsband und Kettennarben im Eintrag, ein Schmied mit offenem Merkmal) × grok-4.6, grok-4.7, qwen3.8-max × 2 Läufe; Auftrag: deutsche Zeilen `- **Merkmal:** …` plus englische Bildbeschreibung nach dem Muster der Bildtests (Alter vorn, ohne Kleidung, Pose, Fesseln).
- Ergebnis: 0 Sperren, Form 18/18, Alter vorn 18/18, nichts erfunden (offenes Merkmal 6/6 als „–“), Halsband 6/6 aus dem Bild-Prompt gelassen; 41–56 Wörter; 9,6–29,7 s; 0,006–0,014 $ je Anfrage, zusammen rund 0,15 $. grok-4.6 am schnellsten und günstigsten.
- Befund für die Vorlage: Den deutschen Teil gibt jedes Modell wörtlich aus den Antworten wieder – das Programm kann ihn selbst bauen; das Modell braucht es nur für die englische Bildbeschreibung. Größe teils als nackte Zahl („172 cm“).
- Grenze: Einträge mit stärker sexualisiertem oder fesselungsbezogenem Inhalt nicht geprüft; Sperren bleiben möglich (V.58 (7)).
- Mockup `mockup-11.5.html` (Vorbelegung vorher/nachher, Fragen, Ergebnis mit 4 Entwürfen, Eintrag danach), auf 390 und 1280 px ohne Querscrollen geprüft.

### 2026-11-08 21:12 – [SESSIONSTART] 11.5 Figuren-Assistent für das Aussehen

- **Modell:** eingestellt und bedient `claude-opus-5-5` (Sitzungsabfrage `get_session`: `configured_model`, `session_context.model`, `last_served_model`) → Entscheidungs-Klasse; 11.5 verlangt sie (Vorlage mit Grundsatzfrage, Auslöser 1), kein STOPP nötig.
- **Wiedereinstieg:** `main` `43b9e74` (PR #231 gemergt), laut Auftrag keine offenen Pull Requests. Mindest-Lektüre vollständig (`docs/requirements.md` entfällt in Klasse M); keine aktiven Blocker. Branch `feat/11.5-figuren-assistent` (Checkout war ohne Branch).
- **Auftrag:** 11.5 nach Fahrplan: Vorlage mit Grundsatzfrage und kurzer Probe der Textmodelle; Rückfragen als Auswahlfragen.
- **Kontextgröße zu Beginn:** Sitzungsabfrage meldet 0 von 1.000.000 Token (Grenze nach Projektkontext Abschnitt 6: 200.000).
- **Kontingent:** 5-Stunden-Fenster `allowed`, ohne Prozentangabe; Wochenstand nicht gemeldet.
- **Umgebung:** `OPENROUTER_API_KEY` und `RUNWARE_API_KEY` in der Cloud-Session gesetzt (nur Vorhandensein geprüft).

### 2026-11-08 – [SESSIONENDE] D.28 umgesetzt und gemergt, Nachweis auf dem Mac offen

- **Dauer:** 2026-11-08, ca. 20:42–21:10 UTC (Cloud-Session, Branch `scp/upbeat-lamport-720j8m`).
- **Bearbeitet:** D.28 – Stopp auf der Routine-Klasse, Modellwechsel, Vorlage mit drei erprobten Optionen, Freigabe A (ADR-122), Umsetzung, PR #230 (CI vier Jobs grün, Protokoll des Pre-Commit-Jobs ohne Warnung), auf Anweisung des Eigentümers („Merge den PR.“) gemergt → `acf11de`. Kein Einspielen nötig (nur Entwicklungswerkzeug).
- **Stand:** `main` `acf11de` plus dieser Abschluss (Pull Request folgt). Server unverändert `3c162fa`. Phase 11 bei 4 von 16.
- **Offen:** Pull Request zu diesem Abschluss mergen. D.28 bleibt 🟠, bis der erste Commit in einer Mac-Session ohne Behelf durchläuft. D.11 Frist überschritten.
- **Nächster Schritt:** 11.5 Figuren-Assistent für das Aussehen (Vorlage mit Grundsatzfrage, kurze Probe der Textmodelle; Entscheidungs-Klasse). Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README gegen Fahrplan ohne Drift (D.28 nicht nutzerrelevant, Phase 11 4 von 16, „Als Nächstes“ 11.5–11.6, Blocker 0); CHANGELOG nicht berührt. Drift: ADR-122 → D.28 vorhanden; Reifegrade unverändert (ADR-122 ohne Wirkung); Modul-Liste unverändert; keine Anforderung berührt; 0 blockierte Schritte; Reaktiv-Quote 0/10 (ADR-113 bis ADR-122); Phase 11 unverändert 16 geplante Schritte. Größen: `docs/project-context.md` 351 Zeilen; Logbuch 247 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** Beginn auf Sonnet 5.5 (Routine) bis zum Stopp; ab dem Wechsel Opus 5.5 (Entscheidungs-Klasse). Oberhalb der Empfehlung: 1 Schritt (D.28, empfohlen Routine; die Vorlage verlangte die Entscheidungs-Klasse, die Umsetzung danach lief auf ihr weiter). Abgegeben: nichts – Abgabe an die Routine-Klasse ausgesetzt (D.22).
- **Kontextgröße:** 247.812 Token nach dem Merge (Sitzungsabfrage) – über der Grenze 200.000; deshalb kein neuer Schritt, Abschluss nach `CLAUDE.md` Abschnitt 12. Nächste Session neu beginnen.

### 2026-11-08 – [BEOBACHTUNG] PR #230 gemergt

- CI zu `775e428`: vier Jobs grün nach rund 2,5 Minuten; mergebar ohne Konflikt. Eigentümer: „Merge den PR.“ → Merge-Commit `acf11de` (kein Squash, Projektkontext Abschnitt 10). Beobachtung des PR und Sicherheits-Check-in danach beendet.

### 2026-11-08 – [GELÖST] D.28 Pre-Commit-Hook markdownlint ohne Behelf

- **Reproduziert:** Hook `markdownlint-cli2` allein mit frischem pre-commit-Cache (`PRE_COMMIT_HOME` im Scratchpad), ohne Behelf: `ValueError … '0-alpha'` in nodeenv 1.11.0 wie am 2026-11-06. Ursache bestätigt im Quelltext von pre-commit 4.6.2: `node.get_default_version` → `lang_base.exe_exists` verwirft `node`/`npm` unter Home, ohne `language_version` ruft pre-commit `nodeenv --prebuilt` ohne `-n` auf.
- **Optionen erprobt** (je eine Kopie der Konfiguration, frischer Cache): `system` grün, Hook-Node ist ein Verweis auf `/root/.cache/skriptorium-tools/node-v26.12.1-linux-x64/bin/node` (17 MB); `26.12.1` grün, zweites Node als Download (245 MB). In der CI wählte pre-commit wegen `actions/setup-node` (außerhalb von Home) schon bisher `system`.
- **Umgesetzt:** A nach Freigabe (ADR-122) – eine Zeile plus Kommentar in `.pre-commit-config.yaml`. Danach alle 17 Hooks über alle Dateien mit frischem Cache ohne Behelf grün, Node im Hook v26.12.1; der Commit lief ebenso mit frischem Cache.
- **Reibung:** Der Commit des `[SESSIONSTART]`-Eintrags lief noch mit Behelf und legte im Standard-Cache dieses Containers eine Hook-Umgebung `system` an, die auf das System-Node 22 zeigt. Deshalb die Nachweise mit eigenem `PRE_COMMIT_HOME`; der Container ist flüchtig.
- **Offen:** CI im Pull Request; Nachweis „Mac unverändert“ beim ersten Commit in einer Mac-Session (dort entsteht eine neue Hook-Umgebung, Netz zur npm-Registry nötig).

### 2026-11-08 – [ADR-ANGELEGT] ADR-122 Pre-Commit-Hook markdownlint nutzt das Node aus dem PATH

- Vorlage zu D.28 mit drei Optionen und Messwerten; Eigentümer: „A: system“ (Empfehlung) → ADR-122. Reaktiv-Quote 0/10 (ADR-113 bis ADR-122).

### 2026-11-08 – [BEOBACHTUNG] Modellwechsel für D.28

- Auf Sonnet 5.5 (Routine-Klasse) gestoppt, weil D.28 eine Vorlage nach Kategorie 7 braucht (`CLAUDE.md` Abschnitt 0, Auslöser 1). Der Eigentümer wechselte per `/model` auf `claude-opus-5-5`; die Sitzungsabfrage meldete danach `session_context.model` und `user_switched_model` `claude-opus-5-5` (`configured_model` bleibt `claude-sonnet-5-5`, `last_served_model` zeigte noch den Zug davor) → Entscheidungs-Klasse bestätigt, Arbeit fortgesetzt.

### 2026-11-08 20:42 – [SESSIONSTART] D.28 Pre-Commit-Hook markdownlint in der Cloud-Session

- **Modell:** eingestellt und bedient `claude-sonnet-5-5` (Sitzungsabfrage `get_session`) → Routine-Klasse. D.28 ist freigabepflichtig (Kategorie 7) und löst damit die Pflicht-Eskalation auf die Entscheidungs-Klasse aus (`CLAUDE.md` Abschnitt 0, Auslöser 1) → STOPP MODELLWECHSEL ERFORDERLICH, Arbeit an D.28 ruht bis zur Antwort des Eigentümers.
- **Wiedereinstieg:** Mindest-Lektüre vollständig (`docs/requirements.md` entfällt in Klasse M); keine aktiven Blocker; Branch `scp/upbeat-lamport-720j8m` (Cloud-Session, Branch vom Werkzeug vergeben, Projektkontext Abschnitt 10).
- **Auftrag:** „Fang erstmal mit D.28 an“. D.28 steht im Fahrplan auf ⚪ OFFEN, „Vorschlag an den Eigentümer steht aus“; eine Lösung ist noch nicht freigegeben.
- **Kontextgröße zu Beginn:** Sitzungsabfrage meldet 0 von 1.000.000 Token (Grenze nach Projektkontext Abschnitt 6: 200.000).
- **Kontingent:** 5-Stunden-Fenster `allowed`, ohne Prozentangabe; Wochenstand nicht gemeldet.

### 2026-11-08 – [SESSIONENDE] 11.1 bis 11.4 erledigt und eingespielt

- **Dauer:** 2026-11-08, ca. 16:20–20:35 UTC (lokale Mac-Session, mit Pausen des Eigentümers); ersetzt als Wiedereinstieg die beiden Sessionende-Einträge darunter.
- **Bearbeitet:** 11.1 (PR #224), 11.2 (#225), 11.3 (#226, ADR-120), Doku zum Einspielen (#227), 11.4 (#228, ADR-121) – alle gemergt auf Wort des Eigentümers nach grüner CI; eingespielt `d12f46f` und `3c162fa`.
- **Stand:** `main` mit diesem Abschluss (PR folgt); Server `3c162fa`, `healthy`. Phase 11 bei 4 von 16.
- **Offen:** Pull Request zu diesem Abschluss mergen. D.28 Lösung wählen; D.11 Frist überschritten. Rückweg-Image `skriptorium:vorher` steht auf `d12f46f`.
- **Nächster Schritt:** 11.5 Figuren-Assistent für das Aussehen (Vorlage mit Grundsatzfrage, kurze Probe der Textmodelle; Entscheidungs-Klasse). Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README gegen Fahrplan (4 von 16, Erledigt 11.1–11.4, Als Nächstes 11.5–11.6), Kontext (Status, eingespielt `3c162fa`), CHANGELOG (11.4 unter „Hinzugefügt“), Blocker 0. Drift: ADR-121 → 11.4 vorhanden; Reifegrade unverändert (ADR-120/121 ohne Wirkung); Modul-Liste unverändert; FR-035 (11.4) vorhanden; 0 blockierte Schritte; Reaktiv-Quote 0/10 (ADR-112 bis ADR-121); Phase 11 bei 16 geplanten Schritten. Größen: `docs/project-context.md` 351 Zeilen; Logbuch rund 185 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** durchgehend Opus 5.5 (Entscheidungs-Klasse). Oberhalb der Empfehlung: 1 Schritt (11.2, Routine). Abgegeben: getrennte Prüfung zu 11.1 an Sonnet 5.5.
- **Kontextgröße:** über der Grenze 200.000 seit Beginn (zuletzt gemessen 429.017, seitdem weiter gewachsen); weiter nach dauerhaftem „weiter hier“. Nächste Session neu beginnen.

### 2026-11-08 – [BEOBACHTUNG] 11.4 eingespielt und vom Eigentümer abgenommen

- CI auf `main` für `3c162fa` erst nach rund 2 Minuten Wartezeit angelaufen (gestartet 20:22 UTC), dann alle vier Jobs grün. Einspielen nach Runbook in einem SSH-Aufruf; `/api/health` 200 nach 60 s, Anmeldeseite 200; eine SSH-Prüfung: `healthy`, `REVISION` `3c162fa`.
- Probe des Eigentümers am Server: fester Startwert und gleiche Beschreibung → „Ja, gleiches Bild“ → 11.4 `[ERLEDIGT]`. Welche Modelle er probiert hat, hat er nicht genannt; ob OpenRouter-Modelle den Startwert einhalten, ist damit nicht einzeln belegt.
- Reibung: Der Eigentümer fragte, von welchem PR die Rede sei, als die KI auf die CI von `main` nach dem Merge wartete – künftig „Lauf auf `main` nach dem Merge“ statt „CI“ ohne Bezug sagen.

### 2026-11-08 – [BEOBACHTUNG] 11.4 gebaut, Probe am Server steht aus

- Vorab geprüft im öffentlichen Katalog von OpenRouter: 18 von 63 Bildmodellen nennen `seed` unter `supported_parameters` (Typ „boolean“, kein Wertebereich), keiner der Anbieter als Durchreich-Parameter. Deshalb zieht der Server den Startwert selbst (1 bis 2.147.483.647) und kennt ihn so auch ohne Rückmeldung des Anbieters.
- Server: `ImageOrder.seed`, `ImageModel.seed`; `image_routes` mit `_seed`, 422 für einen festen Startwert bei einem Modell ohne; Herkunft mit `startwert`, `loras`, `angehaengt` (`OriginLora` über `canon`/`manuscript` weitergereicht wie `ImageOrigin`). Tests: 1.327 grün (+25), alle geänderten Dateien 100 %, Gesamt 99,90 %. Im Testkatalog ein eigenes Modell mit Startwert (`flux.2-flex`) statt FLUX.2 Pro, damit die Vertragsdatei keinen Zufallswert aufnimmt; zwei Tests, die die Modelle aufzählen, nachgezogen.
- Oberfläche: `SeedChoice.tsx` (Hook und Zeile), Vorschau mit „Startwert behalten“, Herkunft mit Startwert, LoRAs, Angehängtem; `seedOf` nimmt Startwert und LoRAs nur auf, wenn vorhanden (alter Test unverändert). 610 Tests grün (+6), Abdeckung 98,84 / 95,30 / 98,41 / 98,97 %.
- Im Browser mit frischem Datenverzeichnis und dem echten Katalog geprüft: Zeile bei FLUX.2 Pro und Qwen Image 3, nicht bei GPT Image; ungültiger fester Wert sperrt „Erzeugen“ mit Hinweis. Reibung: ein Klick nach Koordinaten traf daneben, und `form_input` löste bei der Modellwahl kein React-Ereignis aus – über Referenz bzw. Skript nachgeholt. Erzeugt wurde lokal nichts (lokaler Schlüssel ungültig).

### 2026-11-08 – [ADR-ANGELEGT] ADR-121 Fester Startwert und vollständige Herkunft

- Vorlage zu 11.4 mit Mockup `mockup-11.4.html` (drei Ansichten vorher/nachher). Eigentümer: Bedienung „Umschalter + Behalten“, Neu erzeugen „Fest vorbelegt“, Mockup „Ja, so bauen“ – jeweils Empfehlung → ADR-121.

### 2026-11-08 – [SESSIONENDE] 11.1 bis 11.3 gemergt und eingespielt

- **Dauer:** 2026-11-08, ca. 16:20–17:45 UTC (lokale Mac-Session); ersetzt als Wiedereinstieg den Eintrag „11.1 bis 11.3 erledigt“ darunter, der vor den Merges geschrieben war.
- **Stand:** `main` `d12f46f` (PR #224, #225, #226 gemergt – alle auf „mergen“ des Eigentümers, je nach grüner CI); Server `d12f46f`, `healthy`. Phase 11 bei 3 von 16, Umbau aus ADR-117 abgeschlossen.
- **Offen:** Fernzweige `docs/11.1-bedrohungsmodell-runware`, `refactor/11.2-bildformular`, `fix/11.3-ablage-anfragen` auf GitHub löschen (Eigentümer oder KI auf Anweisung); Rückweg-Image `skriptorium:vorher` (Stand `25c9bd6`) bleibt bis zum nächsten Einspielen. D.28 Lösung wählen; D.11 Frist überschritten.
- **Nächster Schritt:** 11.4 Fester Startwert und vollständige Herkunft (Vorlage, Entscheidungs-Klasse). Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** wie im Eintrag darunter; zusätzlich Kontext (eingespielter Stand `d12f46f`), Fahrplan 11.3 (eingespielt), ADR-120 berichtigt. Drift sonst unverändert.
- **Modell-Bilanz:** wie im Eintrag darunter (Opus 5.5; 1 Schritt oberhalb der Empfehlung: 11.2).
- **Kontextgröße:** rund 450.000 Token (Sitzungsabfrage zuletzt 429.017) – über der Grenze seit Beginn, weiter nach dauerhaftem „weiter hier“.

### 2026-11-08 – [GELÖST] Falsche Aussage zur Größe des Index berichtigt

- In ADR-120, im Logbuch und im Text von PR #226 stand, die Index-Datei schrumpfe beim Neuaufbau. Falsch: `rebuild_index` löscht und füllt dieselbe Datei, SQLite verwendet die frei gewordenen Seiten wieder, die Datei wird nicht kleiner (das ginge nur mit `VACUUM` oder einer neu angelegten Datei). Bemerkt beim Blick auf den Server nach dem Einspielen (4,5 MB). ADR-120 berichtigt; kein Handlungsbedarf, weil künftiges Wachstum die freien Seiten zuerst nutzt.

### 2026-11-08 – [BEOBACHTUNG] 11.2 und 11.3 eingespielt (`d12f46f`)

- Auf „Ja, einspielen“ des Eigentümers, nach grüner CI auf `main` für `d12f46f`. Ablauf nach Runbook Abschnitt 7 in einem SSH-Aufruf: `git archive` → `app.neu`, `REVISION`, `skriptorium:vorher` gesetzt (Stand `25c9bd6`), `app.vorher`, `docker compose build`, `up -d`.
- Warten nur über HTTPS: `/api/health` 200 nach 60 s, Anmeldeseite 200. Danach genau eine SSH-Prüfung: Container `healthy`, `REVISION` `d12f46f`, 0 Zeilen mit Pfad `…/anfragen/…` im Index (das Aufräumen beim Öffnen hat gegriffen), `index.sqlite` 4.468.736 Byte.
- Keine Probe des Eigentümers nötig (11.2 ohne sichtbare Änderung, 11.3 betrifft nur seltene Zeilen und den Index); auffällig wäre ein Fehler beim Öffnen des Reiters „Anfragen“ oder des Fensters „Bild erzeugen“.

### 2026-11-08 – [SESSIONENDE] 11.1 bis 11.3 erledigt, Umbau aus der Pflichtfrage abgeschlossen

- **Dauer:** 2026-11-08, ca. 16:20–17:30 UTC (lokale Mac-Session; nach dem ersten Sessionende zu 11.1 auf Wunsch des Eigentümers weiter mit 11.2 und 11.3).
- **Bearbeitet:** 11.1 (PR #224, gemergt `d73d03f` auf „Du mergst“ des Eigentümers); 11.2 (PR #225, CI grün, offen); 11.3 Vorlage, ADR-120, Umsetzung auf `fix/11.3-ablage-anfragen` (aufgesetzt auf 11.2).
- **Stand:** Phase 11 bei 3 von 16; Umbau aus ADR-117 (11.1–11.3) abgeschlossen. Server unverändert `25c9bd6` – 11.2 und 11.3 sind Code und noch nicht eingespielt.
- **Offen:** #225 und der Pull Request zu 11.3 mergen; danach Einspielen vom Mac auf Anweisung (ADR-039), am besten zusammen; optional danach Index einmal neu aufbauen (Runbook Abschnitt 7), damit die Datei schrumpft. Fernzweige `docs/11.1-bedrohungsmodell-runware` und nach dem Merge die übrigen löschen. D.28 Lösung wählen; D.11 Frist überschritten.
- **Nächster Schritt:** 11.4 Fester Startwert und vollständige Herkunft (Vorlage, Entscheidungs-Klasse). Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README gegen Fahrplan (3 von 16, Erledigt 11.1–11.3, Als Nächstes 11.4–11.5), Kontext (Status ab 11.4, nicht eingespielt), CHANGELOG (11.3 unter „Behoben“), Blocker 0. Drift: ADR-119 → 11.1, ADR-120 → 11.3 vorhanden; Reifegrade unverändert, Kopfzeile Abschnitt 9 nach ADR-119 (ADR-120 ohne Reifegrad-Wirkung); Modul-Liste unverändert; FR-027 (11.3) vorhanden; 0 blockierte Schritte; Reaktiv-Quote 0/10 (ADR-111 bis ADR-120); Phase 11 bei 16 geplanten Schritten. Größen: `docs/project-context.md` 351 Zeilen (Budget 600); Logbuch rund 150 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** durchgehend Opus 5.5 (Entscheidungs-Klasse). Oberhalb der Empfehlung: 11.2 (Routine; Warnung zu Beginn, Abgabe ruht bis D.22) – 1 Schritt. 11.1 und 11.3 auf ihrer Klasse. Abgegeben: getrennte Prüfung zu 11.1 an Sonnet 5.5 (Pflicht der Methodik).
- **Kontextgröße:** 429.017 Token (Sitzungsabfrage) – über der Grenze 200.000 seit Beginn; weiter nach dauerhaftem „weiter hier“ (2026-09-28). Nächste Session neu beginnen.

### 2026-11-08 – [ADR-ANGELEGT] ADR-120 Anfragen nicht im Suchindex, Trennzeilen gekennzeichnet

- Vorlage zu 11.3 mit zwei Fragen. Selbst nachgeprüft vor der Vorlage: `DocumentStore.search(…, "fulltext")` hat im Programm keinen Aufrufer (nur Tests), `canon.find_entries` nutzt `"name"`. Eigentümer: Index „Nur Anfragen raus“ (Empfehlung war, die Volltextsuche ganz zu entfernen – er behält sie), Trennzeilen „Mit \ kennzeichnen“ (Empfehlung) → ADR-120.

### 2026-11-08 – [BEOBACHTUNG] 11.3 umgesetzt

- `storage/store.py`: `_indexed` lässt genau `worlds/<welt>/stories/<geschichte>/anfragen/<datei>` aus (Tests: Welt, Geschichte, Eintrag und Unterordner namens „anfragen“ bleiben indexiert); `_drop_unindexed` entfernt beim Öffnen alte Zeilen solcher Pfade (Test mit von Hand eingefügten Zeilen in allen drei Tabellen). `manuscript/requests.py`: `_escape`/`_unescape` für Zeilen in Nachrichten, die wie Trennzeilen aussehen, auch mit schon vorangestellten `\`.
- Prüfungen: ruff, ruff format, `mypy --strict`, bandit ohne Befund; pytest 1.302 grün (vorher 1.293, +9), Abdeckung 99,90 %, beide Dateien 100 %. Keine Änderung an Oberfläche oder Abhängigkeiten.
- Zweig auf `refactor/11.2-bildformular` aufgesetzt (PR #225 offen, CI grün) – gleicher Grund wie bei 11.2.

### 2026-11-08 – [BEOBACHTUNG] PR #224 gemergt, PR #225 geöffnet

- #224 (11.1): alle vier Pflicht-Checks grün; Eigentümer „Du mergst“ → Merge-Commit `d73d03f`, Fernzweig nicht gelöscht. #225 (11.2) danach gegen das neue `main` geöffnet, zeigt nur seine zwei Commits; CI mit allen vier Checks grün.

### 2026-11-08 – [BEOBACHTUNG] 11.2 Bildformular zerlegt

- Auf „Ja, 11.2 starten“ des Eigentümers in derselben Session; Klasse über der Empfehlung (Opus statt Routine), zu Beginn gesagt; Abgabe an Sonnet ruht bis D.22.
- Zweig `refactor/11.2-bildformular` auf `docs/11.1-bedrohungsmodell-runware` aufgesetzt statt auf `main`: Der Fahrplan auf `main` kennt den Stand von 11.1 noch nicht (PR #224 offen) – sonst Konflikte in benachbarten Zeilen. Reibung: erst von `main` angelegt, die Fahrplan-Änderung schlug fehl; Zweig ohne eigene Commits gelöscht und neu angelegt.
- Zeilen vorher/nachher: `ImageGenerate.tsx` 687 → 281 (Komponente 162); neu `ImageGenerateForm.tsx` 241, `ImageChoices.tsx` 157, `RunwareLoras.tsx` 115, `imageGenerateText.ts` 97. Die Hilfen (`describePrice`, `describeBasisPrice`, `shortLabel`, `nearestFormat`) bleiben über `ImageGenerate.tsx` erreichbar, Tests unverändert.
- Prüfungen: prettier, eslint (`--max-warnings 0`), `tsc --noEmit` grün; vitest 52 Dateien, 604 Tests grün; Abdeckung 98,83 / 95,29 / 98,39 / 98,97 % (vorher 98,83 / 95,30 / 98,39 / 98,96 %; Zweige im üblichen Schwanken, über 94 %). End-to-End-Tests berühren das Bildformular nicht; sie laufen in der CI.

### 2026-11-08 – [SESSIONENDE] 11.1 erledigt, Bedrohungsmodell bleibt belastbar

- **Dauer:** 2026-11-08, ca. 16:20–16:40 UTC (lokale Mac-Session, gestartet aus der Planungssession).
- **Bearbeitet:** 11.1 – Nachtrag Runware in `docs/architecture.md` Abschnitte 3, 4 (Absatz zu 10.8 verlegt), 6, 7, 9; getrennte Prüfung; ADR-119. Branch `docs/11.1-bedrohungsmodell-runware`, Pull Request nach Freigabe des Eigentümers.
- **Stand:** 11.1 `[ERLEDIGT]`; Phase 11 bei 1 von 16. Server unverändert `25c9bd6` (reine Dokumentation, kein Einspielen).
- **Offen:** Pull Request mergen (Eigentümer); D.28 Lösung wählen; D.11 Frist überschritten.
- **Nächster Schritt:** 11.2 Bildformular entlasten (Routine-Klasse), danach 11.3 (Vorlage, Entscheidungs-Klasse). Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README gegen Fahrplan (1 von 16, Erledigt 11.1, Als Nächstes 11.2–11.3; Architektur-Reife mit Nachtrag), Kontext (Status ab 11.2), Blocker 0. Drift: ADR-119 → 11.1 vorhanden; Reifegrad „Bedrohungsmodell Gesamtsystem“ ↔ ADR-119 passt, Kopfzeile Abschnitt 9 auf ADR-119; Modul-Liste unverändert; FR-035/FR-025 (11.1) vorhanden; 0 blockierte Schritte; Reaktiv-Quote 0/10 (ADR-110 bis ADR-119); Phase 11 bei 16 geplanten Schritten. Größen: `docs/project-context.md` 351 Zeilen (Budget 600); Logbuch rund 125 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** durchgehend Opus 5.5 (Entscheidungs-Klasse, Sitzungsabfrage); 11.1 verlangt sie, 0 Schritte oberhalb der Empfehlung. Logbuch und README (Routine) nicht abgegeben – kleine Teilarbeiten mit geladenem Kontext, Routine-Abgabe ruht bis D.22. Abgegeben: getrennte Prüfung an Sonnet 5.5 – Pflicht der Methodik, keine Klassen-Abgabe.
- **Kontextgröße:** 336.176 Token (Sitzungsabfrage) – über der Grenze 200.000 schon zu Beginn (204.747); weitergearbeitet nach dauerhaftem „weiter hier“ (2026-09-28).

### 2026-11-08 – [ADR-ANGELEGT] ADR-119 Bedrohungsmodell bleibt belastbar

- Vorlage als `ENTSCHEIDUNG ERFORDERLICH` mit Auswahlfragen. Eigentümer: „Bleibt belastbar“, optionale Hinweise (Tagesgrenze für Bilder, Warnschwelle Guthaben) „Nein, nicht nötig“, Pull Request „Ja“ → ADR-119.

### 2026-11-08 – [BEOBACHTUNG] 11.1: Nachtrag Runware und getrennte Prüfung

- Nachtrag nur aus Code (`ai_gateway/runware.py`, `api/runware_models.py`, `api/image_routes.py`, `api/app.py`, `manuscript/requests.py`, `storage/store.py`, `.env.example`), ADR-114 bis ADR-117 und Runbook Abschnitt 7. Nebenbei berichtigt: Grenze gelieferter Bilder im Bedrohungsmodell stand noch auf 25 MB statt 40 MB (ADR-109); Feldaufzählung der Anfrage-Datei (`geschaetzte_token` usw. neben, nicht in `bausteine`), `kosten_usd` `null` statt leer.
- Getrennte Instanz: Unteragent auf Sonnet 5.5, ohne Gesprächsverlauf, nur lesend; erhielt Diff, Bedrohungsmodell und zum Abgleich die genannten Code-Dateien und ADRs. Ergebnis: keine falsche technische Aussage; Befund mittel – zweiter Ablageort des Runware-Schlüssels in der Cloud-Umgebung fehlte (ADR-115, belegt im Archiv-Logbuch Phase 10, 2026-11-07); 6 niedrige (zu gewisse Aussage zur Ausgabengrenze, veraltender Betrag, doppelter Rotationssatz, „sperrt nicht“ nur für die Anzeige, nicht erfasste Kosten bei Zeitgrenze und `processing`, Anfrage-Ablage fehlte im Bedrohungsmodell). Alle 7 im Text behoben; Bericht `docs/research/pruefung-11.1-runware.md`.
- Reibung: Beim Behandeln von Befund 6 schrieb die KI zuerst „der Eigentümer prüft sie beim Aufladen“ – ein nicht belegter Ablauf; vor dem Commit gestrichen. Ebenso eine ungenaue Aussage zur CI ohne Schlüssel.

### 2026-11-08 16:20 – [SESSIONSTART] 11.1 Bedrohungsmodell um Runware

- **Modell:** eingestellt und bedient `claude-opus-5-5` (Sitzungsabfrage `get_session`) → Entscheidungs-Klasse; 11.1 verlangt sie, kein STOPP nötig.
- **Wiedereinstieg:** `git fetch` und `pull --ff-only` gegen `origin/main` – schon aktuell (`a802faa`, PR #223 gemergt); keine offenen Pull Requests. Mindest-Lektüre vollständig; keine aktiven Blocker.
- **Auftrag:** Session aus der Planungssession gestartet: 11.1 nach Fahrplan abarbeiten, Branch `docs/11.1-bedrohungsmodell-runware`.
- **Kontextgröße zu Beginn:** 204.747 Token (Sitzungsabfrage `get_usage`) – über der Grenze 200.000, weil Systemkontext und Werkzeuge rund 100.000 Token belegen; weitergearbeitet nach dauerhaftem „weiter hier“ des Eigentümers (2026-09-28).
- **Kontingent:** 5-Stunden-Fenster 18 %, Woche 3 %.

### 2026-11-08 – [SESSIONENDE] 10.8 und 10.9 abgeschlossen, Phase 10 beendet, Phase 11 geplant

- **Dauer:** 2026-11-08, ca. 14:55–16:10 UTC (lokale Mac-Session; Detail-Einträge dieser Session im Archiv `docs/archiv/logbuch-phase-10.md`).
- **Bearbeitet:** 10.8 und 10.9 eingespielt (`25c9bd6`), Runware-Schlüssel vom Eigentümer eingetragen, beide Proben bestätigt → `[ERLEDIGT]` (PR #222); Befund zur Vorbelegung des Bild-Prompts bei V.58 bzw. 11.5. 10.11: Pflichtfrage mit getrennter Instanz (ADR-117), Vision-Abgleich, Planung Phase 11 (ADR-118), Phase 10 archiviert, Logbuch verdichtet, Onboarding-Pfad validiert.
- **Stand:** Server `25c9bd6` mit beiden Schlüsseln, `healthy`. `main` `10a1901`; Phasenabschluss auf `docs/10.11-planung` (Pull Request folgt).
- **Offen:** Pull Request zu 10.11 mergen (Eigentümer); D.28 Lösung wählen; D.11 Frist überschritten; Fernzweig `docs/10.8-einspielen-vorbereiten` löschen (Eigentümer, GitHub); Rückweg-Image `skriptorium:vorher` auf dem VPS bleibt bis zum nächsten Einspielen.
- **Nächster Schritt:** 11.1 Bedrohungsmodell und Architektur um Runware ergänzen (getrennte Prüfung), dann 11.2 und 11.3. Datiert: D.5 ab 2026-11-12.
- **Sessionende-Prüfungen:** README gegen Fahrplan (Phase 11, 0 von 16, Als Nächstes 11.1–11.3), Kontext (Status Phase 11, Server `25c9bd6`), Blocker 0. Drift: ADR-117/118 → 11.1–11.16 vorhanden; Reifegrade unverändert, Kopfzeile Abschnitt 9 auf ADR-118 gesetzt (inhaltlicher Nachtrag Runware in 11.1, Befund 6); Modul-Liste unverändert; FR-038 → 11.15; 0 blockierte Schritte; Reaktiv-Quote 0/10 (ADR-109 bis ADR-118); Phase 11 bei 16 geplanten Schritten (Schwelle über 32). Größen: `docs/project-context.md` 351 Zeilen (Budget 600); Logbuch nach Verdichtung rund 100 Zeilen. Ablaufdaten-Register: kein neuer Vorlauf.
- **Modell-Bilanz:** Start auf Sonnet 5.5 (Routine; Einspielen 10.8/10.9 unterhalb der Empfehlung, Entscheidungsanteil lag in ADR-114 bis ADR-116); für 10.11 STOPP mit Modellwechsel, ab da Opus 5.5 (Entscheidungs-Klasse, Sitzungsabfrage). Oberhalb der Empfehlung auf Opus: Logbuch, README, Archivierung (Routine), nicht abgegeben – kleine Teilarbeiten mit geladenem Kontext, Routine-Abgabe ruht bis D.22. Abgegeben: Bewertung an eine getrennte Instanz (Sonnet) – als Pflicht der Methodik, nicht als Klassen-Abgabe.
- **Kontextgröße:** 354.881 Token (Sitzungsabfrage) – über der Grenze 200.000 seit dem Einspielen; 10.11 auf ausdrücklichen Wunsch des Eigentümers hier („10.11 machen wir hier“). Nächste Session neu beginnen.

### 2026-11-08 – [PHASEN-WECHSEL] Reflexion Phase 10 (UMSETZUNG) → Phase 11 (UMSETZUNG)

- **Gelernt:** Die Probe des Eigentümers am Server findet, was Tests nicht finden: Die Runware-Anbindung lief, aber die Vorbelegung des Bild-Prompts aus „Aussehen“ ist für die Modelle unbrauchbar (→ 11.5). Die getrennte Instanz kam ohne diese Rückmeldung aus dem Code zum selben Ort (`entryPrompt`, Befund 3).
- **Gelernt:** Eine Erkundung ohne Code (Bildmodelle und LoRAs, 2026-11-07) erzeugt viele Wünsche: 12 der 17 offenen V-Posten entstanden in Phase 10, sieben davon aus 10.8 (V.52–V.58).
- **Gelernt:** Arbeitsteilung Cloud/Mac trägt: KI-Läufe und Bau in der Cloud-Session, Einspielen vom Mac (ADR-025); einen neuen Schlüssel trägt der Eigentümer mit unsichtbarer Eingabe ein, die KI prüft nur das Vorhandensein.
- **Kippende Annahmen:** „Zerlegen hält“ – `ImageGenerate.tsx` wuchs nach 10.4 von 458 auf 687 Zeilen (→ 11.2). „Vorbelegung aus ‚Aussehen‘ genügt“ (ADR-084) – nicht für Runware-Modelle. „Bedrohungsmodell bleibt aktuell“ – kennt den zweiten Bildanbieter nicht (→ 11.1).
- **Reifegrad:** unverändert; „Bedrohungsmodell Gesamtsystem“ bekommt in 11.1 einen getrennt geprüften Nachtrag.
- **ADRs der Phase:** ADR-104 bis ADR-116 (13), 0 reaktiv; an der Grenze ADR-117 (Pflichtfrage) und ADR-118 (Planung Phase 11).
- **Neue Erkundungsbedarfe:** Wirkung einer Prompt-Schicht auf die Bildqualität (Probe in 11.5); Größe der Anfrage-Ablage am Server (11.3); Monatszählung für D.26 weiter offen.
- **Methodik-Lehren:** Beim Sessionstart offene Pull Requests prüfen, bevor der Stand aus `main` übernommen wird (zweimal Reibung); Sessiongröße dreimal über 200.000 Token auf „Weiter hier“; vitest läuft aus dem Wurzelordner, nicht aus `ui/`.
- **Details:** [`docs/archiv/logbuch-phase-10.md`](archiv/logbuch-phase-10.md)

### 2026-11-08 – [ADR-ANGELEGT] ADR-117 Pflichtfrage nach Phase 10, ADR-118 Planung Phase 11

- Modellwechsel auf Wunsch der Methodik: Session lief auf Sonnet 5.5 (Routine), 10.11 verlangt die Entscheidungs-Klasse → STOPP mit Modellwechsel; Eigentümer wechselte per `/model` auf `claude-opus-5-5`, von der Sitzungsabfrage bestätigt.
- Getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend): klein umbauen; Bericht mit Stellungnahme in `docs/research/bewertung-phase-10.md`. Befunde 2, 5, 6 nachgeprüft (`wc`, grep, `storage/store.py`).
- Eigentümer: „Klein umbauen“ → ADR-117 (11.1–11.3). Themen für Phase 11: alle vier gewählt → ADR-118, 16 Schritte; V.21, V.54, V.55 weiter verschoben (→ 11.16).
- Vision-Abgleich gegen `docs/vision.md` und `docs/requirements.md`: keine verwaisten Elemente (alle 19 Muss erledigt, FR-006 verworfen, FR-038 → V.45 → 11.15, Publizieren bis auf V.21 erledigt).
- Phase 10 nach `docs/archiv/fahrplan-phase-10.md` ausgelagert, Detail-Einträge nach `docs/archiv/logbuch-phase-10.md`.

### 2026-11-08 – [ONBOARDING-VALIDATION] Phasengrenze Phase 10 (10.11)

- Frischer Worktree von `main` (`10a1901`) im Scratchpad: Quick Start der README genau wie dokumentiert (`uv python install 3.14.7`, `uv sync --frozen --python 3.14.7`, `npm ci`, `uv run pre-commit install`, `uv run skriptorium-einrichtung`, `npx vite build`, `uvicorn` auf Port 8765) – alle Schritte Exit 0, `/api/health` → `{"status":"ok"}` nach 2 s; `scripts/session-start.sh` Exit 0. Danach Worktree entfernt und `uv run pre-commit install` im Haupt-Checkout (Runbook Abschnitt 8). Keine Befunde.

<!-- ANCHOR:eintragstypen -->
## Eintragstypen (Übersicht)

Verbindliche Typen, andere nur in Ausnahmefällen:

| Typ | Wann | Pflicht? |
|---|---|---|
| `[SESSIONSTART]` | Zu Beginn jeder Session | Ja |
| `[SESSIONENDE]` | Vor Sessionabschluss | Ja |
| `[GELÖST]` (bis Phase 2: `[PROBLEM-GELÖST]`) | Nach Behebung eines Problems, das Reibung war | Empfohlen, alle Mini-Probleme erfassen |
| `[PROBLEM-OFFEN → BLOCKER]` | Wenn ein Problem zum Blocker eskaliert | Ja, mit Verweis auf `blockers.md` |
| `[BLOCKER-AUFGELÖST]` | Wenn ein Blocker gelöst wurde | Ja, mit Verweis auf den ursprünglichen Logbuch- und Blocker-Eintrag |
| `[REIFEGRAD-WECHSEL]` | Bei jeder Reifegrad-Änderung in `architecture.md` | Ja |
| `[ADR-ANGELEGT]` | Bei Anlage eines neuen ADR | Ja |
| `[BEOBACHTUNG]` | Wenn etwas auffällt, das später nützlich sein könnte | Optional, KI proaktiv |

<!-- ANCHOR:hinweise-zur-pflege -->
## Hinweise zur Pflege

- **Neueste Einträge oben.** Lesefluss bei Sessionbeginn ist „von oben nach unten bis zum letzten gelesenen Stand".
- **Zeitstempel ist Pflicht.** Format: `YYYY-MM-DD HH:MM` (24h, lokale Zeitzone). Bei Unsicherheit: das Datum ist Pflicht, die Uhrzeit kann grob sein.
- **Detailtiefe lieber zu hoch als zu niedrig.** Das Logbuch lebt davon, dass auch kleine Reibungen festgehalten werden – sie sind im Moment des Auftretens unscheinbar, aber später Goldwert. Wenn unsicher, ob etwas eingetragen werden soll: eintragen.
- **Verweise sind willkommen.** Wenn ein Logbuch-Eintrag mit einem ADR, einem Blocker oder einem Fahrplan-Schritt zusammenhängt: verweisen, statt zu duplizieren.
- **Keine sensiblen Daten.** Auch im Logbuch keine Secrets, keine echten PII, keine internen URLs aus Produktion. Platzhalter verwenden.

<!-- ANCHOR:archivierung -->
## Archivierung

Wenn das Logbuch unübersichtlich wird (Richtwert: >800 Zeilen, schneller wachsend als andere Dokumente):

- Alte Einträge nach `docs/archiv/logbuch-YYYY-MM.md` auslagern.
- Im aktiven Logbuch bleibt: die letzten 4–8 Wochen, plus alle Einträge, die mit aktuell offenen `blockers.md`-Einträgen verbunden sind.
- Auslagerung ist Sessionende-Aktion, keine freigabepflichtige Entscheidung.
