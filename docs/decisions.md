# Decisions

<!-- Begründete Entscheidungen und daraus abgeleitete Regeln.
     Vier Teile, in dieser Reihenfolge:
       Teil A: ADR-Übersicht (kompakte Tabelle, Reaktiv-Quote) – Pflichtlektüre bei Sessionstart
       Teil B: Architecture Decision Records (ADRs) – chronologisch, mit Tags – Detailteil
       Teil C: Entscheidungsregeln – wiederkehrende Muster, die aus ADRs hervorgehen
       Teil D: Geschäftsentscheidungen (BDR) – optional ab Klasse M, aktiv ab G, Pflicht bei V
     Einträge werden nicht gelöscht oder verändert. Überholte ADRs werden durch
     neue ADRs ersetzt, die den alten Eintrag referenzieren.

     HINWEIS: Teil A steht bewusst zuerst. Bei Sessionstart liest Claude Teil A
     und Teil C (Entscheidungsregeln – dauerhaft geltende Betriebsregeln).
     Teil B (einzelne ADRs) wird nur bei konkretem Bedarf nachgelesen. -->

<!-- ANCHOR:teil-a-adr-uebersicht -->
## Teil A: ADR-Übersicht

Stand 2026-12-11 (ADR-001 bis ADR-139). Aus welchem Schritt ein ADR stammt, steht in seinem Eintrag (Feld „Phasentyp-Kontext“) und in der Spalte „Kurztitel“; die frühere Aufzählung je ADR steht im Archiv [`docs/archiv/decisions-reaktiv-verlauf.md`](archiv/decisions-reaktiv-verlauf.md). Sortiert nach Nummer; Mindest-Lektüre bei Sessionstart.

| ADR | Datum | Status | Klassifikation | Themen | Kategorie | Kurztitel |
|---|---|---|---|---|---|---|
| 001 | 2026-09-26 | Aktiv | STRATEGISCH | METHODIK | Methodik | Klasse M und Zuschnitt des Vorlagen-Sets |
| 002 | 2026-09-26 | Aktiv | STRATEGISCH | STACK | Externe Abh. | Stack: Web-App mit Python-Server und TypeScript-Oberfläche |
| 003 | 2026-09-26 | Aktiv | STRATEGISCH | MODUL, DATENMODELL, PERFORMANCE | Architektur, Datenmodell | Modularer Monolith, Dateien plus Index, Kontext-Verfahren |
| 004 | 2026-09-26 | Aktiv | STRATEGISCH | STACK | Architektur, Externe Abh. | Schlanker Eigenbau statt Anpassung eines Werkzeugs |
| 005 | 2026-09-26 | Aktiv | STRATEGISCH | – | Lizenz | Projektlizenz AGPL-3.0 |
| 006 | 2026-09-26 | Aktiv | STRATEGISCH | SECURITY, DEPLOYMENT | Sicherheit, Deploy | Öffentlicher Betrieb mit Passwort, ASVS 5.0.0 L1 / Auth L2 |
| 007 | 2026-09-26 | Aktiv | STRATEGISCH | SECURITY | Sicherheit und Datenschutz | Schutzbedarf normal |
| 008 | 2026-09-26 | Aktiv | STRATEGISCH | SECURITY, DEPLOYMENT | Sicherheit und Datenschutz | Verzicht auf Vertretung (Gate-Punkt 7) |
| 009 | 2026-09-26 | Aktiv | STRATEGISCH | METHODIK | Methodik (Descope) | FR-006 verworfen: keine Übernahme bestehender Geschichten |
| 010 | 2026-09-26 | Aktiv (Zweitmodell ersetzt durch ADR-011, Startmodell durch ADR-044) | ERKENNTNIS | PERFORMANCE | – (Ergebnis Schritt 1.1) | Startmodell grok-4.7, Ausweichmodell qwen3.8-max, Token-Budget 30.000 |
| 011 | 2026-09-26 | Aktiv | ERKENNTNIS | PERFORMANCE | – (Ergebnis Schritt 1.5) | grok-4.6 Zweitmodell, qwen3.8-max nur Notfall-Reserve |
| 012 | 2026-09-26 | Aktiv | ERKENNTNIS | DATENMODELL | Datenmodell | Import von Welt-Material zunächst nur als Markdown |
| 013 | 2026-09-26 | Aktiv | ERKENNTNIS | MODUL, SCHNITTSTELLE, DATENMODELL, PERFORMANCE | Architektur | Reifegrad-Beförderung vor Phase 2, neues Reaktionszeit-Ziel |
| 014 | 2026-09-26 | Aktiv | STRATEGISCH | METHODIK | Pflichtfrage Phasenende | Phasenende 1 – weiterbauen |
| 015 | 2026-09-26 | Aktiv | OPERATIV | STACK, METHODIK | Externe Abh., Build-Pipeline, Lizenz | Entwicklungswerkzeuge, Linien ohne Patch-Versionen, Werkzeug-Lizenzen, Starlette-Abkündigung |
| 016 | 2026-09-26 | Aktiv | OPERATIV | STACK, DATENMODELL | Externe Abh. | YAML-Parser für den Dateikopf – PyYAML |
| 017 | 2026-09-26 | Aktiv | OPERATIV | SECURITY, SCHNITTSTELLE, DATENMODELL | Sicherheit, Datenmodell, API, Externe Abh., Lizenz | Anmeldung und Sitzung – selbst gewähltes Passwort ohne zweiten Faktor |
| 018 | 2026-09-26 | Aktiv | REAKTIV | MODUL, SECURITY | Architektur | Beziehungen api → storage (Zugangsdaten) und api → Pwned Passwords |
| 019 | 2026-09-26 | Aktiv | OPERATIV | STACK, METHODIK | Externe Abh., Build-Pipeline | Test-Werkzeuge der Oberfläche – Testing Library, jsdom, Playwright |
| 020 | 2026-09-26 | Aktiv | STRATEGISCH | METHODIK | Pflichtfrage Phasenende | Phasenende 2 – weiterbauen, Abläufe in 3.3 aus den Routen heraushalten |
| 021 | 2026-09-26 | Aktiv | OPERATIV | MODUL, DATENMODELL | Architektur (Reifegrad) | Observability: Log-Zeile je KI-Anfrage belastbar, Verbrauchsspeicherung in 3.9 |
| 022 | 2026-09-26 | Aktiv | ERKENNTNIS | PERFORMANCE | Architektur (NFR) | Reaktionszeit verfehlt – Ziel bleibt, Ursache wird in D.6 erkundet |
| 023 | 2026-09-27 | Aktiv | OPERATIV | DATENMODELL, MODUL | Datenmodell, Architektur | Verbrauchsdaten in Monatsdateien, Modell je Geschichte |
| 024 | 2026-09-27 | Aktiv | STRATEGISCH | METHODIK | Pflichtfrage Phasenende | Phasenende 3 – weiterbauen, Geschichtenseite in 4.1 aufteilen, Kanon-Treue in 4.8 messen |
| 025 | 2026-09-27 | Aktiv | OPERATIV | DEPLOYMENT, SECURITY, METHODIK | Externe Abh., Sicherheit, Deploy | Bestehender netcup-VPS, Entwicklung auf macOS, SSH-Zugang der KI |
| 026 | 2026-09-27 | Aktiv | OPERATIV | STACK, METHODIK | Build-Pipeline, Externe Abh. | Einrichtungsskript auch für macOS |
| 027 | 2026-09-27 | Aktiv | OPERATIV | DEPLOYMENT, SECURITY, STACK | Externe Abh., Sicherheit, Deploy | Skriptorium als Container hinter dem vorhandenen Reverse Proxy |
| 028 | 2026-09-28 | Aktiv | OPERATIV | METHODIK | Build-Pipeline | Branch-Schutz für `main` |
| 029 | 2026-09-28 | Aktiv | OPERATIV | STACK, DEPLOYMENT | Externe Abh. | Container-Image aus offiziellen Images mit fester Version |
| 030 | 2026-09-28 | Aktiv | OPERATIV | SECURITY, DEPLOYMENT | Sicherheit | Eigenes Netz zwischen Proxy und Skriptorium |
| 031 | 2026-09-28 | Aktiv | OPERATIV | SECURITY | Datenschutz | Kurznamen im Zugriffsprotokoll des Proxys zulässig |
| 032 | 2026-09-28 | Aktiv | OPERATIV | SECURITY, DEPLOYMENT | Sicherheit | Einrichtung auf dem VPS mit dem vorhandenen Administrator-Zugang |
| 033 | 2026-09-28 | Aktiv | OPERATIV | SECURITY, DEPLOYMENT | Externe Abh., Deploy | Reverse Proxy auf die unterstützte Linie 3.7 |
| 034 | 2026-09-28 | Aktiv | OPERATIV | DEPLOYMENT | Deploy | Keine eigene Erreichbarkeits-Überwachung |
| 035 | 2026-09-28 | Aktiv | ERKENNTNIS | PERFORMANCE | Architektur (NFR) | Reaktionszeit: Zielwerte an die Messung angepasst |
| 036 | 2026-09-30 | Aktiv | OPERATIV | DEPLOYMENT, SECURITY | Externe Abh., Sicherheit, Deploy | Sicherungsziel: Duplicati nach MEGA S4 mit beschränktem Benutzer |
| 037 | 2026-09-30 | Aktiv | OPERATIV | SECURITY | Sicherheit | Zugriff der KI auf die Produktion unverändert; Schlüsseltausch nicht erprobt |
| 038 | 2026-09-30 | Aktiv | OPERATIV | SECURITY, DEPLOYMENT | Sicherheit | Gate 4.6: Ablage der Sicherungs-Zugangsdaten nicht vor dem Deployment, nachgeholt in D.11 |
| 039 | 2026-09-30 | Aktiv | OPERATIV | DEPLOYMENT | Deploy | Deployment von Hand durch die KI auf Anweisung; Adresse des Skriptoriums |
| 040 | 2026-10-07 | Aktiv | OPERATIV | SECURITY | Sicherheit | D.8 verworfen: Passwort der Proxy-Verwaltung wird trotz offengelegtem Hash nicht rotiert |
| 041 | 2026-10-07 | Aktiv | OPERATIV | SECURITY | Sicherheit | Kürzerer, lesbarer Einrichtungscode (12 Zeichen), Ablage mit scrypt |
| 042 | 2026-10-08 | Aktiv | STRATEGISCH | METHODIK | Pflichtfrage Phasenende | Phasenende 4 / Wucherung – gezielt umbauen, Befunde in neue Phase 5 |
| 043 | 2026-10-08 | Aktiv | OPERATIV | METHODIK | Release (Vision-Checkpoint) | v0.1.0 als Vorabversion – Go-Live vor v1.0.0 |
| 044 | 2026-10-08 | Aktiv | ERKENNTNIS | PERFORMANCE | – (Ergebnis Schritt 5.7) | grok-4.6 als Voreinstellung, grok-4.7 bleibt wählbar |
| 045 | 2026-10-08 | Aktiv | OPERATIV | METHODIK | Build-Pipeline | Zeitlimit 20 Minuten für den End-to-End-Job |
| 046 | 2026-10-08 | Aktiv | OPERATIV | STACK | Externe Abh. | React Router 7.18, Wechsel auf Linie 8 ab 2026-12-17 |
| 047 | 2026-10-09 | Aktiv | OPERATIV | METHODIK | – (Prüfverfahren) | Festes Verfahren für Probeschreiben: wiederholte Läufe, zwei Testgeschichten |
| 048 | 2026-10-09 | Aktiv | OPERATIV | SECURITY | Sicherheit und Datenschutz | Service Worker nur für eine Hinweisseite ohne Netz (PWA) |
| 049 | 2026-10-09 | Aktiv | REAKTIV | MODUL | Architektur | Kanon-Vorschläge ohne `@` im Browser statt in `context` |
| 050 | 2026-10-10 | Aktiv | ERKENNTNIS | PERFORMANCE | Architektur (vorgelegt, keine Änderung) | Nicht genannte Kanon-Einträge – Abhilfe zurückgestellt (V.10) |
| 051 | 2026-10-10 | Aktiv | ERKENNTNIS | PERFORMANCE | Architektur (NFR) | grok-4.7 über der Wartezeit – Ursache zuerst erkunden (D.16) |
| 052 | 2026-10-10 | Aktiv | ERKENNTNIS | PERFORMANCE | Architektur (NFR) | grok-4.7 aus der Voreinstellung, Reaktionszeit-Ziel grok-4.6 meist < 30 s / max. 45 s |
| 053 | 2026-10-10 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Atmosphärische Schreibweise: Genre je Geschichte, Vorgabe wird ins neue Kapitel kopiert |
| 054 | 2026-10-10 | Aktiv | OPERATIV | METHODIK | Build-Pipeline | CI nur für `main` und fertige Pull Requests |
| 055 | 2026-10-10 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Modell-Katalog von OpenRouter und Favoriten auf dem Server |
| 056 | 2026-10-10 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Verlauf übernommener Vorschläge (Anweisung und Text) in eigener Datei je Kapitel |
| 057 | 2026-10-11 | Aktiv | ERKENNTNIS | PERFORMANCE | – | Kein Kontextverlust und günstigere Anfragen – Nachweis an „Geschichte des Eigentümers“ (D.4) |
| 058 | 2026-10-11 | Aktiv | STRATEGISCH | SECURITY, DEPLOYMENT | Sicherheit und Datenschutz | Freigabe v1.0.0; Verzicht auf den menschlichen Blick von außen |
| 059 | 2026-10-11 | Aktiv | STRATEGISCH | METHODIK | Planung | Phase 6 geplant; V.3, V.4, V.5, V.11 verworfen |
| 060 | 2026-10-11 | Aktiv | STRATEGISCH | MODUL, METHODIK | Architektur | Pflichtfrage nach Phase 5: weiterbauen mit zwei Umbau-Schritten |
| 061 | 2026-10-11 | Aktiv | OPERATIV | PERFORMANCE | Architektur | Kanon bei langen Kapiteln: erst messen (Spike 6.13), dann entscheiden |
| 062 | 2026-10-11 | Aktiv | OPERATIV | PERFORMANCE | Architektur | Kanon vor den letzten Seiten, bis 30 % der Kapazität |
| 063 | 2026-10-11 | Aktiv | OPERATIV | SECURITY | Sicherheit und Datenschutz | Schutz-Schritte 6.4–6.6: no-store, Content-Security-Policy, Fehlermeldungen ohne Werte; Datenschutz im OpenRouter-Konto |
| 064 | 2026-10-11 | Aktiv | OPERATIV | SCHNITTSTELLE, STACK | Architektur, Externe Abh. | KI-Weltenbauer: Gespräch auf der Kanon-Seite, Übernahme über den Import, Websuche zuschaltbar |
| 065 | 2026-10-11 | Aktiv | OPERATIV | SCHNITTSTELLE, DATENMODELL | Datenmodell, Sicherheit | Import aus SillyTavern: Server übersetzt Figurenkarten und Lorebooks in Import-Markdown; Zuordnung der Felder |
| 066 | 2026-10-11 | Aktiv | OPERATIV | SCHNITTSTELLE | API-Vertrag | Export nach SillyTavern: Welt als Lorebook, Figur als Karte (JSON), Kategorie für den Rückimport in `extensions` |
| 067 | 2026-10-12 | Aktiv | STRATEGISCH | MODUL, METHODIK | Architektur | Pflichtfrage nach Phase 6: gezielt umbauen (7.1), dann weiterbauen |
| 068 | 2026-10-12 | Aktiv | STRATEGISCH | METHODIK | Planung | Phase 7 geplant: V.16, V.14, V.1, V.8, V.2 übernommen; V.20 weiter zurückgestellt |
| 069 | 2026-10-12 | Aktiv | OPERATIV | UI | Datenmodell (nicht berührt) | Zeitlinie: Liste bleibt Text, Kanon-Seite zeigt sie sortiert als Zeitstrahl mit „+ Ereignis“ |
| 070 | 2026-10-12 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Schreibweise: neue Kapitel folgen der Vorgabe; unveränderte Kopien ziehen beim Ändern der Vorgabe mit (Option B aus ADR-053, ganz statt feldweise) |
| 071 | 2026-10-12 | Aktiv | OPERATIV | SCHNITTSTELLE | API-Vertrag | Publizieren: Geschichte als EPUB (Standardbibliothek), alle oder nur abgeschlossene Kapitel; Veröffentlichung als V.21 |
| 072 | 2026-10-12 | Aktiv | STRATEGISCH | MODUL, DATENMODELL, SICHERHEIT | Architektur, Datenmodell, Sicherheit | Bilder und Karten: Bildablage im Datenverzeichnis, Hochladen nur Rasterformate nach Verkleinerung im Browser; fünf Teilschritte 7.6, 7.10–7.13 |
| 073 | 2026-10-12 | Aktiv | OPERATIV | DATENMODELL, ABHÄNGIGKEIT, SICHERHEIT | Externe Abh., Datenmodell, Sicherheit | Karten der Welt – Zoom mit @panzoom/panzoom, Karten im Kopf der Welt, eigene Größengrenze |
| 074 | 2026-10-12 | Aktiv | STRATEGISCH | MODUL | Architektur, API | Bilder einmal von der KI beschreiben lassen |
| 075 | 2026-10-12 | Aktiv | OPERATIV | DATENMODELL, SICHERHEIT | Datenmodell, Sicherheit, API | Titelbild je Geschichte, auch als Umschlag im E-Book |
| 076 | 2026-10-12 | Aktiv | OPERATIV | ABHÄNGIGKEIT | Externe Abh. | Bilder erzeugen vorerst über OpenRouter; weitere Bildanbieter später |
| 077 | 2026-10-12 | Aktiv | STRATEGISCH | MODUL, SICHERHEIT | Architektur, API, Sicherheit | Bilder von der KI erzeugen über OpenRouter – Vorschau, Übernahme über den Upload-Weg, Filter fest im Code |
| 078 | 2026-10-12 | Aktiv | OPERATIV | DATENMODELL, MODUL | Datenmodell, Architektur | Fester Abschnitt „Aussehen“ bei Figuren; Aussehen herauslösen |
| 079 | 2026-10-13 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Markierungen auf Karten – an der Karte gespeichert, Setzen im Modus „Markieren“, nur Punkte |
| 080 | 2026-10-13 | Aktiv | STRATEGISCH | MODUL, METHODIK | Architektur, Build-Pipeline | Pflichtfrage nach Phase 7: gezielt umbauen (8.1–8.3), dann weiterbauen |
| 081 | 2026-10-13 | Aktiv | STRATEGISCH | METHODIK | Planung | Phase 8 geplant: V.22, V.25–V.32; 7.15, V.20, V.21, V.23, V.24 weiter zurückgestellt |
| 082 | 2026-10-13 | Aktiv | REAKTIV | MODUL | Architektur | Beziehung api → storage auch für Bildprüfung und Größengrenzen |
| 083 | 2026-10-13 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Übernehmen ersetzt Abschnitte (Rückfrage); Vorlage „Aussehen“ und „Wesen und Geschichte“ |
| 084 | 2026-10-13 | Aktiv | OPERATIV | UI | Bedienung | Vorbelegung „Bild erzeugen“ aus „Aussehen“, Geografie der Karte, Genre und Atmosphäre |
| 085 | 2026-10-13 | Aktiv | OPERATIV | PERFORMANCE | Architektur | Kapitel-Kurzfassung nur mit den Kurzfassungen der Kapitel davor |
| 086 | 2026-10-13 | Aktiv | OPERATIV | PERFORMANCE | Architektur | Weltenbauer bekommt Regeln und Zeitlinie im Wortlaut |
| 087 | 2026-10-13 | Aktiv | OPERATIV | SCHNITTSTELLE | Architektur, API | Weltenbauer aus dem Manuskript – Fundstellen im Gespräch |
| 088 | 2026-10-13 | Aktiv | OPERATIV | DATENMODELL, PERFORMANCE | Architektur, Datenmodell | Verweise per @Name zuerst in der Auffüllung; ortsgebundene Regeln |
| 089 | 2026-10-18 | Aktiv | STRATEGISCH | MODUL, METHODIK | Architektur | Pflichtfrage nach Phase 8: gezielt umbauen (9.1, 9.2), dann weiterbauen |
| 090 | 2026-10-18 | Aktiv | STRATEGISCH | METHODIK | Planung | Phase 9 geplant: V.34–V.37 übernommen; V.20, V.21, V.23, V.24, V.33 weiter zurückgestellt |
| 091 | 2026-10-18 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Gliederung der Kanon-Einträge bleibt Markdown; der Server kennt die Abschnitte je Kategorie (α, β verworfen) |
| 092 | 2026-10-18 | Aktiv | OPERATIV | DATENMODELL, PERFORMANCE | Datenmodell, Architektur | Feste Abschnitte je Art: Vorlage im Formular, Weltenbauer, Import; Abschnitte in der Anfrage unter dem Namen |
| 093 | 2026-10-19 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Beziehungen als Zeile mit @Name im Abschnitt „Beziehungen“; Gegenseite berechnet angezeigt |
| 094 | 2026-10-21 | Aktiv | OPERATIV | UI | Bedienung | Bilder vom Bedarf her: Orte für Karten ankreuzen, Hinweis bei fehlendem Aussehen |
| 095 | 2026-10-25 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Herkunft erzeugter Bilder in einer Begleitdatei neben dem Bild |
| 096 | 2026-10-25 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE, UI | Datenmodell, API | Modell je Aufgabe in `system/modelle.md`, eigene Seite „Einstellungen“ |
| 097 | 2026-10-26 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE, SECURITY | Datenmodell, API, Datenschutz | Bild zu Bild: ein gespeichertes Bild als Grundlage, Herkunft nennt sie |
| 098 | 2026-11-04 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Archivieren, endgültig löschen nur aus dem Archiv; Kapitel löschen mit Umnummerierung |
| 099 | 2026-11-04 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Cache-Token in der Verbrauchsdatei, Anzeige erst mit 9.11 |
| 100 | 2026-11-04 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE, PERFORMANCE | Datenmodell, API | Verbrauch je Welt und Geschichte, Seite „Verbrauch“, schnellerer YAML-Leser |
| 101 | 2026-11-05 | Aktiv | OPERATIV | STACK | Externe Abh., Lizenz | Recherche über Wikipedia und D&D-Regelwerk, sparsamere Websuche, Namenslisten, Fragenliste je Art |
| 102 | 2026-11-05 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, Architektur, API | Weltbezug je Gast und Einpassen durch den Weltenbauer |
| 103 | 2026-11-05 | Aktiv | OPERATIV | PERFORMANCE | – (Erkenntnis, Reifegrad) | Kontexttreue belastbar bis etwa 30 Kapitel; Nachmessen ab 25 Kapiteln (D.25) |
| 104 | 2026-11-05 | Aktiv | STRATEGISCH | MODUL, METHODIK | Architektur | Pflichtfrage nach Phase 9: weiterbauen mit drei kleinen Umbauten (10.1, 10.2, 10.4) |
| 105 | 2026-11-05 | Aktiv | STRATEGISCH | METHODIK | Planung | Phase 10 geplant: Kanon-Pflege, Bilder (mit Auflösung), Schreiben nachvollziehen; V.20 verworfen; Weltenbauer und Veröffentlichung zurückgestellt |
| 106 | 2026-11-05 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Löschen eines Kanon-Eintrags nimmt seine Verweise in Geschichten mit, Folgenliste, Bestätigung per Klick |
| 107 | 2026-11-05 | Aktiv | OPERATIV | SCHNITTSTELLE | API | Figurenkarte nimmt „Wesen“ über die Abschnittsregel; Weltabschnitte auf Wortgrenze |
| 108 | 2026-11-05 | Aktiv | OPERATIV | UI | Anfrage | „Aussehen herauslösen“ auch für Orte und Gegenstände; „Lage“ bleibt draußen |
| 109 | 2026-11-05 | Aktiv | OPERATIV | SCHNITTSTELLE | API | Auflösung und Qualität bei „Bild erzeugen“; erzeugte Bilder bis 4.096 Pixel |
| 110 | 2026-11-05 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Bilder im Manuskript und im E-Book |
| 111 | 2026-11-05 | Aktiv | OPERATIV | SCHNITTSTELLE | Anfrage, API | Hauptbilder genannter Einträge beim Schreiben auf Knopfdruck mitschicken |
| 112 | 2026-11-05 | Aktiv | OPERATIV | STACK | Externe Abh. | Build der Oberfläche auf Node.js 26.12.1 LTS (npm 11.20.0) |
| 113 | 2026-11-06 | Aktiv | ERKENNTNIS | PERFORMANCE | – (Ergebnis Schritt 10.10) | Hermes 4 bleibt wie heute: Denken nicht nutzbar, keine Einstellung mit Wirkung; Längengrenze als V.51 |
| 114 | 2026-11-07 | Abgelöst durch ADR-129 | OPERATIV | ABHÄNGIGKEIT | Externe Abh. | Runware als zweiter Bildanbieter (10.8) |
| 115 | 2026-11-07 | Abgelöst durch ADR-129 | OPERATIV | SECURITY, DATENMODELL, SCHNITTSTELLE | Sicherheit, Datenmodell, Architektur, API | Runware: Erwachseneninhalte ohne Prüfung, Modelle und LoRAs in den Einstellungen (10.8) |
| 116 | 2026-11-08 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell | Schreib-Anfragen im Wortlaut festhalten: letzte 50 je Geschichte, mit Antwort, eigener Reiter (10.9) |
| 117 | 2026-11-08 | Aktiv | STRATEGISCH | MODUL, SECURITY, METHODIK | Architektur | Pflichtfrage nach Phase 10: klein umbauen (11.1–11.3), danach weiterbauen |
| 118 | 2026-11-08 | Aktiv | STRATEGISCH | METHODIK | Planung | Phase 11 geplant: Figuren und Bilder, Bild-Kleinigkeiten, Schreiben, Weltenbauer; V.21, V.54, V.55 weiter verschoben |
| 119 | 2026-11-08 | Aktiv (Runware-Teil hinfällig durch ADR-129) | OPERATIV | SECURITY | Sicherheit | Bedrohungsmodell nach dem Nachtrag zu Runware bleibt belastbar (11.1) |
| 120 | 2026-11-08 | Aktiv | OPERATIV | DATENMODELL | Datenmodell | Schreib-Anfragen nicht im Suchindex, Trennzeilen im Text gekennzeichnet (11.3) |
| 121 | 2026-11-08 | Aktiv | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Fester Startwert beim Bilderzeugen und vollständige Herkunft (11.4) |
| 122 | 2026-11-08 | Aktiv | OPERATIV | STACK | Build-Pipeline | Pre-Commit-Hook markdownlint nutzt das Node aus dem PATH (D.28) |
| 123 | 2026-11-08 | Aktiv (Regel „nichts erfunden“ geändert durch ADR-124) | OPERATIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, Architektur, API | Figuren-Assistent: „Aussehen“ als Zeilen, englische „Bildbeschreibung“ im Eintrag, grok-4.6 (11.5) |
| 124 | 2026-11-08 | Aktiv | REAKTIV | SCHNITTSTELLE | API, KI-Aufgabe | Figuren-Assistent schlägt das Aussehen aus Eintrag und Welt vor, du wählst (11.5) |
| 125 | 2026-11-09 | Abgelöst durch ADR-129 | OPERATIV | SECURITY | Sicherheit | Krea 2 Turbo und 26 geprüfte LoRAs in die Runware-Liste, Eintragen vom Mac, Stichprobe (11.17) |
| 126 | 2026-11-09 | Aktiv (LoRAs und Runware-Liste hinfällig durch ADR-129) | OPERATIV | DATENMODELL, SCHNITTSTELLE, MODUL | Datenmodell, API, Architektur | Bildrezepte: weltübergreifend unter `system/`, füllen das Fenster „Bild erzeugen“, Code neben der Runware-Liste (11.6) |
| 127 | 2026-12-08 | Aktiv | OPERATIV | STACK | Externe Abh. | httpx2 2.18.1 statt httpx im Server und in den Tests, mypy 2.4.1 (D.5); D.3 entfällt |
| 128 | 2026-12-08 | Aktiv | ERKENNTNIS | DEPLOYMENT, SECURITY | Deploy | Reverse Proxy dauerhaft Traefik 3.7.20 im Pangolin-Stack des Eigentümers, seit 2026-12-04 (D.9); Folgeschritte D.30, D.31, D.33 |
| 129 | 2026-12-08 | Aktiv | REAKTIV | ABHÄNGIGKEIT, SCHNITTSTELLE, SECURITY | Externe Abh., Architektur, API, Sicherheit | Runware entfernt, Bildanbieter offen; Schnittstelle `ImageProvider` bleibt (11.18) |
| 130 | 2026-12-09 | Aktiv | REAKTIV | DATENMODELL, SCHNITTSTELLE, MODUL, SECURITY | Datenmodell, Architektur, API, Sicherheit | TypingMind-Chats als Kanon-Quelle: abschnittsweise auslesen, Mehrfachfunde zusammenführen, Vorschau vor dem Speichern (11.19) |
| 131 | 2026-12-09 | Aktiv | REAKTIV | DATENMODELL, SCHNITTSTELLE, MODUL | Datenmodell, Architektur, API | Kanon-Einträge über Welten abgleichen: Gruppen verknüpfter Einträge unter `system/`, Abweichung angezeigt, Angleichen mit Vorschau (11.20) |
| 132 | 2026-12-09 | Aktiv | REAKTIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Eintrag in andere Welten kopieren (verknüpft), Änderungen ohne KI nachziehen, Abgleich vereinfachen (11.22) |
| 133 | 2026-12-09 | Aktiv | REAKTIV | MODUL | Architektur | Kontext-Auswahl nach der Szene: feste Anteile (Kanon 35 %, Fundstellen 10 %), Rangfolge per Volltext ohne KI, feste Reihenfolge für den Cache (11.25, V.61) |
| 134 | 2026-12-10 | Aktiv | REAKTIV | DATENMODELL, SCHNITTSTELLE | Datenmodell, API | Vorab-Denken je Modell einstellbar: Stufen aus dem Katalog, Feld `denken` in `system/modelle.md`, Zuschlag auf die Längengrenze (11.28) |
| 135 | 2026-12-10 | Aktiv | REAKTIV | SCHNITTSTELLE | API | Widersprüche beim Zusammenführen einzeln entscheiden: Widersprüche mit Satz im Text und Aussage je Fassung, Auswahl in der Vorschau ohne weitere Anfrage (11.30) |
| 136 | 2026-12-10 | Aktiv | STRATEGISCH | METHODIK | Pflichtfrage (STOPP Phasen-Wucherung) | Phase 11 gezielt klein umbauen: auslaufen lassen, Phase 12 mit 15 Schritten, Figurenkarten-Import in vier Teilen, Abruf fremder Quellen vorab entscheiden |
| 137 | 2026-12-10 | Aktiv | ERKENNTNIS | SCHNITTSTELLE | API | Figurenkarte als Figur übernehmen: Karte in Teile zerlegen, Eigenschaften wählen und Abschnitten zuordnen, Gast-Figur in „Fremde Figuren“; ersetzt ADR-065 Regel 1 für Karten (12.3) |
| 138 | 2026-12-10 | Aktiv | ERKENNTNIS | SCHNITTSTELLE | API, neue KI-Aufgabe | Figurenkarten übertragen: eigene Aufgabe „kartenuebertragung“ mit Ausweichmodell bei Ablehnung; Übertragung ins Deutsche und Entfernen abhängiger Stellen je Kartenteil, Kosten vorher (12.5) |
| 139 | 2026-12-11 | Aktiv | STRATEGISCH | SICHERHEIT | Sicherheit, Architektur | Bilder von fremden Adressen: Server holt jede öffentliche https-Adresse auf Klick mit festgehaltener, geprüfter Zieladresse, ohne ungeprüfte Weiterleitung, Grenzen für Größe, Zeit und Format; Browser kodiert neu; verständlicher Grund je abgelehntem Bild (12.2) |

### Reaktiv-Quote

Anzahl `[REAKTIV]`-ADRs / Gesamtzahl der letzten 10 ADRs (Bezugsgröße nach `docs/project-context.md` Abschnitt 6).

- **Aktueller Wert:** 6 / 10 (60 %) über ADR-130 bis ADR-139 – **über der Schwelle** (30 %). Reaktiv: ADR-130 bis ADR-135. Nicht reaktiv: ADR-136 (Pflichtfrage, strategisch), ADR-137 bis ADR-139 (in der Neuplanung von Phase 12 als 12.3, 12.5 und 12.2 vorgesehen). Die Reflexion bleibt die Pflichtfrage (ADR-136). Vorheriger Wert: 7 / 10 (70 %) über ADR-129 bis ADR-138 – **über der Schwelle** (30 %). Reaktiv: ADR-129 bis ADR-135. Nicht reaktiv: ADR-136 (Pflichtfrage, strategisch), ADR-137 und ADR-138 (beide in der Neuplanung von Phase 12 als 12.3 und 12.5 vorgesehen; 12.5 war dort schon als freigabepflichtig geführt). Die Reflexion bleibt die Pflichtfrage (ADR-136); die Quote sinkt, sobald ADR-129 bis ADR-135 aus dem Fenster fallen. Vorheriger Wert: 7 / 10 (70 %) über ADR-128 bis ADR-137 – **über der Schwelle** (30 %). Reaktiv: ADR-129 bis ADR-135. Nicht reaktiv: ADR-128, ADR-136 (Pflichtfrage, strategisch) und ADR-137 (in der Neuplanung von Phase 12 vorgesehen – offen benannt: nicht als Kunstgriff, die Quote zu senken; inhaltlich ist der Import ein Wunsch des Eigentümers vom 2026-12-10). Die Reflexion zu dieser Überschreitung ist die Pflichtfrage selbst (ADR-136, Bewertung Befund 1: Wucherung aus Wünschen ohne Puffer, keine Modulgrenze verschoben); kein eigener Reflexions-Schritt. Vorheriger Wert: 7 / 10 (70 %) über ADR-126 bis ADR-135 – **über der Schwelle** (30 %); Reflexions-Schritt 11.31 vor dem Bau von 11.30 (Ergebnis dort). Reaktiv: ADR-135 (Widersprüche einzeln entscheiden, 11.30: Wunsch des Eigentümers nach 11.20/11.22; Erweiterung der Antwort des Zusammenführens in `api.flows.linking` und der Anfrage in `context.linking`, keine Modulgrenze berührt), ADR-134, ADR-133, ADR-132, ADR-131, ADR-130, ADR-129. Nicht reaktiv: ADR-126 bis ADR-128. Vorheriger Wert: 6 / 10 (60 %) über ADR-125 bis ADR-134 – **über der Schwelle** (30 %); Reflexions-Schritt 11.29 vor dem Bau von 11.28 (Ergebnis dort). Reaktiv: ADR-134 (Vorab-Denken je Modell, 11.28: Wunsch des Eigentümers nach dem Versuch 11.27; Feld in `system/modelle.md` und Erweiterung von `ModelCatalog`, keine Modulgrenze berührt), ADR-133, ADR-132, ADR-131, ADR-130, ADR-129. Nicht reaktiv: ADR-125 bis ADR-128. Vorheriger Wert: 6 / 10 (60 %) über ADR-124 bis ADR-133 – **über der Schwelle** (30 %); Reflexions-Schritt 11.26 vor dem Bau von 11.25 (Ergebnis dort). Reaktiv: ADR-133 (Kontext-Auswahl nach der Szene, 11.25: Entscheidung des Eigentümers nach dem Versuch V.61, in der Planung von Phase 11 nicht vorgesehen; Änderung innerhalb des Moduls `context`, keine Modulgrenze berührt), ADR-132 (Eintrag in andere Welten kopieren, 11.22), ADR-131 (11.20), ADR-130 (11.19), ADR-129 (11.18), ADR-124 (11.5). Nicht reaktiv: ADR-125 bis ADR-128 (Begründungen siehe vorheriger Wert). Vorheriger Wert: 5 / 10 (50 %) über ADR-123 bis ADR-132 – **über der Schwelle** (30 %); Reflexions-Schritt 11.23 vor dem Bau von 11.22 (Ergebnis dort). Reaktiv: ADR-132 (Eintrag in andere Welten kopieren, 11.22: Rückmeldung des Eigentümers nach der Probe von 11.20 – „sehr fummelig“ – und neuer Wunsch, bewährte Einträge zu verteilen; baut auf `canon.links` auf, ohne Umbau), ADR-131, ADR-130, ADR-129, ADR-124 (Begründungen wie zuvor). Nicht reaktiv: ADR-128, ADR-127, ADR-126, ADR-125, ADR-123. Vorheriger Wert: 4 / 10 (40 %) über ADR-122 bis ADR-131, Begründungen im Verlauf (Archiv) und in 11.21.
- **Schwellenwert (in `project-context.md` festgelegt):** 30 % `[REAKTIV]`-Anteil über die letzten 10 ADRs (Klasse M).
- **Bei Überschreitung:** STOPP, Reflexion in `fahrplan.md` ergänzen, prüfen ob Architektur-Refactoring nötig ist.

---

<!-- ANCHOR:teil-b-architecture-decision-records -->
## Teil B: Architecture Decision Records

<!-- Detailteil. Einzelne ADRs werden nur bei konkretem Bedarf gelesen –
     z. B. wenn ein Schritt einen referenzierten ADR berührt. -->

### Format

Jeder ADR folgt diesem Schema. Keine Abweichung.

```text
### ADR-NNN: [Kurztitel]

- **Datum:** YYYY-MM-DD
- **Status:** Aktiv | Überholt durch ADR-M | Verworfen
- **Tags:** [aus Tag-Liste unten]
- **Phasentyp-Kontext:** [ERKUNDUNG | UMSETZUNG | STABILISIERUNG | INITIALISIERUNG]
- **Reifegrad-Wirkung:** [welche Architektur-Bestandteile gehen durch diesen ADR auf welchen Reifegrad – falls zutreffend]
- **Kategorie:** [aus CLAUDE.md Abschnitt 4 oder "Methodik"]
- **Kontext:**
  [Problem, Rahmenbedingungen, was stand an, 2–5 Sätze]
- **Optionen:**
  - **A:** [Beschreibung] – Konsequenzen: [...]
  - **B:** [Beschreibung] – Konsequenzen: [...]
  - **C:** [falls relevant]
- **Entscheidung:** [Welche Option, warum]
- **Vision-Frage, die entschied:** [bei Architektur-Entscheidungen Pflicht, sonst „n/a": die fachliche/Vision-Frage aus dem `ENTSCHEIDUNG ERFORDERLICH`-Block (CLAUDE.md Abschnitt 4), die der Mensch beantwortet hat, plus seine Antwort. Macht nachvollziehbar, *worauf* die Wahl beruhte, nicht nur *dass* sie getroffen wurde.]
- **Konfidenz zum Zeitpunkt:** [bei Architektur-Entscheidungen Pflicht, sonst „n/a": hoch/mittel/niedrig + Umkehrbarkeit billig/teuer, aus der Selbstprüfung in `templates/architektur-heuristiken.md` Teil 3. Bei niedriger Konfidenz auf belastbarer Architektur: Verweis auf den ERKUNDUNG-Schritt, der die Annahme später validiert.]
- **Konsequenzen:**
  - [Welche Regeln folgen daraus]
  - [Welche Einschränkungen entstehen]
  - [Welche weiteren Entscheidungen werden dadurch nötig]
- **Abgeleitete Regel:** [Falls aus diesem ADR eine Regel für wiederkehrende Fälle entsteht, hier benennen und in Teil C aufnehmen]
```

### Tags

Jeder ADR trägt mindestens **einen Klassifikations-Tag** und beliebig viele Themen-Tags.

#### Klassifikations-Tags (genau einer pflichtig)

- `[STRATEGISCH]` – in der Konzeptphase oder Initialisierung getroffene Grundsatzentscheidung. Stack-Wahl, Architektur-Pattern, Modul-Schnitt.
- `[OPERATIV]` – während der Umsetzung getroffene Entscheidung im Rahmen geplanter Architektur. Bibliothekswahl innerhalb des Stacks, konkrete Schnittstellen-Spezifikation, Datenmodell-Detail.
- `[REAKTIV]` – Entscheidung, die nötig wurde, weil bei der Umsetzung etwas Unerwartetes auftrat. Workaround, Pivot, nachträgliche Architekturänderung. **Reaktive ADRs sind ein Indikator** – ihre Häufung in einem Modul deutet darauf hin, dass die Architektur dort nicht trägt. **Pflicht:** Jede Architekturentscheidung (Kategorien 1, 2, 4, 5 aus CLAUDE.md Abschnitt 4), die während einer STABILISIERUNG-Phase fällt, wird `[REAKTIV]` klassifiziert (CLAUDE.md Abschnitt 6, „Reaktiv-ADR-Disziplin").
- `[ERKENNTNIS]` – Entscheidung als Resultat einer Erkundungsphase oder eines Spikes. Validiert oder widerlegt eine vorherige Annahme.

#### Themen-Tags (optional, mehrere möglich)

- `[STACK]`, `[MODUL]`, `[SCHNITTSTELLE]`, `[DATENMODELL]`, `[SECURITY]`, `[PERFORMANCE]`, `[DEPLOYMENT]`, `[OBSERVABILITY]`, `[METHODIK]`

### Nummerierung

Durchgehend, keine Lücken. Auch verworfene oder überholte Einträge behalten ihre Nummer.

### Einträge

Alle Einträge ADR-001 bis ADR-009 entstanden in Modus 2 (Projektinitialisierung) am 2026-09-26. Entscheider ist in allen Fällen der Eigentümer; die KI hat Optionen und Empfehlungen vorgelegt. Wo der Eigentümer anders entschied als empfohlen, steht das neutral im Feld „Entscheidung". Quelle der Angaben: Dialog der Modus-2-Session, festgehalten in der Übergabe-Datei `docs/modus-2-stand.md` (im Initialisierungs-Commit entfernt, in der Git-Historie erhalten), sowie die zum selben Datum befüllten Pflicht-Dokumente.

#### ADR-001: Projektgrößen-Klasse M und Zuschnitt des Vorlagen-Sets

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Methodik
- **Kontext:** Modus 2 verlangt eine zweistufige Klassifikation (`templates/projektstart.md` Abschnitt 2). Stufe 1 (Vision) ergab die Hypothese M: ein Nutzer, eine Betriebseinheit, wenige externe Dienste (OpenRouter), ein fachlich dichter Kern (Kanon, Manuskript, Kontext). Risiko Richtung G war ein möglicher zweiter Speicher für die Kontext-Zusammenstellung langer Geschichten. Stufe 2 (Architektur, Schritt 4) zählte 7 Module (4 fachliche plus `ui`, 2 technische Schichten) und mehr als 5 externe Bibliotheken – zwei G-Indikatoren auf dem Papier.
- **Optionen:**
  - **A:** Klasse M – Konsequenzen: alle Pflicht-Dokumente in voller Form, `docs/requirements.md` verkürzt aus der Vision abgeleitet, Fahrplan mit 3–5 Phasen, CI mit vollem Gate-Satz je Sprache.
  - **B:** Klasse G – Konsequenzen: eigener Anforderungsdialog, Tests je Muss-Anforderung, strengerer Reaktiv-Schwellenwert, Aufteilung von Architektur und ADRs in Unterdokumente; mehr Dokumentationsaufwand ohne erkennbaren Nutzen bei einem Nutzer.
- **Entscheidung:** A – Klasse M. Die Stufe-2-Indikatoren (eine Betriebseinheit, synchrone Kommunikation, eine Quelle der Wahrheit in Dateien mit abgeleitetem Index, ein Nutzer) sprechen für M; die Modulzahl ergibt sich aus der fachlichen Trennung, nicht aus Verteilung. Hypothese vom Eigentümer nach Schritt 1 nicht beanstandet und im Sicherheitsgrundriss (Schritt 4a) ausdrücklich bestätigt.
- **Vision-Frage, die entschied:** n/a (Methodik-Entscheidung)
- **Konfidenz zum Zeitpunkt:** n/a (Methodik-Entscheidung)
- **Konsequenzen:**
  - Struktur: `docs/decisions.md` als Einzeldatei mit Teil A–C, Teil D optional (genutzt für den Kostenrahmen, BDR-001); `docs/architecture.md` als ein Dokument; `docs/fahrplan.md` mit fünf Phasen plus datierten, ausgelösten und verschobenen Schritten; `docs/requirements.md` und `docs/onboarding-runbook.md` angelegt.
  - Reaktiv-Schwellenwert 30 % über die letzten 10 ADRs (`docs/project-context.md` Abschnitt 6).
  - Reklassifikation nach `templates/projektstart.md` Abschnitt 2.4, falls sich ein zweiter Speicher oder weitere Betriebseinheiten als nötig erweisen.
  - Die temporäre Übergabe-Datei `docs/modus-2-stand.md` entfällt mit dem Initialisierungs-Commit (Modus 2 Schritt 12).
- **Abgeleitete Regel:** keine (Einzelfall-Entscheidung)

#### ADR-002: Stack – Web-App mit Python-Server und TypeScript-Oberfläche

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[STACK]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** keine unmittelbare; die Bausteine sind Grundlage der `[VORLÄUFIG]`-Module in `docs/architecture.md`
- **Kategorie:** Externe Abhängigkeiten (`CLAUDE.md` Abschnitt 4, Kategorie 3)
- **Kontext:** Die Vision lässt die Technologie offen (Vision 6), verlangt aber Cloud-KI mit freier Modellwahl, Nutzung am Smartphone und offene Formate (Vision 7). Nach der Bestandsprüfung (`docs/research/bestandspruefung.md`) und der Grundsatzentscheidung für einen Eigenbau (ADR-004) standen Plattform, Bausteine und Versionen an.
- **Optionen:**
  - **A:** Web-App durchgehend in TypeScript – Konsequenzen: eine Sprache für Server und Oberfläche; schwächeres Ökosystem für KI-Werkzeuge (Kontext, Zusammenfassung, Suche).
  - **B:** Eigene Web-App, Server in Python, Oberfläche in TypeScript – Konsequenzen: zwei Sprachen und zwei Werkzeugketten; stärkstes Ökosystem für KI-Werkzeuge; Server, Zugangsschutz, Backups und das Gate vor dem ersten öffentlichen Deployment (`CLAUDE.md` Abschnitt 12) werden Pflicht.
  - **C:** Obsidian-Plugin – Konsequenzen: kein eigener Server, kein Zugangsschutz, kein Sicherheits-Gate; Obsidian ist kostenlos für jeden Zweck (obsidian.md/license, Stand 2025-02-20), Plugins laufen mobil ohne Node/Electron (docs.obsidian.md, Mobile development); Bindung an die Plugin-Schnittstelle von Obsidian.
- **Entscheidung:** B. **Empfehlung der KI war C** (Konfidenz mittel), begründet mit dem Wegfall von Server, Zugangsschutz und Sicherheits-Gate. **Der Eigentümer entschied sich für B.** Grund des Eigentümers: Python ist bei KI-Werkzeugen (Kontext, Zusammenfassung, Suche) am stärksten verbreitet – das wiegt für ihn schwerer als eine einzige Sprache. Bausteine (Eigentümer, 2026-09-26): Server FastAPI; Oberfläche React; Editor CodeMirror 6 mit sichtbarem Markdown; KI-Anbindung an OpenRouter direkt über httpx, erweiterbar für weitere Anbieter parallel (FR-025); Werkzeuge uv (Python) und npm (Oberfläche). Die KI hatte für die Oberfläche zunächst Svelte empfohlen und die Empfehlung selbst zugunsten React revidiert (größerer Bestand an Beispielen; Svelte 5 hat 2024 die Schreibweise umgestellt, das erhöht das Fehlerrisiko bei KI-geschriebenem Code; Konfidenz mittel). Versionen nach Versions-Verifikation, vom Eigentümer bestätigt am 2026-09-26 (`docs/research/versions-verifikation.md`, übernommen in `docs/project-context.md` Abschnitt 3): Python 3.14.7, TypeScript 6.0.3, FastAPI 0.141.1 (`<0.142`), Pydantic 2.13.5, uvicorn 0.52.4, httpx 0.28.1, React/react-dom 19.2.8, Vite 8.3.1, @vitejs/plugin-react 6.1.1, CodeMirror 6 (@codemirror/state 6.7.6, view 6.43.13, autocomplete 6.20.3, lang-markdown 6.5.2), Node.js 24.21.0 (nur Build), uv 0.12.19, npm 11.19.0.
- **Vision-Frage, die entschied:** „Möchtest du in einer vorhandenen Schreib-App schreiben, die das Skriptorium erweitert – oder in einer eigenen Webseite, die komplett nach dir gebaut ist und dafür Server und Pflege braucht?" → eigene Webseite. Zwischen A und B ausschlaggebend die Abwägung des Eigentümers „starkes KI-Ökosystem vor einer einzigen Sprache"; der Verzicht auf Obsidian nimmt Server, Zugangsschutz und Sicherheits-Gate bewusst in Kauf.
- **Konfidenz zum Zeitpunkt:** Empfehlung C: mittel. Svelte→React-Revision: mittel. Umkehrbarkeit: teuer (Plattform- und Sprachwahl trägt den gesamten Code).
- **Konsequenzen:**
  - Stack-Fixierung in `docs/project-context.md` Abschnitt 3; Major-Updates brauchen erneute Verifikation und einen ADR.
  - Verworfene Alternativen (Obsidian-Plugin, TypeScript-only, Svelte, TipTap) stehen in `docs/architecture.md` Abschnitt 8.
  - Nachprüfungen und Wechsel im Ablaufdaten-Register (`docs/project-context.md` Abschnitt 8) mit Fahrplan-Schritten: httpx auf Python 3.14.7 (1.3) und Nachprüfung (D.3), TypeScript 7 (D.2), Node 24 → 26 LTS (D.1).
  - Entwicklungswerkzeuge (Linter, Typprüfer, Test-Runner) werden im Projektgerüst (Schritt 2.1) gepinnt; ein YAML-Parser ist eine neue, freigabepflichtige Abhängigkeit (Schritt 2.2).
  - Server, Zugangsschutz und Gate sind Pflicht (siehe ADR-006).
- **Abgeleitete Regel:** Regel-001 (Versionswahl innerhalb einer Linie)

#### ADR-003: Architektur – modularer Monolith, Markdown-Dateien plus SQLite-Index, Kontext-Verfahren

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[DATENMODELL]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** Architektur-Pattern „Modularer Monolith" → `[BELASTBAR]`. Module, Schnittstellen, Datenmodell und Kontext-Verfahren bleiben `[VORLÄUFIG]`; Token-Budget `[VORLÄUFIG]` bis Schritt 1.1.
- **Kategorie:** Architekturänderungen und Datenmodell (`CLAUDE.md` Abschnitt 4, Kategorien 1 und 4)
- **Kontext:** Ein Nutzer, ein Betriebsziel, fachlich dichter Kern. Anlass des Projekts sind Kosten und Kontextgrenzen, weil heute bei jeder Anfrage der gesamte Verlauf mitgeschickt wird (Vision 2, 4). Zu entscheiden waren Bauweise, Speicherform und das Verfahren, mit dem eine KI-Anfrage zusammengestellt wird.
- **Optionen:**
  - **Bauweise A:** modularer Monolith – eine Betriebseinheit mit fachlich getrennten Modulen (`canon`, `manuscript`, `context`, `ai_gateway`, `storage`, `api`, `ui`).
  - **Bauweise B:** mehrere getrennt betriebene Dienste – kein Nutzen bei einem Nutzer, mehr Betriebsaufwand.
  - **Speicher A:** nur Markdown-Dateien, kein zweiter Speicher.
  - **Speicher B:** Markdown-Dateien mit YAML-Kopf als Quelle der Wahrheit plus SQLite-Suchindex, der jederzeit vollständig aus den Dateien neu aufgebaut werden kann.
  - **Speicher C:** nur Datenbank – widerspricht offenen, lesbaren Formaten (Vision 7, FR-020).
  - **Kontext-Verfahren:** feste Vorrangfolge unter Token-Budget – (1) Regeln und Schreibanweisung inkl. Figuren-Schreibweise, (2) per `@` genannte Einträge und Einträge der Figuren der Szene, (3) Gesamtzusammenfassung und Kapitel-Kurzfassungen, (4) letzte Manuskript-Seiten wörtlich; Alternative „ganzen Verlauf mitschicken" (Ist-Zustand TypingMind).
- **Entscheidung:** Bauweise A (Empfehlung der KI über Heuristik 1.3: ein Nutzer, ein Betriebsziel, fachliche Komplexität; Konfidenz hoch). **Speicher: Empfehlung der KI war A („nur Dateien"); der Eigentümer entschied sich für B.** Einen eigenen Grund hat der Eigentümer nicht genannt; Option B war ihm als „wie A, dazu schnellere Suche bei sehr großen Beständen; zweiter Speicher, mehr Fehlerquellen, heute kein belegter Bedarf" vorgelegt. Begründung der KI-Empfehlung A: Default-Bias aus `templates/architektur-heuristiken.md` Teil 1 (einfachste Option, bis Bedarf belegt ist); der Index sollte ein späterer Ausbau per ADR bleiben. Umsetzung von B: Die Markdown-Dateien bleiben Quelle der Wahrheit, der SQLite-Index ist jederzeit aus ihnen neu aufbaubar. Kontext-Verfahren wie oben mit Startbudget 30.000 Token Eingabe, ausdrücklich `[VORLÄUFIG]`; Festlegung von Startmodell und Budget im Erkundungsschritt 1.1.
- **Vision-Fragen, die entschieden:** Bauweise: „Soll das Skriptorium irgendwann viele Nutzer gleichzeitig bedienen?" → nein (Vision 5). Speicher: „Ist es dir wichtig, deine Welten und Texte jederzeit direkt als Dateien öffnen und sichern zu können?" → Dateien bleiben Quelle der Wahrheit, zusätzlich Index. Kontext-Verfahren: „Bist du bereit, Kapitel-Zusammenfassungen bei Bedarf kurz zu prüfen, damit der Handlungsstand stimmt?" → Verfahren nach Erklärung bestätigt.
- **Konfidenz zum Zeitpunkt:** Bauweise hoch; Speicherform mittel (Tempo bei Geschichten von 500.000 Token nicht gemessen); Kontext-Verfahren mittel (verbreitetes Verfahren, für diesen Kanon nicht erprobt) – bewusst `[VORLÄUFIG]`, geprüft in Schritt 1.1, Beförderung in Schritt 1.4. Umkehrbarkeit: Bauweise mittel, Speicherform mittel, Kontext-Verfahren billig (Budget und Bausteine sind Einstellungen).
- **Konsequenzen:**
  - Nur die Beziehungen der Modul-Karte (`docs/architecture.md` Abschnitt 2) sind erlaubt; `storage` ist die einzige Stelle, die Dateien und Index berührt; `context` liest nur; `ai_gateway` kennt keine Fachbegriffe.
  - Der Index enthält nichts, was nicht aus den Dateien wiederherstellbar ist; gesichert werden nur die Dateien.
  - Ein YAML-Parser für den Dateikopf ist eine neue externe Abhängigkeit – Freigabe in Schritt 2.2.
  - Die Prüfung „kein Kontextverlust" beim Referenzumfang ist erst möglich, sobald eine Geschichte ≥ 500.000 Token erreicht (Schritt D.4; FR-006 verworfen, ADR-009).
- **Abgeleitete Regel:** keine (Leitregeln stehen in `docs/architecture.md` Abschnitt 2)

#### ADR-004: Schlanker Eigenbau statt Anpassung eines vorhandenen Werkzeugs

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[STACK]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Architektur und externe Abhängigkeiten (`CLAUDE.md` Abschnitt 4, Kategorien 1 und 3)
- **Kontext:** Vision 7 bevorzugt die Wiederverwendung bestehender Open-Source-Bausteine (FR-021); Vision 9 ließ „Eigenbau vs. Anpassung" bewusst offen bis nach einer Bestandsprüfung. Die Bestandsprüfung (`docs/research/bestandspruefung.md`) ordnete The Story Nexus, Story Labyrinth und SillyTavern (alle AGPL-3.0) als Basis zur Anpassung denkbar ein, weitere Werkzeuge nur als Vorbild für Konzepte. Die unterscheidenden Funktionen (`@`-Menü, Gast-Figuren-Logik FR-017/FR-024) sind bei keinem Werkzeug belegt.
- **Optionen:**
  - **A:** Anpassung von The Story Nexus oder Story Labyrinth – Konsequenzen: schneller Start; fremde Form, Rückbau nötig (u. a. Mehrbenutzer-Rollen, großer Funktionsumfang), Differenzierungsmerkmale ohnehin neu zu bauen; AGPL-3.0 würde die Projektlizenz festlegen.
  - **B:** Schlanker Eigenbau, Konzepte aus der Bestandsprüfung übernehmen, kein fremder Code – Konsequenzen: später nutzbar, dafür genau in der Arbeitsweise des Eigentümers; Projektlizenz frei wählbar.
  - **C:** Praxistest der Kandidaten vorab – Konsequenzen: Erkenntnis aus Erprobung statt aus Code und Doku, Verzögerung vor jeder Umsetzung.
- **Entscheidung:** B (Empfehlung der KI über Heuristik 1.3 – weniger Abhängigkeiten – und Default-Bias; vom Eigentümer gewählt).
- **Vision-Frage, die entschied:** „Schnell mit einem fremden Werkzeug in dessen Form – oder etwas später genau in deiner Arbeitsweise?" → Antwort des Eigentümers: eigene Arbeitsweise.
- **Konfidenz zum Zeitpunkt:** mittel (belegt aus Code und Dokumentation, nicht erprobt); Umkehrbarkeit: teuer.
- **Konsequenzen:**
  - Kein fremdes Werkzeug als Code-Basis (`docs/project-context.md` Abschnitt 3, „Explizit nicht erlaubt"); jede Übernahme einzelner Code-Teile ist freigabepflichtig (Kategorien 3 und 8).
  - Übernommene Konzepte als Vorbild: u. a. `@`-Verweis (Writingway 2), Markieren → Kanon-Eintrag (NovelCrafter), chatgebundene Lorebooks als Muster für Gast-Verbindungen (SillyTavern), Markdown-Vault als offenes Format (Obsidian).
  - FR-021 (Bestandsprüfung vor der Stack-Entscheidung) ist damit erfüllt.
  - Mit der späteren Lizenzwahl AGPL-3.0 (ADR-005) entfällt der Lizenz-Nachteil von Option A; der Eigenbau bleibt aus den übrigen Gründen bestehen (Hinweis an den Eigentümer gegeben).
- **Abgeleitete Regel:** keine (Einzelfall-Entscheidung)

#### ADR-005: Projektlizenz AGPL-3.0

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Lizenz und Compliance (`CLAUDE.md` Abschnitt 4, Kategorie 8)
- **Kontext:** Vision 6 sieht Open Source vor und ließ die Lizenz bis nach der Bestandsprüfung offen. Nach ADR-004 (kein fremder Code) war die Wahl frei.
- **Optionen:**
  - **A:** freizügige Lizenz (z. B. MIT) – andere dürfen den Code auch in ein geschlossenes Produkt übernehmen.
  - **B:** Copyleft mit Netzwerk-Klausel (AGPL-3.0) – auch wer den Code als Online-Dienst betreibt, muss den Quelltext offenlegen; geschlossene Weiterverwertung ist ausgeschlossen.
- **Entscheidung:** B – AGPL-3.0. `LICENSE` enthält den Lizenztext aus der SPDX-Lizenzliste (`AGPL-3.0-only.txt`, abgerufen 2026-09-26; gnu.org aus der Arbeitsumgebung nicht erreichbar).
- **Vision-Frage, die entschied:** „Dürfen andere den Code in ein geschlossenes Produkt übernehmen?" → Antwort des Eigentümers: nein.
- **Konfidenz zum Zeitpunkt:** n/a (keine Architekturentscheidung)
- **Konsequenzen:**
  - Erlaubte Abhängigkeitslizenzen: MIT, BSD-2/3-Clause, Apache-2.0, ISC, PSF-2.0, MPL-2.0, LGPL (2.1 oder später, 3.0), GPL-3.0 (bzw. „2.0 oder später"), AGPL-3.0; Artistic-2.0 nur für Werkzeuge. Ausgeschlossen: GPL-2.0-only, proprietäre Lizenzen, Lizenzen mit Nutzungsbeschränkung – Abweichung nur per ADR (`docs/project-context.md` Abschnitt 6).
  - Jede neue Abhängigkeit wird vor der Freigabe gegen diese Liste geprüft.
- **Abgeleitete Regel:** keine (die Lizenzliste steht in `docs/project-context.md` Abschnitt 6)

#### ADR-006: Öffentlicher Betrieb mit Passwortschutz und Sicherheitsniveau ASVS 5.0.0

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[SECURITY]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** Sicherheitsniveau ASVS 5.0.0 L1 / Auth L2 → `[BELASTBAR]`. Bedrohungsmodell bleibt `[VORLÄUFIG]`; Host, Secrets im Betrieb und Backups bleiben `[OFFEN]` bis zu den Schritten 4.2–4.6.
- **Kategorie:** Sicherheit und Datenschutz sowie Build- und Deploy-Pipeline (`CLAUDE.md` Abschnitt 4, Kategorien 6 und 7)
- **Kontext:** Der Eigentümer will am Desktop und am Smartphone schreiben (Vision 7); Cloud-Hosting ist erlaubt (Vision 6). Im Sicherheitsgrundriss (Modus 2 Schritt 4a) standen die Erreichbarkeit und das Sicherheitsniveau an. Wichtigstes Gut laut Bedrohungsmodell ist der API-Schlüssel der KI-Anbieter, weil Missbrauch direkt Geld kostet.
- **Optionen:**
  - **Erreichbarkeit A:** nur im privaten Netz erreichbar – kleinere Angriffsfläche.
  - **Erreichbarkeit B:** öffentlich im Internet auf einem gemieteten Server (VPS), geschützt durch Passwort – volles Gate vor dem ersten öffentlichen Deployment (`CLAUDE.md` Abschnitt 12) mit eigenem Fahrplan-Schritt davor.
  - **Sicherheitsniveau:** OWASP ASVS 5.0.0 Stufe 1 für die gesamte Anwendung, Stufe 2 für Authentifizierung und Sitzungsverwaltung.
- **Entscheidung:** **Empfehlung der KI war Erreichbarkeit A (nur privates Netz); der Eigentümer entschied sich für B (öffentlich mit Passwort auf VPS).** Einen eigenen Grund hat der Eigentümer nicht genannt. Sicherheitsniveau: ASVS 5.0.0 L1, Authentifizierung und Sitzung L2 – vom Eigentümer freigegeben.
- **Vision-Frage, die entschied:** „Ist eine einmal eingerichtete VPN-App auf deinen Geräten für dich in Ordnung – oder muss das Skriptorium von jedem beliebigen Gerät ohne Vorbereitung erreichbar sein?" → Erreichbarkeit ohne Vorbereitung (Option B). Sicherheitsniveau: Obergrenze aus Schutzbedarf normal, Anmeldung als einzige Barriere strenger.
- **Konfidenz zum Zeitpunkt:** Empfehlung A mittel (verbreitetes Muster; Bedingungen des VPN-Dienstes nicht geprüft). Umkehrbarkeit: billig (später privat machen oder öffentlich lassen ist eine Betriebsfrage).
- **Konsequenzen:**
  - Das Gate vor dem ersten öffentlichen Deployment gilt vollständig; es steht als eigener Schritt 4.6 vor dem Deployment-Schritt 4.7.
  - Das Sicherheitsniveau ist Obergrenze für den Sicherheitsaufwand (`CLAUDE.md` Abschnitt 6): jede Maßnahme nennt die ASVS-Anforderung, die sie erfüllt; alles darüber hinaus wird als optional vorgelegt.
  - Alle Endpunkte außer Gesundheitsprüfung und Anmeldung verlangen eine gültige Sitzung (Schritt 2.6); der OpenRouter-Schlüssel trägt eine Ausgabengrenze beim Anbieter.
  - Jede Änderung der Kategorie 6 braucht eine Prüfung durch eine getrennte Instanz (Definition of Done).
- **Abgeleitete Regel:** keine (die Obergrenzen-Regel steht bereits in `CLAUDE.md` Abschnitt 6)

#### ADR-007: Schutzbedarf normal

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[SECURITY]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** Schutzbedarf normal → `[BELASTBAR]`
- **Kategorie:** Sicherheit und Datenschutz (`CLAUDE.md` Abschnitt 4, Kategorie 6)
- **Kontext:** Das System verarbeitet fiktionale Welten und Manuskripte des Eigentümers; personenbezogen sind nur die Zugangsdaten des einen Nutzers, Daten Dritter gibt es nicht. Die Übermittlung an kommerzielle KI-APIs ist laut Vision 6 zulässig.
- **Optionen:**
  - **A:** normal – Obergrenze für Datenschutz-Maßnahmen auf Grundschutz-Niveau.
  - **B:** hoch – zusätzliche Maßnahmen (z. B. Verschlüsselung ruhender Daten), mehr Aufwand.
- **Entscheidung:** A – normal.
- **Vision-Frage, die entschied:** „Wie schlimm wäre es, wenn diese Daten nach außen gelangen?" → Antwort des Eigentümers: „unangenehm, kein Schaden".
- **Konfidenz zum Zeitpunkt:** n/a (keine Architekturentscheidung)
- **Konsequenzen:**
  - Der Schutzbedarf ist Obergrenze für alle Datenschutz-Maßnahmen (`CLAUDE.md` Abschnitt 6).
  - Keine Inhalte aus Welten oder Manuskripten in Server-Logs; Logs enthalten nur Metadaten (`docs/project-context.md` Abschnitt 6).
- **Abgeleitete Regel:** keine

#### ADR-008: Verzicht auf eine Vertretung (Gate-Prüfpunkt 7)

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[SECURITY]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit und Datenschutz (`CLAUDE.md` Abschnitt 4, Kategorie 6 – Verzicht auf einen Gate-Prüfpunkt ist nur per ADR zulässig, `CLAUDE.md` Abschnitt 12)
- **Kontext:** Gate-Prüfpunkt 7 verlangt eine zweite Person, die im Notfall eingreifen kann, oder den Verzicht per ADR mit benanntem Restrisiko. Das Skriptorium hat genau einen Nutzer und Betreiber.
- **Optionen:**
  - **A:** eine zweite Person benennen und einweisen.
  - **B:** Verzicht – niemand greift ein; Stillstand ist zulässig, Daten bleiben in den Sicherungen.
- **Entscheidung:** B – Verzicht (Eigentümer, 2026-09-26).
- **Vision-Frage, die entschied:** „Wer kann eingreifen, wenn du nicht erreichbar bist – und darf das Projekt laufen, wenn es niemanden gibt?" → Antwort des Eigentümers: niemand; Stillstand ist zulässig.
- **Konfidenz zum Zeitpunkt:** n/a (keine Architekturentscheidung)
- **Konsequenzen:**
  - **Restrisiko (benannt):** Ist der Eigentümer nicht erreichbar, bleibt ein Ausfall, ein Fehlverhalten oder ein Einbruch in den öffentlich erreichbaren Server bis zu seiner Rückkehr unbehandelt; das System kann in dieser Zeit stillstehen oder kompromittiert weiterlaufen.
  - **Restrisiko:** Missbrauch des API-Schlüssels verursacht bis zum Eingreifen Kosten; begrenzt wird der Schaden nur durch die Ausgabengrenze am Schlüssel bei OpenRouter.
  - **Restrisiko:** Datenverlust ist nur so weit begrenzt, wie die Sicherungen reichen; ohne Eingreifen wird keine Wiederherstellung ausgelöst.
  - Das Notfall-Handbuch bleibt Pflicht (Gate-Prüfpunkt 7, zweiter Teil): Abschnitt „Notfall" in `docs/onboarding-runbook.md`, Schritt 4.4 – es erlaubt dem Eigentümer ohne KI, das System anzuhalten, eine Sicherung zu ziehen und wiederherzustellen.
  - Die Ausgabengrenze am OpenRouter-Schlüssel ist Pflicht (ADR-006) und wird im Gate-Schritt 4.6 belegt.
  - `docs/project-context.md` Abschnitt 8, „Vertretung", verweist auf diesen ADR.
- **Abgeleitete Regel:** keine

#### ADR-009: Descope FR-006 – keine Übernahme bestehender Geschichten

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** INITIALISIERUNG
- **Reifegrad-Wirkung:** NFR „Kontexttreue Referenzumfang" bleibt `[OFFEN]` bis Schritt D.4
- **Kategorie:** Methodik (Descope einer Anforderung, `CLAUDE.md` Abschnitt 6, „Keine Verschiebung ohne Landeplatz")
- **Kontext:** Bei der Ableitung der Anforderungen (Modus 2 Schritt 1a) war offen, ob bestehender Bestand übernommen wird: Welt-Material (in TypingMind-Agenten und Notion) und bestehende Geschichten, insbesondere die Referenzgeschichte mit 500.000–700.000 Token Chatverlauf (Klärungsfrage 1 in `docs/requirements.md` Abschnitt 7).
- **Optionen:**
  - **A:** Welt-Material und Geschichten übernehmen – die Referenzgeschichte stünde als Prüfmaßstab sofort bereit; zusätzlicher Import- und Aufbereitungsaufwand für Chatverläufe.
  - **B:** nur Welt-Material übernehmen (FR-005, Muss), Geschichten beginnen neu (FR-006 verworfen).
- **Entscheidung:** B – FR-006 wird verworfen (Entscheidung des Eigentümers, 2026-09-26).
- **Vision-Frage, die entschied:** „Übernahme von Bestand – Welt-Material, Geschichten oder beides?" (Klärungsfrage 1) → Antwort des Eigentümers: nur Welt-Material; Geschichten beginnen neu.
- **Konfidenz zum Zeitpunkt:** n/a (keine Architekturentscheidung)
- **Konsequenzen:**
  - FR-006 steht in `docs/requirements.md` auf „VERWORFEN (ADR-009)".
  - Die Erfolgskriterien „kein Kontextverlust" und „günstiger pro Anfrage" (Vision 4) werden an einer neuen Geschichte gleichen Umfangs geprüft, nicht an der Referenzgeschichte. Landeplatz: Schritt D.4 mit Auslöser „Geschichte ≥ 500.000 Token"; bis dahin gilt das Kriterium als unbelegt.
  - Der Vision-Abgleich an Phasengrenzen führt FR-006 als bewusst ausgeschlossen.
- **Abgeleitete Regel:** keine

---

#### ADR-010: Startmodell, Ausweichmodell und Token-Budget

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer (Wertung Wartezeit gegen Kanon-Treue); Festlegung der Werte durch die KI auf Grundlage des Tests
- **Status:** Aktiv – Festlegung des Ausweichmodells ersetzt durch ADR-011 (grok-4.6 Zweitmodell, qwen3.8-max Notfall-Reserve); Startmodell ersetzt durch ADR-044 (grok-4.6 voreingestellt, 2026-10-08)
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG
- **Reifegrad-Wirkung:** NFR Token-Budget: Wert festgelegt, bleibt `[VORLÄUFIG]` bis zur Beförderung in Schritt 1.4; NFR Reaktionszeit: Ziel 5 s für das Startmodell nicht erreichbar, Anpassung in 1.4 vorzulegen; NFR Kanon-Treue bleibt `[OFFEN]` (Vorprüfung erfolgt)
- **Kategorie:** keine aus `CLAUDE.md` Abschnitt 4 (Modellwahl ist Konfiguration über den bestehenden Dienst OpenRouter); Ergebnis des Erkundungsschritts 1.1
- **Kontext:** Schritt 1.1 sollte Startmodell und Token-Budget begründet festlegen. Test mit erfundener Welt (Material des Eigentümers in der Arbeitsumgebung nicht verwendbar): 9 Modelle, 3 Budget-Stufen (ca. 8.000 / 14.000 / 17.600 Token), 54 Läufe, 0,85 $; Kanon-Treue und sprachliche Ausdrucksweise blind bewertet. Ergebnisse: `docs/research/modell-eignungstest.md`.
- **Optionen:**
  - **A:** grok-4.7 – beste Kanon-Treue (1,5 Widersprüche je 1.000 Wörter) und beste Sprache (Rang 1 in allen drei Sätzen), 15–50 s bis zum ersten Textstück, ca. 0,03 $ je Anfrage.
  - **B:** gemini-3.8-flash – schnell (ca. 2 s), knapp doppelt so viele Kanon-Fehler, Sprache nur Mittelfeld; Nutzungsbedingungen schließen sexuell explizite Inhalte aus; nach Erfahrung des Eigentümers schreiben neuere Gemini-Modelle seine Inhalte nicht mehr.
  - **C:** grok-4.6 – Mittelweg: 5–8 s, 2,4 Widersprüche je 1.000 Wörter, Sprache Rang 2.
  - **D:** qwen3.8-max – Kanon-Treue gleichauf mit grok-4.7 (1,4), Sprache Rang 3, 19–27 s, mehr Verstöße gegen die Figuren-Schreibweise.
- **Entscheidung:**
  - **Startmodell:** `x-ai/grok-4.7` mit niedrigster Reasoning-Stufe.
  - **Ausweichmodell:** `qwen/qwen3.8-max-0902` (FR-018) – gleiche Kanon-Treue, anderer Hersteller, vom Eigentümer für seine Inhalte bereits genutzt.
  - **Schnelle Alternative:** `x-ai/grok-4.6` für Momente, in denen Tempo wichtiger ist.
  - **Token-Budget:** 30.000 Token Eingabe als **Obergrenze** je Schreib-Anfrage (Startwert aus ADR-003 bestätigt). Zwischen 8.000 und 17.600 Token zeigte sich kein Unterschied; die Obergrenze bleibt, weil echte Welten größer sind als die Testwelt und die Kosten auch bei 30.000 Token im Rahmen bleiben (grok-4.7 hochgerechnet ca. 21 $ im Monat).
- **Vision-Frage, die entschied:** „Stört es dich beim Schreiben mehr, eine halbe Minute zu warten, oder beim Überarbeiten öfter Kanon-Fehler korrigieren zu müssen?" → Antwort des Eigentümers: „Kanon-Fehler stören mehr."
- **Konfidenz zum Zeitpunkt:** mittel – Abstand grok-4.7 zu Modellen ohne Vorab-Denken deutlich und über drei Bewertungsrunden stabil (Eichtexte identisch bewertet); aber erfundene Welt, 6 Texte je Modell, Bewertung durch KI. Umkehrbarkeit: billig (Modell und Budget sind Einstellungen).
- **Konsequenzen:**
  - Das Reaktionszeit-Ziel „erstes Textstück in 5 s" (`docs/architecture.md` Abschnitt 6) gilt für das Startmodell nicht; Anpassung des Ziels und eine Warteanzeige in der Oberfläche („denkt nach …") sind in Schritt 1.4 bzw. 3.3 vorzusehen.
  - `ai_gateway` (3.1): Reasoning je Modell einstellbar (manche Modelle verlangen es zwingend, HTTP 400 sonst); `finish_reason: content_filter` → `ModelRefused`; HTTP 429 → `RateLimited`; Anbieter-Routing, damit Anbieter mit Training auf Eingaben (StreamLake) gemieden werden.
  - `context` (3.2): Feste Teile (Regeln, Kanon) an den Anfang der Anfrage – Zwischenspeicher der Anbieter senkten im Test die Kosten der Folgeanfrage deutlich.
  - Oberfläche (3.3, 3.9): „mit anderem Modell wiederholen" bei jedem KI-Text, weil textliche Weigerungen technisch nicht erkennbar sind.
  - Filterverhalten gegenüber den Inhalten des Eigentümers ist nur durch seine Erfahrung belegt; neuere Modellversionen können strenger werden (Befund Gemini) – Modellwechsel bleibt zentral.
- **Abgeleitete Regel:** keine

---

#### ADR-011: grok-4.6 als Zweitmodell, qwen3.8-max nur als Notfall-Reserve

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv – Reihenfolge grok-4.7 vor grok-4.6 ersetzt durch ADR-044 (2026-10-08)
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG
- **Reifegrad-Wirkung:** keine
- **Kategorie:** keine aus `CLAUDE.md` Abschnitt 4 (Modellwahl ist Konfiguration); Ergebnis des Erkundungsschritts 1.5, ändert die Zweitmodell-Festlegung aus ADR-010
- **Kontext:** ADR-010 legte qwen3.8-max als Ausweichmodell fest, vor allem wegen des anderen Herstellers. Der Genre-Test (Schritt 1.5, `docs/research/modell-eignungstest.md` Abschnitt „Genre-Test") zeigte qwen3.8-max in Horror, Thriller, Action und düsterer Szene schwächer als grok-4.6 (Punkte 16,0 zu 18,1 von 25; Schreibweise-Verstöße 5 zu 2 von 8 Texten).
- **Optionen:**
  - **A:** qwen3.8-max bleibt Ausweichmodell – Schutz durch zweiten Hersteller, schwächer in Genre-Szenen.
  - **B:** grok-4.6 wird bevorzugtes Zweitmodell, qwen3.8-max bleibt Notfall-Reserve – bessere Texte, beide Hauptmodelle vom selben Hersteller.
- **Entscheidung:** B.
- **Vision-Frage, die entschied:** „qwen als Ausweichmodell wegen des zweiten Herstellers – oder grok-4.6, das in deinen Genres besser schreibt?" → Antwort des Eigentümers: grok-4.6 ist auch in seiner Nutzung gut bei Charakter-Konsistenz und Figuren-Simulation, grok-4.7 zudem sehr gut bei CNC-Inhalten; „Qwen ist wirklich nur eine Notfalllösung."
- **Konfidenz zum Zeitpunkt:** hoch für die Rangfolge (Test und Erfahrung des Eigentümers stimmen überein); Umkehrbarkeit billig (Einstellung).
- **Konsequenzen:**
  - Reihenfolge der Modelle: grok-4.7 (Start) → grok-4.6 (Zweitmodell, auch schnelle Alternative, 5–8 s) → qwen3.8-max (Notfall-Reserve).
  - **Restrisiko:** Start- und Zweitmodell stammen von xAI. Verschärft xAI Filter oder Bedingungen, fallen beide zugleich aus; dann bleibt qwen3.8-max mit schwächerer Genre-Leistung. Deshalb bleibt der Modellwechsel über die Anbieter-Schnittstelle (FR-018, FR-025) Pflicht, und die Beobachtung von Filteränderungen (`docs/requirements.md`, Beteiligter KI-Anbieter) gilt besonders für xAI.
- **Abgeleitete Regel:** keine

---

#### ADR-012: Import von Welt-Material zunächst nur als Markdown

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[DATENMODELL]`
- **Phasentyp-Kontext:** ERKUNDUNG
- **Reifegrad-Wirkung:** offene Frage im Modul `canon` (Inhalt des TypingMind-Exports) für die erste Ausbaustufe gegenstandslos; Untermodul `canon.importers` mit einem Markdown-Importer `[VORLÄUFIG]`
- **Kategorie:** Datenmodelländerungen (`CLAUDE.md` Abschnitt 4, Kategorie 4) – Eingangsformat des Imports
- **Kontext:** Schritt 1.2 sollte das Importformat an echten Exporten aus TypingMind (Agenten-JSON) und Notion (Markdown-Export) festlegen. Das Material des Eigentümers kann in der Arbeitsumgebung nicht verwendet werden (Angabe des Eigentümers, 2026-09-26); das Schema des TypingMind-Exports ist nicht öffentlich dokumentiert (`docs/research/bestandspruefung.md`).
- **Optionen:**
  - **A:** Dummy-Exporte mit erfundenem Inhalt anlegen und daran beide Importer festlegen.
  - **B:** Zunächst nur Markdown-Import; der Autor kopiert sein Welt-Material als Text/Markdown ins Skriptorium und ordnet Kanon-Einträge dort zu. TypingMind- und Notion-Importer später.
  - **C:** Notion nach öffentlicher Doku bauen, TypingMind später.
- **Entscheidung:** B (Empfehlung der KI war A).
- **Vision-Frage, die entschied:** „Deine echten Exporte kann ich nicht nutzen. Wie sollen wir den Import von Welt-Material klären?" → Antwort des Eigentümers: „Wir beginnen erst mal mit Markdown-Import und nehmen TypingMind und Notion später dazu."
- **Konfidenz zum Zeitpunkt:** hoch, dass Markdown als Eingang trägt (offenes, dokumentiertes Format; Notion exportiert ohnehin Markdown); Umkehrbarkeit billig (weitere Importer sind Ergänzungen in `canon.importers`).
- **Konsequenzen:**
  - Schritt 2.4 baut einen Markdown-Importer; Einzelheiten der Zuordnung (z. B. Überschriften als Einträge, Kategorie-Wahl durch den Autor) werden in 2.4 festgelegt und dem Eigentümer gezeigt.
  - TypingMind-Import → Schritt V.4, Notion-Import → Schritt V.5 (beide `[VERSCHOBEN]`, Landeplatz 5.5).
  - **Risiko FR-005/FR-022:** Welt-Material mit zweistelliger Seitenzahl von Hand zu kopieren und zuzuordnen kann den 30-Minuten-Rahmen der Einrichtung sprengen. Gemessen wird das im 30-Minuten-Test (4.8); reicht die Zeit nicht, werden V.4/V.5 vorgezogen.
- **Abgeleitete Regel:** keine

---

#### ADR-013: Reifegrad-Beförderung vor Phase 2 und neues Reaktionszeit-Ziel

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[MODUL]` `[SCHNITTSTELLE]` `[DATENMODELL]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG
- **Reifegrad-Wirkung:** `[VORLÄUFIG]` → `[BELASTBAR]`: Kommunikations-Grundmodus; Module canon, manuscript, context, ai_gateway, storage, api, ui; alle Schnittstellen (Grobverträge, `docs/architecture.md` Abschnitt 4); Datenflüsse (Abschnitt 5); Datenmodell mit Kopffeldern (Abschnitt 7); NFR Token-Budget; NFR Reaktionszeit (neu gefasst). Unverändert `[VORLÄUFIG]`: Stateful-Aussage, Observability (Logging, Metriken), Bedrohungsmodell, Netz; `[OFFEN]`: Kanon-Treue, Kontexttreue Referenzumfang, Host, Secrets im Betrieb, Backups.
- **Kategorie:** Architekturänderungen (`CLAUDE.md` Abschnitt 4, Kategorie 1; Eskalations-Auslöser 4)
- **Kontext:** Phase 2 darf erst beginnen, wenn die berührten Bestandteile `[BELASTBAR]` sind (`CLAUDE.md` Abschnitt 6). Die Erkundung 1.1–1.5 klärte Budget, Tokenzählung, Ablehnungssignale, Modellwahl, Laufzeit (httpx) und Importformat; in 1.4 wurden die offenen Fragen geschlossen und Grobverträge für CanonService, ManuscriptService, DocumentStore und die HTTP-API sowie die Kopffelder des Datenmodells ergänzt. Das bisherige Reaktionszeit-Ziel (erstes Textstück in 5 s) ist mit dem Startmodell nicht erreichbar (ADR-010).
- **Optionen:**
  - **A:** alle genannten Bestandteile freigeben – Phase 2 kann starten.
  - **B:** nur die in Phase 1 erprobten Teile (context, ai_gateway, Token-Budget) freigeben, für die übrigen je einen Test-Schritt anlegen – mehr Gewissheit, Phase 2 verzögert sich.
  - Reaktionszeit: (a) sofortige Anzeige, erstes Textstück 60 s / 10 s; (b) nur Abbruch nach 90 s; (c) 10 s Pflicht mit grok-4.6 als Standard.
- **Entscheidung:** A; Reaktionszeit (a): Innerhalb 1 s zeigt die Oberfläche „denkt nach …" mit laufender Zeit; erstes Textstück beim Startmodell grok-4.7 innerhalb 60 s, beim Zweitmodell grok-4.6 innerhalb 10 s; Abbruch und Wechsel jederzeit (Empfehlungen der KI, vom Eigentümer gewählt).
- **Vision-Frage, die entschied:** „Reicht dir die geprüfte Planung für die Standard-Bausteine, oder willst du vorher kleine Tests sehen?" → Planung reicht. Zur Wartezeit: sofortige Anzeige statt schnellerem Standardmodell (folgt aus „Kanon-Fehler stören mehr", ADR-010).
- **Konfidenz zum Zeitpunkt:** mittel-hoch – context und ai_gateway an 86 Läufen erprobt, Laufzeit in 1.3 geprüft; storage, api, ui und manuscript folgen verbreiteten Mustern, sind aber nicht erprobt (Heuristik 1.3 und Smell-Prüfung 1.4 aus `templates/architektur-heuristiken.md`; von einer getrennten Prüf-Instanz bestätigt, ADR-014). Umkehrbarkeit: mittel – vor dem ersten Code billig, danach je Modul teurer.
- **Konsequenzen:**
  - Phase 2 kann beginnen; Änderungen an Modulgrenzen, Grobverträgen oder Datenmodell sind ab jetzt freigabepflichtig und in einer UMSETZUNG-Phase reaktiv zu kennzeichnen, wenn ungeplant.
  - Schritt 3.3: Akzeptanzkriterium zur Reaktionszeit an das neue Ziel angepasst.
  - Observability (Logging, Metriken) wird in 3.1 berührt und ist vorher zu befördern – Vermerk in Schritt 3.1.
  - YAML-Parser (freigabepflichtige Abhängigkeit) wird vor 2.2 vorgelegt.
- **Abgeleitete Regel:** keine

---

#### ADR-014: Phasenende 1 – weiterbauen

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** ERKUNDUNG (Phasenende)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Pflichtfrage am Phasenende (`CLAUDE.md` Abschnitt 12, „Weiterbauen, umbauen oder neu aufsetzen")
- **Kontext:** Abschluss von Phase 1 (ERKUNDUNG, Schritte 1.1–1.5). Bewertung durch eine getrennte Prüf-Instanz (anderes Modell als die bauende KI, ohne Kenntnis des Gesprächsverlaufs; erhielt Vision, Architektur, ADRs, Fahrplan und Spike-Code), 2026-09-26.
- **Bewertung der Prüf-Instanz (zusammengefasst, unverändert in der Aussage):** Weiterbauen – Architektur und Plan tragen; keine Zyklen, kein Gott-Modul, keine reaktiven ADRs (0/10), kein Produktivcode, Spikes sauber getrennt; gemessene Lücken (Token-Budget nur bis 17.600 geprüft) korrekt als vorläufig gekennzeichnet. Umbau: kein struktureller Bedarf, nur Abschluss von 1.4. Neu aufsetzen: kein Beleg. Befunde vor Phase 2: (1) 1.4 abschließen, (2) Reaktionszeit-Ziel in Architektur und Schritt 3.3 angleichen, (3) YAML-Parser vor 2.2 vorlegen, (4) Erkenntnisdokument zur Lesung des Eigentümers nachziehen.
- **Stellungnahme der bauenden KI:** Zustimmung; Befunde (1), (2) und (4) mit ADR-013 bzw. im selben Arbeitsgang behoben, (3) steht als Freigabe in 2.2. Ergänzung: Die Grobverträge für die Dienst- und HTTP-Schnittstellen wurden erst in 1.4 geschrieben; ihre Tragfähigkeit zeigt sich in 2.2–2.6.
- **Optionen:** weiterbauen / gezielt umbauen / neu aufsetzen.
- **Entscheidung:** weiterbauen.
- **Vision-Frage, die entschied:** „Weiterbauen, gezielt umbauen oder neu aufsetzen?" → Antwort des Eigentümers: weiterbauen.
- **Konfidenz zum Zeitpunkt:** hoch (übereinstimmend: Prüf-Instanz, bauende KI, Eigentümer); Umkehrbarkeit billig (noch kein Produktivcode).
- **Konsequenzen:** Phase 2 beginnt mit Schritt 2.1; keine Umbau- oder Neuaufbau-Schritte.
- **Abgeleitete Regel:** keine

---

#### ADR-015: Entwicklungswerkzeuge, Linien ohne Fehlerkorrektur-Versionen, Werkzeug-Lizenzen, Starlette-Abkündigung

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 2.1)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Abhängigkeiten (3), Build-Pipeline (7), Lizenz (8)
- **Kontext:** Schritt 2.1 pinnt die Entwicklungswerkzeuge aus `docs/project-context.md` Abschnitt 7 und schaltet CI und Pre-Commit scharf. Versionen gegen PyPI, npm-Registry und Git-Tags geprüft, alle Werkzeuge im Probeaufbau gemeinsam auf Python 3.14.7 und Node 24.21.0 grün (`docs/research/versions-verifikation.md`, „Entwicklungswerkzeuge"). Dabei vier offene Fragen: (1) einige Linien haben gar keine Fehlerkorrektur-Version; (2) zwei transitive Werkzeug-Lizenzen außerhalb der Liste; (3) Starlette 1.7.0 kündigt httpx im TestClient zugunsten von httpx2 an, httpx2 ist erst ab 2026-11-12 mindestreif; (4) Aufbau von Repo, Hooks und CI.
- **Optionen:**
  - **Linien ohne Fehlerkorrektur-Version – A:** Regel-001 ergänzen: neueste Version einer mindestens 6 Monate alten Linie – Konsequenzen: pytest-cov 7.1.0, setup-python v6.3.0, setup-node v6.5.0, pre-commit-hooks v6.0.0. **B:** streng anwenden – Konsequenzen: pytest-cov 6.2.1 (Python 3.14 nicht deklariert), setup-python v5, setup-node v4 aus 2024.
  - **Lizenzen – A:** CC-BY-4.0 (caniuse-lite) und BlueOak-1.0.0 (minimatch) nur für Werkzeuge erlauben, wie Artistic-2.0. **B:** ablehnen – Vite und ESLint nicht nutzbar.
  - **Starlette – A:** benannte Ausnahme im Warnungs-Bestand, Wechsel auf httpx2 als Schritt D.5 mit Frist 2026-11-12. **B:** httpx2 sofort per Ausnahme von der Mindestreife.
- **Entscheidung:** jeweils A; Werkzeug-Versionen und Aufbau wie vorgeschlagen:
  - Python (Entwicklungsgruppe): ruff 0.16.9, mypy 1.20.2, bandit 1.9.4, pip-audit 2.10.1, pytest 9.1.1, pytest-cov 7.1.0, pre-commit 4.6.2, httpx 0.28.1.
  - TypeScript: eslint 10.9.1, @eslint/js 10.0.1, typescript-eslint 8.70.1, eslint-plugin-react-hooks 7.1.1, prettier 3.9.9, vitest 4.1.11, @vitest/coverage-v8 4.1.11, @types/react 19.2.18, @types/react-dom 19.2.7.
  - CI und Hooks: actions/checkout v6.0.3, actions/setup-python v6.3.0, actions/setup-node v6.5.0, pre-commit-hooks v6.0.0, markdownlint-cli2 v0.23.3; `pre-commit/action` entfällt.
  - Aufbau: Python-Paket unter `src/skriptorium/<modul>/`, Oberfläche unter `ui/`, `pyproject.toml` und `package.json` im Wurzelverzeichnis; Pre-Commit-Hooks rufen die Werkzeuge über `uv run` bzw. `npx` auf (Versionen nur in den Lock-Dateien); CI ruft `pre-commit` direkt auf; Abdeckungsprüfung 90 % für `canon` und `context`, sobald die Ordner existieren; SessionStart-Hook richtet Cloud-Sessions ein (uv 0.12.19, Python 3.14.7, Node 24.21.0 mit SHA-256-Prüfung, Abhängigkeiten, `pre-commit install`, `UV_SYSTEM_CERTS` statt `UV_NATIVE_TLS`). DOM-Testbibliotheken folgen zur Freigabe in 2.7.
- **Vision-Frage, die entschied:** „Sollen Entwicklungswerkzeuge, die nicht im fertigen Skriptorium laufen, nach derselben strengen Reife-Regel ausgewählt werden wie die Programmteile – auch wenn das veraltete Werkzeuge bedeutet?" → Antwort des Eigentümers: Regel ergänzen (Option A); alle Empfehlungen freigegeben.
- **Konfidenz zum Zeitpunkt:** hoch – Probeaufbau mit allen Gates grün; Umkehrbarkeit billig (Versionswechsel sind Einzeiler).
- **Konsequenzen:**
  - Regel-001 erhält einen Zusatz für Linien ohne Fehlerkorrektur-Version.
  - Erlaubte Lizenzen: CC-BY-4.0 und BlueOak-1.0.0 nur für Werkzeuge (`docs/project-context.md` Abschnitt 6).
  - Warnungs-Bestand: eine benannte Ausnahme (Starlette-TestClient); Schritt D.5 und Eintrag im Ablaufdaten-Register.
  - Nachprüfung mypy 2 und vitest 5 bei Mindestreife (2026-11-06 bzw. 2027-03-03) über das Ablaufdaten-Register.
- **Abgeleitete Regel:** Zusatz zu Regel-001 (Teil C)
- **Nachtrag 2026-09-26 (Eigentümer):** ShellCheck als lokaler Pre-Commit-Hook über das PyPI-Paket shellcheck-py 0.11.0.1 in der Entwicklungsgruppe (ShellCheck 0.11.0, MIT, erschienen 2025-08-09) aufgenommen – der Hook aus dem Git-Repository von shellcheck-py scheiterte, weil sein Bau das Programm von GitHub lädt, was die Arbeitsumgebung sperrt – Pflicht G aus `CLAUDE.md` Abschnitt 15 für `scripts/session-start.sh` (über der Komplexitätsschwelle). Versionswahl nach dem Zusatz zu Regel-001: ShellCheck liefert Korrekturen als Unterversionen (0.9, 0.10, 0.11 ohne Fehlerkorrektur-Version), daher die neueste Version.

---

#### ADR-016: YAML-Parser für den Dateikopf – PyYAML

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 2.2)
- **Reifegrad-Wirkung:** keine (storage bleibt `[BELASTBAR]`; Beförderung durch Umsetzung in 2.2)
- **Kategorie:** Externe Abhängigkeiten (3)
- **Kontext:** `storage` liest und schreibt den YAML-Kopf der Markdown-Dateien (`docs/architecture.md` Abschnitt 7); die Standardbibliothek hat keinen YAML-Parser. Probelauf auf Python 3.14.7 (Logbuch 18:35): PyYAML 6.0.3 liest nach YAML 1.1 (`No` → `False`, `012` → `10`), schreibt mehrdeutige Werte aber gequotet; ruamel.yaml 0.19.1 liest nach YAML 1.2 und erhält Kommentare, schreibt `No` aber ungequotet.
- **Optionen:**
  - **A:** PyYAML 6.0.3 (MIT) mit `types-PyYAML` 6.0.12.20260906 (Apache-2.0, nur Typprüfung); Lesen mit einem strengen sicheren Lader, der mehrdeutige Werte (YAML-1.1-Wahrheitswörter außer `true`/`false`, Zahlen mit führender Null, Unterstrich, Sexagesimal-, Oktal-, Hex- oder Binärschreibweise) mit `InvalidInput` ablehnt – Konsequenzen: eindeutige Dateien für jeden Leser; handgeschriebene Kommentare im Kopf gehen beim Speichern verloren.
  - **B:** ruamel.yaml 0.19.1 (MIT, YAML 1.2) – Konsequenzen: Kommentare und Reihenfolge bleiben erhalten; YAML-1.1-Leser können geschriebene Werte anders deuten; ein Hauptentwickler.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Wirst du die Welt- und Kapiteldateien außerhalb des Skriptoriums von Hand bearbeiten und dabei Kommentare in den Dateikopf schreiben?" → Antwort des Eigentümers: Option A (PyYAML) gewählt.
- **Konfidenz zum Zeitpunkt:** mittel-hoch – beide im Probelauf geprüft; Umkehrbarkeit billig (Parser steckt allein hinter `DocumentStore`, Dateien bleiben gewöhnliches YAML).
- **Konsequenzen:**
  - Laufzeit-Abhängigkeit `pyyaml>=6.0.3,<7`, Entwicklungs-Abhängigkeit `types-pyyaml` (Datumsversion von typeshed, Regel-001: neueste).
  - Kommentare im Dateikopf werden beim Zurückschreiben nicht erhalten; im Onboarding bzw. Nutzerhinweis vermerken, sobald die Oberfläche das Bearbeiten erlaubt (2.7).
- **Abgeleitete Regel:** keine

---

#### ADR-017: Anmeldung und Sitzung – selbst gewähltes Passwort ohne zweiten Faktor

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]` `[SCHNITTSTELLE]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 2.6, im Fahrplan als „ADR zu Passwort-Hashing und Sitzung" vorgesehen)
- **Reifegrad-Wirkung:** keine (`api` bleibt `[BELASTBAR]`; Beförderung durch Umsetzung in 2.6)
- **Kategorie:** Sicherheit und Datenschutz (6), Datenmodell (4), API-Vertrag (5), Externe Abhängigkeiten (3), Lizenz (8)
- **Kontext:** ADR-006 legt für Anmeldung und Sitzung ASVS 5.0.0 Stufe 2 fest. Die Prüfung am Original (OWASP/ASVS, Tag `v5.0.0`, Logbuch 19:45) ergab Anforderungen, die der Plan („Passwort und Sitzungs-Cookie", Hash in einer Umgebungsvariablen) nicht abdeckte: Mehr-Faktor-Anmeldung oder begründete Abweichung (6.3.3), Passwort ändern (6.2.2, 6.2.3), Sitzungsübersicht mit Beenden (7.5.2), dokumentierte Sitzungsdauer (7.1.1, 7.3.1, 7.3.2) und parallele Sitzungen (7.1.2).
- **Optionen und Entscheidung** (Vorschlag der KI, Antworten des Eigentümers per Antwortsystem):
  - **Zweiter Faktor:** A nur Passwort mit begründeter Abweichung / B zusätzlich TOTP-Code mit Notfall-Codes → **A** (Empfehlung der KI).
  - **Passwort:** A vom Server erzeugt / B selbst gewählt mit Prüfung gegen häufige und geleakte Passwörter / C Hash in Umgebungsvariable, Ändern per Server-Befehl → **B** (Empfehlung der KI war A).
  - **Prüfung gegen geleakte Passwörter bei B:** A Have I Been Pwned „Pwned Passwords" / B Offline-Liste im Repo / C Offline-Liste plus Verzicht auf 6.2.12 → **A** (Empfehlung der KI).
  - **Sitzungsdauer:** A 7 Tage Inaktivität, 30 Tage höchstens / B 30 Minuten, 12 Stunden → **A** (Empfehlung der KI).
  - **Optional (über Stufe 1 hinaus, ASVS 16.3.1):** Anmeldeversuche protokollieren → **ja** (Empfehlung der KI).
- **Festlegungen:**
  - **Abweichung von 6.3.3 (kein zweiter Faktor), Begründung:** ein Nutzer, Schutzbedarf normal (ADR-007); das wertvollste Gut, der API-Schlüssel, ist über die Anmeldung nicht erreichbar, Missbrauch der KI-Funktionen ist durch die Ausgabengrenze am Schlüssel gedeckelt. **Ausgleichende Maßnahmen:** Passwort mindestens 15 Zeichen und geprüft gegen rund eine Milliarde geleakter Passwörter; Sperre je Absender nach Fehlversuchen; nur über TLS; Sicherungen (4.3). **Restrisiko:** Wer das Passwort erbeutet (z. B. über eine gefälschte Seite), kann Welten und Manuskripte lesen und ändern. Nachrüsten eines zweiten Faktors ist ohne Datenumbau möglich.
  - **Passwort (V6):** selbst gewählt, 15 bis 128 Zeichen, jede Zeichenart, keine Zeichenregeln, unverändert geprüft (6.2.1, 6.2.5, 6.2.8, 6.2.9); keine erzwungene Rotation (6.2.10); Ändern nur mit dem bisherigen Passwort (6.2.3, 7.5.1), danach wahlweise alle anderen Sitzungen beenden (7.4.3). Abgelehnt werden Passwörter, die in Pwned Passwords vorkommen (6.2.4, 6.2.12), und solche, die ein Kontextwort enthalten: „skriptorium", „passwort", „password" und die Namen der eigenen Welten (6.1.2, 6.2.11). Ist Pwned Passwords nicht erreichbar, wird das Festlegen abgelehnt. Kein Benutzername, kein Standardkonto (6.3.2).
  - **Pwned Passwords:** Abfrage `https://api.pwnedpasswords.com/range/<5 Zeichen>` mit `Add-Padding: true`; nur die ersten 5 Hex-Zeichen des SHA-1-Hashes verlassen den Server (k-Anonymität); nur beim Festlegen oder Ändern. Daten unter CC BY 4.0 – Namensnennung am Passwortfeld (2.7) und in der README. Kostenlos, ohne Schlüssel (Nutzungsbedingungen auf haveibeenpwned.com/API/v3, abgerufen 2026-09-26). HTTP-Client httpx 0.28 (bereits fixiert, wandert in die Laufzeit-Abhängigkeiten).
  - **Erstes Passwort und Zurücksetzen (6.4.1, 6.4.3):** Ein Befehl auf dem Server (`skriptorium-einrichtung`) erzeugt einen Einrichtungscode (128 Bit Zufall), speichert nur dessen Hash und zeigt ihn einmal an; der Code gilt 24 Stunden und nur einmal. Mit ihm wird in der Oberfläche das Passwort festgelegt; dabei enden alle Sitzungen. Derselbe Weg dient bei vergessenem Passwort – wer den Befehl ausführen kann, hat ohnehin Zugriff auf den Server.
  - **Ablage (Datenmodell):** `system/zugang.md` im Datenverzeichnis mit den Kopffeldern `passwort_hash`, `passwort_geaendert`, `einrichtungscode_hash`, `einrichtungscode_gueltig_bis`; wird mitgesichert, nicht indexiert. Hash-Verfahren scrypt aus der Standardbibliothek mit N = 2^17, r = 8, p = 1, 16 Byte Salz (11.4.2, ASVS Anhang C). Höchstens zwei Hash-Berechnungen gleichzeitig (Speicher 128 MiB je Berechnung).
  - **Sitzung (V7):** Referenz-Token mit 256 Bit Zufall aus `secrets` (7.2.3, 11.5.1), neu bei jeder Anmeldung (7.2.4), nur im Server geprüft (7.2.1); im Speicher des Servers gehalten – ein Neustart meldet ab. Abmelden oder Ablauf entfernt die Sitzung am Server (7.4.1). Inaktivität 7 Tage, Höchstdauer 30 Tage (7.3.1, 7.3.2) – **Begründung der Abweichung von NIST SP 800-63B AAL2** (7.1.1): ein Faktor entspricht AAL1, deren Höchstdauer 30 Tage ist; Schreibsitzungen auf mehreren Geräten. Höchstens 5 parallele Sitzungen, bei der sechsten endet die älteste (7.1.2). Übersicht der Sitzungen mit Beenden einzelner oder aller anderen (7.5.2, 7.4.5); Abmelden auf jeder Seite der Oberfläche (7.4.4, Schritt 2.7). Neue Sitzung nur durch ausdrückliche Anmeldung (7.6.2). Keine föderierte Anmeldung (7.1.3, 7.6.1 entfallen).
  - **Cookie (V3, Stufe 1 bzw. 2):** Name `__Host-sitzung`, `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/`, ohne `Domain` (3.3.1–3.3.4).
  - **Fremdaufrufe (3.5.1–3.5.3):** Ändernde Anfragen (POST, PUT, PATCH, DELETE) brauchen einen `Origin`-Kopf, der zum eigenen Host passt, und – mit Inhalt – `Content-Type: application/json`; lesende Anfragen ändern nichts. Keine CORS-Kopfzeilen (3.4.2). HSTS mit einem Jahr und Subdomains (3.4.1).
  - **Schutz vor Raten (6.1.1, 6.3.1):** je Absender-Adresse höchstens 10 Fehlversuche in 15 Minuten, danach Antwort 429 bis zum Ende des Fensters; keine Gesamtsperre, damit ein Fremder den Eigentümer nicht aussperren kann. Gilt für Anmeldung, Passwortänderung und Einrichtungscode. Hinter dem Reverse Proxy (4.2) liefert uvicorn die echte Adresse (`--proxy-headers`).
  - **Protokoll:** Jede Anmeldung, jeder Passwortwechsel und jede Einrichtung wird mit Zeit, Absender-Adresse, Vorgang und Ergebnis protokolliert, nie mit Passwort, Code oder Token (16.3.1, optional freigegeben).
  - **HTTP-API:** zusätzliche Endpunkte über den Grobvertrag hinaus – ohne Sitzung: Einrichtung mit Code; mit Sitzung: eigene Sitzung lesen, Passwort ändern, Sitzungen auflisten und beenden. Pfade in `docs/architecture.md` Abschnitt 4.
- **Vision-Frage, die entschied:** „Wie schlimm wäre es für dich, wenn jemand mit deinem gestohlenen Passwort deine Welten und Manuskripte liest oder ändert – so schlimm, dass du bei jeder Neuanmeldung die Handy-App nutzen willst?" → kein zweiter Faktor. „Ist es in Ordnung, dass beim Passwortwechsel ein Bruchstück des Passwort-Fingerabdrucks an Have I Been Pwned geht?" → ja.
- **Konfidenz zum Zeitpunkt:** mittel – Anforderungen am Original geprüft; „Abweichung statt zweitem Faktor" ist ein Risikourteil. Umkehrbarkeit: billig.
- **Konsequenzen:**
  - Neue Umgebungsvariable `SKRIPTORIUM_DATA_DIR` (Datenverzeichnis), `.env.example` und README im selben Commit.
  - Architektur: neue Beziehungen `api → storage` (nur `system/`) und `api → Pwned Passwords` – ADR-018.
  - Oberfläche (2.7): Einrichtung, Anmeldung, Passwort ändern, Sitzungsübersicht, Abmelden auf jeder Seite, Namensnennung am Passwortfeld.
  - Die Architektur-Angabe „Passwort-Hash als Umgebungsvariable" (Abschnitt 6, project-context Abschnitt 6) ist ersetzt.
- **Abgeleitete Regel:** keine

---

#### ADR-018: Beziehungen api → storage (Zugangsdaten) und api → Pwned Passwords

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer (mit ADR-017 freigegeben)
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[MODUL]` `[SECURITY]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 2.6) – nicht in der Phasenplanung vorgesehen, daher `[REAKTIV]`
- **Reifegrad-Wirkung:** Modul-Karte bleibt `[BELASTBAR]`; die neuen Beziehungen sind durch ADR-017 und die Umsetzung in 2.6 belegt
- **Kategorie:** Architekturänderung (1)
- **Kontext:** Mit selbst gewähltem, in der Oberfläche änderbarem Passwort (ADR-017) muss `api` den Passwort-Hash dauerhaft ablegen und neue Passwörter bei Pwned Passwords prüfen. Die Modul-Karte kennt weder `api → storage` noch einen Fremddienst außer über `ai_gateway`.
- **Optionen:**
  - **A:** `api` nutzt `DocumentStore` direkt, beschränkt auf Pfade unter `system/`; die Pwned-Passwords-Abfrage liegt in `api` (Untermodul für den Zugangsschutz). Keine neue Modulgrenze.
  - **B:** eigenes Modul `access` für Zugangsdaten und Passwortprüfung (Kategorie 2) – mehr Struktur für wenige Funktionen.
  - **C:** Abfrage über `ai_gateway` – widerspricht dessen Leitregel (kennt nur Nachrichten, Modelle, Token).
- **Entscheidung:** A (Empfehlung der KI, Heuristik 1.3: einfachere Option; Zugangsschutz ist laut Modul-Karte Aufgabe von `api`).
- **Vision-Frage, die entschied:** siehe ADR-017 (Passwort selbst wählen, Prüfung über Pwned Passwords).
- **Konfidenz zum Zeitpunkt:** hoch – kleine, klar abgegrenzte Beziehung; Umkehrbarkeit billig (Auslagerung in ein eigenes Modul jederzeit möglich).
- **Konsequenzen:**
  - Modul-Karte: `API -.->|nur system/| STORE` und `API -.->|HTTPS| HIBP`. Leitregel ergänzt: `storage` bleibt die einzige Stelle, die Dateien berührt; `api` schreibt dort nur unter `system/`.
  - `api` hat damit Abhängigkeiten zu fünf Modulen; der Smell „Gott-Modul" (Heuristik 1.4) wird beim Phasenende 2 mitgeprüft (geprüft: ADR-020).
- **Abgeleitete Regel:** keine

---

#### ADR-019: Test-Werkzeuge der Oberfläche – Testing Library, jsdom, Playwright

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 2.7, Abnahme verlangt Komponenten- und End-to-End-Tests)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Abhängigkeiten (3, nur Entwicklung), Build-Pipeline (7)
- **Kontext:** Vitest prüfte bisher nur statisches HTML. Für 2.7 werden Klicks und Eingaben in Komponenten sowie der Ablauf im echten Browser (Cookie `__Host-sitzung`, Content-Security-Policy) gebraucht. Linien nach Regel-001 gegen die npm-Registry geprüft (2026-09-26): jsdom 30 erst 60 Tage alt → Linie 29.
- **Optionen:**
  - **A:** Komponenten-Tests mit jsdom 29.1.1, @testing-library/react 16.3.3, @testing-library/dom 10.4.2, @testing-library/user-event 14.6.7 (alle MIT) **und** End-to-End mit @playwright/test 1.62.1 (Apache-2.0) gegen echten Server mit gebauter Oberfläche in Chromium; eigener CI-Job.
  - **B:** nur Komponenten-Tests gegen eine nachgebildete API; Abnahmekriterium „End-to-End“ per ADR abschwächen.
- **Entscheidung:** A (Empfehlung der KI).
- **Vision-Frage, die entschied:** „Reicht dir, dass die Einzelteile geprüft sind – oder soll vor jedem Merge automatisch einmal ‚wie du‘ im Browser angemeldet und geschrieben werden?“ → im Browser.
- **Konfidenz zum Zeitpunkt:** hoch. Umkehrbarkeit: billig (nur Entwicklungswerkzeuge).
- **Konsequenzen:**
  - Neuer CI-Job „End-to-End“ installiert Chromium über Playwright und fährt die Abläufe gegen `uvicorn` mit gebauter Oberfläche.
  - In der Cloud-Session ist ein älteres Chromium vorinstalliert (`/opt/pw-browsers`); lokal kann der Pfad über `PLAYWRIGHT_CHROMIUM_EXECUTABLE` gesetzt werden.
  - Das Passwort für End-to-End-Tests wird ohne Pwned-Passwords-Abfrage direkt über `CredentialStore` gesetzt; die Einrichtungs-Maske ist über Komponenten-Tests abgedeckt – der Server erhält dafür keinen Testmodus.
  - Nachprüf-Einträge im Ablaufdaten-Register: jsdom 30 (mindestreif ab 2027-01-27).
  - Nachtrag nach Freigabe des Eigentümers: @types/node 24.19.0 (MIT, nur Typen, Linie Node 24) für die Typprüfung der E2E-Dateien und der Playwright-Konfiguration.
  - Lizenzen (Kategorie 8, Nachtrag nach Freigabe des Eigentümers): MIT-0 (`@csstools/color-helpers`, `@csstools/css-syntax-patches-for-csstree`) und CC0-1.0 (`mdn-data`) kommen transitiv über jsdom; erlaubt nur für Werkzeuge.
- **Abgeleitete Regel:** keine

---

#### ADR-020: Phasenende 2 – weiterbauen, Abläufe in 3.3 aus den Routen heraushalten

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phasenende)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Pflichtfrage am Phasenende (`CLAUDE.md` Abschnitt 12, „Weiterbauen, umbauen oder neu aufsetzen")
- **Kontext:** Abschluss von Phase 2 (UMSETZUNG, Schritte 2.1–2.7). Bewertung durch eine getrennte Prüf-Instanz (Unteragent mit Claude Sonnet 5, anderes Modell als die bauende KI, ohne Gesprächsverlauf und ohne Logbuch; erhielt Code, Tests, Konfiguration, Architektur, ADRs, Fahrplan Phase 2/3 und Querschnitt, Vision, Anforderungen; führte Tests und Linter selbst aus), 2026-09-26. Vision-Re-Derivations-Pass und Onboarding-Re-Validation im selben Arbeitsgang ohne Befund (Logbuch 2026-09-26 21:00 und Sessionende).
- **Bewertung der Prüf-Instanz (zusammengefasst, unverändert in der Aussage):** Weiterbauen, Konfidenz hoch. Belege: Modulgrenzen an den tatsächlichen Imports eingehalten; 224/224 Python-Tests (99,94 %), 32/32 Komponenten-Tests; ruff, mypy, eslint, tsc fehlerfrei; keine TODO-Marker, sieben begründete `noqa`; Datenmodell trägt Phase 3 (Gast-Verbindungen, geschichtenbezogene Fakten, Kurzfassungen); Reaktiv-Quote 1/10. Befunde: (1) `data/index.sqlite` im Git-Index trotz `.gitignore` – niedrig; (2) `spikes/` mit ca. 1,4 MB Rohdaten – niedrig; (3) `context` und `ai_gateway` noch ohne Code, Kernrisiko liegt in Phase 3 – mittel; (4) die in ADR-018 angekündigte Prüfung „Gott-Modul" für `api` (1.418 Zeilen) nicht dokumentiert, Phase 3 bringt weitere Ablauf-Steuerung – mittel; (5) Kontexttreue bei Referenzumfang und Tempo von `storage` ungeprüft, korrekt als `[OFFEN]` mit D.4 geführt – mittel; (6) Sitzungen im Speicher, Neustart während des Schreibens – niedrig. Umbau: kein Fachcode betroffen, nur (1) beheben und (4) nachholen. Neu aufsetzen: kein Beleg.
- **Stellungnahme der bauenden KI:** Zu (1) Zustimmung; Index geprüft, alle Tabellen leer, seit `53071f0` im Git-Index – wird aus dem Git-Index genommen (Datei bleibt lokal). Zu (2) Widerspruch: Die Rohdaten sind der Beleg für ADR-010 und ADR-011 und werden aus `docs/research/` verlinkt; sie bleiben. Zu (4) Prüfung nach Heuristik 1.4 nachgeholt: `api` kennt alle Fachmodule nach Entwurf (Ablauf-Steuerung liegt laut `docs/architecture.md` Abschnitt 2 in `api`, damit zwischen Fachmodulen keine Zyklen entstehen); die Routen sind dünn (`canon_routes.py` und `manuscript_routes.py` zusammen 8 Verzweigungen, Fachlogik in `canon`/`manuscript`) – heute kein Gott-Modul. Das Risiko entsteht, wenn Streaming, Kurzfassung nach Kapitelabschluss und Fakt → Kanon direkt in den Routen landen. Gegenmittel: Pflichtnotiz an 3.3, Abläufe in ein Untermodul `api.flows` zu legen (Umbau innerhalb eines Moduls). Ergänzung: `pre-commit install` in einem Worktree biegt den Hook des Haupt-Repositorys auf die Umgebung des Worktrees um – Runbook-Hinweis.
- **Optionen:** A weiterbauen mit zwei Aufräumarbeiten / B `api` vorab in Routen und Ablauf-Steuerung aufteilen / C neu aufsetzen.
- **Entscheidung:** A – weiterbauen; `data/index.sqlite` aus dem Git-Index nehmen; Notiz „Abläufe in `api.flows`, nicht in die Routen" an 3.3.
- **Vision-Frage, die entschied:** „Soll es jetzt direkt mit dem Schreiben mit KI weitergehen, oder vorher eine Session für vorsorglichen Umbau?" → Antwort des Eigentümers: Empfehlung A.
- **Konfidenz zum Zeitpunkt:** hoch für „nicht neu aufsetzen" (Prüf-Instanz und bauende KI übereinstimmend); mittel für „Aufteilung von `api` erst in 3.3 reicht" (Wachstum erst an echten Abläufen messbar). Umkehrbarkeit billig (Umbau innerhalb eines Moduls).
- **Konsequenzen:** Phase 3 beginnt mit Schritt 3.1; keine Umbau- oder Neuaufbau-Schritte. 3.3 trägt die Pflichtnotiz; beim Phasenende 3 wird `api` erneut auf Heuristik 1.4 geprüft.
- **Abgeleitete Regel:** keine

---

#### ADR-021: Observability – Log-Zeile je KI-Anfrage belastbar, Verbrauchsspeicherung in 3.9

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[MODUL]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (vor Schritt 3.1)
- **Reifegrad-Wirkung:** Observability/Logging `[VORLÄUFIG]` → `[BELASTBAR]`; Observability/Metriken bleibt `[VORLÄUFIG]` bis 3.9
- **Kategorie:** Architektur (Beförderung eines Bestandteils, Notiz an 3.1 aus ADR-013); Datenmodell (Verbrauchsspeicherung) bewusst nicht jetzt
- **Kontext:** `ai_gateway` erfasst ab 3.1 Token und Kosten je Anfrage. Offen war, was davon ins Server-Log geht und ob der Verbrauch schon jetzt dauerhaft gespeichert wird (Monatssumme in der Oberfläche, `docs/architecture.md` Abschnitt 6).
- **Optionen:** A Logging jetzt festlegen, Speicherung der Verbrauchsdaten in 3.9 entscheiden / B zusätzlich jetzt eine Verbrauchsdatei unter `system/`.
- **Entscheidung:** A. Je KI-Anfrage schreibt `ai_gateway` genau eine Log-Zeile (Logger `skriptorium.ai_gateway`, Stufe INFO) mit Anbieter, Modell, Ergebnis bzw. Fehlerart, Eingabe- und Ausgabe-Token, Kosten, Gesamtdauer und Zeit bis zum ersten Textstück – nie Nachrichtentext, nie Schlüssel, nie Antworttext des Anbieters. Die Verbrauchsdaten gibt `ai_gateway` an den Aufrufer zurück; wo sie für die Monatssumme gespeichert werden, entscheidet 3.9.
- **Vision-Frage, die entschied:** „Reicht es, die Kosten bis 3.9 im OpenRouter-Konto und im Server-Log zu sehen, oder soll das Skriptorium jede Anfrage von Anfang an mitzählen?" → Antwort des Eigentümers (Frage-System): A.
- **Konfidenz zum Zeitpunkt:** hoch – Inhalt folgt aus der Regel „Logs nur mit Metadaten" (`docs/project-context.md` Abschnitt 6); Heuristik 1.1: Speicherung gehört zur Anzeige. Umkehrbarkeit billig (A → B nachrüstbar).
- **Konsequenzen:** 3.1 ohne Datenmodelländerung; `ai_gateway` bleibt ohne Dateizugriff. Anfragen aus 3.3–3.8 fehlen in der späteren Monatssumme (Testanfragen); 3.9 trägt die Entscheidung zur Speicherung.
- **Abgeleitete Regel:** keine

---

#### ADR-022: Reaktionszeit verfehlt – Ziel bleibt, Ursache wird in D.6 erkundet

- **Datum:** 2026-09-26
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Abnahme von Schritt 3.3)
- **Reifegrad-Wirkung:** NFR Reaktionszeit `[BELASTBAR]` → `[VORLÄUFIG]` bis D.6 (Zielwerte unverändert, Erreichbarkeit unbelegt)
- **Kategorie:** Architektur – nicht-funktionale Anforderung (ADR-013)
- **Kontext:** Das Probeschreiben in 3.3 (`spikes/probeschreiben/README.md`, 16 echte Anfragen) erfüllte FR-008, FR-009 und FR-011, verfehlte aber die Reaktionszeit aus ADR-013: grok-4.7 in 14 von 15 Läufen unter 60 s, einmal 77,1 s bis zum ersten Textstück (5.271 Ausgabe-Token, überwiegend Vorab-Denken); grok-4.6 in 2 von 2 Läufen über 10 s (13,2 s, 15,8 s; in 1.5 gemessen 5–8 s). Die Anzeige „denkt nach …“, Abbruch und Modellwechsel wirken sofort. `ai_gateway` bricht nach 90 s ohne erstes Textstück ab.
- **Optionen:** A Ziel an die Messung anpassen (grok-4.7 meist unter 60 s, höchstens 90 s; grok-4.6 unter 20 s) / B Ziel bleibt, 3.3 wird erledigt, Erkundungsschritt D.6 untersucht Reasoning-Einstellung, Anbieter-Führung und die 90-s-Grenze / C 3.3 bleibt offen bis zur Klärung.
- **Entscheidung:** B.
- **Vision-Frage, die entschied:** „Ist eine gelegentliche Wartezeit von über einer Minute bis zum ersten Satz beim Schreiben hinnehmbar, oder stört sie den Schreibfluss so, dass es sich lohnt, das zu untersuchen?“ → Antwort des Eigentümers (Frage-System): untersuchen (B).
- **Konfidenz zum Zeitpunkt:** mittel – 17 Messungen sind eine Stichprobe mit großer Streuung (7–77 s); die Ursache (Vorab-Denken, Auslastung beim Anbieter) ist vermutet, nicht belegt. Umkehrbarkeit billig (nur Zielwerte und ein Fahrplan-Schritt).
- **Konsequenzen:** 3.3 `[ERLEDIGT]` mit dokumentiert verfehltem Teilkriterium; neuer Schritt D.6 (Frist: vor 4.8, Stoppuhr-Test); das Zielwert-Kriterium wird dort erneut gemessen oder per neuem ADR angepasst.
- **Abgeleitete Regel:** keine

---

#### ADR-023: Verbrauchsdaten in Monatsdateien, Modell je Geschichte

- **Datum:** 2026-09-27
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 3.9; Entscheidung laut ADR-021 für 3.9 geplant, daher nicht reaktiv)
- **Reifegrad-Wirkung:** Observability/Metriken bleibt `[VORLÄUFIG]` bis zur Umsetzung in 3.9, danach `[BELASTBAR]`; Datenmodell um zwei Bestandteile erweitert
- **Kategorie:** Datenmodell (4); Architektur (1): Beziehung `api` → `storage` umfasst unter `system/` neben den Zugangsdaten jetzt die Verbrauchsdaten (Erweiterung von ADR-018)
- **Kontext:** `ai_gateway` liefert seit 3.1 Token und Kosten je Anfrage zurück (ADR-021); die Monatssumme in der Oberfläche (`docs/project-context.md` Abschnitt 8, `docs/architecture.md` Abschnitt 6) brauchte einen Speicherort. Der Grobvertrag „Modell je Geschichte wählen“ brauchte ein Kopffeld der Geschichte.
- **Optionen:** A Monatsdatei `system/verbrauch/JJJJ-MM.md` mit einer Zeile je KI-Anfrage (Zeit, Art, Modell, Token ein/aus, Kosten, Ergebnis), Monatssumme unter „Konto“, Kosten je Anfrage unter dem Vorschlag; Kopffeld `modell` in `story.md` / B nichts speichern, Monatssumme nur im OpenRouter-Konto, Modellwahl im Browser / C wie A mit Welt und Geschichte je Zeile.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Willst du die Monatskosten im Skriptorium selbst sehen, oder reicht dir der Blick ins OpenRouter-Konto?“ → Antwort des Eigentümers: A (im Skriptorium sehen).
- **Konfidenz zum Zeitpunkt:** hoch – bestehendes Muster (Markdown mit YAML-Kopf über `storage`, wie `system/zugang.md`), Verbrauchsdaten seit 3.1 belegt; Heuristik 1.1 (Speicherung gehört zur Anzeige). Umkehrbarkeit billig.
- **Konsequenzen:** Je KI-Anfrage (Schreiben, Kurzfassung, Gesamtzusammenfassung) eine Zeile ohne Text, Welt oder Geschichte. Abgebrochene Anfragen und Fehler werden mit Ergebnis und ohne Kosten gezählt; die Summe kann deshalb unter der Abrechnung des Anbieters liegen. Die Monatsdateien liegen im Datenverzeichnis und gehen mit in die Sicherung (4.3). Anfragen vor 3.9 fehlen (ADR-021). Die Modellwahl der Oberfläche wird je Geschichte gespeichert; neuer Endpunkt `GET /api/usage`, `PATCH …/stories/{id}` nimmt `model` an (rein additiv).
- **Abgeleitete Regel:** keine

---

#### ADR-024: Phasenende 3 – weiterbauen, Geschichtenseite in 4.1 aufteilen, Kanon-Treue in 4.8 messen

- **Datum:** 2026-09-27
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phasenende)
- **Reifegrad-Wirkung:** keine; NFR Kanon-Treue bleibt `[VORLÄUFIG]`, Landeplatz für die Beförderung ist jetzt 4.8
- **Kategorie:** Pflichtfrage am Phasenende (`CLAUDE.md` Abschnitt 12, „Weiterbauen, umbauen oder neu aufsetzen")
- **Kontext:** Abschluss von Phase 3 (UMSETZUNG, Schritte 3.1–3.9, alle erledigt). Bewertung durch eine getrennte Prüf-Instanz (Unteragent mit Claude Sonnet 5, anderes Modell als die bauende KI, ohne Gesprächsverlauf und ohne Logbuch; erhielt Code, Tests, Konfiguration, Architektur, ADRs, Fahrplan Phasen 3–5 und Querschnitt, Vision, Anforderungen, Heuristiken; führte Tests und Linter selbst aus), 2026-09-27. Onboarding-Re-Validation ohne Befund; Vision-Re-Derivations-Pass mit zwei Befunden (Logbuch 2026-09-27 12:21 und 12:24).
- **Bewertung der Prüf-Instanz (zusammengefasst, unverändert in der Aussage):** Weiterbauen, Konfidenz hoch. Messwerte: 377 Python-Tests (99,78 %, `canon` und `context` 100 %), 96 Komponenten-Tests (98,17 % Zeilen, 96,01 % Zweige); ruff, mypy, eslint, tsc ohne Befund; 12 begründete `noqa` (N818), kein `TODO`. Befunde: (1) kein Gott-Modul in `api` – Routen 133–223 Zeilen mit 0–4 Verzweigungen, Abläufe in `api.flows.writing` (225) und `api.flows.summary` (157), `api.usage` (118) – niedrig; (2) Modulgrenzen an den Imports eingehalten – niedrig; (3) `ui/src/views/StoryPage.tsx` mit 757 Zeilen und 7 Komponenten, beginnendes Gott-Objekt auf Dateiebene, wächst in Phase 5 weiter – mittel; (4) Reaktiv-Quote 1/10 – als mittel eingestuft; (5) Reaktionszeit (ADR-022) und Länge der Kurzfassungen (3.6) verfehlt, mit Landeplatz D.6 und D.4, können in 4.8 durchschlagen – mittel; (6) Kontexttreue beim Referenzumfang unbelegt (D.4) – niedrig; (7) `spikes/` ca. 2 MB, wachsend – niedrig; (8) Datenmodell und Schnittstellen additiv gewachsen, tragen Phase 4 und 5 – niedrig. Umbau: `StoryPage.tsx` in Einzeldateien aufteilen, D.6 vor 4.1 ziehen; Kosten klein. Neu aufsetzen: kein Beleg.
- **Stellungnahme der bauenden KI:** Zu (3) Zustimmung, geprüft (757 Zeilen, 7 Funktionen); zusätzlich hat `WritingPanel.tsx` 441 Zeilen. Korrektur: eigene Testdateien gibt es nur für einzelne Teile (`Guests`, `CanonFact`), nicht für alle. Umbau innerhalb des Moduls `ui`, kein ADR nötig. Zu (4) Widerspruch in der Einstufung: 1/10 ist ein gutes Zeichen, kein Risiko. Zu (5) teilweiser Widerspruch: D.6 vor 4.1 zu ziehen bringt nichts; entscheidend ist D.6 vor 4.8, so geplant. Zu (7) wie bei ADR-020: Rohdaten sind Beleg der ADRs und bleiben. Ergänzung aus dem Vision-Abgleich: Das Erfolgskriterium „höchstens ein Kanon-Widerspruch pro Kapitel, der beim Redigieren auffällt“ (Vision 4) ist nur im Probeschreiben der KI gemessen (3.3); die Beförderung von NFR Kanon-Treue hatte keinen Schritt. Zweite Drift behoben: 5.5 führte V.4 und V.5 nicht.
- **Optionen:** A weiterbauen, Aufteilung der Geschichtenseite in 4.1 / B vorab eigene Umbau-Session für die Oberfläche / C neu aufsetzen. Zusatzfrage Kanon-Treue: in 4.8 mit erstem echten Kapitel des Eigentümers / eigener Schritt in Phase 5.
- **Entscheidung:** A; Kanon-Treue in 4.8.
- **Vision-Frage, die entschied:** „Soll es direkt mit Phase 4 weitergehen?“ → „Empfehlung A“; „Wo wird die Kanon-Treue beim echten Schreiben gemessen?“ → „In 4.8“ (Frage-System).
- **Konfidenz zum Zeitpunkt:** hoch – Prüf-Instanz und bauende KI übereinstimmend, alle Messwerte grün. Umkehrbarkeit billig.
- **Konsequenzen:** Phase 4 beginnt mit 4.1; 4.1 teilt `StoryPage.tsx` (und bei Bedarf `WritingPanel.tsx`) in Einzeldateien je Komponente auf; 4.8 misst zusätzlich Kanon-Widersprüche in einem ersten echten Kapitel des Eigentümers und befördert NFR Kanon-Treue bei Erfolg. Keine Umbau- oder Neuaufbau-Schritte, Schrittzahl der Phase 4 unverändert (8).
- **Abgeleitete Regel:** keine

---

#### ADR-025: Bestehender netcup-VPS, Entwicklung auf macOS, SSH-Zugang der KI

- **Datum:** 2026-09-27
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DEPLOYMENT]` `[SECURITY]` `[METHODIK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.2)
- **Reifegrad-Wirkung:** keine; Host und Netz bleiben `[OFFEN]` bzw. `[VORLÄUFIG]` bis zur Prüfung von außen in 4.2
- **Kategorie:** Externe Abhängigkeit, Deployment-Ziel, Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorien 3, 6 und 7)
- **Kontext:** Vorlage `ENTSCHEIDUNG ERFORDERLICH` zum VPS-Anbieter (Recherche `docs/research/hosting-anbieter.md`; Hetzner günstige Tarife ausverkauft). Aus der Cloud-Session ist ausgehendes SSH gesperrt, die KI kann dort keinen Server erreichen.
- **Optionen:** A netcup VPS nano (Empfehlung der KI) / B OVHcloud VPS-1 / C IONOS VPS S+ / D Hetzner CPX12.
- **Entscheidung:** Der Eigentümer hat bereits einen VPS bei netcup; dieser wird genutzt (keine Neubestellung). Die Entwicklungsumgebung wechselt von der Cloud-Session auf macOS (lokaler Rechner des Eigentümers); von dort greift die KI per SSH auf den VPS zu.
- **Vision-Frage, die entschied:** „Niedrigster Preis mit kurzer Bindung oder Vorauszahlung mit mehr Reserve?“ → vorhandenen netcup-VPS nutzen, Entwicklung auf macOS mit SSH-Zugang.
- **Konfidenz zum Zeitpunkt:** mittel – Tarif, Ausstattung und Betriebssystem des vorhandenen VPS noch nicht erfasst. Umkehrbarkeit billig (Daten als Markdown-Dateien, Umzug in Stunden).
- **Konsequenzen:**
  - Neuer Schritt 4.9 „Entwicklungsumgebung macOS einrichten“ vor der Fortsetzung von 4.2; Plattform-Matrix in `docs/project-context.md` Abschnitt 3 und Runbook folgen dort nach der Validierung.
  - Tarif, Ausstattung, Betriebssystem und Laufzeit des VPS werden in 4.2 erfasst und im Kostenregister nachgetragen.
  - Die KI erhält SSH-Zugriff auf die Produktion. Umfang (eigenes Benutzerkonto, erlaubte Befehle, kein Lesen von Secrets) ist Teil von 4.2 und Gate-Prüfpunkt 4 in 4.6; bis dahin gilt „Zugriff auf das für die Einrichtung Nötige“, kein unbeaufsichtigtes Handeln.
- **Abgeleitete Regel:** keine

#### ADR-026: Einrichtungsskript auch für macOS

- **Datum:** 2026-09-27
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]` `[METHODIK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.9)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Build- und Entwicklungswerkzeuge, Werkzeuge auf dem Rechner des Eigentümers (`CLAUDE.md` Abschnitt 4, Kategorien 7 und 3)
- **Kontext:** Erste Session auf dem Mac (macOS 27.0, arm64). Vorhanden: uv 0.11.7 (Homebrew), Node 24.15.0 und npm 11.12.1 (Installer von nodejs.org, `/usr/local`, gehört root), Python nur 3.9.6, bash 3.2. Das Projekt verlangt uv 0.12.19, Python 3.14.7, Node 24.21.0 (`package.json`: `>=24.21.0`). `scripts/session-start.sh` holt genau diese Versionen, läuft aber nur in der Cloud-Session (Linux x86_64, `CLAUDE_CODE_REMOTE=true`).
- **Optionen:** A `scripts/session-start.sh` auf macOS arm64 erweitern – Werkzeuge in `~/.cache/skriptorium-tools`, ohne Administratorrechte, bei jedem Sessionstart (Empfehlung der KI) / B `brew upgrade uv` und Node-Installer mit Passwort des Eigentümers (uv dann nicht exakt gepinnt) / C einmalig von Hand in `~/.cache`, im Runbook beschrieben, Pfad je Session neu setzen.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Dürfen Projekt-Werkzeuge bei jedem Sessionstart automatisch in deinem Benutzerordner landen, oder willst du Installationen auf deinem Mac selbst in der Hand behalten?“ → automatisch im Benutzerordner.
- **Konfidenz zum Zeitpunkt:** mittel – nicht geprüft, ob die Desktop-App `CLAUDE_ENV_FILE` für den SessionStart-Hook genauso setzt wie die Cloud-Session; bash 3.2 von macOS muss das Skript tragen oder es braucht bash aus Homebrew. Umkehrbarkeit billig.
- **Konsequenzen:**
  - Skript-Header (Plattformen, Voraussetzungen, Idempotenz) und Runbook im selben Commit nachziehen (`CLAUDE.md` Abschnitt 5); Plattform-Matrix nach der Validierung in 4.9.
  - System-Node unter `/usr/local` und Homebrew-uv bleiben unverändert.
- **Abgeleitete Regel:** keine

#### ADR-027: Skriptorium als Container hinter dem vorhandenen Reverse Proxy

- **Datum:** 2026-09-27
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DEPLOYMENT]` `[SECURITY]` `[STACK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.10)
- **Reifegrad-Wirkung:** keine; Host bleibt `[OFFEN]`, Netz `[VORLÄUFIG]` bis zur Prüfung von außen in 4.2
- **Kategorie:** Externe Abhängigkeit (Docker), Sicherheit (Proxy-Vertrauen), Deployment-Ziel (`CLAUDE.md` Abschnitt 4, Kategorien 3, 6 und 7)
- **Kontext:** Erkundung 4.10 (`docs/research/vps-bestand.md`): Auf dem VPS laufen alle Anwendungen als Docker-Compose-Projekte hinter einem Reverse Proxy im Container mit automatischen Zertifikaten; Firewall, SSH-Härtung, Updates, Überwachung und Sicherung des Anwendungsverzeichnisses sind vorhanden. Geplant war ein uvicorn-Prozess mit Proxy auf `127.0.0.1` (ADR-017).
- **Optionen:** A Container im Anwendungsverzeichnis, angebunden per Label an den vorhandenen Proxy, ohne veröffentlichten Port (Empfehlung der KI) / B uvicorn als Systemdienst auf dem Host, Proxy per Datei-Regel.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Soll sich das Skriptorium auf deinem Server genauso verhalten wie deine anderen Anwendungen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – Muster an zwei vorhandenen eigenen Anwendungen des Eigentümers gesehen. Umkehrbarkeit billig.
- **Konsequenzen:**
  - Neu im Projekt: Dockerfile und Compose-Datei (in 4.2); Docker ist Werkzeug des Betriebs, nicht der Entwicklung.
  - ADR-017 bleibt; nur die Proxy-Adresse ändert sich: `--forwarded-allow-ips` genau für die Adresse des Proxy-Containers, nicht für das ganze Proxy-Netz. Wirkung von außen prüfen wie in der Notiz an 4.2.
  - Zugriffsprotokoll des Proxys für das Skriptorium abschalten (Log-Regel, project-context Abschnitt 6); `frame-ancestors` als Middleware.
  - Daten im Anwendungsverzeichnis, damit die vorhandene Sicherung sie erfasst; Ziel und Wiederherstellung prüft 4.3.
  - Server-Details (Namen, Ports, Adressen, Benutzer) stehen wegen des öffentlichen Repos nur lokal beim Eigentümer.
- **Abgeleitete Regel:** keine

---

#### ADR-028: Branch-Schutz für `main`

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[METHODIK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.11)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Build- und Deploy-Pipeline (`CLAUDE.md` Abschnitt 4, Kategorie 7)
- **Kontext:** Befund 2026-09-28: `main` hatte auf GitHub keinen Branch-Schutz, obwohl `docs/project-context.md` Abschnitt 7 und 10 Force-Push-Sperre und Merge nur bei grüner CI nennen.
- **Optionen:** A Force-Push und Löschen gesperrt, Merge nur per Pull Request mit grünen Pflicht-Gates, Admins ausgenommen (Empfehlung der KI) / B wie A, auch für Admins verbindlich / C nur Force-Push und Löschen gesperrt.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Willst du dir selbst erlauben, im Notfall an den Prüfungen vorbei zu mergen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – Standardfunktion von GitHub, Zustand per API prüfbar. Umkehrbarkeit billig.
- **Konsequenzen:**
  - Klassischer Branch-Schutz auf `main`: Pflicht-Checks „Pre-Commit (alle Hooks)“, „Python – …“, „TypeScript – …“, „End-to-End – …“ (Namen der CI-Jobs; bei Umbenennung eines Jobs muss der Schutz mitgezogen werden, sonst blockiert er jeden Merge); Pull Request ohne Pflicht-Freigabe (0 Reviews, ein Beitragender); `strict` aus; Force-Push und Löschen gesperrt; `enforce_admins` aus.
  - Beleg durch erzwungenen Fehler (2026-09-28) an einem Wegwerf-Branch mit identischer Einstellung, nicht an `main` selbst – ein Force-Push-Versuch auf `main` wäre bei Versagen des Schutzes ein destruktiver Eingriff (`CLAUDE.md` Abschnitt 8, Kriterium 6): Force-Push abgelehnt (GH006 „Cannot force-push to this branch“), Löschen abgelehnt, direkter Push ohne Pull Request als Admin durchgelassen mit „Bypassed rule violations“ (so gewollt). Einstellung an `main` danach per API ausgelesen und gleich.
  - Die Admin-Ausnahme gilt auch für den Coding-Agent, weil er mit dem Konto des Eigentümers pusht. Er umgeht sie nie: Push-Regel „nie direkt auf `main`“ bleibt (project-context Abschnitt 10).
- **Abgeleitete Regel:** keine

---

#### ADR-029: Container-Image aus offiziellen Images mit fester Version

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.2)
- **Tags:** `[OPERATIV]` `[STACK]` `[DEPLOYMENT]`
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Abhängigkeiten (`CLAUDE.md` Abschnitt 4, Kategorie 3)
- **Kontext:** ADR-027 verlangt ein Container-Image für den Betrieb auf dem VPS.
- **Optionen:** A offizielle Images mit den fixierten Versionen – `python:3.14.7-slim` zur Laufzeit, `node:24.21.0-slim` und uv 0.12.19 nur in der Bau-Stufe (Empfehlung der KI) / B fertiges Allzweck-Image eines Drittanbieters.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Soll im Container genau das laufen, was auch getestet wird?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – Versionen bereits verifiziert (project-context Abschnitt 3). Umkehrbarkeit billig.
- **Konsequenzen:**
  - `Dockerfile` und `.dockerignore` im Repo; mehrstufiger Bau: Oberfläche mit Node, Python-Abhängigkeiten mit uv (`uv sync --frozen --no-dev`), Laufzeit ohne Node und uv; Prozess ohne root-Rechte.
  - Images werden mit Versions-Tag bezogen; Nachprüfung zusammen mit den Linien im Ablaufdaten-Register.
- **Abgeleitete Regel:** keine

---

#### ADR-030: Eigenes Netz zwischen Proxy und Skriptorium

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.2)
- **Tags:** `[OPERATIV]` `[SECURITY]` `[DEPLOYMENT]`
- **Reifegrad-Wirkung:** keine (Netz bleibt `[VORLÄUFIG]` bis zur Prüfung von außen)
- **Kategorie:** Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorie 6)
- **Kontext:** Die Sperre nach Fehlversuchen richtet sich nach der Adresse des Besuchers (ADR-017); uvicorn darf `X-Forwarded-For` nur vom Proxy annehmen. Befund 2026-09-28: Die Adresse des Proxy-Containers ist nicht fest, im gemeinsamen Proxy-Netz hängen weitere Anwendungen (`docs/research/vps-bestand.md`, Befund 1).
- **Optionen:** A eigenes kleines Netz nur für Proxy und Skriptorium, uvicorn vertraut nur diesem Netz; dafür eine Ergänzung der Proxy-Konfiguration (Empfehlung der KI) / B feste Adresse des Proxys im vorhandenen Netz / C Adresse beim Start nachschlagen – nach einem Neustart des Proxys teilen sich alle Besucher eine Sperre.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Darf die Proxy-Konfiguration um das Netz ergänzt werden, obwohl der Proxy auch andere Dienste trägt?“ → ja (mit Sicherungskopie vorher).
- **Konfidenz zum Zeitpunkt:** hoch – uvicorn 0.52 akzeptiert Netzbereiche in `--forwarded-allow-ips` (im Code geprüft). Umkehrbarkeit billig.
- **Konsequenzen:** `--forwarded-allow-ips` enthält genau den Bereich dieses Netzes; das Skriptorium hängt nur an diesem Netz. Wirkung von außen prüfen wie in der Notiz an 4.2.
- **Abgeleitete Regel:** keine

---

#### ADR-031: Kurznamen im Zugriffsprotokoll des Proxys zulässig

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.2)
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenschutz (`CLAUDE.md` Abschnitt 4, Kategorie 6)
- **Kontext:** Das Zugriffsprotokoll des Proxys schreibt für alle Anwendungen die Pfade mit, darin die Kurznamen von Welten und Geschichten; die Proxy-Version kann das Protokoll nicht je Anwendung abschalten (`docs/research/vps-bestand.md`, Befund 2).
- **Optionen:** A Log-Regel auslegen: Kurznamen im Protokoll des Proxys zulässig, Inhalte bleiben verboten (Empfehlung der KI) / B Pfade für alle Anwendungen aus dem Protokoll entfernen / C Proxy auf eine neue Major-Version heben.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Stört es dich, wenn Titel deiner Welten und Geschichten in einem Protokoll auf deinem eigenen Server stehen?“ → nein.
- **Konfidenz zum Zeitpunkt:** mittel – die fehlende Abschaltung je Anwendung stammt aus der Dokumentation des Proxys, nicht aus einem Versuch. Umkehrbarkeit billig.
- **Konsequenzen:** Die Log-Regel (project-context Abschnitt 6) gilt für die Protokolle des Skriptoriums unverändert; im Protokoll des Proxys sind Pfade mit Kurznamen zulässig. Texte aus Welten und Manuskripten stehen nie in Pfaden.
- **Abgeleitete Regel:** keine

---

#### ADR-032: Einrichtung auf dem VPS mit dem vorhandenen Administrator-Zugang

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.2)
- **Tags:** `[OPERATIV]` `[SECURITY]` `[DEPLOYMENT]`
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorie 6)
- **Kontext:** Die KI meldet sich am VPS als Administrator an (`docs/research/vps-bestand.md`, Befund 6). Vorgelegt: A eingeschränktes Konto nach der Einrichtung / B Konto in der Docker-Gruppe / C Administrator behalten mit Restrisiko.
- **Entscheidung:** Die Einrichtung in 4.2 erfolgt mit dem vorhandenen Administrator-Zugang (Anweisung des Eigentümers). Server-Details stehen nicht im Repo (ADR-025, ADR-027). Das Skriptorium bleibt bis zum Gate (4.6) von außen nicht erreichbar.
- **Vision-Frage, die entschied:** „Soll das Skriptorium schon vor dem Gate aus dem Internet erreichbar sein?“ → nein.
- **Konfidenz zum Zeitpunkt:** hoch. Umkehrbarkeit billig.
- **Konsequenzen:** Die Beschränkung des Zugriffs der KI nach der Einrichtung (Gate-Punkt 4) ist nicht entschieden und wird in Gate-Schritt 4.6 vorgelegt; bis dahin gilt der Zugriff als offen.
- **Abgeleitete Regel:** keine

---

#### ADR-033: Reverse Proxy auf die unterstützte Linie 3.7

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.12)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Abhängigkeiten, Deploy (`CLAUDE.md` Abschnitt 4, Kategorien 3 und 7)
- **Kontext:** D.7: Sicherheitsunterstützung der Proxy-Linie 2.11 endete 2026-09-07; unterstützt ist nur 3.7. Der Proxy ist der einzige Eingang für alle Dienste des Eigentümers.
- **Optionen:** A Update auf 3.7 mit fester Patch-Version, Sicherungskopie, Prüfung aller Dienste von außen vorher und nachher, Rückweg über das alte Image (Empfehlung der KI) / B bei 2.11 bleiben, Restrisiko per ADR.
- **Entscheidung:** A, sofort.
- **Vision-Frage, die entschied:** „Darf ich deine Dienste für ein paar Minuten unterbrechen, um den Proxy zu aktualisieren?“ → ja, jetzt.
- **Konfidenz zum Zeitpunkt:** mittel – Routing-Regeln geprüft, Grundkonfiguration erst beim Umsetzen. Umkehrbarkeit billig.
- **Konsequenzen:** Proxy auf `v3.7.13`; Ablaufdaten-Register nachziehen. Mit v3 wird die Abschaltung des Zugriffsprotokolls je Anwendung möglich – ADR-031 kann in 4.7 überprüft werden.
- **Abgeleitete Regel:** keine

---

#### ADR-034: Keine eigene Erreichbarkeits-Überwachung

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.2)
- **Reifegrad-Wirkung:** keine unmittelbare; ermöglicht den Abschluss von 4.2 (Host → `[BELASTBAR]`)
- **Kategorie:** Deploy (`CLAUDE.md` Abschnitt 4, Kategorie 7)
- **Kontext:** Akzeptanzkriterium von 4.2: „Erreichbarkeits-Prüfung meldet einen absichtlich herbeigeführten Ausfall“. Die vorhandene Überwachung auf dem VPS (Uptime Kuma) erreicht das Skriptorium nicht (nur am Proxy-Netz, ADR-030) und hat laut Eigentümer eine andere Aufgabe. Keine ASVS-L1-Anforderung und kein Gate-Punkt verlangt eine Erreichbarkeits-Überwachung; ADR-008 lässt Stillstand zu.
- **Optionen:** A keine eigene Überwachung, Restrisiko per ADR (Empfehlung der KI, Regel „Schutzbedarf ist Obergrenze“) / B geplanter GitHub-Actions-Lauf ruft ab 4.7 die öffentliche Gesundheitsprüfung auf, Fehler-Mail von GitHub. Vorher verworfen: Kuma an das Netz des Skriptoriums (weicht ADR-030 auf), Push-Job auf dem Server, Kuma nach 4.7 – alle drei, weil Kuma nicht dafür vorgesehen ist.
- **Entscheidung:** A.
- **Vision-Frage, die entschied:** „Willst du über einen Ausfall informiert werden, bevor du selbst schreiben willst, oder reicht es, ihn dann zu bemerken?“ → bemerken reicht.
- **Konfidenz zum Zeitpunkt:** hoch – Netz und Mounts der Überwachung auf dem Server geprüft; Anforderungslage aus ADR-006, ADR-007, ADR-008. Umkehrbarkeit billig (B jederzeit nachrüstbar).
- **Restrisiko:** Ein Ausfall fällt erst auf, wenn der Eigentümer schreiben will. Texte sind nicht betroffen (Dateien auf dem Server, Sicherungen aus 4.3). Ein stiller Ausfall der Sicherung ist davon nicht abgedeckt – das bleibt Aufgabe von 4.3.
- **Konsequenzen:** Das Überwachungs-Kriterium entfällt aus 4.2; `docs/project-context.md` Abschnitt 8 „Monitoring“ nachgezogen. Neu vorlegen, falls ein zweiter Nutzer oder feste Schreibtermine hinzukommen.
- **Abgeleitete Regel:** keine

---

#### ADR-035: Reaktionszeit – Zielwerte an die Messung angepasst

- **Datum:** 2026-09-28
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG (Schritt D.6, Querschnitt während Phase 4)
- **Reifegrad-Wirkung:** NFR Reaktionszeit `[VORLÄUFIG]` → `[BELASTBAR]`
- **Kategorie:** Architektur – nicht-funktionale Anforderung (ADR-013, ADR-022)
- **Kontext:** D.6 (`spikes/reaktionszeit/README.md`, 28 Läufe vom VPS): Die Zeit bis zum ersten Textstück hängt fast linear an der Länge des Vorab-Denkens (ca. 16 ms je Denk-Token), die bei gleichem Kontext stark streut. `ai_gateway` nutzt schon `effort: low`; Abschalten lehnt der Anbieter ab; eine Obergrenze für Denk-Token verlängert das Denken (54–149 s); einziger Anbieter xAI. grok-4.7 4–29 s (Median 16 s), grok-4.6 5–11 s (Median 6 s); in 3.3 einmal 77 s.
- **Optionen:** A Zielwerte anpassen, Einstellungen bleiben (Empfehlung der KI) / B grok-4.6 als Startmodell / C Ziel bleibt, weitere Modelle erkunden.
- **Entscheidung:** A – grok-4.7: erstes Textstück meist unter 30 s, höchstens 90 s (Abbruchgrenze in `ai_gateway` mit Meldung); grok-4.6: meist unter 10 s, höchstens 20 s. Anzeige innerhalb 1 s, Abbruch und Modellwechsel jederzeit bleiben.
- **Vision-Frage, die entschied:** „Stört dich eine typische Wartezeit von etwa 15–30 Sekunden bis zum ersten Satz, oder ist das hinnehmbar, wenn du bei Bedarf auf das schnellere Modell wechseln kannst?“ → hinnehmbar (A).
- **Konfidenz zum Zeitpunkt:** hoch – klare Beziehung Denk-Token ↔ Wartezeit, alle Stellschrauben ausprobiert; Tageszeit nicht geprüft. Umkehrbarkeit billig.
- **Konsequenzen:** Keine Code-Änderung; 90-s-Grenze bleibt. Die Beobachtung im 30-Minuten-Test 4.8 zeigt, ob die Wartezeit im echten Schreiben stört.
- **Abgeleitete Regel:** keine

---

#### ADR-036: Sicherungsziel – Duplicati nach MEGA S4 mit eigenem, auf einen Bucket beschränkten Benutzer

- **Datum:** 2026-09-30
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DEPLOYMENT]` `[SECURITY]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.3)
- **Reifegrad-Wirkung:** keine unmittelbare; Backups und Wiederherstellung → `[BELASTBAR]` erst nach erprobter Wiederherstellung (4.3)
- **Kategorie:** Externe Abhängigkeiten, Sicherheit, Deploy (`CLAUDE.md` Abschnitt 4, Kategorien 3, 6 und 7)
- **Kontext:** Gate-Punkt 5 verlangt eine Sicherung außerhalb des Servers. Die vorhandene Duplicati-Sicherung auf dem VPS hat kein externes Ziel (4.3, 2026-09-28). Vorgelegt am 2026-09-28: A Mac holt täglich per SSH, B Mietspeicher mit restic, C Duplicati mit externem Ziel. Am 2026-09-30 fragte der Eigentümer nach Duplicati-Zielen und wählte Mega.nz. Befunde: Das Mega-Ziel von Duplicati ist laut Hersteller nicht mehr empfohlen (Bibliothek MegaApiClient ungepflegt) und braucht Benutzername und Passwort des ganzen Kontos auf dem Server, Zwei-Faktor für Automatik ungeeignet (docs.duplicati.com, Mega.nz Destination, abgerufen 2026-09-30). Der Tarif des Eigentümers enthält MEGA S4 (S3-kompatibel). S4 verweigert standardmäßig alles; Bucket-Richtlinien erlauben einem einzelnen IAM-Benutzer Aktionen auf genau einem Bucket; Rollen gibt es nicht, die verwalteten Richtlinien gelten stets für alle Buckets (help.mega.io „Bucket-Richtlinien“ und „Policies hierarchy“, Stand 2026-05-04; github.com/meganz/s4-specs Abschnitt 3.2). Object Lock und Versionierung unterstützt S4 nicht (s4-specs).
- **Optionen:** A Mac holt per SSH (Empfehlung der KI vom 2026-09-28) / B Mietspeicher mit restic / C1 Duplicati mit Mega-Ziel (Kontopasswort auf dem Server, vom Hersteller abgeraten) / C2 Duplicati über „S3-kompatibel“ nach MEGA S4 mit eigenem IAM-Benutzer ohne verwaltete Richtlinie und einer Bucket-Richtlinie nur für den Sicherungs-Bucket (Empfehlung der KI nach der Wahl von Mega).
- **Entscheidung:** C2. Bucket und IAM-Benutzer hat der Eigentümer am 2026-09-30 angelegt; die Bucket-Richtlinie erlaubt dem Benutzer `s3:ListBucket` auf dem Bucket und `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` auf dessen Objekten, sonst nichts. Zugangsschlüssel für diesen Benutzer (nicht „Root user“) angelegt; Werte nur beim Eigentümer. ARN, Kontonummer und Endpunkt stehen wegen des öffentlichen Repos nur lokal.
- **Vision-Frage, die entschied:** „Wohin sollen die täglichen Sicherungen gehen?“ → Mega; nach den Befunden: über S4 mit beschränktem Schlüssel.
- **Konfidenz zum Zeitpunkt:** mittel – Beschränkung nur aus Megas Dokumentation belegt, noch nicht am Konto; Duplicati-Anbindung an S4 nicht erprobt. Umkehrbarkeit billig (Ziel in Duplicati austauschbar, keine Daten gebunden).
- **Restrisiko:** Wer den VPS übernimmt, kann mit dem Schlüssel die Sicherungen im Bucket löschen (Duplicati braucht Löschen für das Aufräumen alter Stände; kein Löschschutz in S4), aber nicht lesen (Duplicati verschlüsselt vor dem Hochladen) und nichts sonst im Mega-Konto erreichen. Abhilfe bei Bedarf: gelegentliche zweite Kopie des Buckets auf den Mac (optional, vom Schutzbedarf normal nicht verlangt, ADR-007).
- **Konsequenzen:** 4.3 in der Mac-Session (SSH nur von dort, ADR-025): Duplicati-Auftrag für das Datenverzeichnis ohne Index, Ziel S4, eigene Verschlüsselungs-Passphrase, die der Eigentümer zusätzlich außerhalb des Servers verwahrt (ohne sie keine Wiederherstellung nach Verlust des Servers). Beleg der Beschränkung durch erzwungenen Fehler: derselbe Schlüssel scheitert an einem anderen Bucket (CLAUDE.md Abschnitt 6). Zwei neue Secrets (S4-Schlüssel, Passphrase) mit Ablageort und Rotationsweg für Gate-Punkt 4. Keine zusätzlichen Projektkosten (vorhandener Mega-Tarif des Eigentümers).
- **Abgeleitete Regel:** keine

---

#### ADR-037: Zugriff der KI auf die Produktion bleibt unverändert; Schlüsseltausch nicht erprobt

- **Datum:** 2026-09-30
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Phasentyp-Kontext:** STABILISIERUNG (Gate-Schritt 4.6, Prüfpunkt 4)
- **Reifegrad-Wirkung:** keine unmittelbare; „Secrets im Betrieb“ → `[BELASTBAR]` erst mit Abschluss von 4.6
- **Kategorie:** Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorie 6)
- **Kontext:** ADR-032 ließ offen, wie der Zugriff der KI nach der Einrichtung beschränkt wird. Das Gate verlangt, dass der Zugriff festgelegt und auf das Nötige beschränkt ist, und einen Rotationsweg je Secret. Vorgelegt am 2026-09-30: A eigenes eingeschränktes Konto / B Administrator-Zugang mit zusätzlichen festen Regeln (Empfehlung der KI) / C kein Serverzugriff der KI nach dem Deployment; dazu die Frage, ob der Tausch des OpenRouter-Schlüssels (Runbook Abschnitt 7) einmal erprobt wird.
- **Optionen:** A / B / C wie oben; Schlüsseltausch erproben oder verzichten.
- **Entscheidung:** „Es bleibt so, wie es jetzt gerade ist.“ Die KI arbeitet weiter mit dem vorhandenen Administrator-Zugang (SSH-Schlüssel auf dem Mac des Eigentümers, ADR-025, ADR-032), ohne technisches Sonderkonto und ohne zusätzliche Regeln. Es gelten die bestehenden Regeln aus `CLAUDE.md`: keine Secret-Werte in der Ausgabe (Abschnitt 6), Stopp vor destruktiven Eingriffen (Abschnitt 8), Freigabe für die Kategorien aus Abschnitt 4; kein unbeaufsichtigtes Handeln (`docs/project-context.md` Abschnitt 8). Der OpenRouter-Schlüssel wird nicht getauscht; der Rotationsweg bleibt beschrieben, aber unerprobt.
- **Vision-Frage, die entschied:** „Soll die KI auf deinem Server weiter alles tun können, was du kannst, oder willst du sie technisch aussperren?“ → es bleibt, wie es ist.
- **Konfidenz zum Zeitpunkt:** mittel bis hoch (Schwäche von A belegt: Docker-Zugriff ist root-gleich, der Administrator-Schlüssel liegt auf demselben Mac). Umkehrbarkeit billig.
- **Restrisiko:** Der Zugriff der KI ist technisch nicht beschränkt – ein Fehler der KI oder eine Übernahme des Macs trifft den ganzen Server samt der anderen Dienste des Eigentümers; Schutz nur durch Regeln und Aufsicht. Der Schlüsseltausch ist nie geübt: im Ernstfall kann der Befehl aus dem Runbook scheitern; Widerruf bei OpenRouter wirkt davon unabhängig sofort, das Skriptorium liefe dann bis zur Klärung ohne KI.
- **Konsequenzen:** Gate-Punkt 4 zum Zugriff der KI und Punkt 4b sind damit entschieden (Verzicht mit benanntem Restrisiko). Offen bleibt 4a (Ablage der Sicherungs-Zugangsdaten außerhalb des Servers).
- **Abgeleitete Regel:** keine

---

#### ADR-038: Gate 4.6 – Verzicht auf die Ablage der Sicherungs-Zugangsdaten außerhalb des Servers vor dem Deployment

- **Datum:** 2026-09-30
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** STABILISIERUNG (Gate-Schritt 4.6, Prüfpunkt 4a)
- **Reifegrad-Wirkung:** „Secrets im Betrieb“ → `[VORLÄUFIG]` statt `[BELASTBAR]`; Beförderung mit D.11
- **Kategorie:** Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorie 6; Verzicht auf einen Gate-Prüfpunkt nach Abschnitt 12)
- **Kontext:** Im Gate waren alle Prüfpunkte belegt oder entschieden (ADR-037) außer 4a: Duplicati-Passphrase und S4-Schlüssel liegen nur im Duplicati-Auftrag auf dem VPS (Schlüssel zusätzlich bei Mega). Der Eigentümer hat keinen Passwort-Manager in Betrieb und hat die Wahl vertagt. Die KI hat mehrfach auf die Folge hingewiesen. Am 2026-09-28 hatte der Eigentümer festgelegt, dass kein Gate-Punkt übersprungen wird.
- **Optionen:** A Gate offen lassen, bis 4a erledigt ist (Stand der KI) / B 4a aus dem Gate nehmen und mit Frist nachholen.
- **Entscheidung:** B – Anweisung des Eigentümers: „4.6 überspringen.“ Das Gate wird mit den belegten Punkten geschlossen; 4a wird als D.11 mit Frist geführt. Die Festlegung vom 2026-09-28 ist für diesen einen Punkt aufgehoben.
- **Vision-Frage, die entschied:** „Soll das Deployment warten, bis die Zugangsdaten der Sicherung außerhalb des Servers liegen?“ → nein.
- **Konfidenz zum Zeitpunkt:** hoch, was die Folge angeht; die Abwägung ist Sache des Eigentümers. Umkehrbarkeit billig, solange der VPS läuft (Werte jederzeit aus dem Duplicati-Auftrag exportierbar); nach Verlust des VPS nicht mehr.
- **Restrisiko:** Geht der VPS verloren, bevor D.11 erledigt ist, ist die Sicherung in MEGA S4 nicht lesbar – alle bis dahin geschriebenen Welten und Texte wären verloren. Bis zum ersten echten Inhalt (30-Minuten-Test 4.8) ist das Datenverzeichnis leer, der Schaden träte also erst danach ein.
- **Konsequenzen:** 4.6 `[ERLEDIGT]`, 4.7 kann beginnen. D.11 mit Frist „vor dem ersten echten Kapitel in 4.8, spätestens 2026-10-31“. Runbook Abschnitt 7 nennt den Ablageort weiter als offen.
- **Abgeleitete Regel:** keine

---

#### ADR-039: Deployment von Hand durch die KI auf Anweisung; Adresse des Skriptoriums

- **Datum:** 2026-09-30
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.7)
- **Reifegrad-Wirkung:** keine unmittelbare; Netz → `[BELASTBAR]` nach den Prüfungen von außen in 4.7
- **Kategorie:** Build- und Deploy-Pipeline (`CLAUDE.md` Abschnitt 4, Kategorie 7)
- **Kontext:** Der Stand auf dem VPS wurde in 4.2 von Hand eingespielt (Dateikopie mit `REVISION`, Image-Bau auf dem Server). Für den Betrieb braucht es einen festgelegten Weg. Auf dem VPS existiert ein selbst gehosteter GitHub-Actions-Runner für andere Anwendungen des Eigentümers.
- **Optionen:** A von Hand durch die KI per SSH, nur auf ausdrückliche Anweisung des Eigentümers (Empfehlung der KI) / B automatisch über den vorhandenen Runner bei jedem Merge auf `main` / C Image-Bau bei GitHub, der VPS holt das Image ab.
- **Entscheidung:** A. Ablauf: Stand von `main` (nach grüner CI) als Archiv auf den VPS übertragen, Anwendungsverzeichnis ersetzen, `REVISION` schreiben, `docker compose build`, `docker compose up -d`, Gesundheitsprüfung; Rückweg über das vorherige Image. Adresse: eine Subdomain der Domain des Eigentümers (Wert nur lokal, öffentliches Repo); Zertifikat über den vorhandenen Resolver des Proxys.
- **Vision-Frage, die entschied:** „Sollen neue Versionen nur dann auf den Server kommen, wenn du es ausdrücklich sagst – oder automatisch nach jeder Änderung?“ → nur auf Anweisung.
- **Konfidenz zum Zeitpunkt:** hoch – derselbe Weg hat in 4.2 funktioniert. Umkehrbarkeit billig.
- **Konsequenzen:** Kein Deployment-Workflow in `.github/workflows/`; `docs/project-context.md` Abschnitt 8 nennt den Weg; Ablauf im Runbook Abschnitt 7 („Neue Version einspielen“). Kein unbeaufsichtigtes Handeln der KI auf der Produktion (unverändert).
- **Abgeleitete Regel:** keine

---

#### ADR-040: D.8 verworfen – Passwort der Proxy-Verwaltung wird nicht rotiert

- **Datum:** 2026-10-07
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Phasentyp-Kontext:** STABILISIERUNG (Querschnitt-Schritt D.8)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorie 6; Verzicht auf die Rotation eines als kompromittiert geltenden Secrets nach Abschnitt 6)
- **Kontext:** Am 2026-09-28 gelangte beim Lesen der Proxy-Konfiguration (4.12) der bcrypt-Hash des Passworts der Proxy-Verwaltung ins Gesprächsprotokoll der KI. Nach `CLAUDE.md` Abschnitt 6 gilt das Secret damit als kompromittiert; D.8 sollte es bis 2026-10-05 rotieren. Ein Versuch am 2026-09-28 wurde vor der Eingabe abgebrochen; die Frist ist verstrichen.
- **Optionen:** A D.8 verwerfen, Restrisiko per ADR / B D.8 mit neuer Frist behalten (Empfehlung der KI: ca. 5 Minuten Aufwand, Weg mit verdeckter Eingabe vorbereitet) / C Proxy-Verwaltung abschalten statt rotieren.
- **Entscheidung:** A – Anweisung des Eigentümers: „D8 streichen“, Begründung: „Passwort stark“.
- **Vision-Frage, die entschied:** „Ist das Passwort lang, zufällig und nirgends sonst verwendet?“ → stark (Angabe des Eigentümers, von der KI nicht prüfbar).
- **Konfidenz zum Zeitpunkt:** mittel – offengelegt ist nur der Hash, nicht das Passwort; bcrypt macht das Erraten eines starken Passworts praktisch aussichtslos. Ob das Passwort stark und einmalig ist und ob die Verwaltung von außen erreichbar ist, kann die KI nicht prüfen. Umkehrbarkeit billig (Rotation jederzeit nachholbar).
- **Restrisiko:** Wer das Gesprächsprotokoll erhält, kann offline versuchen, das Passwort aus dem Hash zu erraten. Gelingt das (schwaches oder anderswo verwendetes Passwort), hat er Zugriff auf die Proxy-Verwaltung, sofern sie für ihn erreichbar ist – betroffen wären alle Dienste hinter dem Proxy, nicht nur das Skriptorium. Bei einem starken, einmaligen Passwort ist das Risiko gering.
- **Konsequenzen:** D.8 `[VERWORFEN]`; README „Nächste Schritte“ ohne D.8. Bei einem Verdacht auf Zugriff oder einer Änderung an der Proxy-Verwaltung wird die Rotation neu vorgelegt.
- **Abgeleitete Regel:** keine

---

#### ADR-041: Kürzerer, lesbarer Einrichtungscode

- **Datum:** 2026-10-07
- **Entscheider:** Eigentümer
- **Status:** Aktiv (ändert den Einrichtungscode aus ADR-017)
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.13, vor 4.8)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit (`CLAUDE.md` Abschnitt 4, Kategorie 6)
- **Kontext:** Vor dem 30-Minuten-Test (4.8): Der Einrichtungscode aus ADR-017 (128 Bit, `token_urlsafe`, 22 Zeichen, Groß-/Kleinschreibung, `-` und `_`) ist dem Eigentümer zum Abtippen zu lang. Schutz vor Raten online: 10 Fehlversuche je Adresse in 15 Minuten, keine Gesamtsperre; Code gilt 24 Stunden und einmal.
- **Optionen:** A 12 Zeichen in Dreiergruppen aus 31 Zeichen ohne Verwechsler (Großbuchstaben und Ziffern ohne 0, O, 1, I, L), Eingabe ohne Rücksicht auf Groß-/Kleinschreibung, Bindestriche und Leerzeichen ignoriert (Empfehlung der KI) / B unverändert, Code kopieren / C 6 Ziffern (nicht empfohlen: bei Sperre nur je Adresse mit vielen Adressen in 24 Stunden erratbar).
- **Entscheidung:** A – Eigentümer: „A, mach das“.
- **Vision-Frage, die entschied:** „Willst du den Code auch am Handy eintippen können?“
- **Konfidenz zum Zeitpunkt:** hoch – 31^12 ≈ 7,9 · 10^17 (≈ 59 Bit); selbst 100.000 Adressen schaffen bei der Fehlversuchsgrenze ca. 10^8 Versuche am Tag. Umkehrbarkeit billig.
- **Folge für die Ablage:** Bei 59 Bit reicht ein schneller Hash nicht mehr gegen Raten aus einer abgeflossenen `system/zugang.md` (z. B. über eine Sicherung): Der Code wird deshalb wie das Passwort mit scrypt gespeichert (ASVS 11.4.2), nicht mehr mit SHA-256. Ein noch mit SHA-256 gespeicherter Code gilt nicht mehr; ein neuer Code ist jederzeit erzeugbar.
- **Restrisiko:** geringerer Sicherheitsabstand als mit 128 Bit; weiterhin weit über einer realistischen Bedrohung für ein System mit einem Nutzer.
- **Konsequenzen:** Schritt 4.13; unabhängige Prüfung durch getrennte Instanz (Definition of Done, Kategorie 6); Deployment nach ADR-039.
- **Abgeleitete Regel:** keine

---

#### ADR-042: Phasenende 4 / Phasen-Wucherung – gezielt umbauen, Befunde in neue Phase 5

- **Datum:** 2026-10-08
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** STABILISIERUNG (STOPP Phasen-Wucherung in Phase 4; gilt zugleich als Pflichtfrage am Phasenende 4, solange Phase 4 bis zum Abschluss von 4.8 keine weiteren Schritte bekommt)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Pflichtfrage „Weiterbauen, umbauen oder neu aufsetzen“ (`CLAUDE.md` Abschnitt 8 Kriterium 9 und Abschnitt 12)
- **Kontext:** Phase 4 erreichte 16 Schritte (ursprünglich 8); der Befund Modell-Sperren wäre der 17. gewesen (STOPP 2026-10-08). Am selben Tag lieferte der Eigentümer weitere Befunde und Wünsche aus der Nutzung (Logbuch 2026-10-08 08:35–11:25 UTC): Scrollen beim Wiedereinstieg, Einleitungs- und Schlusssätze der KI, Anweisungs-Verlauf, fehlende Kosten, unübersichtliche Oberfläche (Ziel intuitiv, Gestaltung später), Weltenbauer, Austausch mit SillyTavern, aktuelle Modell-Auswahl; grok-4.7 sperrt stark, grok-4.6 gut machbar.
- **Bewertung der getrennten Instanz:** Unteragent mit Sonnet 5 (anderes Modell als die bauende KI), ohne Gesprächsverlauf, nur lesend; unverändert in `docs/research/bewertung-phase-4.md`. Kern: Bestand solide (410 Python-Tests, 99,79 %, Kern-Module 100 %, Reaktiv-Quote 0/10, keine Platzhalter, saubere Modulgrenzen); Schwächen in der Oberfläche (`StoryPage.tsx` stapelt alles, `App.tsx` ohne Navigation) und fest verdrahtete Modell-Liste. Empfehlung: gezielt umbauen (Oberfläche, Modell-Katalog), Kern behalten, Phase 4 schlank abschließen, Befunde in eigene Phase. Konfidenz mittel bis hoch.
- **Stellungnahme der bauenden KI:** Zustimmung; Ergänzungen: drei kleine Abhilfen vorziehen (Startmodell, Rahmen, Sprung ans Textende); Erkennung von Sperren im Text ist bei den Genres des Eigentümers nicht „klein“ (auch Figuren weigern sich) und wird erst erkundet; Router erst im Umbau-Schritt entscheiden. Logbuch 2026-10-08 11:50 UTC.
- **Vision-Abgleich (Re-Derivation gegen `docs/vision.md`):** Jedes Vision-Element hat einen Schritt oder ist erledigt: Kanon-Kategorien, Gegenstände, `@`, Trennung der Welten, Gäste, Wechsel im Manuskript, Fakten aus dem Text (FR-001–FR-005, FR-007–FR-009, FR-011–FR-013, FR-015–FR-017 erledigt); Vorschläge ohne `@` 5.1; kein Kontextverlust D.4; Mobil 5.2; offene Formate 5.3; Publizieren und Bilder V.1/V.2. Neu: Vision 6 („Modellwechsel muss möglich bleiben“) und 7 („freie Modellwahl“) stützen 5.7 und 5.12; Vision 8 („überladene Oberfläche“ nicht übernehmen) stützt 5.11; Vision-Risiko 9 „manuelle Kanon-Pflege“ wird durch V.9 (Weltenbauer) adressiert. Kein verwaistes Element. FR-022 erfüllt ohne Messung (Abweichung bleibt für den Go-Live-Abgleich in 4.8 genannt).
- **Optionen:** A weiterbauen / B gezielt umbauen (Oberfläche und Modell-Katalog, Kern unverändert, vorab drei kleine Abhilfen) / C neu aufsetzen.
- **Entscheidung:** B – Eigentümer: „B“.
- **Vision-Frage, die entschied:** „Bleibt das Manuskript die Hauptansicht, und der Verlauf deiner Anweisungen ist nur ein Nachschlage-Verlauf zum Umschalten?“ → „Manuskript“ (Frage-System, 2026-10-08).
- **Konfidenz zum Zeitpunkt:** mittel bis hoch für „Kern behalten“; mittel für den Umfang des Umbaus der Oberfläche. Umkehrbarkeit: B billig.
- **Konsequenzen:** Phase 4 bekommt keine weiteren Schritte, offen bleibt 4.8 (v0.1.0, Vision-Abgleich vor Go-Live). Phase 5 heißt „Alltagstauglichkeit und Soll-Anforderungen“, neuer ursprünglicher Schrittplan 13: 5.7 Startmodell grok-4.6, 5.8 nahtloser Anschluss, 5.9 Kapitel öffnet am Textende, 5.10 Kosten je Vorschlag, 5.11 Seitenaufbau neu, 5.12 Modell-Katalog, 5.13 Anweisungs-Verlauf; Reihenfolge im Fahrplan. Querschnitt: D.13 Erkundung Sperren im Text; V.6/V.7 SillyTavern, V.8 Gestaltung, V.9 Weltenbauer (Landeplatz 5.5). Neue Anforderungen FR-027–FR-030 (Priorität vorläufig). Die Wahl der Werte für 5.6 (Genre je Geschichte; Tonalität/Atmosphäre als Vorgabe je Geschichte, im Kapitel änderbar) ist in 5.6 und FR-026 vermerkt.
- **Abgeleitete Regel:** keine

---

#### ADR-043: v0.1.0 als Vorabversion – Go-Live vor v1.0.0

- **Datum:** 2026-10-08
- **Entscheider:** Eigentümer
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[METHODIK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt 4.8, Phasenende 4)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Release mit offenen Vision-Elementen (`CLAUDE.md` Abschnitt 12, Vision-Checkpoint vor Go-Live)
- **Kontext:** 4.8 vergibt die erste Version. Vor dem ersten produktiven Release muss jedes Vision-Element erledigt oder verworfen sein, sonst wird der Release vorgelegt; dazu ein externer Blick auf Authentifizierung und Datenschutz oder ein ADR mit Restrisiko. Offen sind: kein Kontextverlust beim Referenzumfang (D.4; FR-010, Muss, teilweise), Vorschläge ohne `@` (5.1), Smartphone (5.2), Nachweis lesbarer Dateien (5.3); Publizieren und Bilder (V.1, V.2) laut Vision nicht in der ersten Version. Ein externer Blick fand noch nicht statt. FR-022 gilt ohne Stoppuhr als erfüllt (Entscheidung des Eigentümers 2026-10-08).
- **Optionen:** A v0.1.0 als Vorabversion, Go-Live-Prüfungen vor v1.0.0 in einem eigenen Schritt (Empfehlung der KI) / B v0.1.0 als Go-Live mit bewusst offenen Vision-Elementen und jetzt externer Prüfung oder Restrisiko-ADR.
- **Entscheidung:** A – Eigentümer: „A: Vorabversion“ (Frage-System).
- **Vision-Frage, die entschied:** „Ist der heutige Stand für dich schon das fertige Skriptorium oder ein Zwischenstand auf dem Weg dorthin?“ → Zwischenstand.
- **Konfidenz zum Zeitpunkt:** hoch – offene Punkte im Fahrplan belegt; SemVer 0.x steht für den Entwicklungsstand. Umkehrbarkeit billig.
- **Konsequenzen:** v0.1.0 in `pyproject.toml`, `package.json`, Sperrdateien, CHANGELOG, README-Badge, project-context. Schritt 5.14 „Go-Live-Prüfung vor v1.0.0“ (Vision-Checkpoint, externer Blick oder Restrisiko-ADR) am Ende von Phase 5. Der Betrieb bleibt unverändert öffentlich mit Passwortschutz (Gate 4.6 erfüllt).
- **Abgeleitete Regel:** keine

#### ADR-044: grok-4.6 als Voreinstellung, grok-4.7 bleibt wählbar

- **Datum:** 2026-10-08
- **Entscheider:** Eigentümer (Befund aus der Nutzung, Stellung von grok-4.7); Umsetzung durch die KI
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Schritt 5.7)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** keine aus `CLAUDE.md` Abschnitt 4 (Modellwahl ist Konfiguration, wie ADR-010/011); ändert die Reihenfolge aus ADR-010 und ADR-011
- **Kontext:** ADR-010 wählte grok-4.7 als Startmodell wegen der besten Kanon-Treue an einer erfundenen Testwelt. In der echten Nutzung (Befund 2026-10-08) sperrt grok-4.7 die Inhalte des Eigentümers stark; grok-4.6 ist laut Eigentümer „gut machbar“. Gemessen wurde die Kanon-Treue am echten Kapitel deshalb mit qwen3.8-max (4.8). Der Eigentümer will die Modelle künftig „live abrufen“ (5.12) statt die feste Liste umzusortieren und lässt die Reihenfolge der Schritte unverändert (Logbuch 2026-10-08, Eintrag „5.7: grok-4.7 bleibt wählbar“).
- **Optionen:** A grok-4.6 voreingestellt, grok-4.7 bleibt in der Liste / B grok-4.7 ganz aus der Liste nehmen / C Liste unverändert, nur 5.12 vorziehen.
- **Entscheidung:** A. Reihenfolge `DEFAULT_MODELS` in `ai_gateway/models.py`: grok-4.6 → grok-4.7 → qwen3.8-max-0902 (Notfall-Reserve); Reasoning unverändert niedrigste Stufe.
- **Vision-Frage, die entschied:** „grok-4.7 nach hinten oder ganz heraus?“ → Modelle sollen live abrufbar werden; bis dahin bleibt grok-4.7 wählbar, Reihenfolge der Schritte bleibt.
- **Konfidenz zum Zeitpunkt:** hoch für die Voreinstellung (Erfahrung des Eigentümers mit echten Texten, Genre-Test 1.5 mit grok-4.6 Rang 1 vor qwen); Kanon-Treue von grok-4.6 an echten Texten noch nicht gemessen (Testwelt 1.1: 2,4 Widersprüche je 1.000 Wörter gegenüber 1,5 bei grok-4.7). Umkehrbarkeit billig (Einstellung).
- **Konsequenzen:**
  - Neue Geschichten und Geschichten ohne gespeichertes Modell schreiben mit grok-4.6; eine Geschichte mit gespeichertem Modell behält es (ADR-023). Auch Kurzfassungen und Gesamtzusammenfassung (3.6) laufen mit der Voreinstellung, also grok-4.6.
  - Reaktionszeit: Für die Voreinstellung gilt das Ziel von grok-4.6 (meist unter 10 s, höchstens 20 s; ADR-035) – kürzere Wartezeit als bisher.
  - Restrisiko aus ADR-011 bleibt: beide grok-Modelle von xAI; Notfall-Reserve qwen3.8-max, freie Modellwahl mit 5.12.
  - Prüfung: Nach dem Deployment schreibt der Eigentümer eine Szene in einer echten Welt; Ergebnis im Logbuch (Abnahme 5.7).
- **Abgeleitete Regel:** keine

#### ADR-045: Zeitlimit 20 Minuten für den End-to-End-Job

- **Datum:** 2026-10-08
- **Entscheider:** Eigentümer („a“, Chat); Umsetzung durch die KI
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Querschnitt D.14)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Build- und Deploy-Pipeline (`CLAUDE.md` Abschnitt 4, Kategorie 7)
- **Kontext:** Der End-to-End-Job des Push-Laufs zu `bb6cc03` hing am 2026-10-08 über 4 Stunden im Schritt „Chromium für Playwright installieren“ (von 16:33 UTC bis zum Abbruch durch die KI um 20:50 UTC); ohne `timeout-minutes` gilt die Vorgabe von GitHub (360 Minuten). Normale Läufe dauern 1–2 Minuten, der langsamste bisher ca. 10 Minuten (Download mit 64,6 kB/s, Vormittag 2026-10-08). Ein Zwischenspeicher für Chromium wurde am selben Tag abgelehnt (Logbuch 13:40 UTC).
- **Optionen:** A Zeitlimit 20 Minuten für den Job (Empfehlung der KI) / B nichts ändern.
- **Entscheidung:** A – `timeout-minutes: 20` am Job `e2e` in `.github/workflows/ci.yml`.
- **Vision-Frage, die entschied:** „Soll ein hängender CI-Lauf nach 20 Minuten abbrechen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – gemessene Laufzeiten vom selben Tag. Umkehrbarkeit billig (eine Zeile).
- **Konsequenzen:** Ein hängender Download wird nach 20 Minuten rot statt bis zu 6 Stunden gelb; danach Lauf neu starten. Ein sehr langsamer, aber laufender Download über 20 Minuten wird ebenfalls abgebrochen. Die übrigen Jobs bleiben ohne eigenes Zeitlimit (kein Befund).
- **Abgeleitete Regel:** keine

---

#### ADR-046: React Router 7.18 für Adressen der Ansichten, Wechsel auf Linie 8 ab 2026-12-17

- **Datum:** 2026-10-08
- **Entscheider:** Eigentümer (Auswahlfrage „Ja, mit React Router“, danach „a“ auf `ENTSCHEIDUNG ERFORDERLICH`); Umsetzung durch die KI
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.11 – Router war in 5.11 als Vorlage vorgesehen)
- **Reifegrad-Wirkung:** keine (Modul `ui` bleibt `[BELASTBAR]`; Beziehungen der Module unverändert)
- **Kategorie:** Externe Abhängigkeit (`CLAUDE.md` Abschnitt 4, Kategorie 3)
- **Kontext:** Beim Umbau der Oberfläche (5.11) soll jede Ansicht eine eigene Adresse bekommen, damit Zurück-Knopf, Neuladen und Lesezeichen an der Stelle bleiben. Versionsprüfung 2026-10-08 (npm-Register, `npm view react-router`): Linie 8 (8.4.0) erschien 2026-06-17 und ist erst ab 2026-12-17 mindestreif; Linie 7: neueste Unterversion mit Fehlerkorrektur 7.18.4 (2026-09-15), MIT, Abhängigkeiten `cookie` 1.x und `set-cookie-parser` 2.x (beide MIT), React ≥ 18. v7 bekommt nach v8 noch Sicherheitskorrekturen (7.18.0); ein Ende ist nicht angekündigt, v6 endete mit dem Erscheinen von v8, v9 ist für etwa Mai 2027 geplant (remix.run/blog/react-router-v8; infoq.com/news/2026/08/react-route-v8). Unterstützungsfenster reicht damit nicht über die Projektdauer – nach `CLAUDE.md` Abschnitt 15 mit Nachprüf-Schritt zulässig.
- **Optionen:** A React Router 7.18.4, Wechsel auf Linie 8 als datierter Schritt / B eigene Umsetzung ohne Bibliothek (Empfehlung der KI: vier Arten von Ansichten, keine Versionswechsel) / C keine Adressen.
- **Entscheidung:** A – `react-router` 7.18.4, gepinnt `>=7.18.4 <7.19`; Wechsel auf Linie 8 frühestens 2026-12-17 in D.15.
- **Vision-Frage, die entschied:** „Ist dir ein verbreiteter Standard wichtiger als möglichst wenige fremde Teile, die regelmäßig gewechselt werden müssen?“ → Standard.
- **Konfidenz zum Zeitpunkt:** hoch – kleine, bekannte Zahl von Ansichten. Umkehrbarkeit billig (nur `ui`).
- **Konsequenzen:** Neue Laufzeit-Abhängigkeit der Oberfläche; Lizenzen erlaubt (MIT). Ablaufdaten-Register: Wechsel auf Linie 8 ab 2026-12-17 (D.15). Danach jährlicher Versionswechsel zu erwarten.
- **Abgeleitete Regel:** keine

---

#### ADR-047: Festes Verfahren für Probeschreiben – wiederholte Läufe, zwei Testgeschichten

- **Datum:** 2026-10-09
- **Entscheider:** Eigentümer („Ja, als festes Verfahren einführen“); Vorschlag der KI
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, nach der Prüfung von 5.22)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** keine aus `CLAUDE.md` Abschnitt 4 (Arbeitsweise der KI)
- **Kontext:** Änderungen an den Vorgaben für die KI (5.8, 5.15, 5.22) wurden mit Probeschreiben geprüft. Der Aufbau war vergleichbar: dieselbe Testgeschichte, dieselbe Schreibstelle, dieselben Anweisungen. Es lief aber nur eine Kette je Variante, und das immer an der Salzmark. Die KI schreibt mit Zufallsanteil, kleine Unterschiede (z. B. 1,7 % → 0,9 %) liegen im Rauschen, und Vorgaben könnten nur zu einer Welt passen. Frage des Eigentümers: „Testest du immer mit der gleichen Geschichte?“
- **Optionen:** A wie bisher eine Kette an einer Geschichte / B jede Variante mehrfach und an zwei Testgeschichten / C nur noch Bestätigung im Alltag.
- **Entscheidung:** B, als Regel-002.
- **Vision-Frage, die entschied:** „Soll eine Verbesserung erst als belegt gelten, wenn sie sich wiederholt und an einer zweiten Geschichte zeigt?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch. Umkehrbarkeit billig.
- **Konsequenzen:** Ein Probeschreiben kostet etwa das Sechsfache: 3 Läufe × 2 Geschichten, bei grok-4.6 ca. 0,20–0,30 $ je Kette. Die zweite Testgeschichte fehlt noch → Schritt 5.24. Die Prüfung von 5.22 lief vor dieser Regel (eine Kette je Länge) und wird nicht wiederholt; ihre Zahlen gelten als Einzelbeleg, die Bestätigung im Alltag steht aus.
- **Abgeleitete Regel:** Regel-002

---

#### ADR-048: Service Worker nur für eine Hinweisseite ohne Netz (PWA)

- **Datum:** 2026-10-09
- **Entscheider:** Eigentümer („B“ auf `ENTSCHEIDUNG ERFORDERLICH`); Vorschlag der KI war A
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.21 – ein Service Worker war dort als mögliche Vorlage der Kategorie 6 vorgesehen)
- **Reifegrad-Wirkung:** keine (Modul `ui` bleibt `[BELASTBAR]`; keine neue Beziehung zwischen Modulen, der Server bleibt unverändert)
- **Kategorie:** Sicherheit und Datenschutz (`CLAUDE.md` Abschnitt 4, Kategorie 6) – Speicher im Gerät
- **Kontext:** Das Skriptorium wird als App installierbar (FR-032: nur online, keine Texte im Gerät). Öffnet der Eigentümer die installierte App ganz ohne Netz, kann die Seite ohne Hilfe im Gerät nichts anzeigen; es erscheint die Fehlerseite des Browsers. Eine eigene Hinweisseite braucht einen Service Worker.
- **Optionen:** A kein Service Worker – nichts im Gerät, beim Start ohne Netz die Fehlerseite des Browsers, bei offener App der Hinweis aus `ConnectionNote` / B Service Worker, der nur eine statische Hinweisseite speichert.
- **Entscheidung:** B, eng begrenzt: Der Service Worker (`/sw.js`, Bereich `/`) legt beim Installieren genau eine Datei in den Zwischenspeicher, `/offline.html` – statisch, ohne Daten, ohne Skript. Er beantwortet nur Seitenaufrufe (`mode: navigate`): zuerst immer über das Netz, nur wenn das scheitert, mit der Hinweisseite. Alle anderen Anfragen (Oberfläche, Schnittstelle `/api`, Symbole) fasst er nicht an – keine Antworten der Schnittstelle, keine Texte, keine Oberflächen-Dateien im Gerät, daher auch keine veraltete Oberfläche nach einem Deployment. Beim Aktivieren löscht er Zwischenspeicher früherer Fassungen. Registriert wird er nur im gebauten Stand.
- **Vision-Frage, die entschied:** „Reicht dir beim Öffnen ohne Netz die Fehlerseite des Browsers, oder willst du dort eine eigene Skriptorium-Seite?“ → eigene Seite.
- **Konfidenz zum Zeitpunkt:** mittel – das Verhalten installierter Apps ohne Netz unterscheidet sich zwischen iPhone und Android; Beleg erst auf dem Gerät des Eigentümers. Umkehrbarkeit billig: Ein `sw.js`, der sich selbst abmeldet und den Zwischenspeicher löscht, entfernt ihn bei allen Geräten beim nächsten Öffnen mit Netz.
- **Sicherheitsniveau (Obergrenze, `CLAUDE.md` Abschnitt 6):** Keine Maßnahme über ASVS 5.0.0 Stufe 1 hinaus; die Begrenzung auf eine statische Datei erfüllt die Anforderung, keine sensiblen Daten im Gerät zu halten (ASVS Kapitel V14, Datenschutz auf dem Client), und die Vorgabe „keine Texte im Gerät“ aus FR-032. Die Hinweisseite trägt eine eigene Content-Security-Policy ohne Skripte.
- **Konsequenzen:** Prüfung durch eine getrennte Instanz vor dem Merge (Definition of Done, Kategorie 6). End-to-End-Test: Neuladen ohne Netz zeigt die Hinweisseite, und es liegt nichts außer ihr im Zwischenspeicher. Abweichung vom Fahrplan-Text von 5.21 („ohne Service Worker“) mit diesem ADR aufgelöst.
- **Abgeleitete Regel:** keine

---

#### ADR-049: Kanon-Vorschläge ohne `@` im Browser statt in `context`

- **Datum:** 2026-10-09
- **Entscheider:** Eigentümer („A“ auf `ENTSCHEIDUNG ERFORDERLICH`); Empfehlung der KI
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.1 – vorgezogen; die Zuordnung zu `context` stammt aus der Architektur von Modus 2 und war in der Phasenplanung nicht neu bewertet)
- **Reifegrad-Wirkung:** keine (Module `context` und `ui` bleiben `[BELASTBAR]`; keine neue Beziehung, keine neue Schnittstelle)
- **Kategorie:** Architekturänderung (`CLAUDE.md` Abschnitt 4, Kategorie 1) – Verantwortung zwischen Modulen verschoben
- **Kontext:** `docs/architecture.md` wies `context` die Erkennung von Kanon-Namen ohne `@` zu (FR-014). Der Eigentümer wählte für 5.1 (Auswahlfragen 2026-10-09): Erkennung nur in der Anweisung, Vorschläge als Zeile darunter („Meintest du: @Kael“), ein Tipp macht den Namen zum `@`-Verweis. Die `@`-Erkennung selbst läuft seit 3.5 im Browser (`references.ts`) über die ohnehin geladenen Einträge der Geschichte.
- **Optionen:** A Erkennung im Browser (`ui`), wie die `@`-Erkennung / B Erkennung in `context` auf dem Server mit neuem Endpunkt.
- **Entscheidung:** A. Die Erkennung (Namen und Aliasse der Einträge der Geschichte samt Gästen, ganzes Wort, ohne vorangestelltes `@`) liegt in `ui`; an den Server gehen weiter nur die per `@` herangezogenen Einträge als `references`. Ein nicht angenommener Vorschlag erreicht die KI dadurch nicht (FR-014). `context` erkennt keine Namen ohne `@`; die Verantwortung wird in `docs/architecture.md` (Modul `context` und `ui`) umgeschrieben.
- **Vision-Frage, die entschied:** „Sollen die Vorschläge sofort beim Tippen erscheinen, oder ist dir eine Erkennung an zentraler Stelle auf dem Server wichtiger?“ → sofort beim Tippen.
- **Konfidenz zum Zeitpunkt:** hoch – dieselbe Erkennung läuft für `@` bereits im Browser. Umkehrbarkeit billig.
- **Konsequenzen:** Keine neue Schnittstelle, keine Änderung an dem, was an die KI geht. Reaktiv-Quote 1/10 (Schwelle 30 %).
- **Abgeleitete Regel:** keine

---

#### ADR-050: Nicht genannte Kanon-Einträge – Abhilfe zurückgestellt auf die nächste Ausbaustufe

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer („D“ auf die Vorlage E1, Auswahlfrage); Empfehlung der KI war A
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.26 – Prüfschritt, der bei Befund eine Entscheidungsvorlage vorsah; nicht reaktiv, keine Architekturänderung umgesetzt)
- **Reifegrad-Wirkung:** keine (NFR Kanon-Treue bleibt `[BELASTBAR]`)
- **Kategorie:** Architekturänderung (`CLAUDE.md` Abschnitt 4, Kategorie 1) – Reihenfolge der Kontext-Zusammenstellung (ADR-003) zur Entscheidung vorgelegt; Ergebnis: jetzt keine Änderung
- **Kontext:** 5.26 (a) (`docs/research/kanon-treue-grok.md`): Kanon-Einträge, die nicht per `@` genannt und weder Regel noch Zeitlinie sind, gehen erst nach den letzten Manuskript-Seiten mit Restbudget in die Anfrage. In Glimmergrund (23 Einträge) fehlen ab ca. 2.800 Wörtern Kapitel 1–3 Einträge (Bergmannsbrauch – Kultur, Schichtbuch – Gegenstand); größere echte Welten verlieren mehr. Ob das zu Widersprüchen führt, ist nicht gemessen: Die einzige betroffene Probe stand auch im Kapiteltext.
- **Optionen:** A Kultur-Einträge immer mitgeben wie Regeln und Zeitlinie (Empfehlung der KI) / B Verfahren unverändert, in 5.16 zusätzlich zeigen, welche Einträge nicht mitgingen / C erst an einer echten Welt messen, mit einer Probe, die nur im Kanon steht / D zurückstellen auf die nächste Ausbaustufe.
- **Entscheidung:** D. Die Kontext-Zusammenstellung bleibt unverändert. Neuer Schritt V.10 `[VERSCHOBEN]` mit Landeplatz 5.5; dort wird zwischen A, B und C gewählt.
- **Vision-Frage, die entschied:** „Wenn in einer Szene ein Brauch deiner Welt gilt, den du nicht nennst – soll die KI ihn trotzdem kennen, auch wenn dafür etwas weniger vom bisherigen Kapitel wörtlich mitgeht?“ → nicht jetzt; auf die nächste Ausbaustufe.
- **Konfidenz zum Zeitpunkt:** mittel – Lücke technisch belegt, Wirkung auf Widersprüche nicht gemessen, Umfang der Kultur-Einträge in den echten Welten unbekannt. Umkehrbarkeit billig.
- **Konsequenzen:**
  - Restrisiko bis V.10: Bei langen Kapiteln erreichen nicht genannte Einträge (besonders Kultur: Bräuche, Tabus) die KI still nicht. Abhilfe im Alltag: Einträge per `@` nennen (Vorschläge ohne `@` aus 5.1 helfen dabei); welche Einträge mitgingen, zeigt „Herangezogen“.
  - Kein neuer Schritt in Phase 5, kein Stopp Phasen-Wucherung; Phase 5 bleibt bei 26 Schritten.
- **Abgeleitete Regel:** keine

---

#### ADR-051: grok-4.7 über der Wartezeit – Ursache zuerst erkunden (D.16)

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer („A“ auf die Vorlage E2, Auswahlfrage); Empfehlung der KI
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.26 – Befund einer geplanten Messung, wie ADR-022 und ADR-035; nicht reaktiv)
- **Reifegrad-Wirkung:** NFR Reaktionszeit `[BELASTBAR]` → `[VORLÄUFIG]` – die Messung 5.26 widerspricht dem Ziel für grok-4.7, für grok-4.6 ist es nicht geprüft; Wiederbeförderung mit D.16 per ADR
- **Kategorie:** Architektur – nicht-funktionale Anforderung (wie ADR-035); die Modellwahl selbst ist Konfiguration (ADR-044)
- **Kontext:** 5.26: grok-4.7 braucht an echten Schreib-Anfragen im Mittel 113–131 s je Vorschlag, bis 370 s vor dem ersten Textstück; 20 von 42 Vorschlägen über 90 s, der Abbruchgrenze in `ai_gateway`. D.6 (2026-09-28) maß höchstens 29 s; Gegenprobe mit einfacher Anfrage heute 4 s. Ursache offen: Anbieter verändert, oder die längeren Vorgaben des Rahmens (5.8, 5.15, 5.22) lösen mehr Vorab-Denken aus. grok-4.6 (Voreinstellung) brauchte im Median 26–29 s je Vorschlag, höchstens 59 s, 52 von 63 über 20 s, kein Abbruch; die Zeit bis zum ersten Textstück wurde nicht erfasst – ob das Ziel von höchstens 20 s gilt, ist offen.
- **Optionen:** A Ursache erkunden als Querschnitt-Schritt D.16 nach dem Muster von D.6, grok-4.7 bleibt wählbar (Empfehlung der KI) / B grok-4.7 sofort aus der Liste nehmen / C Wartezeit für grok-4.7 auf ca. 400 s anheben, Ziel neu festlegen / D nichts ändern, in 5.12 lösen.
- **Entscheidung:** A. D.16 misst die Zeit bis zum ersten Textstück für grok-4.6 und grok-4.7 mit heutigem Rahmen und ohne die Vorgaben aus 5.8–5.22. Bis dahin keine Code-Änderung: 90-s-Grenze und Modell-Liste bleiben.
- **Vision-Frage, die entschied:** „Willst du wissen, ob deine Schreib-Vorgaben die KI bremsen, bevor wir an der Wartezeit drehen – oder soll das langsame Modell einfach verschwinden?“ → erst wissen.
- **Konfidenz zum Zeitpunkt:** mittel – Befund an 42 Vorschlägen klar gemessen, Ursache nicht. Umkehrbarkeit billig.
- **Konsequenzen:**
  - grok-4.7 scheitert bis zur Abhilfe etwa bei jedem zweiten Vorschlag mit Meldung nach 90 s; die Voreinstellung grok-4.6 bricht nicht ab.
  - D.16 ist ein Querschnitt-Schritt wie D.6 und D.13 und zählt nicht zum Schrittplan von Phase 5 – kein Stopp Phasen-Wucherung. Offen benannt, weil B und C als Schritte in Phase 5 den Stopp ausgelöst hätten.
  - D.16 vor 5.12: Die Modell-Auswahl soll auf belastbaren Reaktionszeiten aufbauen.
- **Abgeleitete Regel:** keine

---

---

#### ADR-052: grok-4.7 aus der Voreinstellung, neues Reaktionszeit-Ziel für grok-4.6 (D.16)

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer („A“ auf die Vorlage zu grok-4.7 und „Meist < 30 s, max. 45 s“ auf die Frage zum Ziel, je Auswahlfrage); Empfehlung der KI in beiden Fällen
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG (Querschnitt D.16, auf ADR-051 geplant; Erkenntnis aus geplanter Messung wie ADR-035 – nicht reaktiv)
- **Reifegrad-Wirkung:** NFR Reaktionszeit `[VORLÄUFIG]` → `[BELASTBAR]` mit neuem Ziel
- **Kategorie:** Architektur – nicht-funktionale Anforderung (wie ADR-035); Modell-Auswahl ist Konfiguration (ADR-044)
- **Kontext:** D.16 (`docs/research/reaktionszeit-d16.md`, 30 Anfragen, 1,27 $): grok-4.7 an echten Schreib-Anfragen 44–157 s bis zum ersten Textstück (5.26: bis 370 s); Denken abschalten lehnt der Anbieter ab, ein Deckel von 1.024 Denk-Token verlängert auf 162–244 s; ohne die Vorgaben aus 5.8–5.22 ca. 30–40 % schneller, aber bis 88 s und nach Regel-002 kein belegter Effekt. Ursache: die Schreibaufgabe mit ihren Vorgaben plus starke Schwankung beim Anbieter, über die Einstellungen nicht zuverlässig unter 90 s. grok-4.6: 12–28 s, über dem Ziel aus ADR-035 (max. 20 s), das an der kürzeren Anfrage aus D.6 gemessen wurde.
- **Optionen (grok-4.7):** A in 5.12 aus der Voreinstellung nehmen, über die Modell-Liste des Anbieters mit Hinweis „denkt lange“ wählbar (Empfehlung) / B Wartezeit für grok-4.7 auf 300 s mit Anzeige „denkt nach …“ / C Vorgaben für grok-4.7 kürzen / D nichts ändern. **Ziel grok-4.6:** meist < 30 s, max. 45 s (Empfehlung) / altes Ziel behalten / meist < 20 s, max. 30 s.
- **Entscheidung:** A; Ziel für grok-4.6 (Voreinstellung): erstes Textstück meist unter 30 s, höchstens 45 s. Anzeige des Schreibstarts weiter binnen 1 s; die Abbruchgrenze von 90 s in `ai_gateway` bleibt. Für grok-4.7 gilt kein Ziel mehr; bis 5.12 bleibt es unverändert wählbar.
- **Vision-Frage, die entschied:** „Willst du grok-4.7 beim Schreiben überhaupt nutzen, wenn ein Vorschlag 1–4 Minuten dauert?“ → nein, nicht als Voreinstellung.
- **Konfidenz zum Zeitpunkt:** mittel – 3 Anfragen je Variante und Geschichte, der Anbieter schwankt stark. Umkehrbarkeit billig.
- **Konsequenzen:**
  - 5.12 nimmt grok-4.7 aus der voreingestellten Modell-Liste und zeigt bei Modellen mit langem Vorab-Denken einen Hinweis; kein neuer Schritt, kein Stopp Phasen-Wucherung.
  - Bis 5.12 bricht grok-4.7 weiter oft nach 90 s mit Meldung ab.
  - Verworfen: Deckel der Denk-Token (verschlimmert), Denken abschalten (vom Anbieter abgelehnt) – `docs/architecture.md` Abschnitt 8.
- **Abgeleitete Regel:** keine

---

#### ADR-053: Datenmodell der atmosphärischen Schreibweise (5.6)

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer (Auswahlfragen: „ich nehme deine Empfehlung, möchte aber für später optional B im Hinterkopf behalten“; Tempo und Deutlichkeit je ein Wert; Genre nur je Geschichte); Empfehlung der KI in allen drei Fragen
- **Status:** Aktiv (die Kopie beim Anlegen eines Kapitels ist seit 2026-10-12 durch ADR-070 abgelöst)
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.6 – in der Phasenplanung vorgesehen: „neue Felder je Kapitel … sind eine Datenmodelländerung“; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (Datenmodell bleibt `[BELASTBAR]`, rein ergänzende Felder)
- **Kategorie:** Datenmodell (Kategorie 4); API rein ergänzend (Kategorie 5 nicht berührt)
- **Kontext:** Wirkungsprobe 5.6 (`spikes/schreibweise-5.6/README.md`): verblindet 18 von 18 Ketten richtig zugeordnet, Kanon-Treue unverändert. Entschieden 2026-10-08: Genre je Geschichte, mehrfach; Tonalität und Atmosphäre als Vorgabe je Geschichte, die jedes neue Kapitel übernimmt und im Kapitel änderbar ist; Auswahllisten, freier Text zusätzlich. Listenwerte entschieden 2026-10-10 (Fahrplan 5.6).
- **Optionen:** A Geschichte speichert Genre und Vorgabe, ein neues Kapitel bekommt beim Anlegen eine eigene Kopie (Empfehlung) / B Kapitel speichert nur Abweichungen, nicht geänderte Kapitel folgen der Vorgabe sofort.
- **Entscheidung:** A.
  - `story.md`: `genre` (Liste) und `schreibweise` mit `tonalitaet`, `atmosphaere`, `stil` (je Liste), `tempo`, `deutlichkeit` (je ein Wert oder leer) und `frei` (Text).
  - Kapitelkopf: `schreibweise` mit denselben Feldern ohne Genre; beim Anlegen eines Kapitels aus der Vorgabe der Geschichte kopiert und dort änderbar.
  - Kapitel ohne `schreibweise` (alle bisherigen) nutzen die Vorgabe der Geschichte – keine Umschreibung vorhandener Dateien.
  - Werte nur aus den festgelegten Listen; leere Schreibweise erzeugt keinen Block in der Anfrage.
  - In der Anfrage steht der Block direkt hinter der Figuren-Schreibweise und tritt hinter Kanon und geführte Figuren zurück (so in der Wirkungsprobe).
- **Vision-Frage, die entschied:** „Wenn du die Vorgabe einer Geschichte änderst – sollen die schon geschriebenen Kapitel mitziehen oder so bleiben?“ → so bleiben; B für später vormerken (V.14).
- **Konfidenz zum Zeitpunkt:** hoch – kleine, ergänzende Felder nach dem Muster von `modell` je Geschichte (ADR-023). Umkehrbarkeit billig.
- **Konsequenzen:**
  - Eine Änderung der Vorgabe wirkt nur auf neue Kapitel; bestehende Kapitel ändert man einzeln.
  - Option B hat ihren Landeplatz in V.14 (nächste Ausbaustufe, 5.5).
  - Betroffen: `manuscript` (Felder, Kopie beim Anlegen), `context` (Block), `api` (Felder in Geschichte und Kapitel), `ui` (Auswahl; Mockup vor der Umsetzung).
- **Abgeleitete Regel:** keine

#### ADR-054: CI nur für `main` und fertige Pull Requests (D.17)

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer (Auswahlfrage: „A: Nur fertige PRs und main“); Empfehlung der KI
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[METHODIK]`
- **Phasentyp-Kontext:** Querschnitt (D.17), nicht Teil des Schrittplans von Phase 5
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Build- und Deploy-Pipeline (`CLAUDE.md` Abschnitt 4, Kategorie 7)
- **Kontext:** Die CI lief bei jedem Push auf einen beliebigen Branch und zusätzlich bei jedem Pull Request auf `main` – auch bei Entwürfen. Jeder Push auf einen Branch mit offenem Pull Request startete sie daher doppelt, und jeder Nachtrag nach einer Rückfrage startete sie erneut. Eigentümer: „eine Frage der Wirtschaftlichkeit“. Das Repository ist öffentlich; die Laufzeit kostet kein Kontingent, aber Zeit.
- **Optionen:** A CI nur bei Push auf `main` und bei Pull Requests, Entwürfe ausgenommen / B unverändert, nur später pushen.
- **Entscheidung:** A. Auslöser `push` nur auf `main`; `pull_request` auf `main` bei `opened`, `synchronize`, `reopened`, `ready_for_review`; jeder Job mit `if: github.event_name != 'pull_request' || !github.event.pull_request.draft`. Die Namen der Pflicht-Checks bleiben gleich, der Branch-Schutz (ADR-028) unverändert. Zusätzlich gilt die Arbeitsweise: bei offenen Prüfungen des Eigentümers lokal committen, erst nach Freigabe pushen.
- **Vision-Frage, die entschied:** „Soll die CI nur noch laufen, wenn ein Pull Request fertig zum Prüfen ist?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – Standard-Einstellung von GitHub Actions. Umkehrbarkeit billig.
- **Konsequenzen:** Ein Lauf je Push statt zwei; Entwürfe und Branches ohne Pull Request werden nicht in der CI geprüft (lokale Pre-Commit-Prüfungen bleiben). Ein Entwurf, der fertig gemeldet wird, startet die CI über `ready_for_review`.
- **Abgeleitete Regel:** keine

---

#### ADR-055: Modell-Katalog von OpenRouter und Favoriten auf dem Server (5.12)

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer (Auswahlfragen: eigene Favoriten, gespeichert auf dem Server; Angaben Preis, geschätzte Kosten, Kontextgröße, „denkt lange“; Filter Anbieter, Preis, ohne Moderation, Mindest-Kontext; Startfavoriten grok-4.6 und qwen3.8-max; Vorschlag „Ja, freigeben“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.12 – Schnittstelle und gespeicherte Favoriten dort als Vorlage vorgesehen)
- **Reifegrad-Wirkung:** keine (keine neue Beziehung zwischen Modulen; `api` nutzt `storage` unter `system/` wie für Zugangs- und Verbrauchsdaten, ADR-018, ADR-023)
- **Kategorie:** Datenmodell (Kategorie 4) und API-Vertrag (Kategorie 5, rückwärtskompatibel erweitert)
- **Kontext:** Die Modelle standen fest im Code (`DEFAULT_MODELS`: grok-4.6, grok-4.7, qwen3.8-max). FR-028 verlangt die Auswahl aus dem aktuellen Angebot mit Kontextgröße und Preis. Nach ADR-052 gehört grok-4.7 nicht mehr in die Voreinstellung. Der öffentliche Katalog `https://openrouter.ai/api/v1/models` liefert je Modell Name, Preis je Token (`pricing.prompt`, `pricing.completion`), `context_length`, `top_provider.is_moderated` und `reasoning` (`mandatory`, `supported_efforts`) – Stand 2026-10-10: 458 Modelle, 442 mit reiner Textausgabe.
- **Entscheidung:**
  - **Katalog** in `ai_gateway`: aus `/api/v1/models`, nur Modelle mit Textausgabe, eine Stunde zwischengespeichert; nicht erreichbar → die bisherige feste Liste. Vordenken je Modell aus `reasoning`: zwingend → niedrigste angebotene Stufe; sonst aus; bewährte Einstellungen aus `DEFAULT_MODELS` gehen vor.
  - **Favoriten** als Datei `system/modelle.md` (Liste der Modell-Kennungen), gelesen und geschrieben von `api` über `storage`; ohne Datei gelten grok-4.6 und qwen3.8-max. Das Modell je Geschichte (ADR-023) bleibt unverändert; ein Modell außerhalb der Favoriten bleibt für seine Geschichte wählbar.
  - **Schnittstelle:** `GET /api/models` behält `models` und `default` und liefert zusätzlich `favorites` und `catalog` (je Modell: Kennung, Name, Anbieter, Preis je 1 Mio. Token ein/aus, geschätzte Kosten je Vorschlag bei 30.000 Token ein und 500 aus, Kontextgröße, Moderation, Hinweis „denkt lange“ für gemessene langsame Modelle – grok-4.7, ADR-052 – bzw. „denkt vor“ bei zwingendem Vordenken ohne Messung). Neu `PUT /api/models/favoriten` mit der Liste. `models` sind künftig die Favoriten.
  - **Oberfläche:** Auswahlfeld mit den Favoriten (und dem Modell der Geschichte), dazu „Modelle verwalten …“ mit Katalog, Suche und Filtern (Anbieter, Preis, ohne OpenRouter-Moderation, Mindest-Kontext 30.000) und einem Stern zum Hinzufügen oder Entfernen. Mockup vor der Umsetzung.
- **Vision-Frage, die entschied:** „Willst du neue Modelle selbst wählen und dir eine eigene Liste zusammenstellen, die auf allen Geräten gleich ist?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – die Angaben stehen im Katalog. Umkehrbarkeit billig (eine Datei, additive Felder).
- **Konsequenzen:** Neue Modelle ohne Code-Änderung wählbar; geprüft (Kanon-Treue, Sperren) sind weiter nur die Modelle aus 5.7/5.26 – der Katalog zeigt das Sperr-Risiko nur über die OpenRouter-Moderation, nicht über Filter der Anbieter. Architektur-Leitregel zu `api` → `storage` um die Favoriten ergänzt.
- **Abgeleitete Regel:** keine

---

#### ADR-056: Verlauf übernommener Vorschläge (Anweisung und Text) in eigener Datei je Kapitel (5.13)

- **Datum:** 2026-10-10
- **Entscheider:** Eigentümer (Auswahlfragen: Ablage A „eigene Datei je Kapitel“ – Empfehlung der KI; Umfang „nur übernommene“; Umschalten „Reiter über dem Text“. Erweitert am selben Tag nach dem ersten Bildschirmstand, vor Merge und Einspielen: „Im Verlauf muss zwischen user input und agent output unterschieden werden können, vielleicht sollte user input rechts eingerückt sein?“ – Text der KI so wie übernommen, „Weiter“ als Eingabe, Darstellung wie im Chat; jeweils Empfehlung der KI)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.13 – „Freigabepflichtig: ja – neue gespeicherte Daten“; als Vorlage vorgesehen, nicht reaktiv)
- **Reifegrad-Wirkung:** keine (Datenmodell bleibt `[BELASTBAR]`, rein ergänzende Datei; keine neue Beziehung zwischen Modulen)
- **Kategorie:** Datenmodell (Kategorie 4); API rein ergänzend (Kategorie 5 nicht berührt)
- **Kontext:** FR-027 verlangt den Verlauf der eigenen Anweisungen je Kapitel als umschaltbare Nachschlage-Ansicht, nie im Manuskript, nie erneut an die KI (ADR-042, Vision-Frage bestätigt). Anweisungen werden bisher nirgends gespeichert, nur in `api/flows/writing.py` durchgereicht.
- **Optionen:** A eigene Datei je Kapitel `stories/<geschichte>/verlauf/<NN>.md` (Empfehlung) / B Liste im Kopf der Kapiteldatei / C nur im Browser des Geräts.
- **Entscheidung:** A, nur übernommene Vorschläge – je Eintrag Anweisung und Text der KI.
  - Datei `worlds/<welt>/stories/<geschichte>/verlauf/<NN>.md` (Kapitelnummer zweistellig, unabhängig vom Titel), Kopf `kapitel` und `anweisungen` als Liste mit `zeit` (UTC, ISO 8601), `anweisung`, `modell` und `text` (der Text der KI so, wie er ins Manuskript ging, mit Änderungen über „Ändern“; spätere Änderungen im Manuskript wirken nicht zurück); kein Dateitext.
  - Eingetragen wird beim Übernehmen eines Vorschlags: Die Oberfläche schickt Anweisung, Text und Modell an `POST …/chapters/{n}/instructions`; `GET` liefert die Liste in zeitlicher Reihenfolge. Ohne Anweisung steht „Weiter“ (bzw. „Neue Szene“) als Eingabe. Die Kapiteldatei wird dabei nicht geschrieben.
  - Darstellung wie im Chat: Eingabe rechts eingerückt in eigener Fläche, Text der KI links mit Modell.
  - `context` und der Schreib-Ablauf lesen die Datei nicht – der Verlauf geht nie an die KI.
- **Vision-Frage, die entschied:** „Soll im Verlauf jede abgeschickte Anweisung stehen, auch wenn du den Vorschlag verworfen hast – oder nur die, deren Text du übernommen hast?“ → nur übernommene.
- **Konfidenz zum Zeitpunkt:** hoch – gleiches Speichermuster wie Fakten und Kapitel (ADR-003), Lesbarkeit belegt in 5.3. Umkehrbarkeit billig.
- **Konsequenzen:**
  - Verworfene Vorschläge hinterlassen keine Spur; eine Anweisung ohne Übernahme ist später nicht nachzulesen.
  - Der Text der KI steht damit doppelt (Manuskript und Verlauf); die Verlaufsdatei wächst je Übernahme um die Länge des Vorschlags (bis etwa 600 Wörter). Ein im Manuskript später geänderter Text bleibt im Verlauf in der übernommenen Fassung.
  - Betroffen: `manuscript` (Datei, lesen und ergänzen), `api` (zwei Routen), `ui` (Eintrag beim Übernehmen, Reiter „Manuskript | Verlauf“).
- **Abgeleitete Regel:** keine

#### ADR-057: Kein Kontextverlust und günstigere Anfragen – Nachweis an „Geschichte des Eigentümers“ (D.4)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: „An Geschichte des Eigentümers prüfen“, danach „Ja, mit Vermerk V.10“)
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** STABILISIERUNG (D.4), Voraussetzung von 5.14
- **Reifegrad-Wirkung:** keine
- **Kategorie:** – (Nachweis zu den Erfolgskriterien der Vision, Abschnitt 4; ändert den Auslöser aus ADR-009)
- **Kontext:** D.4 sollte warten, bis eine Geschichte den Referenzumfang erreicht (≥ 500.000 Token Chatverlauf, ADR-009). Vor 5.14 waren das die einzigen offenen Vision-Elemente (Erfolgskriterien „kein Kontextverlust“ und „günstiger pro Anfrage“, Szenario 2). „Geschichte des Eigentümers“ hat 39.051 Wörter (geschätzt ca. 75.000 Token Text), seit 2026-10-11 in 4 Kapiteln; Kurzfassungen 1–3 vom Eigentümer erstellt und geprüft.
- **Entscheidung:** Der Nachweis gilt an „Geschichte des Eigentümers“ mit Hochrechnung als erbracht. Gemessen (Anfrage für Kapitel 4 im Container gebaut, ohne KI; Verbrauch aus `system/verbrauch/2026-10.md`):
  - Handlungsstand: Gesamtzusammenfassung (481 Wörter, Vorgabe ≤ ca. 600) und alle drei Kurzfassungen (164 / 162 / 177 Wörter, Vorgabe 150–250) gehen mit; dazu Kapitel 4 ganz und das Ende von Kapitel 3, Welt, 8 Regeln, 12 Zeitlinien-Einträge, Schreibweise. Geschätzt 29.784 von 30.000 Token.
  - Kosten: 139 Schreib-Anfragen über 20.000 Token im Oktober, im Mittel ca. 23.000 Token ein (höchstens 24.470) und ca. 0,05 $ (höchstens 0,058 $); Referenz 125.000–140.000 Token, beim gleichen Modell ca. 0,25–0,28 $ – etwa 5- bis 6-mal weniger.
  - Hochrechnung: je abgeschlossenes Kapitel ca. 350 Token Kurzfassung; 20–30 Kapitel in dieser Größe ergeben 7.000–10.000 Token, die letzten Seiten haben weiter Platz; eng erst ab ca. 60 Kapiteln.
- **Bekannte Einschränkung:** In der gemessenen Anfrage ging kein Figuren-, Orts- oder Gegenstands-Eintrag mit – die letzten Seiten füllen das Budget; solche Einträge gehen nur per `@` oder als geführte Figur mit. Landeplatz V.10 (ADR-050). Bis dahin: wichtige Einträge per `@` nennen, Kapitel kürzer halten.
- **Vision-Frage, die entschied:** „Reicht dir der Nachweis an deiner größten echten Geschichte, hochgerechnet auf die alte Referenz?“ → ja, mit Vermerk der Kanon-Lücke.
- **Konfidenz zum Zeitpunkt:** mittel – Handlungsstand und Kosten gemessen, Wirkung auf die Textqualität beim Referenzumfang nur hochgerechnet; Umkehrbarkeit billig (neue Messung, sobald eine Geschichte größer wird).
- **Konsequenzen:** D.4 erledigt, FR-010 erledigt; der Auslöser aus ADR-009 entfällt. Die Kanon-Lücke bei langen Kapiteln bleibt sichtbar in V.10.
- **Abgeleitete Regel:** keine

#### ADR-058: Freigabe v1.0.0; Verzicht auf den menschlichen Blick von außen (5.14)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: externer Blick „Du mit Sub-agent“; freiwillige Maßnahmen „Keine – so freigeben“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[SECURITY]` `[DEPLOYMENT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.14, in ADR-043 vorgesehen)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit und Datenschutz (Kategorie 6); Release-Entscheidung nach `CLAUDE.md` Abschnitt 12
- **Kontext:** Vor dem ersten produktiven Release verlangt die Methodik (1) jedes Vision-Element `[ERLEDIGT]` oder `[VERWORFEN]` und (2) den Blick eines Menschen außerhalb des Projekts auf Authentifizierung und Datenschutz oder ein ADR mit Restrisiko.
- **Entscheidung:**
  - **Vision-Checkpoint:** erfüllt. Alle Elemente aus `docs/vision.md` erledigt (Abgleich im Logbuch 2026-10-11); die letzten offenen Erfolgskriterien über D.4 (ADR-057); Publizieren, Bilder und Karten laut Vision nicht in der ersten Version. FR-022 ohne Stoppuhr (Eigentümer: „problemlos zu unterbieten“, schon 4.8).
  - **Externer Blick:** Verzicht auf den menschlichen Blick. Stattdessen am 2026-10-11 eine unabhängige Prüfung durch eine getrennte KI-Instanz mit anderem Modell (Sonnet), ohne Gesprächsverlauf, nur lesend und ohne Anmeldung: Urteil „freigeben“, kein blockierender Befund. Befund 1 (Bedrohungsmodell nannte eine nicht vorhandene CSP) in der Doku richtiggestellt; Befund 3 hat den Landeplatz V.13; Befund 5 nach Bedrohungsmodell zulässig; die freiwilligen Maßnahmen (Befunde 1 als echte CSP, 2, 4, 6) als V.18 und V.19.
  - **v1.0.0** in `pyproject.toml`, `package.json`, Sperrdateien, CHANGELOG, README und `docs/project-context.md`; Status „In Betrieb“.
- **Restrisiko:** Eine Lücke, die automatische Prüfungen und KI-Prüfungen gleichermaßen übersehen, bleibt unentdeckt – kein Mensch mit Angreifer-Erfahrung hat das System gesehen. Begrenzt durch: einzigen Nutzer, Schutzbedarf normal (ADR-007), keine Daten Dritter, ASVS L1 mit Authentifizierung L2 (ADR-006), Prüfungen von außen am Host (4.2, 4.7), zwei unabhängige KI-Prüfungen (4.5, 5.14). Ein menschlicher Blick lässt sich jederzeit nachholen.
- **Vision-Frage, die entschied:** „Wäre es schlimm, wenn jemand Fremdes deine Geschichten lesen könnte – schlimm genug, dafür Geld auszugeben?“ → Eigentümer wählte die Prüfung durch die KI mit Unteragent.
- **Konfidenz zum Zeitpunkt:** mittel – bekannte Lücken geprüft, unbekannte nicht; Umkehrbarkeit billig.
- **Konsequenzen:** 5.14 erledigt; in Phase 5 bleibt 5.5 (Planung der nächsten Ausbaustufe, V.1–V.19).
- **Abgeleitete Regel:** keine

#### ADR-059: Planung von Phase 6; V.3, V.4, V.5, V.11 verworfen (5.5)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: „Etwas nach A holen“ → V.9 Weltenbauer und V.6/V.7 SillyTavern; übrige Aufteilung wie vorgeschlagen)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 5, Schritt 5.5 – Replanning)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** – (Planung, Replanning nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** 5.5 überführt die verschobenen Schritte V.1–V.19 in eine neue Phase oder verwirft sie. Vorgelegt: A Phase 6 (Schreiballtag und Schutz), B später, C verwerfen.
- **Entscheidung:**
  - **Phase 6 „Schreiballtag, Schutz und Kanon-Werkzeuge“** (UMSETZUNG, 10 Schritte): 6.1 Umfang des Kapitels (V.17 und V.12 zusammengelegt), 6.2 Kurzfassung nicht verwechselbar (V.15), 6.3 Kanon bei langen Kapiteln (V.10), 6.4 kein Browser-Speicher (V.13), 6.5 Datenschutz an OpenRouter (V.18), 6.6 Kopfzeilen härten (V.19), 6.7 KI-Weltenbauer (V.9), 6.8 Import aus SillyTavern (V.6), 6.9 Export in SillyTavern-Formate (V.7), 6.10 Planung der nächsten Ausbaustufe.
  - **Weiter verschoben** auf 6.10: V.1 Publizieren, V.2 Bilder und Karten, V.8 Gestaltung, V.14 Schreibweise auf bestehende Kapitel, V.16 Zeitlinie mit Kalender.
  - **Verworfen:** V.3 weitere KI-Anbieter (der OpenRouter-Katalog mit über 400 Modellen und Favoriten deckt die freie Modellwahl ab, ADR-055); V.4 Import aus TypingMind (ersetzt durch die Agenten-Vorlage des Eigentümers, die importfertiges Markdown liefert); V.5 Import aus Notion (kein Bedarf); V.11 Kurzfassungen langer Kapitel (Eigentümer wählte am 2026-10-11 „Kapitel teilen“, Option C der Vorlage; 6.1 warnt rechtzeitig).
  - Neue Anforderung FR-033 (Umfang des Kapitels sichtbar, Soll).
- **Vision-Frage, die entschied:** „Was soll nach v1.0.0 als Nächstes besser werden – der Schreiballtag, der Schutz, oder neue Kanon-Werkzeuge?“ → alle drei, mit Weltenbauer und SillyTavern schon jetzt.
- **Konfidenz zum Zeitpunkt:** hoch – Auswahl aus bekannten Wünschen und Befunden; Umkehrbarkeit billig (Verworfenes lässt sich neu aufnehmen).
- **Konsequenzen:** 5.5 erledigt; Phasengrenze nach Phase 5 mit Vision-Abgleich, Onboarding-Probelauf und Pflichtfrage (getrennte Instanz) vor 6.1.
- **Abgeleitete Regel:** keine

#### ADR-060: Pflichtfrage nach Phase 5 – weiterbauen mit zwei Umbau-Schritten

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfrage: „A: Weiterbauen mit Umbau“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 5 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (Umbau innerhalb der Module, Grenzen und Schnittstellen unverändert)
- **Kategorie:** Architektur (Pflichtfrage nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** Pflichtfrage „Weiterbauen, umbauen oder neu aufsetzen“ vor dem ersten Schritt von Phase 6. Bewertung durch eine getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend): Fundament gesund (pytest 487, 99,82 %; Kernmodule 100 %; vitest 97,8 % Statements; keine Platzhalter; Modulgrenzen nach Abschnitt 2 eingehalten; Reaktiv-Quote 0/10, gesamt 2/59; kein aktiver Blocker). Schwächen: `ui/src/views/WritingPanel.tsx` (765 Zeilen, eine Komponente mit 23 Zuständen, wächst mit 6.1, 6.2, 6.7); `ContextBuilder.build()` (ca. 110 Zeilen, Reihenfolge fest verdrahtet, Ansatzpunkt von 6.3). Wucherung in Phase 4 und 5 (13 → 26) als Planungsbefund aus laufender Nutzung; Schwelle zu weit, löste nie aus. Empfehlung: weiterbauen mit zwei Umbau-Schritten; neu aufsetzen „durch nichts gedeckt“. Stellungnahme der bauenden KI: Zustimmung; zusätzlich engere Wucherungs-Schwelle für Phase 6.
- **Entscheidung:** A – weiterbauen mit
  - **6.11** Umbau `WritingPanel.tsx` vor 6.1 (Zustände in Hooks, Unterkomponenten; Verhalten unverändert),
  - **6.12** Umbau `ContextBuilder.build()` vor 6.3 (Quellen als geordnete Liste; Verhalten und Reihenfolge unverändert),
  - Wucherungs-Schwelle für Phase 6: mehr als 15 Schritte (statt Faktor 2); neue Wünsche während der Phase werden V-Schritte mit Landeplatz 6.10, keine Phasenschritte.
  Verworfen: B (weiterbauen ohne Umbau – jeder Schritt im Schreibbereich riskanter), C (neu aufsetzen – fünf Phasen Arbeit ohne Beleg verworfen).
- **Vision-Frage, die entschied:** „Ist dir eine Sitzung ‚Aufräumen ohne Neues‘ jetzt recht, damit die nächsten Funktionen stabiler kommen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für „nicht neu aufsetzen“, mittel-hoch für die Umbau-Teile; Umkehrbarkeit billig.
- **Konsequenzen:** Phase 6 mit 12 Schritten (Plan vor Beginn neu festgelegt, nicht still hochgesetzt); Reihenfolge 6.11 → 6.1 → 6.2 → 6.12 → 6.3 → 6.4–6.6 → 6.7 → 6.8 → 6.9 → 6.10. Optional laut Bewertung, nur wenn ein Schritt dort eingreift: `ui/src/api.ts` aufteilen, `ManuscriptService` gliedern.
- **Abgeleitete Regel:** keine

#### ADR-061: Kanon bei langen Kapiteln – erst messen (Spike 6.13), dann entscheiden

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfrage zuerst „C: Kanon vor den Seiten“, dann Korrektur: „wir machen erstmal D, den Spike“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 6, Schritt 6.3 – Entscheidungsvorlage zu Beginn)
- **Reifegrad-Wirkung:** keine (NFR Kontexttreue Referenzumfang bleibt `[VORLÄUFIG]`)
- **Kategorie:** Architekturänderung (Kategorie 1) vorgelegt – Ergebnis: jetzt keine Änderung, zuerst Erkundung
- **Kontext:** Bei langen Kapiteln füllen die letzten Seiten das Budget; nicht per `@` genannte Figuren-, Orts- und Gegenstands-Einträge gehen nicht mit (5.26, ADR-050, ADR-057). Gemessen an der Welt des Eigentümers: Kanon gesamt ca. 6.360 Token (54 Einträge); Anfrage für Kapitel 6: 29.780 Token, davon letzte Seiten 22.116, Auffüllung nur 1 Eintrag. Optionen: A Kultur immer mit, B nur anzeigen, C Kanon vor den Seiten mit Obergrenze (Empfehlung der KI), D erst messen.
- **Entscheidung:** D. Neuer Schritt 6.13 (ERKUNDUNG, Spike): An beiden Testgeschichten (Regel-002) bei langem Kapitel messen, ob nicht mitgehende Einträge zu Verstößen gegen Kanon-Details führen – heutige Reihenfolge gegen „Kanon vor den Seiten“ (Variante C als Probe, nicht im Produkt). 6.3 wird danach mit dem Ergebnis entschieden.
- **Vision-Frage, die entschied:** „Ist dir wichtiger, dass die KI deine Figuren, Orte und Gegenstände immer kennt – auch wenn sie dafür weniger vom bisherigen Kapitel wörtlich liest?“ → erst belegen, ob das Fehlen überhaupt schadet.
- **Konfidenz zum Zeitpunkt:** mittel; Umkehrbarkeit billig.
- **Konsequenzen:** 6.3 hängt von 6.13 ab; Phase 6 hat 13 Schritte (Schwelle > 15, ADR-060). Die KI-Läufe brauchen einen gültigen Schlüssel (Cloud-Session).
- **Abgeleitete Regel:** keine

#### ADR-062: Kanon vor den letzten Seiten, bis 30 % der Kapazität (6.3)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: „C: Kanon vor den Seiten, 30 %“; Abnahme „An deiner Geschichte“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 6, Schritt 6.3 – Entscheidung in der Phasenplanung vorgesehen)
- **Reifegrad-Wirkung:** keine sofort; NFR Kontexttreue Referenzumfang bleibt `[VORLÄUFIG]` bis zur Abnahme durch den Eigentümer
- **Kategorie:** Architekturänderung (Kategorie 1) – Reihenfolge der Kontext-Zusammenstellung (ADR-003)
- **Kontext:** Spike 6.13 (`docs/research/kanon-luecke.md`): Ohne die Auffüllung mit nicht genannten Einträgen widerspricht grok-4.6 dem Kanon in beiden Testgeschichten deutlich öfter (4,0 statt 0 bzw. 3,3 statt 0,7 Widersprüche je Kette; Details nur im Kanon: 1 statt 10 von 15 eingehalten). Bei langen Kapiteln bleibt die Auffüllung leer (Kapitel 6 der Geschichte des Eigentümers: letzte Seiten 22.116 Token, Auffüllung 1 Eintrag). Option A (nur Kultur) reicht laut Spike nicht.
- **Entscheidung:** C. Nach den Pflichtteilen bekommen weitere Kanon-Einträge (Welt in Kategorie-Reihenfolge, dann Gäste) bis zu 30 % der Kapazität (`CANON_SHARE` in `context/builder.py`), danach die letzten Seiten, danach füllt der übrige Kanon wie bisher auf; kein Eintrag doppelt. Für die Welt des Eigentümers passt der ganze Kanon (ca. 6.360 Token, davon Regeln und Zeitlinie ohnehin fest); die letzten Seiten bei Kapitel 6 schrumpfen geschätzt von ca. 22.100 auf ca. 16.600 Token.
- **Messung:** Für beide Testgeschichten ist die Anfrage mit der neuen Regel byte-gleich mit der alten (kurze Kapitel, Kanon passte schon) – eine Messung nach Regel-002 an ihnen würde nur Rauschen messen. Abnahme deshalb an der Geschichte des Eigentümers: nach dem Einspielen Technik-Prüfung auf dem Server ohne KI (welche Einträge gehen mit, Größe der Seiten), dann Urteil des Eigentümers über Anschluss und Kanon-Treue im Alltag. Abweichung von Regel-002 hiermit begründet.
- **Vision-Frage, die entschied:** „Sollen deine Figuren, Orte und Gegenstände immer mitgehen – auch wenn die KI dafür etwas weniger vom bisherigen Kapitel wörtlich liest?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für den Nutzen (gemessen), mittel für die Obergrenze 30 % und die Wirkung auf den Anschluss; Umkehrbarkeit billig (ein Wert, `CANON_SHARE = 0` stellt das alte Verhalten exakt her).
- **Konsequenzen:** V.10-Befund (ADR-050) behoben, sobald abgenommen; bei sehr großen Welten greift die Obergrenze.
- **Abgeleitete Regel:** keine

#### ADR-063: Schutz-Schritte 6.4–6.6 – no-store, Content-Security-Policy, Fehlermeldungen ohne Werte; Datenschutz im OpenRouter-Konto

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: 6.4 und 6.6 „Ja, beide“; 6.5 „C: Im OpenRouter-Konto“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 6, Schritte 6.4–6.6, in 5.5 geplant)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit und Datenschutz (Kategorie 6); Maßnahmen über der Obergrenze aus ADR-006 (Stufe 2), vom Eigentümer gewünscht
- **Kontext:** Freiwillige Befunde der unabhängigen Prüfung vor v1.0.0 (ADR-058), in Phase 6 geholt (ADR-059).
- **Entscheidung:**
  - **6.4:** Antworten unter `/api/` tragen `Cache-Control: no-store` (ASVS 14.3.2), auch HEAD, Fehler, Weiterleitungen und die allgemeine 500-Antwort; die Oberfläche behält ihr eigenes Zwischenspeichern (Dateien mit Prüfsumme im Namen).
  - **6.6:** Content-Security-Policy auf jeder Antwort (ASVS 3.4.3, 3.4.6): `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'` – eingebettete Stile für CodeMirror und die Offline-Seite, `data:`-Bilder für den Editor. Validierungsfehler (422) ohne eingesandte Werte; `loc` nur Ort und oberstes Feld.
  - **6.5:** kein Code. Der Eigentümer stellt den Datenschutz in seinem OpenRouter-Konto ein (Settings → Privacy); gilt dann für alle Anfragen mit seinem Schlüssel. Fakten zum Zeitpunkt: Zero Data Retention bei etwa 255 von 442 Textmodellen; von den Favoriten haben grok-4.6, grok-4.5 und die Venice-Edition einen solchen Anbieter, qwen3.8-max nicht.
- **Prüfung:** Getrennte Instanz (Sonnet, ohne Gesprächsverlauf) am Diff: „freigeben“; Befunde (niedrig) behoben: Schlüssel in `loc`, `no-store` an der 500-Antwort, Doku-Drift zur CSP, weitere Testfälle. Im Browser geprüft: keine CSP-Meldung, Editor, `@`-Menü, Service Worker und Offline-Seite arbeiten.
- **Vision-Frage, die entschied:** „Ist dir wichtig, dass deine Geschichten bei keinem KI-Anbieter gespeichert oder zum Training genutzt werden – auch wenn dadurch einzelne Modelle wegfallen?“ → selbst im Konto einstellen.
- **Konfidenz zum Zeitpunkt:** hoch; Umkehrbarkeit billig.
- **Abgeleitete Regel:** keine

#### ADR-064: KI-Weltenbauer – Gespräch auf der Kanon-Seite, Übernahme über den Import, Websuche zuschaltbar (6.7)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: Form zuerst „erkläre A“, dann „A mit Websuche“; Internet „Gleich mit“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]` `[STACK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 6, Schritt 6.7 – Entscheidung zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (kein neues Modul; neue Beziehungen nur innerhalb der Modul-Karte: `api` → `context`, `ai_gateway`, `canon` wie beim Schreiben)
- **Kategorie:** Architektur (Kategorie 1, neuer Ablauf), Externe Abhängigkeit (Kategorie 3, Websuche über OpenRouter)
- **Kontext:** V.9/FR-029: Kanon im Gespräch mit der KI entwerfen und vorhandene Einträge besser ausformulieren, Übernahme erst nach Bestätigung; bei Alltagsgegenständen Wissen aus dem Internet. Der Markdown-Import kann neue Einträge anlegen und vorhandene auf Wunsch überschreiben, jeweils mit Vorschau (2.4).
- **Entscheidung:** A.
  - **Ablauf:** Neuer Knopf „Weltenbauer“ auf der Kanon-Seite öffnet ein Gespräch. Die Anfrage stellt `context` zusammen (Rahmen für den Weltenbau, Weltbeschreibung, Namen und Kategorien aller Einträge, per `@` genannte Einträge vollständig, bisheriger Gesprächsverlauf im Budget); `api` streamt die Antwort über `ai_gateway` mit dem gewählten Modell. Der Verlauf lebt nur im Browser (keine neuen gespeicherten Daten).
  - **Übernahme:** „Als Kanon übernehmen“ gibt den Vorschlag im Import-Format (Gruppen-Überschriften, `## Name`, `Aliasse:`, Gegenstände mit Zweck/Verwendung/Auswirkung) an die vorhandene Import-Vorschau; neue Einträge anlegen, vorhandene nur mit Häkchen überschreiben.
  - **Websuche:** Schalter „mit Websuche“ je Antwort; über das Plugin `web` von OpenRouter mit dem vorhandenen Schlüssel. Kosten laut OpenRouter (2026-10-11): Exa ca. 0,007 $ je Anfrage (bis 10 Treffer), bei Anbietern mit eigener Suche (u. a. SpaceXAI) nach Umfang. Fundstellen (`annotations`, `url_citation`) unter der Antwort. Die Suchanfrage geht an einen Suchdienst; Texte der Geschichten nicht.
  - Verworfen: B (gespeicherte Gespräche – eigenes Modul und neue Daten, später ausbaubar), C (nur Ausformulieren – kein Entwerfen).
- **Vision-Frage, die entschied:** „Willst du ein Gespräch über deine Welt Tage später fortsetzen – oder reicht es, wenn das Ergebnis im Kanon landet?“ → das Ergebnis im Kanon reicht; Internet gleich mit.
- **Konfidenz zum Zeitpunkt:** hoch für den Zuschnitt (vorhandene Bausteine); mittel für die Websuche (Streaming-Format der Fundstellen ist bei OpenRouter nicht dokumentiert, wird beim Bau gemessen). Umkehrbarkeit billig.
- **Konsequenzen:** Mockup vor dem Bau; unabhängige Prüfung, falls Sicherheitsaspekte (fremde Webinhalte in der Antwort) berührt sind – Antworten werden wie alle KI-Texte nur als Text dargestellt, nie als HTML.
- **Abgeleitete Regel:** keine

---

#### ADR-065: Import aus SillyTavern – Server übersetzt in Import-Markdown (6.8)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: Weg A; Figurenkarte nur Beschreibung und Persönlichkeit; Schlüsselwörter als Aliasse; `{{char}}` ersetzen, `{{user}}` melden)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 6, Schritt 6.8 – Entscheidung zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (kein neues Modul; neuer Importer im vorhandenen Untermodul `canon.importers`, ADR-012)
- **Kategorie:** Datenmodell (Kategorie 4, neues Eingangsformat; das gespeicherte Format bleibt unverändert), Sicherheit (Kategorie 6, Einlesen fremder Dateien)
- **Kontext:** V.6/FR-030: Character Cards und Lorebooks aus SillyTavern übernehmen, ohne das eigene Datenmodell umzubauen. Formate (geprüft 2026-10-11 an der Spezifikation V2 `malfoyslastname/character-card-spec-v2`, V3 `kwaroran/character-card-spec-v3` und dem Quelltext von SillyTavern): Karte als JSON oder als PNG mit tEXt-Abschnitt `ccv3` (V3, Vorrang) bzw. `chara` (V2), Wert Base64 von UTF-8-JSON; Figur in `data` (`name`, `description`, `personality`, `scenario`, `first_mes`, `mes_example`, `creator_notes`, `system_prompt`, `post_history_instructions`, `alternate_greetings`, `tags`, V3 zusätzlich `nickname` u. a.), eingebettetes Lorebook in `data.character_book` (`entries[]` mit `keys`, `content`, `name`/`comment`, `enabled`); eigenständige Lorebooks als `{spec: "lorebook_v3", data}` oder im Format von SillyTavern (`entries` als Objekt nach `uid`, Felder `key`, `keysecondary`, `comment`, `content`, `disable`).
- **Entscheidung:** A – der Server übersetzt die Datei in das Import-Markdown; der Text kommt ins Import-Feld, danach die vorhandene Vorschau und Übernahme.
  - **Schnittstelle (additiv):** `POST /api/worlds/{id}/import/sillytavern` mit Dateiname und Inhalt (Base64) → `{markdown, not_taken_over}`; speichert nichts. Kein neues Paket: PNG und JSON mit der Standardbibliothek.
  - **Figurenkarte:** ein Eintrag der Kategorie Figur; Name aus `name`, Alias aus V3-`nickname`; Text aus `description`, dazu `personality` als Abschnitt „Wesen“. Nicht übernommen und als solche gemeldet: Szenario, Begrüßungen, Beispieldialoge, System- und Nach-Verlauf-Anweisungen, Notizen des Erstellers, Schlagwörter. Ein eingebettetes Lorebook wird wie ein eigenständiges übernommen.
  - **Lorebook-Einträge:** Name aus `name` bzw. `comment`, sonst erstes Schlüsselwort; die (primären) Schlüsselwörter werden Aliasse (ohne den Namen selbst und ohne Duplikate); Text aus `content`; ohne Kategorie (Wahl in der Vorschau). Abgeschaltete und leere Einträge werden nicht übernommen und gemeldet.
  - **Platzhalter:** `{{char}}` (und `<BOT>`) wird zum Namen der Figur; `{{user}}` bleibt stehen und wird in der Meldung genannt.
  - **Grenzen:** höchstens 10 MB je Datei; aus PNG nur unkomprimierte tEXt-Abschnitte `ccv3`/`chara`, keine zTXt/iTXt, kein ZIP (`.charx`), Bilder werden nicht gespeichert; JSON-Tiefe und Zahl der Einträge begrenzt; ungültige Dateien → 422 ohne Inhalt.
  - Verworfen: B (Übersetzung im Browser – Import-Wissen an zwei Stellen, 6.9 braucht es auf dem Server), C (eigene Vorschau – mehr Bausteine ohne Nutzen).
- **Vision-Frage, die entschied:** „Was aus einer Figurenkarte gehört in deinen Kanon – und was ist nur Chat-Zubehör?“ → nur Beschreibung und Persönlichkeit; Schlüsselwörter sind Namen und gehören als Aliasse dazu.
- **Konfidenz zum Zeitpunkt:** hoch – Formate offen beschrieben, Weg über das Import-Markdown erprobt (ADR-064). Umkehrbarkeit billig.
- **Konsequenzen:** Mockup der Import-Seite vor dem Bau; Prüfung durch eine getrennte Instanz (Kategorie 6, CLAUDE.md Abschnitt 9); Tests mit echten Beispieldateien.
- **Abgeleitete Regel:** keine

---

---

#### ADR-066: Export nach SillyTavern – Welt als Lorebook, Figur als Karte (6.9)

- **Datum:** 2026-10-11
- **Entscheider:** Eigentümer (Auswahlfragen: Welt als Lorebook und Figur als Karte; Karte ohne eingebettetes Lorebook; Karte als JSON)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 6, Schritt 6.9 – Entscheidung zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (kein neues Modul; Ausgabe im Untermodul `canon.importers`, wo das Wissen über die Formate liegt)
- **Kategorie:** API-Vertrag (Kategorie 5, neues Ausgabeformat; Endpunkte rein additiv)
- **Kontext:** V.7/FR-030: Kanon so ausgeben, dass SillyTavern ihn einliest; Rückimport mit 6.8 soll denselben Kanon ergeben. Eingangskriterium „6.8 erledigt“ formal noch offen (Probe des Eigentümers mit echter Datei); die Zuordnung der Felder steht (ADR-065) – ergibt die Probe Änderungen, wird der Export nachgezogen.
- **Entscheidung:**
  - **Lorebook der Welt:** Format von SillyTavern selbst (`{"entries": {"<uid>": {...}}}`, wie `world-info.js` es schreibt), alle Einträge aller Kategorien; je Eintrag `uid`, `key` = Name und Aliasse, `comment` = Name, `content` = Text, `disable` = false, übrige Felder mit den Vorgaben von SillyTavern; die Kategorie unter `extensions.skriptorium.kategorie` (SillyTavern erhält unbekannte Erweiterungen). Der Import aus 6.8 liest dieses Feld (additiv zu ADR-065).
  - **Figurenkarte:** Character Card V2 als JSON (`spec: chara_card_v2`, Felder auch oben wie beim Export von SillyTavern); `name`, `description` = Text ohne den Abschnitt „Wesen“, `personality` = Abschnitt „Wesen“; Aliasse trägt die Karte nicht (V2 hat kein Feld dafür), der Rückimport bekommt sie aus dem Lorebook; kein eingebettetes Lorebook; Chat-Felder leer.
  - **Überschriften (geändert beim Bau, 2026-10-11):** Der Text wird unverändert ausgegeben. Dafür verschiebt der Import aus 6.8 Überschriften nicht mehr pauschal um zwei Ebenen, sondern nur so weit, dass die oberste auf Ebene 3 liegt (Abstände bleiben). So kommen Texte mit Überschriften ab Ebene 3 unverändert zurück; Abschnitte auf Ebene 2 (z. B. „## Zweck“ bei Gegenständen, die in der Oberfläche angelegt wurden) kommen auf Ebene 3 zurück – so, wie der Markdown-Import sie ohnehin ablegt. Anlass: mit der ursprünglichen Absicht wäre aus „## Zweck“ beim Rückimport „#### Zweck“ geworden.
  - **Schnittstelle (additiv):** `GET /api/worlds/{id}/export/sillytavern` (Lorebook) und `GET /api/worlds/{id}/entries/{entry}/export/sillytavern` (Karte, nur Kategorie Figur, sonst 422); beide als Download (`Content-Disposition: attachment`). Oberfläche: Knöpfe auf der Kanon-Seite.
  - Verworfen: Karte als PNG (Bild ohne Motiv, keine Lesbarkeit), eingebettetes Welt-Lorebook in jeder Karte (Welt mehrfach in SillyTavern), nur eines der beiden Formate.
- **Vision-Frage, die entschied:** „Willst du in SillyTavern eine Figur mit dem Wissen ihrer Welt spielen – und reicht es, die Welt einmal zu laden?“ → ja, beides getrennt.
- **Konfidenz zum Zeitpunkt:** hoch – Formate aus dem Quelltext von SillyTavern (Vorgaben für fehlende Felder beim Lesen). Grenzen offen benannt: eine Karte trägt keine Aliasse; Überschriften der Ebene 1–2 im Text kommen auf Ebene 3 zurück; der Status eines Eintrags geht nicht mit (SillyTavern kennt ihn nicht); Feldzeilen im Text (`Kategorie: …`) kommen mit unsichtbarem Schutzzeichen zurück. Umkehrbarkeit billig.
- **Konsequenzen:** Mockup vor dem Bau; Rückimport-Test; Prüfung des Eigentümers in SillyTavern.
- **Abgeleitete Regel:** keine

---

#### ADR-067: Pflichtfrage nach Phase 6 – gezielt umbauen, dann weiterbauen

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfrage: „A: Gezielt umbauen“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 6 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (Umbau innerhalb der Module, Grenzen und Schnittstellen unverändert)
- **Kategorie:** Architektur (Pflichtfrage nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** Pflichtfrage „Weiterbauen, umbauen oder neu aufsetzen“ in 6.10. Bewertung durch eine getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend; unverändert in `docs/research/bewertung-phase-6.md`): Fundament gesund (pytest 560, 99,85 %; vitest 217, 98,16 %; Modulgrenzen an den Imports eingehalten; keine Platzhalter; nur begründete Suppressions; Reaktiv-Quote 0/10; die Umbauten aus ADR-060 haben gewirkt). Befunde mittel: private Importe und Laden zur Laufzeit zwischen `context/builder.py` und `context/worldbuilder.py` (1), `builder.py` als Wachstumspunkt aller KI-Anfragen (2), `ManuscriptService` mit 45 Funktionen (3), `Canon.tsx` und `ChapterEditor.tsx` als große Einzelkomponenten (4), `ui/src/api.ts` mit 40 Exporten (5). Empfehlung: gezielt umbauen (1–5), dann weiterbauen; neu aufsetzen „durch nichts gedeckt“. Stellungnahme der bauenden KI (in derselben Datei): Zustimmung zu 1, 2, 4, 5; Befund 3 an den ersten Schritt koppeln, der `manuscript` wirklich ändert.
- **Entscheidung:** A – Phase 7 beginnt mit **7.1** Umbau (Befunde 1, 2, 4, 5; Verhalten unverändert); Befund 3 wird Teil von **7.3**. Verworfen: B (weiterbauen ohne Umbau – die nächsten Schritte setzen genau an den Hotspots an), C (neu aufsetzen – ohne Beleg).
- **Vision-Frage, die entschied:** „Ist dir ein Schritt ohne sichtbare Änderung recht, damit Zeitlinie, Publizieren, Gestaltung und Bilder auf festerem Grund entstehen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – gemessen; derselbe Umbau-Typ hat in Phase 6 gewirkt (6.11, 6.12). Umkehrbarkeit billig.
- **Konsequenzen:** Phase 7 mit 8 Schritten (ADR-068). Aufräumen (Datei `storage` im Projektordner) erledigt 2026-10-12; `spikes/` wächst durch Messrohdaten (beobachten).
- **Abgeleitete Regel:** keine

---

#### ADR-068: Planung von Phase 7 – Zeitlinie, Publizieren, Gestaltung und Bilder

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen in 6.10: V.1, V.2, V.8, V.16 und V.14 in Phase 7; V.20 weiter zurückstellen; Reihenfolge Umbau → Zeitlinie → Schreibweise → Publizieren → Gestaltung → Bilder)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 6 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Planung (neue Phase ist Replanning, `CLAUDE.md` Abschnitt 4)
- **Kontext:** 6.10 hatte die verschobenen Schritte V.1, V.2, V.8, V.14, V.16 und den neuen V.20 in eine Phase zu überführen oder zu verwerfen. Vision-Abgleich bestanden: alle Muss-Anforderungen erledigt; Publizieren und Bilder/Karten sind laut Vision „nicht in der ersten Version, aber nicht ausgeschlossen“.
- **Entscheidung:** Phase 7 „Zeitlinie, Publizieren, Gestaltung und Bilder“ (UMSETZUNG), 8 Schritte: 7.1 Umbau (ADR-067), 7.2 Zeitlinie mit Kalenderdaten (V.16, FR-023), 7.3 Schreibweise wirkt auf bestehende Kapitel (V.14, mit Gliederung von `ManuscriptService`), 7.4 Publizieren (V.1, FR-034), 7.5 Gestaltung der Oberfläche (V.8), 7.6 Bilder und Karten (V.2, FR-035), 7.7 Pflege `npm ci`/`fsevents` (Fund aus der Onboarding-Prüfung), 7.8 Planung der nächsten Ausbaustufe (Landeplatz V.20). Wucherungs-Schwelle Default (mehr als 16); neue Wünsche werden V-Schritte mit Landeplatz 7.8, Ausnahmen nur auf ausdrücklichen Wunsch des Eigentümers (wie 6.14).
- **Vision-Frage, die entschied:** „Was soll das Skriptorium als Nächstes können – bis zum fertigen Werk mit Bildern?“ → alle fünf, Figurenkarten-Suche später.
- **Konfidenz zum Zeitpunkt:** mittel – 7.4 und 7.6 sind groß und brauchen eigene Vorlagen (Format, Ablage von Bildern); ihr Umfang zeigt sich erst dort. Umkehrbarkeit billig (Planung).
- **Konsequenzen:** FR-034 (Publizieren) und FR-035 (Bilder und Karten) angelegt; FR-023 → 7.2.
- **Abgeleitete Regel:** keine

---

#### ADR-069: Zeitlinie als Zeitstrahl aus dem Text (7.2)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: „A: Zeitstrahl aus dem Text“, „Nur die Ansicht sortiert“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[UI]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.2 – Entscheidung zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenmodell (Kategorie 4) war zu prüfen – gewählt wurde die Option ohne Änderung des Datenmodells
- **Kontext:** FR-023/V.16: Zeitlinie mit Datumsangaben im Kalender der Welt; Nutzen vor allem Übersicht und Sortierung für den Autor. Bestand (Testwelt Salzmark): ein Eintrag der Kategorie Zeitlinie mit einer Liste „**Datum:** Ereignis“, Zeitrechnung der Welt in der Überschrift.
- **Entscheidung:** A – die Liste bleibt Text; die Kanon-Seite zeigt Zeitlinien-Einträge als Zeitstrahl, sortiert nach der ersten ganzen Zahl im Datum (auch negativ; gleiche Zahlen in der Reihenfolge der Datei; Zeilen ohne Zahl oder ohne Datum am Ende, markiert). Umschalter „als Text“ zeigt den Eintrag wie bisher. „+ Ereignis“ (nicht in der schmalen Leiste, nicht bei Gästen) trägt `- **Datum:** Ereignis` vor dem ersten späteren Ereignis der Datei ein, sonst nach dem letzten. Die Datei wird nicht umsortiert; die KI liest sie unverändert. Logik in `ui/src/timeline.ts`, Ansicht `TimelineView.tsx`. Verworfen: B (jedes Ereignis ein Eintrag – bestehende Zeitlinien müssten zerlegt werden), C (eigener Kalender je Welt – viel Pflege, größter Umbau); Knopf „Datei sortieren“ (nicht gewünscht).
- **Vision-Frage, die entschied:** „Brauchst du die Ereignisse einzeln – oder reicht dir eine übersichtliche, sortierte Ansicht deiner Liste?“ → die Ansicht reicht.
- **Konfidenz zum Zeitpunkt:** hoch – Format aus der echten Testwelt, nur Darstellung. Umkehrbarkeit billig; B und C bleiben möglich.
- **Konsequenzen:** keine Änderung an `canon`, `context` oder `api`; FR-023 erfüllt, sobald der Eigentümer bestätigt.
- **Nachsteuerung 2026-10-12 (Eigentümer: „Ich finde die Funktion nicht“, dann „Ja, so anpassen“, Mockup „Passt, umbauen“):** Lesende Prüfung der Produktion (mit Erlaubnis, nur Zahlen): die Welt mit Zeitlinie führt 12 Einträge der Kategorie Zeitlinie, jeder „Jahr – Ereignis“ im Namen und ein kurzer Satz als Text – keine Liste. Die Vorlage war nur an der Testwelt abgeleitet (Fehler der KI). Ergänzt: Mit dem Filter „Zeitlinie“ zeigt die Kanon-Seite alle Zeitlinien-Einträge der Welt als einen Zeitstrahl (Datum aus dem Namen vor „–“, „-“ oder „:“, sortiert wie oben; ohne Zahl am Ende), Umschalter „Liste“, Tipp öffnet den Eintrag, „+ Ereignis“ legt einen Eintrag „Jahr – Titel“ an. Der Zeitstrahl innerhalb eines Eintrags erscheint nur noch, wenn er eine Ereignisliste enthält. Weiterhin kein Datenmodell berührt.
- **Abgeleitete Regel:** keine

---

#### ADR-070: Kapitel folgen der Schreibweise ihrer Geschichte (7.3)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfrage: „A: Ganz oder gar nicht“; Mockup der Hinweistexte: „Passt, umbauen“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.3 – Entscheidung zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenmodell (Kategorie 4)
- **Kontext:** V.14/ADR-053 Option B: Kapitel sollen einer geänderten Vorgabe der Geschichte folgen. Bestand: Kapitel ohne `schreibweise` folgen der Vorgabe schon (ADR-053); aber jedes neue Kapitel bekam beim Anlegen eine Kopie und zog danach nicht mehr mit. Vorab `ManuscriptService` nach Verantwortung gegliedert (Befund 3, ADR-067), Verhalten bytegleich.
- **Entscheidung:** A – ganz oder gar nicht:
  - Neue Kapitel speichern keine Schreibweise und folgen der Vorgabe.
  - Ändert sich die Vorgabe einer Geschichte, wird bei jedem Kapitel, dessen Schreibweise genau der alten Vorgabe entspricht, die eigene Schreibweise entfernt – es folgt ab dann. Einzeln geänderte Kapitel behalten ihre Fassung. Damit lösen sich vorhandene Kopien beim nächsten Ändern der Vorgabe von selbst auf; kein Umbau-Skript auf dem Server.
  - „Vorgabe der Geschichte übernehmen“ im Kapitel lässt es wieder folgen (unverändert).
  - Hinweistexte in der Oberfläche nach Mockup.
  - Verworfen: B feldweise (je Feld „eigen/folgt“ – vollere Einstellung, nicht gewünscht).
- **Vision-Frage, die entschied:** „Soll ein Kapitel nur einzelne Felder abweichend haben können – oder reicht ‚folgt der Geschichte‘ oder ‚eigene Fassung‘?“ → das reicht.
- **Konfidenz zum Zeitpunkt:** hoch – das Folgen ohne Kopie war schon gebaut und getestet. Umkehrbarkeit billig. Grenze: ein Kapitel, das du absichtlich genau auf die alte Vorgabe gestellt hast, zieht beim Ändern der Vorgabe mit.
- **Konsequenzen:** ADR-053 in diesem Punkt abgelöst; API unverändert (neues Kapitel liefert `writing_style: null`).
- **Abgeleitete Regel:** keine

---

#### ADR-071: Publizieren als EPUB (7.4)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: Format EPUB; „Alle, mit Wahl beim Export“; Veröffentlichung „Als V-Schritt vormerken“; Mockup „Passt, umbauen“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.4 – Entscheidung zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (Ausgabe im Modul `manuscript`, keine neue Verantwortung außerhalb des Manuskripts)
- **Kategorie:** API-Vertrag (Kategorie 5, neues Ausgabeformat; additiv); Kategorie 3 bewusst nicht berührt
- **Kontext:** FR-034/UC-015, Vision 5 „Publizieren (Satz, Export, Veröffentlichung)“. Kapitel liegen als Markdown vor.
- **Entscheidung:**
  - **Format:** EPUB 3 mit zusätzlichem `toc.ncx` für ältere Reader; gebaut mit der Python-Standardbibliothek (`zipfile`, Escaping), keine neue Abhängigkeit. Inhalt: Titelseite (Titel, optional Autor), Inhaltsverzeichnis, ein Dokument je Kapitel mit Kapitelüberschrift; aus dem Markdown: Absätze, *kursiv*, **fett**, Überschriften, Szenenwechsel (`***`, `---`, `* * *`, `⁂`) als Trenner. Alles Text wird maskiert, kein HTML aus dem Manuskript.
  - **Kapitel:** alle; beim Export „nur abgeschlossene“ wählbar.
  - **Schnittstelle (additiv):** `POST /api/worlds/{id}/stories/{story}/export/epub` `{author?, only_completed}` → Datei (`application/epub+zip`, Download). Der Autorname steht im Inhalt der Anfrage, nicht in der Adresse, und wird nicht gespeichert.
  - **Oberfläche:** Abschnitt „Als E-Book ausgeben“ am Ende des Reiters „Geschichte“ der Leiste.
  - **Prüfung:** ohne Java kein `epubcheck`; Tests prüfen Aufbau (Reihenfolge und Kompression von `mimetype`, wohlgeformtes XML, jede Datei des Manifests vorhanden); Abnahme durch Öffnen in einem echten Reader.
  - Verworfen: Word und PDF in 7.4 (nicht gewählt; PDF bräuchte eine Bibliothek); Veröffentlichung → V.21 (eigenes Vorhaben mit Sicherheitsfragen, Landeplatz 7.8).
- **Vision-Frage, die entschied:** „Willst du deine Geschichten vor allem lesen und weitergeben – oder drucken?“ → lesen auf allen Geräten.
- **Konfidenz zum Zeitpunkt:** hoch – offener Standard, Standardbibliothek. Umkehrbarkeit billig.
- **Konsequenzen:** Word/PDF bei Bedarf als neue V-Schritte.
- **Abgeleitete Regel:** keine

---

#### ADR-072: Bilder und Karten – Bildablage im Datenverzeichnis, fünf Teilschritte (7.6)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: eigene und KI-erzeugte Bilder; an Kanon-Einträgen, als Karten, in Geschichten; KI kennt Bilder „optional“; Zuschnitt „Fünf Teilschritte“; Ablage „A: Im Datenverzeichnis“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[DATENMODELL]` `[SICHERHEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.6 – Erkundung und Vorlage zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** neuer Bestandteil „Bildablage“ in `storage`, per diesem ADR `[BELASTBAR]` (Muster wie die Markdown-Ablage: Pfadprüfung, atomares Schreiben; Erkundung `docs/research/bilder-erkundung.md`)
- **Kategorie:** Architektur (Kategorie 1, neue Fähigkeit von `storage`), Datenmodell (Kategorie 4, Bildverweis an Einträgen, Welten, Geschichten), Sicherheit (Kategorie 6, Hochladen fremder Dateien); spätere Teilschritte Kategorie 3 (Bildmodelle) und 5 (Endpunkte)
- **Kontext:** FR-035/UC-016, V.2. Erkundung: `DocumentStore` kennt nur Markdown; Sicherung erfasst `data/` ohne Index; CSP erlaubt Bilder vom eigenen Server; Handyfotos tragen Ortsdaten; Bildmodelle bei OpenRouter über `/api/v1/images`, Abrechnung je Bild, teils SVG-Ausgabe, strengere Filter; 296 von 458 Modellen lesen Bilder, auch Grok 4.6/4.7.
- **Entscheidung:**
  - **Ablage A:** Bilddateien im Datenverzeichnis der Welt (`worlds/<welt>/bilder/…`), Verweis im Kopf des Eintrags bzw. der Geschichte; eigene, abgesicherte Ablage in `storage` (feste Endungen, Pfadprüfung, atomar). Kein externer Dienst.
  - **Hochladen:** Der Browser verkleinert vor dem Hochladen (längste Seite begrenzt, neu kodiert – Metadaten wie GPS fallen weg); der Server nimmt nur PNG, JPEG und WebP an (geprüft am Dateikopf), kein SVG, Größe begrenzt; Auslieferung mit festem Typ über angemeldete Route. Prüfung durch eine getrennte Instanz vor dem Einspielen.
  - **Zuschnitt:** 7.6 Bildablage, Hochladen, Bilder an Kanon-Einträgen; 7.10 Karten der Welt; 7.11 Bilder in Geschichten (Titelbild, E-Book); 7.12 Bilder von der KI erzeugen; 7.13 Die KI kennt Bilder (je Anfrage zuschaltbar). Jeder Teilschritt mit eigener Vorlage/Mockup, soweit nötig.
  - Verworfen: B externer Bilddienst (weiterer Anbieter, Abhängigkeit); ein einziger großer Schritt (zu groß, schwer prüfbar).
- **Vision-Frage, die entschied:** „Sollen deine Bilder wie deine Texte auf deinem Server liegen – oder bei einem fremden Dienst?“ → auf dem eigenen Server.
- **Konfidenz zum Zeitpunkt:** hoch für Ablage und Hochladen; mittel für 7.12 (Filter und Kosten erst bei Proben). Umkehrbarkeit billig für die Ablage.
- **Konsequenzen:** Phase 7 wächst auf 13 Schritte (Schwelle mehr als 16); Bedrohungsmodell um „hochgeladene Dateien“ ergänzen.
- **Nachtrag 2026-10-12 (Mockup 7.6, Wahl des Eigentümers „Mehrere Bilder je Eintrag“):** Ein Kanon-Eintrag führt eine kleine Galerie: Kopffeld `bilder` als Liste, das erste ist das Hauptbild, höchstens 12 je Eintrag; Dateinamen erzeugt der Server (Kennung des Eintrags plus Zufallsteil). Unabhängige Prüfung durch getrennte Instanz (Sonnet, 2026-10-12): keine Befunde hoch oder mittel; zwei niedrige behoben (Namen an den Eintrag gebunden, Löschen bei kaputter Liste), einer als Restrisiko hingenommen (gleichzeitiges Hochladen im selben Eintrag aus zwei Tabs kann eine verwaiste Datei hinterlassen – Muster wie im übrigen Projekt, nur der Eigentümer betroffen), zwei optionale über dem Niveau nicht umgesetzt (Größengrenze des Anfragekörpers am Proxy; JSON-Prüfung auch ohne `Content-Length`).
- **Abgeleitete Regel:** keine

---

#### ADR-073: Karten der Welt – Zoom mit @panzoom/panzoom, Karten im Kopf der Welt, eigene Größengrenze (7.10)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: eigener Reiter „Karten“; bis 6.000 Pixel; Markierungen später als eigener Schritt; fertige Bibliothek statt Eigenbau; nach Erklärung der Kandidaten „Mit @panzoom/panzoom“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[ABHÄNGIGKEIT]` `[SICHERHEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.10 – Vorlage zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (Bildablage aus ADR-072 `[BELASTBAR]` wird genutzt)
- **Kategorie:** Externe Abhängigkeit (Kategorie 3), Datenmodell (Kategorie 4, Karten am Welt-Kopf), Sicherheit (Kategorie 6, höhere Grenze für Karten)
- **Kontext:** FR-035/UC-016; Karten brauchen Zoom (zwei Finger, Mausrad, Verschieben) und mehr Pixel als Bilder an Einträgen (2.000). Kandidaten aus der npm-Registry (abgerufen 2026-10-12), alle MIT: `@panzoom/panzoom` 4.6.2 (Linie 4 seit 2019, letzte Version 2026-04-02, ohne weitere Pakete, ca. 4 KB gzip); `react-zoom-pan-pinch` 4.1.1 (Linie 4 seit 2026-04-07, im September 2026 sechs Versionen in drei Tagen, ca. 27 KB gzip ungekürzt); `panzoom` (anvaka) 9.4.4 (2022 bis 2026 ohne Version, drei weitere Pakete).
- **Entscheidung:**
  - **Bibliothek:** `@panzoom/panzoom` 4.6.2 (Regel-001: neueste Unterversion der Linie 4.6 mit Fehlerkorrektur), angebunden in einer eigenen kleinen Komponente.
  - **Datenmodell:** Kopffeld `karten` in `world.md` – Liste aus `name` und `datei`; Dateien in `worlds/<welt>/karten/` mit Namen `karte-<zufall>.<endung>`, vom Server erzeugt; höchstens 20 Karten je Welt. (Korrektur beim Bau, 2026-10-12: eigener Ordner statt `bilder/`, damit ein Eintrag mit der Kennung „karte“ nie eine Karte als sein Bild führen kann.)
  - **Grenzen:** Karten bis 6.000 Pixel je Seite und 12 MB; Bilder an Einträgen unverändert 2.000 Pixel (Browser) bzw. 4.096 Pixel und 5 MB (Server). Der Browser zeichnet auch Karten vor dem Hochladen neu (Metadaten fallen weg); der Server prüft das Format am Dateikopf wie in 7.6. Prüfung durch eine getrennte Instanz vor dem Einspielen.
  - **Ansicht:** eigener Reiter „Karten“ der Welt.
  - **Markierungen** auf Karten mit Verweis auf Kanon-Einträge: eigener Schritt 7.14.
  - Verworfen: `react-zoom-pan-pinch` (größer, zuletzt unruhig, an React gebunden), `panzoom` (anvaka; kaum gepflegt, drei weitere Pakete), Eigenbau (Wahl des Eigentümers).
- **Vision-Frage, die entschied:** „Lieber ein kleines, ruhiges Werkzeug, das ich anschließe – oder ein bequemeres, das sich zuletzt oft geändert hat?“ → klein und ruhig.
- **Konfidenz zum Zeitpunkt:** hoch. Umkehrbarkeit billig (Bibliothek austauschbar ohne Datenänderung).
- **Konsequenzen:** Phase 7 wächst auf 14 Schritte (Schwelle mehr als 16); neue Abhängigkeit in `docs/project-context.md` Abschnitt 3. Befund beim Bau: Safari auf iPhone und iPad zeichnet nichts auf Zeichenflächen über 16,7 Mio. Pixel; der Browser verkleinert Karten deshalb zusätzlich auf höchstens 16 Mio. Pixel (6.000 × 2.666 bleibt, 6.000 × 4.000 wird ca. 4.898 × 3.265). Im Test wurde `@panzoom/panzoom` über seinen ES-Eintrag geladen (das Paket meldet `"type": "module"`, sein `main` ist eine UMD-Datei ohne Export unter Node) – Umleitung im Test-Teil von `vite.config.ts`. Eigentümer zur Pixelgrenze (2026-10-12): „So passt es, auf jedem Gerät.“ Unabhängige Prüfung durch getrennte Instanz (Sonnet, 2026-10-12): keine Befunde hoch oder mittel; behoben: Steuer- und Richtungszeichen im Kartennamen werden abgelehnt (Befund 3); hingenommen (wie bei Welten- und Eintragsköpfen): ein von Hand zerstörter `karten:`-Kopf sperrt die Weltenliste (Befund 1), verwaiste Datei, wenn das Löschen der Datei nach dem Kopf scheitert (Befund 2); optional, nicht umgesetzt: Größengrenze des Anfragekörpers am Proxy (vorbestehend), Gesamtgrenze für Speicher, Neukodierung mit geringerer Qualität, falls eine Karte nach dem Neuzeichnen über 12 MB liegt (dann 422 mit Hinweis).
- **Abgeleitete Regel:** keine

---

#### ADR-074: Bilder einmal von der KI beschreiben lassen (7.13)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: „Einmal beschreiben“; Figuren → Aussehen; Bauweise „Freigeben“; Karten-Text „In die Weltbeschreibung“; Mitschicken beim Schreiben „Eigener Schritt 7.15“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.13 – Vorlage zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (Erweiterung bestehender Schnittstellen; `ai_gateway` bleibt `[BELASTBAR]`)
- **Kategorie:** Architektur (Kategorie 1: Nachrichten an die KI können ein Bild enthalten; neuer Ablauf in `api`), API (Kategorie 5, additiv: neue Routen)
- **Kontext:** FR-035; Bilder bei jeder Anfrage mitzuschicken würde die Kosten treiben (Eigentümer). Die KI soll Karten und Figuren trotzdem kennen.
- **Entscheidung:**
  - `ai_gateway`: `Message` erhält optional Bildteile (Format und Bytes); der OpenRouter-Adapter sendet sie als Bildteil der Nachricht (Daten-URL). Nur der neue Ablauf setzt sie; Schreiben, Kurzfassungen und Weltenbauer bleiben reiner Text.
  - Neuer Ablauf „Bild beschreiben“ in `api` (wie der Weltenbauer): ein Bild eines Eintrags oder eine Karte geht einmal an ein Modell, das Bilder liest; die Antwort erscheint fortlaufend mit Kosten; der Eigentümer ändert, übernimmt oder verwirft. Gespeichert wird nur auf seine Übernahme.
  - Anweisung nach Art: Figur und andere Einträge → Abschnitt „Aussehen“ im Eintrag (nur Sichtbares, nichts erfinden); Karte → Abschnitt „Geografie – Name der Karte“ am Ende der Weltbeschreibung.
  - Modellwahl: nur Modelle, deren Eingaben laut Katalog Bilder umfassen. Verbrauch als eigene Art `bildbeschreibung`.
  - Bilder direkt beim Schreiben mitschicken (je Anfrage auf Knopfdruck): eigener Schritt 7.15.
  - Verworfen: Bilder bei jeder Anfrage mitschicken (Kosten); Beschreibung ohne Prüfung direkt speichern (Kanon bleibt in der Hand des Autors).
- **Vision-Frage, die entschied:** „Soll die KI dein Bild jedes Mal neu ansehen – oder einmal, und danach weiß sie es aus deinem Text?“ → einmal.
- **Konfidenz zum Zeitpunkt:** hoch für die Bauweise; mittel für Filter und Kosten der Bildmodelle (echte Probe in einer Cloud-Sitzung oder nach dem Einspielen, weil der Schlüssel lokal nicht gilt). Umkehrbarkeit billig.
- **Konsequenzen:** Phase 7 wächst auf 15 Schritte (Schwelle mehr als 16). Unabhängige Prüfung durch getrennte Instanz (Sonnet, 2026-10-12; vorsorglich, weil Fotos echter Menschen an den Anbieter gehen können): keine Befunde hoch oder mittel; Bilder nur im neuen Ablauf, Modellprüfung schließt bei fehlendem Katalog ab, Ausgabe nur als Text. Behoben: Übernahme lädt Eintrag bzw. Welt vorher neu (Änderungen aus einem zweiten Fenster gehen nicht verloren). Hingenommen: Schätzung im `start`-Ereignis zählt das Bild nicht (die Oberfläche zeigt sie nicht an); abgebrochene Anfragen ohne gemeldete Kosten (Muster wie beim Weltenbauer, Ausgabengrenze am Schlüssel). Optional, nicht umgesetzt: Ratenbegrenzung, Hinweis zu Fotos echter Menschen vor dem Knopf.
- **Abgeleitete Regel:** keine

---

#### ADR-075: Titelbild je Geschichte, auch als Umschlag im E-Book (7.11)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: „Nur Titelbild“, „Hochladen“, „In der Geschichte“; Vorlage „Freigeben“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SICHERHEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.11 – Vorlage zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (Bildablage aus ADR-072 wird genutzt)
- **Kategorie:** Datenmodell (Kategorie 4, Kopffeld der Geschichte), Sicherheit (Kategorie 6, Hochladen), Ausgabeformat (Kategorie 5, additiv: E-Book mit Umschlag)
- **Kontext:** FR-035; 7.4 erzeugt E-Books ohne Umschlag. WebP ist erst seit EPUB 3.3 Kernformat; ältere Reader zeigen es nicht.
- **Entscheidung:**
  - Kopffeld `titelbild` in `story.md`; Datei `stories/<geschichte>/titelbild-<zufall>.<endung>` im Ordner der Geschichte, vom Server benannt; ein Titelbild je Geschichte, ein neues ersetzt das alte (alte Datei wird gelöscht).
  - Hochladen wie bei Bildern an Einträgen (Format am Dateikopf, 5 MB, 4.096 Pixel; der Browser zeichnet neu auf höchstens 2.000 Pixel), aber als JPEG, damit alle Reader es zeigen.
  - E-Book: Bild als `cover-image` (EPUB 3) und `meta name="cover"` (ältere Reader), eigene Umschlagseite vor der Titelseite; ohne Titelbild unverändert.
  - Anzeige und Ändern im Reiter „Geschichte“ der Leiste.
  - Bilder im Manuskript: nicht in 7.11, Wunsch V.23 mit Landeplatz 7.8.
- **Vision-Frage, die entschied:** „Soll dein E-Book im Reader mit deinem Umschlag erscheinen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch. Umkehrbarkeit billig.
- **Konsequenzen:** Prüfung durch eine getrennte Instanz vor dem Einspielen. Ergebnis (Sonnet, 2026-10-12): keine Befunde hoch oder mittel; behoben: fehlt die Titelbild-Datei, entsteht das E-Book ohne Umschlag statt eines Fehlers; optional, nicht umgesetzt: Sperre gegen gleichzeitiges Hochladen, Umgang mit scheiterndem Löschen der alten Datei (Muster wie bei Bildern und Karten).
- **Abgeleitete Regel:** keine

---

#### ADR-076: Bilder erzeugen vorerst über OpenRouter; weitere Bildanbieter später (7.12)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer („wir bleiben vorerst bei OpenRouter, weitere Anbieter in einer späteren Phase … für den Anfang in Ordnung, später mehr Diversität“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[ABHÄNGIGKEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.12 – Erkundung vor der Vorlage)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Dienste (Kategorie 3) – bewusst kein neuer Dienst
- **Kontext:** Vorschlag des Eigentümers, fal.ai einzubinden; Erkundung `docs/research/bildanbieter.md` mit fal.ai, Replicate und Runware (Modelle, Filter-Schalter, Kosten, Bedingungen, Daten). Vorgabe des Eigentümers: pornografische Inhalte sind nicht geplant – die Filterfrage betrifft Fehlalarme bei düsteren Motiven.
- **Entscheidung:**
  - 7.12 nutzt OpenRouter (vorhandener Schlüssel, Ausgabengrenze, eine Rechnung); die Software ist darauf ausgelegt.
  - Weitere Bildanbieter (Runware, Replicate, fal.ai) als Wunsch V.24 mit Landeplatz 7.8; 7.12 hält den Anbieter austauschbar (Adapter wie bei den Textmodellen, FR-025), damit ein Wechsel keinen Umbau braucht.
  - Erkenntnisse der Erkundung bleiben in `docs/research/bildanbieter.md` für die spätere Phase: Runware (England, Rechenzentren u. a. in Deutschland, keine Langzeitspeicherung, kein Gore-Verbot für Erwachsene, kostenlose Probe) vorne; Replicate solide (feste Preise, Folter-/Verstümmelungsmotive verboten); fal.ai (Abschalten der Prüfung meist nur mit Freischaltung).
  - Verworfen für jetzt: sofortige Anbindung eines zweiten Anbieters (weiteres Konto, Schlüssel, Regeln; erst nach Erfahrungen mit OpenRouter).
- **Vision-Frage, die entschied:** „Lieber erst mit dem vorhandenen Anbieter Erfahrungen sammeln – oder gleich einen zweiten Dienst einbinden?“ → erst vorhandener Anbieter.
- **Konfidenz zum Zeitpunkt:** hoch für die Bauweise; mittel für die Filter der OpenRouter-Bildmodelle (echte Probe in 7.12). Umkehrbarkeit billig.
- **Konsequenzen:** 7.12 braucht beim Bau noch eine eigene Vorlage (Modelle, Schnittstelle, Kosten, Mockup).
- **Abgeleitete Regel:** keine

---

#### ADR-077: Bilder von der KI erzeugen über OpenRouter – Vorschau, Übernahme über den Upload-Weg, Filter fest im Code (7.12)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Auswahlfragen: Filter „Fest im Code“; Bauweise „Freigeben“; Standardmodell „FLUX.2 Pro“; Filterwert „Stufe 5“; Vorlage „Aus dem Kanon“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[SICHERHEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.12 – Vorlage zu Beginn vorgesehen)
- **Reifegrad-Wirkung:** keine (neue Fähigkeit in `ai_gateway`, Bildablage aus ADR-072 unverändert)
- **Kategorie:** Architektur (Kategorie 1: Bilderzeugung als eigener Anbieter-Baustein in `ai_gateway`), API (Kategorie 5, additiv), Sicherheit (Kategorie 6: Bilder aus fremder Quelle, Filterwert)
- **Kontext:** ADR-076 (vorerst OpenRouter). OpenRouter bietet `POST /api/v1/images` (Modell, Prompt, Seitenverhältnis, Auflösung; Antwort Base64 mit `media_type` und Kosten; „ganz oder gar nicht“, Fehlschläge kosten nichts) und `GET /api/v1/images/models` (59 Modelle, Preise je Endpunkt, durchreichbare Parameter wie `safety_tolerance` bei FLUX, `moderation` bei GPT Image). Vorgabe des Eigentümers: keine pornografischen Inhalte.
- **Entscheidung:**
  - `ai_gateway`: eigener Baustein „Bildanbieter“ (Schnittstelle plus OpenRouter-Adapter), getrennt vom Text-Anbieter, damit weitere Anbieter (V.24) dazukommen können; Bildmodell-Katalog aus `/api/v1/images/models` ohne Vektor-Modelle.
  - Ablauf: Prompt vorausgefüllt aus dem Kanon (Figur: Abschnitt „Aussehen“, sonst Anfang des Eintrags; Karte: Weltbeschreibung; Titelbild: Titel und Zusammenfassung), änderbar; Format und Modell wählbar, Preis vorher; „Erzeugen“ liefert eine Vorschau mit echten Kosten, nichts wird gespeichert.
  - Übernahme über den bestehenden Upload-Weg (Browser verkleinert, Server prüft, ADR-072/073/075); der Server prüft jedes gelieferte Bild am Dateikopf und lehnt SVG ab, bevor er es zeigt.
  - Filter fest im Code: FLUX `safety_tolerance` 5 (FLUX.3: Höchstwert 4), GPT Image `moderation: low`; übrige Modelle ohne Schalter. Änderung nur per Code und ADR.
  - Standardmodell FLUX.2 Pro (ca. 0,03 $ je Megapixel). Verbrauch als Art `bilderzeugung`.
  - Verworfen: Filter als Einstellung oder je Bild (mehr Oberfläche, Schutzniveau nur per ADR); Speichern auf dem Server ohne Browser-Verkleinerung (doppelte Prüfwege).
- **Vision-Frage, die entschied:** „Soll das Skriptorium Bilder für deine Figuren, Karten und Umschläge auch selbst erzeugen können – mit Vorschau, bevor etwas gespeichert wird?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für die Bauweise; mittel für Filter und Kosten (echte Probe nach dem Einspielen oder in einer Cloud-Sitzung). Umkehrbarkeit billig.
- **Konsequenzen:** Prüfung durch eine getrennte Instanz vor dem Einspielen. Ergebnis (Sonnet, 2026-10-12): keine Befunde hoch oder mittel. Behoben: Kosten nur, wenn endlich und nicht negativ (NaN brach sonst die Antwort); Modellkennungen aus dem Katalog nur nach festem Muster in Adressen; Bildbeschreibung aus Leerzeichen abgelehnt; FLUX.3-Erkennung robuster. Optional, nicht umgesetzt: Größengrenze schon beim Laden der Antwort (OpenRouter vertrauenswürdig, Speichergrenze des Containers), Kennzeichnung unklarer Kosten bei Zeitüberschreitung, Begrenzung paralleler Aufrufe und Gesamtzeit (Ausgabengrenze am Schlüssel).
- **Abgeleitete Regel:** keine

---

#### ADR-078: Fester Abschnitt „Aussehen“ bei Figuren; Aussehen aus dem Eintrag herauslösen (7.16)

- **Datum:** 2026-10-12
- **Entscheider:** Eigentümer (Befund nach dem Einspielen: Bildbeschreibung enthielt Verhalten und Charakter; Frage „Eigentlich müsste bei Figuren der Kanon mit Bezug auf äußere Merkmale getrennt dargestellt werden – oder bin ich auf dem Holzweg?“; Auswahl „Ja, als Abschnitt“, „Knopf ✨ Aussehen herauslösen“, „Jetzt, als neuer Schritt 7.16“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7; neuer Schritt 7.16 auf ausdrücklichen Wunsch des Eigentümers)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenmodell (Kategorie 4: Konvention eines Abschnitts im Text von Figuren), Architektur (Kategorie 1: neuer kleiner Ablauf „Aussehen herauslösen“ in `api`; Anweisung des Weltenbauers geändert)
- **Kontext:** 7.12 belegt die Bildbeschreibung aus „Aussehen“ (Abschnitt oder Zeile) vor, sonst aus dem Anfang des Eintrags – bei Figuren ohne Kennzeichnung mit Wesen, Verhalten und Beziehungen.
- **Entscheidung:**
  - Figuren führen ihr Äußeres im Abschnitt „Aussehen“ ihres Textes (Markdown bleibt lesbar; die KI liest ihn beim Schreiben wie bisher mit). Kein eigenes Kopffeld.
  - Neue Figuren ohne Text bekommen die Vorlage „## Aussehen“ (wie Gegenstände ihre drei Abschnitte, FR-003).
  - Der Weltenbauer schreibt Figuren mit `### Aussehen` eine Ebene unter dem Namen; der Markdown-Import hängt einen „Aussehen“-Abschnitt neben einer Figur an diese an (Regel 5 wie bei Zweck, Verwendung, Auswirkung).
  - Bestehende Figuren: „✨ Aussehen herauslösen“ – ein Textmodell liest den Eintrag einmal und schlägt nur das Sichtbare vor (nichts erfinden; ohne Angaben „kein Aussehen“); der Eigentümer prüft und übernimmt als Abschnitt; der übrige Text bleibt. Verbrauch als Art `aussehen`.
  - Bilderzeugung bei Figuren: Vorbelegung nur aus „Aussehen“ (Abschnitt oder Zeile); fehlt es, nur der Name mit Hinweis.
  - Verworfen: eigenes Kopffeld (mehr Umbau, Text nicht mehr an einem Ort); reiner Wortfilter ohne Struktur (unzuverlässig bei Fließtext).
- **Vision-Frage, die entschied:** „Soll das Äußere deiner Figuren an einer festen Stelle stehen, damit Bilder, Beschreibungen und du selbst es sofort finden?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch. Umkehrbarkeit billig (nur Konvention und ein zusätzlicher Ablauf).
- **Konsequenzen:** Phase 7 hat 16 Schritte (Wucherungs-Schwelle: mehr als 16) – weitere neue Schritte nur nach Neuplanung oder als V-Schritt. Die Anweisung des Weltenbauers ändert sich; die Anfragen beim Schreiben bleiben unverändert.
- **Abgeleitete Regel:** keine

---

#### ADR-079: Markierungen auf Karten – an der Karte gespeichert, Setzen im Modus „Markieren“, nur Punkte (7.14)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfragen: „An der Karte“, „Knopf ‚Markieren‘“, „Nur Punkt“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 7, Schritt 7.14 – Vorlage zu Beginn vorgesehen, ADR-073)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenmodell (Kategorie 4: Markierungen je Karte im Kopf von `world.md`)
- **Kontext:** FR-035; 7.10 speichert Karten als Liste aus `name` und `datei` im Kopf von `world.md` (ADR-073). Kanon-Einträge behalten beim Umbenennen ihre Kennung; jeder Eintrag hat eine eigene Adresse in der Oberfläche.
- **Entscheidung:**
  - **Ablage (Option A):** Jede Karte im Kopf von `world.md` bekommt optional `marken` – Liste aus `eintrag` (Kennung des Kanon-Eintrags) sowie `x` und `y` als Anteil von Breite und Höhe der Karte (0 bis 1, damit Verkleinern die Lage nicht verschiebt). Jeder Eintrag höchstens einmal je Karte, höchstens 200 Markierungen je Karte; jede Kategorie ist erlaubt.
  - **Setzen:** Knopf „Markieren“ in der großen Ansicht; dann setzt ein Tipp auf die Karte einen Punkt und fragt nach dem Eintrag (Suchliste). Verschieben und Entfernen nur in diesem Modus – außerhalb führt ein Tipp beim Zoomen nie zu einem neuen Punkt.
  - **Anzeige:** nur Punkte; der erste Tipp zeigt den Namen, der zweite öffnet den Eintrag.
  - **Löschen:** Wird ein Eintrag gelöscht, verschwinden seine Markierungen auf allen Karten der Welt. Verweist eine Markierung auf einen Eintrag, der nicht mehr existiert (Datei von Hand gelöscht), wird sie nicht gezeigt.
  - **KI:** Markierungen gehen nicht an die KI; die Anfragen beim Schreiben bleiben byte-gleich.
  - Verworfen: Option B, Lage am Eintrag (`auf_karte`) – die Karte müsste alle Einträge der Welt lesen, Entfernen einer Karte viele Dateien ändern (Heuristik 1.2, Kohäsion); Setzen durch langes Drücken (am Handy leicht mit Zoomen und Verschieben zu verwechseln); Punkt mit dauerhaft sichtbarem Namen (Wahl des Eigentümers: ruhigere Karte).
- **Vision-Frage, die entschied:** „Gehört der Punkt eher zur Karte (‚was ist hier eingezeichnet‘) oder zum Ort (‚wo liege ich‘)?“ → zur Karte.
- **Konfidenz zum Zeitpunkt:** hoch – das Muster aus 7.10 trägt, Kennungen sind stabil. Umkehrbarkeit billig (wenige Markierungen, Umzug wäre ein kleines einmaliges Skript).
- **Konsequenzen:** Im Eintrag selbst ist nicht zu sehen, auf welcher Karte er liegt – nachrüstbar als Anzeige ohne Datenänderung. `delete_entry` in `canon` passt zusätzlich `world.md` an (innerhalb des Moduls).
- **Abgeleitete Regel:** keine

---

#### ADR-080: Pflichtfrage nach Phase 7 – gezielt umbauen, dann weiterbauen

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfrage: „Gezielt umbauen“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 7 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (Umbau innerhalb der Module, Grenzen und Schnittstellen unverändert)
- **Kategorie:** Architektur (Pflichtfrage nach `CLAUDE.md` Abschnitt 12); Build-Pipeline (Coverage-Schwellen, Kategorie 7)
- **Kontext:** Pflichtfrage in 7.8. Bewertung durch eine getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend; unverändert in `docs/research/bewertung-phase-7.md`): alle fünf Umbau-Befunde aus Phase 6 behoben (`builder.py` 866 → 266, `manuscript/service.py` 868 → 375, `Canon.tsx` 468 → 211, `api.ts` → 13 Dateien); Modulgrenzen ohne Zyklen, 0 Platzhalter, Reaktiv-Quote 0/10; pytest 734 (98,88 %), vitest 273 (Zeilen 94,45 %, Zweige 89,79 %). Neue Befunde mittel: `CanonService` 878 Zeilen mit Welten, Karten, Einträgen, Bildern, Import (1); `WorldMaps.tsx` 716 Zeilen, `MapViewer` mit 18 Hooks (2); Abdeckung gesunken, Schwellen 80/70 fangen das nicht ab (3); D.18 B1–B6 im Code (4, 5). Niedrig u. a.: `api` nutzt `storage` für Fehlertypen und `inspect_image` ohne ADR (6), Reifegrad-Tabelle veraltet (7). Empfehlung: gezielt umbauen. Stellungnahme der bauenden KI: Zustimmung zu (i)–(iv); Befund 6 im Umbau hinter `canon`/`manuscript` legen statt die Karte zu erweitern; `spikes/` kein eigener Schritt; Zählung auf dem Server (0 doppelte Abschnitte) stützt „vor weiteren Bildfunktionen“, nicht „sofort“.
- **Entscheidung:** A – Phase 8 beginnt mit **8.1** (Kanon-Dienst nach Verantwortung gliedern, Befund 6 auflösen, Reifegrad-Tabelle nachziehen), **8.2** (Kartenansicht in Hooks und Teilkomponenten) und **8.3** (fehlende Tests nachholen; danach `fail_under` und die vitest-Schwellen auf den erreichten Stand anheben – sie werden später nur noch angehoben, nie gesenkt). Verhalten unverändert. Verworfen: B (weiterbauen ohne Umbau – V.25 und V.26 setzen genau am Kanon-Dienst an), C (neu aufsetzen – ohne Beleg).
- **Vision-Frage, die entschied:** „Sind dir zwei Sessions ohne sichtbare Neuerung recht, damit Verweise und wandernde Figuren auf festem Grund stehen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – gemessen; derselbe Umbau-Typ hat nach Phase 6 alle fünf Befunde behoben. Umkehrbarkeit billig.
- **Konsequenzen:** Phase 8 (ADR-081). Lässt sich Befund 6 nicht ohne Schnittstellenänderung auflösen, folgt ein `[REAKTIV]`-ADR. `spikes/` bleibt im Git (nur vermerkt).
- **Abgeleitete Regel:** keine

---

#### ADR-081: Planung von Phase 8 – Fundament, Datentrennung, Weltenbauer und Kanon-Verknüpfung

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfragen in 7.8: Weltenbauer V.27/V.22, Zeitlinie V.28, Verweise V.25, wandernde Figuren V.26 in Phase 8; aus Bilder und Veröffentlichung „nichts davon“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 7 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Planung (neue Phase ist Replanning, `CLAUDE.md` Abschnitt 4)
- **Kontext:** 7.8 hatte 7.15 und V.20–V.32 in eine Phase zu überführen oder zu verwerfen. Vision-Abgleich bestanden: alle Muss-Anforderungen erledigt, FR-035 erledigt, keine verwaisten Elemente. V.29–V.32 beheben Befunde aus D.18, die bereits im Code stecken.
- **Entscheidung:** Phase 8 „Fundament, Datentrennung, Weltenbauer und Kanon-Verknüpfung“ (UMSETZUNG), 13 Schritte: 8.1–8.3 Umbau (ADR-080); 8.4 Übernahme ersetzt Abschnitte, Vorlage „Aussehen“ (V.29); 8.5 Bildvorlagen aus „Aussehen“ bzw. der Geografie der Karte (V.31); 8.6 Kapitel-Kurzfassung nur mit dem Stand davor (V.30); 8.7 Regeln und Zeitlinie an den Weltenbauer? (V.32); 8.8 Weltenbauer behält das Gespräch (V.27); 8.9 Weltenbauer aus dem Manuskript (V.22); 8.10 Zeitlinie mit Jahr, Datum und Uhrzeit (V.28); 8.11 Verweise zwischen Kanon-Einträgen (V.25); 8.12 wandernde Figuren – nur Erkundung (V.26); 8.13 Planung der nächsten Ausbaustufe (Landeplatz von 7.15, V.20, V.21, V.23, V.24 und der Umsetzung von V.26). Reihenfolge: Umbau, Datentrennung, Weltenbauer, Zeitlinie, Verweise, Erkundung, Planung. Wucherungs-Schwelle Default (mehr als 26); neue Wünsche werden V-Schritte mit Landeplatz 8.13.
- **Vision-Frage, die entschied:** „Welche Themen sind dir im Schreiballtag am wichtigsten?“ → Weltenbauer, Zeitlinie, Verweise, wandernde Figuren; Bilder und Veröffentlichung später.
- **Konfidenz zum Zeitpunkt:** mittel – 8.11 und 8.12 berühren Kontext-Zusammenstellung und Datenmodell und brauchen eigene Vorlagen; 8.12 kann eine größere Datenmodell-Entscheidung ergeben. Umkehrbarkeit billig (Planung).
- **Konsequenzen:** V.22, V.25, V.27–V.32 haben Schritte in Phase 8; 7.15, V.20, V.21, V.23, V.24 bleiben verschoben → 8.13.
- **Abgeleitete Regel:** keine

---

#### ADR-082: Beziehung api → storage auch für Bildprüfung und Größengrenzen (8.1)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfrage: „A: In der Karte festhalten“)
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.1 – Befund 6 der Bewertung nach Phase 7)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Architektur (Kategorie 1: Beziehung zwischen Modulen)
- **Kontext:** Die Modul-Karte (`docs/architecture.md` Abschnitt 2) erlaubt `api` → `storage` nur für Zugangsdaten, Verbrauch und Modell-Favoriten unter `system/`. Seit 7.6 (ADR-072) nutzt `api` die Größengrenzen `MAX_IMAGE_BYTES`/`MAX_MAP_BYTES` für die Längengrenze der Upload-Körper (`canon_routes.py`, `manuscript_routes.py`), seit 7.12 (ADR-077) `inspect_image` zur Prüfung des vom Bildmodell gelieferten Bildes, bevor es als Vorschau zurückgeht (`image_routes.py`). Beides entstand ohne Vorlage. Die gemeinsamen Fehlertypen (`InvalidInput`, `NotFound`) sind dagegen seit 2.2 Teil des Vertrags (Abschnitt 4, „Fehler (gemeinsam)“) – kein Befund.
- **Entscheidung:** A – die Beziehung wird in der Karte festgehalten: `api` nutzt `storage` zusätzlich für die Bildprüfung (`inspect_image`, ohne Schreibzugriff) und die Größengrenzen. Verworfen: B – Prüfung erzeugter Bilder ins `ai_gateway` verlegen; `ai_gateway` darf `storage` nicht kennen, also ca. 40 Zeilen doppelter Prüfcode, der auseinanderlaufen kann (Heuristik 1.2: eine zustandslose Prüffunktion ist kein falscher Schnitt).
- **Vision-Frage, die entschied:** „Lieber die bestehende Abkürzung offiziell machen oder doppelten Prüfcode in Kauf nehmen?“ → offiziell machen.
- **Konfidenz zum Zeitpunkt:** hoch – reine Prüffunktion und Konstanten, keine Schreibwege. Umkehrbarkeit billig.
- **Konsequenzen:** Karte und Leitregeln in Abschnitt 2 angepasst. `[REAKTIV]`: in Phase 7 ungeplant entstanden, Reaktiv-Quote 1/10.
- **Abgeleitete Regel:** keine

---

#### ADR-083: Übernehmen ersetzt Abschnitte statt sie zu verdoppeln; Vorlage „Aussehen“ und „Wesen und Geschichte“ (8.4)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfragen mit Mockup: „Rückfrage“, „Aussehen + Wesen und Geschichte“, „Nachfragen“, „Ja, mitziehen“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.4 – Vorlage zu Beginn vorgesehen, ADR-081)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenmodell (Kategorie 4: Konvention der Abschnitte aus ADR-078, Vorlage neuer Figuren)
- **Kontext:** D.18 (B1–B3, B6): „Übernehmen als ‚Aussehen‘“, „Aussehen herauslösen“ und „In die Weltbeschreibung übernehmen“ hängen immer einen neuen Abschnitt an; die Vorlage `## Aussehen` als einzige Überschrift lässt freien Text unter „Aussehen“ fallen; die Vorbelegung nimmt den ersten Abschnitt, auch wenn er leer ist, und schneidet an jeder Überschrift ab. Zählung auf dem Server 2026-10-13: 0 doppelte Abschnitte – Bauart-Risiko, noch kein Schaden.
- **Entscheidung:**
  - **Übernehmen:** Gibt es den Abschnitt gleichen Namens schon und ist er leer, wird er gefüllt; steht dort Text, fragt die Oberfläche „Ersetzen / Darunter ergänzen / Abbrechen“ und zeigt den bisherigen Text. Ergebnis immer genau ein Abschnitt. Ein Abschnitt reicht bis zur nächsten Überschrift gleicher oder höherer Ebene.
  - **Vorlage neuer Figuren:** `## Aussehen` und darunter `## Wesen und Geschichte` – freier Text landet unten.
  - **Karten:** Beim Entfernen einer Karte wird gefragt, ob ihr Abschnitt „Geografie – Name“ aus der Weltbeschreibung mit entfernt wird; beim Umbenennen wird die Überschrift mitgezogen.
  - **Ohne Rückfrage (Fehlerbehebung):** Vorbelegung für „Bild erzeugen“ überspringt leere Abschnitte und endet erst an gleicher oder höherer Ebene; der Server lehnt „Aussehen herauslösen“ für andere Kategorien als `figur` ab.
  - Verworfen: immer ersetzen (Text des Autors ginge ungefragt verloren); immer ergänzen (Widersprüche blieben stehen); Vorlage unverändert oder ganz ohne Vorlage (Ursache von B2 bliebe bzw. der Hinweis auf „Aussehen“ ginge verloren).
- **Vision-Frage, die entschied:** „Darf das Skriptorium deinen Text beim Übernehmen ungefragt ersetzen?“ → nein, nachfragen.
- **Konfidenz zum Zeitpunkt:** hoch – kleine, klar umrissene Eingriffe. Umkehrbarkeit billig (Bedienung; Vorlage betrifft nur neue Figuren).
- **Konsequenzen:** Bestehende Figuren mit der alten Vorlage bleiben unverändert; ihr leerer Abschnitt wird beim nächsten Übernehmen gefüllt. Der Weltenbauer und der Import (ADR-078) sind nicht betroffen.
- **Abgeleitete Regel:** keine

---

#### ADR-084: Vorbelegung „Bild erzeugen“ aus „Aussehen“, der Geografie der Karte bzw. Genre und Atmosphäre (8.5)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfragen mit Mockup: „‚Aussehen‘, sonst Textanfang“, „Geografie dieser Karte, sonst Titel“, „Titel + Genre + Atmosphäre“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[UI]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.5 – Vorlage zu Beginn vorgesehen, ADR-081)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Bedienung (ändert die Vorbelegung aus ADR-077; kein Datenmodell, keine Schnittstelle)
- **Kontext:** D.18 B5: Die Vorbelegung nahm bei Orten, Gegenständen und Karten den Anfang des ganzen Textes bzw. der ganzen Weltbeschreibung – Geschichte, Namen, Regeln und ggf. die Geografie einer anderen Karte statt des Sichtbaren; beim Titelbild die ganze Gesamtzusammenfassung.
- **Entscheidung:**
  - **Orte, Gegenstände und übrige Einträge:** Abschnitt „Aussehen“, wenn er Text hat; sonst wie bisher der Anfang des Textes. Figuren unverändert (nur „Aussehen“, sonst der Name).
  - **Karten:** nur der Abschnitt „Geografie – Name der Karte“; ohne ihn nur „Landkarte von …“ – nie die übrige Weltbeschreibung.
  - **Titelbild:** Titel, Genres und Atmosphäre aus der Schreibweise der Geschichte – ohne Handlung. Verworfen: Gesamtzusammenfassung wie bisher (Empfehlung der KI, vom Eigentümer nicht gewählt).
- **Vision-Frage, die entschied:** „Was soll im Textfeld stehen, wenn du ein Bild erzeugst?“ → das Sichtbare; beim Titelbild Genre und Stimmung statt Handlung.
- **Konfidenz zum Zeitpunkt:** hoch – nur die Vorbelegung; der Autor ändert sie vor dem Erzeugen. Umkehrbarkeit billig.
- **Konsequenzen:** Genres wie „Dark Erotic“ oder „CNC“ stehen wörtlich in der Vorbelegung des Titelbilds; der Filter der Bildmodelle bleibt fest im Code (ADR-077), der Autor sieht und ändert den Text vor dem Erzeugen.
- **Abgeleitete Regel:** keine

---

#### ADR-085: Kapitel-Kurzfassung nur mit den Kurzfassungen der Kapitel davor (8.6)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfrage: „A: Kurzfassungen davor“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.6 – Vorlage zu Beginn vorgesehen, ADR-081)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Architektur (Kategorie 1: Kontext-Zusammenstellung der Kurzfassungs-Anfrage)
- **Kontext:** D.18 B4: Die Anfrage für die Kurzfassung eines Kapitels bekam die ganze Gesamtzusammenfassung unter „Handlungsstand vor diesem Kapitel“ – beim Neu-Erzeugen eines früheren Kapitels einschließlich späterer Kapitel.
- **Entscheidung:** A – statt der Gesamtzusammenfassung gehen die Kurzfassungen der Kapitel **vor** diesem Kapitel mit (je „## Kapitel N: Titel“). Der Kapiteltext hat Vorrang; die Kurzfassungen füllen den verbleibenden Platz, bei Platzmangel fallen die ältesten zuerst weg. Die Längengrenze eines Kapitels (`chapter_summary_room`, FR-033) hängt damit nicht mehr von der übrigen Geschichte ab. Die Gesamtzusammenfassungs-Anfrage bleibt unverändert. Verworfen: B – ehrliche Überschrift mit Anweisung (die KI sähe die Zukunft weiter); C – A nur für frühere Kapitel (zwei Wege, mehr Testfälle; Heuristik 1.2).
- **Vision-Frage, die entschied:** „Soll die Kurzfassung eines Kapitels nur wissen, was bis dahin geschah?“ → ja.
- **Konfidenz zum Zeitpunkt:** mittel – die Anfrage jeder Kurzfassung ändert sich; die Wirkung zeigt sich erst an echten Kurzfassungen. Umkehrbarkeit billig (gespeicherte Kurzfassungen bleiben). Die Anfrage beim Weiterschreiben ist nicht betroffen (keine Probe nach Regel-002 nötig).
- **Konsequenzen:** Bei sehr langen Romanen (Richtwert über 40 Kapitel) fehlen die frühesten Kurzfassungen in dieser Anfrage; Namen und Stand kommen dann aus den jüngeren Kurzfassungen und dem Kapiteltext.
- **Abgeleitete Regel:** keine

---

#### ADR-086: Weltenbauer bekommt Regeln und Zeitlinie im Wortlaut (8.7)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfrage: „A: Immer im Wortlaut“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.7 – Vorlage mit gemessenen Kosten vorgesehen, ADR-081)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Architektur (Kategorie 1: Kontext-Zusammenstellung des Weltenbauers)
- **Kontext:** D.18 Nebenbefund: Der Weltenbauer soll „nie dem vorhandenen Kanon widersprechen“, bekam Regeln und Zeitlinie aber nur als Namen (`context/worldbuilder.py`); beim Schreiben gehen sie immer vollständig mit (ADR-062). Gemessen an den fünf Welten des Eigentümers (2026-10-13, nur Dateigrößen): Regeln und Zeitlinie zusammen ca. 400–2.100 Token je Welt; bei grok-4.6 (2 $ je 1 Mio. Eingabe-Token laut OpenRouter) höchstens ca. 0,4 Cent mehr je Antwort, ca. 8 Cent je Gespräch mit 20 Antworten.
- **Entscheidung:** A – Regeln und Zeitlinie gehen im Weltenbauer immer im Wortlaut mit, nach der Namensliste und vor den per `@` genannten Einträgen; ein per `@` genannter Regel- oder Zeitlinien-Eintrag wird nicht doppelt geschickt. Verworfen: B – nur Namen, Wortlaut per `@` (Autor müsste selbst daran denken); C – Wortlaut bis ca. 3.000 Token (heute gleichwertig zu A, zusätzlicher Sonderweg).
- **Vision-Frage, die entschied:** „Soll der Weltenbauer die Regeln deiner Welt immer kennen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – gemessen; Kosten im Kostenrahmen vernachlässigbar. Umkehrbarkeit billig.
- **Konsequenzen:** Bei sehr großen Regelwerken bleibt weniger Platz für ältere Gesprächsrunden (die neueste Runde geht immer mit, ältere fallen zuerst weg – unverändert).
- **Abgeleitete Regel:** keine

---

#### ADR-087: Weltenbauer aus dem Manuskript – Fundstellen im Weltenbauer-Gespräch (8.9)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfragen mit Mockup: „Im Weltenbauer“, „Alle Geschichten, wählbar“, „Erste, letzte, verteilt“, „Ganzes Gespräch, abwählbar“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.9 – Vorlage zu Beginn vorgesehen, ADR-081)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Architektur (Kategorie 1: neuer Ablauf in der Kontext-Zusammenstellung des Weltenbauers); API (Kategorie 5: additive Erweiterung)
- **Kontext:** V.22 / Vision 9 („manuelle Kanon-Pflege“): Figuren und Gegenstände bauen sich im Manuskript über viele Seiten auf, ohne dass ein Kanon-Eintrag entsteht. Der Weltenbauer (ADR-064) und die Übernahme im Fenster (8.8) sind vorhanden.
- **Entscheidung:**
  - **Start im Weltenbauer:** Bereich „📖 Aus dem Manuskript“ mit Name und Umfang (alle Geschichten der Welt, voreingestellt, oder eine Geschichte). „Fundstellen holen“ zeigt Anzahl der Stellen, Geschichten, Kapitel, die mitgegebenen Stellen und die geschätzten Token bzw. Kosten je Antwort.
  - **Suche (Server, `context` liest `manuscript` und `canon` – vorhandene Beziehungen):** Absätze der Kapitel, die den Namen oder – gibt es einen Kanon-Eintrag dieses Namens oder Alias – seine Aliasse als ganzes Wort enthalten (Groß-/Kleinschreibung egal); je Kapitel mit Treffer zusätzlich seine Kurzfassung. Reihenfolge: Geschichten wie in der Liste, Kapitel aufsteigend.
  - **Auswahl bei zu vielen Stellen:** feste Obergrenze für die Fundstellen in der Anfrage; dann die ersten und letzten Stellen und gleichmäßig verteilte dazwischen. Eine Anfrage, keine Durchgänge.
  - **Dauer:** Die Fundstellen gehen bei jeder Antwort des Gesprächs mit, bis der Autor sie mit „✕“ herausnimmt.
  - **Übernahme** wie bisher über das Fenster (8.8). Nichts wird gespeichert.
  - Verworfen: Start auf der Schreibseite (zweiter Einstieg, gleiche Wirkung); Suche nur in einer Geschichte (Figuren wandern zwischen Geschichten einer Welt); mehrere Durchgänge (ein Mehrfaches an Kosten); Fundstellen nur für eine Antwort (Nachfragen sähen sie nicht mehr).
- **Vision-Frage, die entschied:** „Soll der Weltenbauer einen Eintrag aus dem schreiben können, was im Manuskript schon über eine Figur steht?“ → ja, im Gespräch, mit sichtbaren Kosten.
- **Konfidenz zum Zeitpunkt:** mittel – die Auswahl bei sehr vielen Stellen ist ein Kompromiss; die Güte zeigt erst eine echte Probe an einer Geschichte des Eigentümers. Umkehrbarkeit billig.
- **Konsequenzen:** Je Antwort ca. 1–3 Cent mehr, solange Fundstellen dabei sind. Inhalte aus Manuskripten gehen an den Anbieter wie beim Schreiben (Vision 6); in Logs nur Metadaten.
- **Abgeleitete Regel:** keine

---

#### ADR-088: Verweise zwischen Kanon-Einträgen per @Name; ortsgebundene Regeln (8.11)

- **Datum:** 2026-10-13
- **Entscheider:** Eigentümer (Auswahlfragen: „@Name im Text“, „Zuerst in der Auffüllung“, „Immer mit, gekennzeichnet“, „Weltenbauer schreibt Verweise“, „@Name als Link“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 8, Schritt 8.11 – Vorlage zu Beginn vorgesehen, ADR-081)
- **Reifegrad-Wirkung:** keine (NFR Kanon-Treue bleibt `[BELASTBAR]` vorbehaltlich der Probe nach Regel-002)
- **Kategorie:** Architektur (Kategorie 1: Reihenfolge der Auffüllung in der Schreib-Anfrage); Datenmodell (Kategorie 4: Schreib-Konvention im Text, kein neues Feld)
- **Kontext:** V.25 (Idee des Eigentümers): Einträge verweisen auf andere, z. B. eine Regel, die nur an einem Ort gilt; kommt ein Eintrag in die Anfrage, sollen seine Verweise mitkommen. Bestand (ADR-062): Regeln und Zeitlinie immer, `@`-Einträge vollständig, übrige Einträge füllen bis 30 % des Budgets in Kategorie-Reihenfolge auf.
- **Entscheidung:**
  - **Verweis** = `@Name` (Name oder Alias eines Eintrags derselben Welt) im Text eines Eintrags. Kein neues Feld.
  - **Mitnahme:** Verweise der per `@` genannten Einträge und der geführten Figuren (eine Stufe tief) stehen in der Auffüllung vorn; im Rahmen des Budgets, ohne `ContextTooLarge` auszulösen.
  - **Ortsgebundene Regel** = Zeile „Gilt nur in: @Ort“ im Text der Regel. Sie geht weiter immer mit; der Rahmen der Schreib-Anfrage sagt, dass solche Regeln nur dort gelten.
  - **Weltenbauer:** verteilt Sachverhalte auf mehrere Einträge und verknüpft sie mit `@Name`; ortsgebundene Regeln mit „Gilt nur in: @Ort“.
  - **Anzeige:** `@Name` im Text eines Eintrags ist in der Kanon-Ansicht ein Link zum Eintrag.
  - Verworfen: eigenes Feld „Verweise“ (Datenmodell und Formular, Text weniger lesbar); Verweise immer vollständig wie `@`-Einträge (kann die Anfrage sprengen); Regel nur, wenn der Ort dabei ist (fehlte, wenn der Ort nicht genannt ist).
- **Vision-Frage, die entschied:** „Soll das Zusammengehörige deiner Welt gemeinsam zur KI kommen, wenn du einen Teil davon ansprichst?“ → ja, im Rahmen des Budgets.
- **Konfidenz zum Zeitpunkt:** mittel – die Wirkung auf die Kanon-Treue zeigt erst eine Probe nach Regel-002; sie braucht einen gültigen KI-Schlüssel und läuft in einer Cloud-Session. Umkehrbarkeit billig.
- **Konsequenzen:** Verweise verdrängen in der Auffüllung andere Einträge; Abschluss von 8.11 erst nach der Probe.
- **Abgeleitete Regel:** keine

---

#### ADR-089: Pflichtfrage nach Phase 8 – gezielt umbauen, dann weiterbauen

- **Datum:** 2026-10-18
- **Entscheider:** Eigentümer (Auswahlfrage: „B: Gezielt umbauen“); Empfehlung der KI und der getrennten Instanz
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 8 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (Umbau innerhalb der Module; Schnittstellen nach außen höchstens additiv)
- **Kategorie:** Architektur (Pflichtfrage nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** Pflichtfrage in 8.13. Bewertung durch eine getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend; unverändert in `docs/research/bewertung-phase-8.md`): 5 von 11 Befunden aus Phase 7 behoben (`canon/service.py` 878 → 349, `WorldMaps.tsx` 716 → 86; Abdeckung Python 99,84 %, Oberfläche 98,65 % / Zweige 95,07 %); pytest 805, vitest 398; keine fachlichen Zyklen, 0 Platzhalter, Reaktiv-Quote 1/10, kein Befund hoch. Befunde mittel: Die Abschnitts-Konvention des Kanons („Aussehen“, „Geografie – …“) lesen und schreiben nur die Oberfläche und einzelne Stellen im Server mit eigenen Regeln, der Server behandelt `body` als einen Textblock – Ursache von D.18 B1–B3 und Grundlage für V.34, V.35 B2, B3, B4, G1/G2, G4 (1); der Verbrauchsspeicher schreibt je Anfrage die ganze Monatsdatei neu, 83 ms bei 400 und 431 ms bei 2.000 Einträgen (2); kein Werkzeug sichert den Vertrag zwischen Server und Oberfläche, die End-to-End-Tests sind seit 2026-10-10 bei 43 Schritten unverändert (3); Rückstau von 21 Posten für Phase 9 (4). Empfehlung: gezielt umbauen, Konfidenz mittel. Stellungnahme der bauenden KI: Zustimmung; die Doku-Drift (Befund 5) ist in 8.13 behoben, der Umbau damit (i) und (ii); die Wahl α/β bei G1/G2 kommt als eigene Vorlage in den ersten Umbau-Schritt; ein Generator für den Typvergleich nur mit Vorlage (Kategorie 3).
- **Entscheidung:** B – Phase 9 beginnt mit zwei Umbau-Schritten. **9.1** Abschnitts-Schicht im Server (`canon`): eine Regel für Lesen, Ersetzen und Ergänzen von Abschnitten, die `render`, Import und Aussehen nutzen, mit gemeinsamen Testfällen für Server und `ui/src/sections.ts`; die Namenserkennung (vier Stellen) auf eine Regel bringen; zu Beginn Vorlage α (Abschnitte in Markdown, der Server kennt sie je Kategorie) gegen β (Felder im Dateikopf) – Kategorie 4. **9.2** End-to-End-Tests für die Abläufe der Phasen 6–8 (Weltenbauer mit Übernahme-Fenster, Abschnitt ersetzen, Karte oder Bild). Der Verbrauchsspeicher wird kein eigener Umbau, sondern Teil der Vorlage zu V.37. Verworfen: A (weiterbauen – sechs der nächsten Wünsche setzen an der verteilten Konvention an, D.18 belegt den Schaden), C (neu aufsetzen – ohne Beleg).
- **Vision-Frage, die entschied:** „Sollen zuerst etwa zwei Sitzungen ins Fundament gehen, bevor du Neues siehst – oder lieber sofort Neues, mit dem Risiko, dass Fehler wie die doppelten ‚Aussehen‘-Abschnitte wiederkommen?“ → zuerst das Fundament.
- **Konfidenz zum Zeitpunkt:** mittel – Bewertung und bauende KI sind sich einig; „weiterbauen mit dem Umbau als erstem Schritt“ liegt nahe daran. Umkehrbarkeit billig (Reihenfolge der Planung).
- **Konsequenzen:** Planung von Phase 9 in 8.13 (ADR-090) mit 9.1 und 9.2 vorn. Übrige Befunde der Bewertung (Größen- und Komplexitätsgrenzen, CI-Schrittnamen, Volltextindex ohne Nutzer, Migrationen, `spikes/`) ohne eigenen Schritt, außer die Planung nimmt sie auf. `docs/architecture.md` Abschnitte 3 und 9 in 8.13 nachgezogen.
- **Abgeleitete Regel:** keine

---

#### ADR-090: Planung von Phase 9 – Verlässlicher Kanon, Bilder und Verwaltung

- **Datum:** 2026-10-18
- **Entscheider:** Eigentümer (Auswahlfragen in 8.13: V.35 je Befund „wichtig, bald“; Umfang „A: Wie vorgeschlagen“; Reihenfolge „Kanon zuerst“; Kontexttreue „Erst später messen“); Empfehlung der KI bis auf die Kontexttreue
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 8 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (NFR Kontexttreue bleibt `[VORLÄUFIG]` bis 9.14)
- **Kategorie:** Planung (neue Phase ist Replanning, `CLAUDE.md` Abschnitt 4); Build-Pipeline (CI-Schrittnamen in 9.2, Kategorie 7)
- **Kontext:** 8.13 hatte V.20, V.21, V.23, V.24, V.33–V.37 in eine Phase zu überführen oder zu verwerfen. Vision-Abgleich bestanden (keine verwaisten Elemente; NFR Kontexttreue seit 2026-10-11 ohne Schritt für die Beförderung). V.35 mit dem Eigentümer durchgegangen: B1–B7, G3, G4, H1, V1 „wichtig, bald“, bei G1/G2 geht es um Verlässlichkeit. Pflichtfrage: gezielt umbauen (ADR-089). Zusammen 21 Posten – die Bewertung riet, nicht alle in eine Phase zu nehmen; der Eigentümer wählte trotzdem den vollen Umfang mit fester Reihenfolge.
- **Entscheidung:** Phase 9 „Verlässlicher Kanon, Bilder und Verwaltung“ (UMSETZUNG), 15 Schritte: 9.1 Gliederung im Server verlässlich, mit Vorlage α/β (ADR-089); 9.2 End-to-End-Tests für die Abläufe der Phasen 6–8, CI-Schrittnamen berichtigen (ADR-089); 9.3 gegliederte Einträge je Art (V.35 B2, G1/G2); 9.4 Beziehungen mit Art und Rückverweis (B3); 9.5 Bilder vom Bedarf her, Karte aus den Orten (G4, B4); 9.6 Herkunft von Bildern (B1); 9.7 Einstellungsseite Modell je Aufgabe (G3, B6); 9.8 Bild zu Bild (B7); 9.9 Löschen oder Archivieren (B5); 9.10 Cache-Treffer festhalten (V.36); 9.11 Verbrauchsstatistik je Welt und Geschichte (V.37); 9.12 Erkundung Quellen für Worldbuilding und Namen, Recherche-Baustein (H1, V1); 9.13 Gast-Figuren ausbauen (V.34, nach der Probe des Eigentümers); 9.14 Kontexttreue erneut prüfen; 9.15 Planung der nächsten Ausbaustufe (Landeplatz von V.20, V.21, V.23, V.24, V.33). Verworfen: B (kleinere Phase ohne Verwaltung, Erkundung und Gäste) und die Beförderung der Kontexttreue ohne neue Messung.
- **Vision-Frage, die entschied:** „Passt der Umfang, und was soll nach dem Fundament zuerst besser werden?“ → voller Umfang, Kanon zuerst; „Kontexttreue jetzt auf ‚belastbar‘ setzen?“ → erst später messen.
- **Konfidenz zum Zeitpunkt:** hoch für die Reihenfolge Fundament → Kanon (9.1 trägt 9.3–9.5 und 9.13); mittel für den Umfang (15 Schritte, davon neun mit eigener Datenmodell- oder Ablauf-Vorlage). Umkehrbarkeit billig (Planung).
- **Konsequenzen:** V.34–V.37 haben Schritte in Phase 9, V.35 je Befund (B1 → 9.6, B2/G1/G2 → 9.3, B3 → 9.4, B4/G4 → 9.5, B5 → 9.9, B6/G3 → 9.7, B7 → 9.8, H1/V1 → 9.12); V.20, V.21, V.23, V.24, V.33 bleiben verschoben → 9.15. Wucherungs-Schwelle von Phase 9: mehr als 30 Schritte und mindestens 5 zusätzliche.
- **Abgeleitete Regel:** keine

---

#### ADR-091: Gliederung der Kanon-Einträge bleibt Markdown; der Server kennt die Abschnitte je Kategorie (9.1)

- **Datum:** 2026-10-18
- **Entscheider:** Eigentümer (Auswahlfrage: „A – Text mit Überschriften (Empfohlen)“); Empfehlung der KI und der getrennten Instanz (`docs/research/bewertung-phase-8.md`, „V.35 G1/G2 im Einzelnen“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.1 – Vorlage zu Beginn vorgesehen, ADR-089)
- **Reifegrad-Wirkung:** keine (Datenmodell bleibt `[BELASTBAR]`)
- **Kategorie:** Datenmodell (Kategorie 4: Weiche für V.35 G1/G2)
- **Kontext:** Die Gliederung eines Eintrags („Aussehen“, „Zweck“ …, „Geografie – Name“) verstand bisher nur die Oberfläche (`ui/src/sections.ts`, `ui/src/imagePrompts.ts`); der Server sah einen Textblock, und jede Stelle hatte eigene Abschnittsnamen: der Import Zweck, Verwendung, Auswirkung, Aussehen (`canon/importers/markdown.py`), die Vorlage neuer Figuren „Aussehen“ und „Wesen und Geschichte“ (`canon/entries.py`), der SillyTavern-Import `### Wesen`, der Weltenbauer nur `### Aussehen`. Befund 1 der Bewertung nach Phase 8; Ursache von D.18 B1–B3. Der Eigentümer will bei G1/G2 Verlässlichkeit – Programm und KI sollen Teile wie „Aussehen“ sicher finden –, nicht Bedienung mit Feldern (V.35, 2026-10-18). Vision 7: offene, lesbare Formate (FR-020).
- **Entscheidung:** α.
  - Ein Kanon-Eintrag bleibt eine Markdown-Datei mit YAML-Kopf (`name`, `aliasse`, `kategorie`, `status`, `bilder`); seine Teile sind Abschnitte im Text. Keine Inhalte in Feldern des Kopfs.
  - Der Server (`canon`) kennt die Abschnitte nach derselben Regel wie die Oberfläche: Ein Abschnitt beginnt an einer Überschrift beliebiger Ebene und reicht bis zur nächsten gleicher oder höherer Ebene; der Name zählt ohne Rücksicht auf Groß- und Kleinschreibung; gelesen wird der erste Abschnitt mit Text; gelesen wird auch die Zeilenform `- **Aussehen:** …`. Server und Oberfläche prüfen die Regel an denselben Testfällen.
  - Die Abschnittsnamen je Kategorie stehen an einer Stelle in `canon` (Stand 9.1: Figur – Aussehen, Wesen und Geschichte; Gegenstand – Zweck, Verwendung, Auswirkung); Vorlage beim Anlegen und Markdown-Import nehmen sie von dort. Feste Gliederungen für die übrigen Arten und für den Weltenbauer legt 9.3 fest (mit Mockup).
  - Wie die Abschnitte in der Oberfläche erscheinen (z. B. getrennte Kästen statt Rautezeichen), ist eine eigene Frage für 9.3.
  - Verworfen: β, Felder im Dateikopf – setzt dieselbe Abschnittsregel voraus, weil alle Wege in den Kanon Markdown liefern (von Hand, Weltenbauer über den Import, SillyTavern als Import-Markdown); dazu Umschreiben des Bestands (133 Einträge am 2026-10-13) ohne vorhandenes Werkzeug, Änderungen an Datenmodell, Schnittstelle, Formular, Import, Verweisen und Volltext; Text im Kopf ist schlechter lesbar (Probe mit dem Schreiber `yaml.safe_dump`: Anführungszeichen, verdoppelter Apostroph, Umbruch mit Einrückung), und ein Fehler im Kopf macht die Datei für das Programm unlesbar; kehrt ADR-078 um.
- **Vision-Frage, die entschied:** „Sollen deine Kanon-Einträge Textdateien bleiben, die du in jedem Editor lesen und ändern kannst, mit festen Überschriften, auf die sich Programm und KI verlassen – oder ist dir ein Formular mit festen Feldern wichtiger, auch wenn dafür dein Bestand umgeschrieben wird und Text in den technischen Dateikopf wandert?“ → Textdateien mit festen Überschriften.
- **Konfidenz zum Zeitpunkt:** hoch – Heuristik „die einfachere Option gewinnt“; im Code belegt, dass β die Regel aus α voraussetzt; dieselbe Abwägung ging zweimal so aus (ADR-078, ADR-088). Umkehrbarkeit billig: keine Datei ändert sich, ein späterer Wechsel zu β nutzt die Regel weiter.
- **Konsequenzen:** ADR-078, ADR-083 und ADR-088 gelten unverändert; ADR-078 ist ergänzt – der Server kennt den Abschnitt „Aussehen“. Die Lücke von α: Eine Überschrift außerhalb der Liste (z. B. „Erscheinungsbild“) findet das Programm nicht; ein Hinweis auf fehlende Abschnitte und der Abgleich der Namen von SillyTavern-Import (`### Wesen`) und Weltenbauer gehören zu 9.3. `docs/architecture.md` Abschnitt 8 führt β als verworfene Alternative.
  - **Umgesetzt in 9.1 (2026-10-18):** `canon/sections.py` (Lesen, Ersetzen, Ergänzen, Zeilenform, Namensliste `SECTIONS`, Vorlagen) und `canon/names.py` (`name_pattern`); gemeinsame Testfälle `tests/shared/sections.json` und `tests/shared/names.json`, die `tests/canon/test_sections.py`, `tests/canon/test_names.py`, `ui/src/sections.test.ts` und `ui/src/references.test.ts` lesen. Beide Seiten zählen jetzt eine schließende Rautenfolge nicht zum Namen und Überschriften in Codeblöcken nicht mit (vorher nur der Import); die Überschrift wird ohne Muster zerlegt (kein Rückverfolgen bei langen Leerzeichenfolgen).
  - **Behoben nebenbei:** Der Import erkennt „Wesen und Geschichte“ als Abschnitt; eine Figur in der Form ihrer Vorlage (nur „Aussehen“ und „Wesen und Geschichte“) zerfiel vorher in zwei Einträge mit diesen Namen (Fallstrick aus V.35 B2).
  - **Namen:** eine Regel an vier Stellen (`context/writing.py`, `context/manuscript_hits.py`, `ui/src/references.ts`, `ui/src/canonFact.ts`). Angeglichen an die vom Eigentümer bestätigte Regel aus 5.23: Genitiv nur mit kleinem „s“ (`@KaelS` zählt nicht, auch nicht mehr im Server); der Unterstrich gilt nicht als Buchstabe (wie in der Oberfläche); „in den Kanon“ erkennt den Genitiv (`Kaels`). Der Apostroph nach dem Namen zählte überall schon, weil er kein Buchstabe ist. Anfrage beim Schreiben unverändert: `find_references` alt und neu an allen 52 Einträgen der Testwelten Glimmergrund und Salzmark und an 111 Testzeilen mit `@` – 274 Kombinationen, 43 Verweise, 0 Unterschiede; Probe nach Regel-002 daher nicht nötig.
- **Abgeleitete Regel:** Regel-003

---

#### ADR-092: Feste Abschnitte je Art – Vorlage im Formular, Weltenbauer, Import; Abschnitte in der Anfrage unter dem Namen (9.3)

- **Datum:** 2026-10-18
- **Entscheider:** Eigentümer (Auswahlfragen mit Mockup vorher/nachher, Desktop und Smartphone: „A: Vorlage + Weltenbauer (Empfohlen)“, Figur „Dazu „Fähigkeiten““, übrige Arten „So übernehmen (Empfohlen)“, KI-Anfrage „Ja, mit Probe (Empfohlen)“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.3 – Vorlage mit Mockup zu Beginn vorgesehen, ADR-090, ADR-091)
- **Reifegrad-Wirkung:** keine (Datenmodell und Modul `context` bleiben `[BELASTBAR]`)
- **Kategorie:** Datenmodell (Kategorie 4: Abschnitte je Art als Konvention); Architektur (Kategorie 1: Anfrage des Weltenbauers, Form der Einträge in jeder Anfrage an die KI)
- **Kontext:** V.35 B2, G1/G2: Einträge sollen von Anfang an gegliedert sein, damit Programm und KI Teile wie „Aussehen“ sicher finden (Sicht des Eigentümers: Verlässlichkeit). Die Regel dafür steht seit 9.1 (ADR-091, Regel-003). Bis 9.3 hatten nur Figuren (Aussehen, Wesen und Geschichte) und Gegenstände (Zweck, Verwendung, Auswirkung) feste Abschnitte, und nur, wenn das Textfeld beim Anlegen leer blieb; der Weltenbauer verlangte bei Figuren nur `### Aussehen`; Orte, Kultur und Regeln hatten keine Vorgabe. In der Anfrage an die KI steht ein von Hand angelegtes `## Aussehen` auf derselben Ebene wie die Überschrift des Eintrags (`## Kael (Figur)`), ein aus dem Weltenbauer übernommenes `### Aussehen` eine darunter.
- **Entscheidung:** A.
  - **Abschnitte je Art** (Reihenfolge fest, Liste in `canon/sections.py`, Regel-003):
    - Figur: Aussehen · Wesen · Fähigkeiten · Geschichte · Beziehungen
    - Ort: Lage · Aussehen · Bewohner · Geschichte
    - Gegenstand: Aussehen · Zweck · Verwendung · Auswirkung (FR-003 bleibt erfüllt)
    - Kultur: Gesellschaft · Glaube und Bräuche · Geschichte
    - Regel und Zeitlinie: keine (Regeln gehen wörtlich in jede Anfrage, ADR-086; die Zeitlinie ist eine Liste von Ereignissen, ADR-069)
  - Vor den Abschnitten darf freier Text stehen (Kurzbeschreibung); eigene Zusatz-Abschnitte und leere Abschnitte sind erlaubt. Nichts ist Pflicht.
  - **Formular:** „Neuer Eintrag“ zeigt die Abschnitte der gewählten Art schon im Textfeld (Textfeld etwas höher) mit dem Hinweis „Die Abschnitte gehören zur Art „…“. Leere Abschnitte dürfen bleiben, eigene Abschnitte kannst du ergänzen.“; beim Wechsel der Art wechselt die Vorlage, solange der Text unverändert ist. Der Server legt die Vorlage weiter an, wenn ein neuer Eintrag ohne Text kommt.
  - **Weltenbauer:** schreibt jeden neuen oder überarbeiteten Eintrag in die Abschnitte seiner Art (eine Ebene unter dem Namen, in dieser Reihenfolge) und lässt Abschnitte weg, zu denen er nichts weiß – nichts erfinden.
  - **Import:** erkennt die Abschnittsnamen; damit fremdes Material mit einer eigenen Überschrift „Geschichte“ oder „Lage“ nicht falsch zugeordnet wird, gelten die Namen nur in Einträgen der passenden Art (bei unbekannter Art wie bisher alle). Alte Namen bleiben lesbar („Wesen und Geschichte“ aus ADR-083).
  - **Anfrage an die KI** (`render`, `context/parts.py`): Die Überschriften im Text eines Eintrags stehen eine Ebene unter seinem Namen, leere Abschnitte fallen weg. Damit ändert sich die Anfrage beim Schreiben → Probe nach Regel-002 (Cloud-Session; der gültige Schlüssel liegt nur dort), dazu eine Probe des Weltenbauers mit echter KI-Antwort (Akzeptanzkriterium 9.3).
  - **Bestand:** bleibt unverändert; umgliedern bei Bedarf über den Weltenbauer („Gliedere @Name neu“).
  - **Darstellung:** unverändert – Abschnitte erscheinen in der Ansicht als Zwischenüberschriften (Mockup); getrennte Kästen (Frage aus ADR-091) nicht gewählt.
  - Nicht gewählt: B, Knopf „Gliedern“ an jedem Eintrag (eigener KI-Ablauf, Kosten je Eintrag) – vom Eigentümer nicht verlangt, kein Landeplatz nötig; C, Pflichtabschnitte oder Felder statt Textfeld – bremst beim Schreiben, „Felder statt Rauten“ nicht gewünscht (V.35), β in ADR-091 verworfen.
- **Vision-Frage, die entschied:** „Sollen alle neuen Einträge einer Art dieselben Teile haben – auch wenn beim Anlegen einer Figur leere Überschriften im Textfeld stehen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für A – Heuristik „konkret statt generisch“ (feste Listen für genau diese sechs Arten), baut auf der Regel aus 9.1, keine Datei des Bestands ändert sich; mittel für die Namen (Geschmack des Autors) und für fremdes Import-Material – darum die Namen nur je Art. Umkehrbarkeit billig: Namen später änderbar, alte bleiben lesbar.
- **Konsequenzen:** ADR-078, ADR-083 (Vorlage neuer Figuren jetzt fünf Abschnitte statt zwei) und ADR-091 gelten weiter. SillyTavern-Import (`### Wesen`) und Weltenbauer nutzen dieselben Namen. 9.4 baut auf dem Abschnitt „Beziehungen“ auf, 9.5 auf „Aussehen“ bei Figur, Ort und Gegenstand. `docs/architecture.md` Abschnitt 8 führt C als verworfene Alternative.
  - **Umgesetzt in 9.3 (2026-10-18, lokal):** `canon/sections.py` (`SECTIONS`, `FORMER_SECTIONS`, `is_section_name` je Art, `drop_empty_sections`, `nest_headings`), gemeinsame Fälle in `tests/shared/sections.json`, `ui/src/sections.ts` (`templateFor`), Formular, Weltenbauer-Rahmen aus `SECTIONS`, Import, `render`. Zum Import: Bei bekannter Art macht schon ein fester Abschnitt eine Überschrift ohne eigenen Text zum Eintrag, damit ein eigener Zusatz-Abschnitt (z. B. „Herkunft“) ihn nicht in mehrere Einträge zerlegt; bei unbekannter Art müssen wie bisher alle Unterüberschriften feste Abschnitte sein. Proben mit echter KI (Regel-002, Weltenbauer) stehen aus.
  - **Befund:** Der SillyTavern-Export trennt „Wesen“ an der wörtlichen Zeile `### Wesen` (Abweichung von Regel-003) → V.38.
- **Abgeleitete Regel:** keine (Regel-003 gilt)

---

#### ADR-093: Beziehungen als Zeile mit @Name im Abschnitt „Beziehungen“; Gegenseite berechnet angezeigt (9.4)

- **Datum:** 2026-10-19
- **Entscheider:** Eigentümer (Auswahlfragen: Schreibweise „A: Zeile mit @Name (Empfohlen)“, Gegenseite „A: Block „Verweise hierher“ (Empfohlen)“, Weltenbauer „Ja, beide Seiten (Empfohlen)“, Auffüllung „A: Unverändert (Empfohlen)“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.4 – Vorlage zu Beginn vorgesehen, ADR-090)
- **Reifegrad-Wirkung:** keine (Datenmodell und Modul `context` bleiben `[BELASTBAR]`)
- **Kategorie:** Datenmodell (Kategorie 4: Schreibweise im Text, kein neues Feld); Architektur (Kategorie 1) geprüft und nicht berührt – die Anfrage beim Schreiben bleibt unverändert
- **Kontext:** V.35 B3: Verbindungen zwischen Figuren (z. B. ein Paar) sollen sichtbar und gegliedert im Text stehen, auch wenn der Weltenbauer mehrere Figuren in einem Auftrag anlegt. Bestand: Figuren haben seit 9.3 den Abschnitt „Beziehungen“ (ADR-092); `@Name` verweist einseitig und ohne Art (ADR-088); ein Feld „Verbunden mit“ ist verworfen (ADR-088), ebenso Felder im Dateikopf (ADR-091 β); niemand sieht, wer auf einen Eintrag verweist.
- **Entscheidung:**
  - **Schreibweise (1A):** Im Abschnitt „Beziehungen“ steht je Beziehung eine Listenzeile mit genau einem `@Name` (Name oder Alias eines Eintrags derselben Welt), z. B. `- verheiratet mit @Kael`. Das `@Name` ist das Ziel, der übrige Text der Zeile die Art – frei formuliert. Zeilen ohne oder mit mehreren `@Name` bleiben gewöhnlicher Text. Kein neues Feld, keine Pflicht.
  - **Gegenseite (2A):** Auf der Seite eines Eintrags steht ein Block „Verweise hierher“, beim Anzeigen aus allen Einträgen der Welt berechnet (in der Oberfläche, Abschnitts- und Namensregel nach Regel-003 bzw. ADR-091): Beziehungen anderer Einträge auf diesen mit ihrer Art, übrige `@Name`-Erwähnungen als „Erwähnt in“. Keine Datei ändert sich, keine neue Schnittstelle. Gäste (Einträge anderer Welten) zeigen den Block nicht.
  - **Weltenbauer (3):** schreibt Beziehungen in dieser Form und – legt er mehrere Einträge an oder überarbeitet einen mit Beziehung zu einem vorhandenen – auf beiden Seiten. Nur die Anfrage des Weltenbauers ändert sich; Probe mit echter Antwort.
  - **Anfrage beim Schreiben (4A):** unverändert. Beziehungen sind `@Name`-Verweise und kommen nach ADR-088 eine Stufe tief mit; Rückverweise kommen nicht zusätzlich mit. Damit keine Probe nach Regel-002.
  - Nicht gewählt: 1B feste Liste von Arten im Formular (bindet an vorgegebene Wörter, größeres Formular); 1C Feld im Dateikopf (ADR-088, ADR-091); 2B Gegenseite beim Speichern in den anderen Eintrag schreiben (ändert nicht angefasste Dateien, Art nicht sicher umkehrbar); 4B Rückverweise in der Auffüllung (verdrängt andere Einträge im Budget, Probe nötig).
- **Vision-Frage, die entschied:** „Soll eine Beziehung nur dort stehen, wo du sie hinschreibst, und das Skriptorium zeigt die Gegenseite an – oder soll das Programm die Gegenseite selbst in den anderen Eintrag schreiben?“ → dort, wo sie steht; die Gegenseite wird angezeigt.
- **Konfidenz zum Zeitpunkt:** hoch für 1A, 2A und 4A – folgen der Schreibweise aus ADR-088 und dem Abschnitt aus ADR-092, kein Umbau des Bestands; mittel für den Weltenbauer (hält das Modell beide Seiten ein? – zeigt die Probe). Umkehrbarkeit billig: nur eine Schreibweise im Text, die Anzeige wird berechnet.
- **Konsequenzen:** Die Art ist Text und nicht auswertbar (keine automatische Umkehr „Mutter → Kind“). ADR-088 und ADR-092 gelten weiter. 9.14 kann nach 9.4 beginnen.
- **Abgeleitete Regel:** keine (Regel-003 gilt)

#### ADR-094: Bilder vom Bedarf her – Orte für Karten ankreuzen, Hinweis bei fehlendem Aussehen (9.5)

- **Datum:** 2026-10-21
- **Entscheider:** Eigentümer (Auswahlfragen: Karte „B: Orte ankreuzen“, fehlendes Aussehen „A: Hinweis mit Knopf“, Gegenstand „A: Name + 1. Satz Zweck“, Herauslösen „Nur Figuren jetzt“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[UI]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.5 – Vorlage zu Beginn vorgesehen, ADR-090)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Bedienung (ändert die Vorbelegung aus ADR-084; kein Datenmodell, keine Schnittstelle)
- **Kontext:** V.35 G4 und B4. Zählung am 2026-10-21 über die 5 Welten des Eigentümers (nur Zahlen): Figuren 12 von 27 mit „Aussehen“; Gegenstände 3 von 43 mit „Aussehen“, 38 mit Zweck, Verwendung, Auswirkung; Orte 0 von 19 gegliedert; Kultur 10 ungegliedert; 0 von 5 Weltbeschreibungen mit „Geografie – …“ – „Karte erzeugen“ zeigt deshalb immer nur den Titel. „✨ Aussehen herauslösen“ gibt es nur für Figuren (ADR-083).
- **Entscheidung (je Bildart):**
  - **Figur:** „Aussehen“; fehlt es, Hinweis im Fenster „Bild erzeugen“ mit Knopf „✨ Aussehen herauslösen“ (öffnet den vorhandenen Ablauf aus ADR-078), darunter wie bisher der Name.
  - **Gegenstand:** „Aussehen“; fehlt es, Name und der erste Satz aus „Zweck“ (sonst der erste Satz des Textes) statt des ganzen Textanfangs; Hinweis mit Knopf „Im Eintrag ergänzen“ (öffnet Bearbeiten).
  - **Ort:** „Aussehen“, dazu „Lage“; fehlt „Aussehen“, wie bisher der Textanfang, mit demselben Hinweis wie beim Gegenstand.
  - **Karte:** Im Fenster „Karte erzeugen“ steht die Liste der Orte der Welt zum Ankreuzen; die angekreuzten kommen mit Name und „Lage“ (sonst erster Satz) ins Textfeld, nach einem vorhandenen Abschnitt „Geografie – Name der Karte“. Ohne Kreuz wie bisher.
  - **Sonstiges** (Kultur, Regel, Zeitlinie) und **Titelbild:** unverändert (ADR-084).
- **Vision-Frage, die entschied:** „Soll eine neue Karte von sich aus alle Orte zeigen – oder willst du auswählen, welche drauf gehören?“ → auswählen.
- **Konfidenz zum Zeitpunkt:** hoch – nur Vorbelegung und Hinweise; der Autor ändert den Text vor dem Erzeugen. Umkehrbarkeit billig (nur Oberfläche).
- **Konsequenzen:** „Aussehen herauslösen“ für Gegenstände und Orte als V.39 (Landeplatz 9.15). Abschnitte und Namen nur über `ui/src/sections.ts` (Regel-003). Mockup vor dem Bau.
- **Abgeleitete Regel:** keine

---

#### ADR-095: Herkunft erzeugter Bilder in einer Begleitdatei neben dem Bild (9.6)

- **Datum:** 2026-10-25
- **Entscheider:** Eigentümer (Auswahlfragen: Ablage „B – Begleitdatei“, Anzeige „Aufklappbar + Neu erzeugen“, Kosten „Ja, mit Kosten“, Nebenfrage KI-Text „Später planen“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.6 – Vorlage zu Beginn vorgesehen, ADR-090)
- **Reifegrad-Wirkung:** keine (Datenmodell bleibt `[BELASTBAR]`)
- **Kategorie:** Datenmodell (4); Schnittstellen nur additiv (5)
- **Kontext:** V.35 B1. „Bild erzeugen“ speichert nichts (ADR-077); „Übernehmen“ läuft wie ein Hochladen – der Browser verkleinert, der Server prüft und legt ab (ADR-072, ADR-073, ADR-075). Der Server sieht dabei weder Modell noch Anweisung; nur die Verbrauchszeile `bilderzeugung` nennt Modell und Kosten, ohne Bezug zum Bild. Bilder liegen an drei Stellen mit verschiedenen Kopffeldern: `bilder` am Kanon-Eintrag (Liste von Dateinamen), `karten` an der Welt (Liste aus `name`, `datei`, `marken`), `titelbild` an der Geschichte (ein Dateiname). Eine Anweisung ist bis 4.000 Zeichen lang.
- **Optionen:** (A) Herkunft im Dateikopf am jeweiligen Ort – drei verschiedene Formen, lange Anweisungen machen die Kopfzeilen der Eintragsdatei unübersichtlich (Vision 7), `bilder` ändert in der Schnittstelle seine Form. (B) Begleitdatei je erzeugtem Bild neben der Bilddatei. (C) Zentrales Verzeichnis unter `system/` – getrennt vom Bild, jedes Löschen, Archivieren (9.9) und Ersetzen muss es nachziehen.
- **Entscheidung:** (B).
  - **Ablage:** Neben jedem übernommenen erzeugten Bild liegt `<bilddatei>.herkunft.yml` im selben Ordner (Eintragsbilder `worlds/<welt>/bilder/`, Karten `worlds/<welt>/karten/`, Titelbild im Ordner der Geschichte). Inhalt (YAML): `modell`, `anweisung`, `seitenverhaeltnis`, `kosten_usd` (vom Anbieter gemeldet, sonst leer), `datum` (Zeitpunkt der Übernahme, vom Server gesetzt). Endung bewusst nicht `.md` – nicht im Suchindex. Dateiköpfe von Eintrag, Welt und Geschichte bleiben unverändert.
  - **Lebenszyklus:** `storage` schreibt und löscht die Begleitdatei zusammen mit dem Bild; ein ersetztes Titelbild nimmt seine Herkunft mit. Bilder ohne Begleitdatei (hochgeladen, oder vor 9.6 erzeugt) bleiben gültig und haben keine Herkunft; nachträglich lässt sich keine zuordnen.
  - **Schnittstelle (additiv):** Die drei Wege zum Ablegen (Eintragsbild, Karte, Titelbild) nehmen eine optionale `herkunft` (Modell, Anweisung, Seitenverhältnis, Kosten) an; die Oberfläche schickt sie nur beim Übernehmen eines erzeugten Bildes mit. Je Bildart ein Lese-Weg für die Herkunft, der leer antwortet, wenn keine vorliegt. Die Angaben kommen vom Browser des einen Nutzers und werden auf Länge und Form geprüft wie bei `bilderzeugung` (Anweisung höchstens 4.000 Zeichen, Seitenverhältnis aus der festen Liste).
  - **Anzeige:** In der großen Ansicht von Eintragsbild, Karte und Titelbild aufklappbar „Herkunft“ mit Modell, Datum, Kosten und Anweisung, dazu „Mit dieser Anweisung neu erzeugen“ – öffnet „Bild erzeugen“ mit Anweisung, Modell und Seitenverhältnis vorbelegt. Ohne Herkunft erscheint nichts.
  - **Nebenfrage KI-Text** (vollständige Anfrage festhalten): nicht in 9.6 – V.42 mit Landeplatz 9.15. Der Verlauf hält Anweisung, KI-Text und Modell bereits fest (ADR-056).
- **Vision-Frage, die entschied:** „Willst du die Anweisung eines Bildes lieber direkt in der Datei des Eintrags lesen – oder genügt es, dass das Skriptorium sie dir beim Bild zeigt?“ → beim Bild zeigen.
- **Konfidenz zum Zeitpunkt:** hoch – gleiches Muster wie die Bildablage selbst (eigene Datei je Bild, ADR-072); kein Bestand wird umgeschrieben. Umkehrbarkeit billig (nur neue Bilder; ein Umzug in den Kopf wäre ein Umkopieren).
- **Konsequenzen:** `docs/architecture.md` Abschnitt 7 (Ablage) und 8 (verworfen: A, C). Begleitdateien sind Teil der täglichen Sicherung (Datenverzeichnis) und bleiben in der Welt (Datentrennung, D.18). Logs nennen weiterhin nur Metadaten, nie die Anweisung. 9.8 (Bild zu Bild) kann auf der Herkunft aufbauen.
- **Abgeleitete Regel:** keine

---

#### ADR-096: Modell je Aufgabe in `system/modelle.md`, eigene Seite „Einstellungen“ (9.7)

- **Datum:** 2026-10-25
- **Entscheider:** Eigentümer (Mockup `mockup-9.7.html` vorher/nachher; Auswahlfragen: Ort „Eigene Seite“, Wahl in der Aufgabe „Nur dieses Mal“, Freigabe „Ja, umbauen“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.7 – Mockup und Vorlage zu Beginn vorgesehen, ADR-090)
- **Reifegrad-Wirkung:** keine (keine neue Beziehung zwischen Modulen; `api` nutzt `storage` unter `system/` wie für die Favoriten, ADR-055)
- **Kategorie:** Datenmodell (4) und API-Vertrag (5), beides additiv
- **Kontext:** V.35 G3 und B6. Jede der sieben KI-Aufgaben nimmt ihr Modell heute anders: Schreiben das Modell der Geschichte, sonst die Voreinstellung (ADR-023); Weltenbauer und Aussehen herauslösen die Voreinstellung bzw. den ersten Favoriten; Bild beschreiben das erste Modell, das Bilder liest; Kapitel-Kurzfassung und Gesamtzusammenfassung fest grok-4.6 ohne Wahl (`api/flows/summary.py`, nur die feste Liste); Bilder erzeugen jedes Mal FLUX.2 Pro (B6: „muss jedes Mal neu gewählt werden“).
- **Optionen:** Ort (A) eigene Seite „Einstellungen“ in der Seitenleiste / (B) Abschnitt auf „Konto“. Wahl in der Aufgabe (A) gilt nur für dieses Mal / (B) die letzte Wahl wird zur Einstellung. Ablage im Kopf der vorhandenen Datei `system/modelle.md` neben den Favoriten oder in einer eigenen Datei.
- **Entscheidung:** Ort A, Wahl A, Ablage in `system/modelle.md`.
  - **Ablage:** Kopffeld `aufgaben` in `system/modelle.md` – Zuordnung Aufgabe → Modell-Kennung für `schreiben`, `weltenbau`, `kurzfassung`, `gesamtzusammenfassung`, `bildbeschreibung`, `aussehen`, `bilderzeugung` (dieselben Namen wie die Arten im Verbrauch, ADR-023). Fehlt eine Aufgabe, gilt die Voreinstellung des Programms. Favoriten und Aufgaben schreiben die Datei, ohne das jeweils andere Feld zu verlieren.
  - **Schnittstelle (additiv):** `GET /api/models` liefert zusätzlich `tasks` (je Aufgabe die gespeicherte Kennung oder `null`); neu `PUT /api/models/aufgaben` mit der ganzen Zuordnung. Geprüft beim Speichern: Textaufgaben nur Modelle aus dem Katalog oder bereits gespeicherte; Bild beschreiben nur Modelle, die Bilder lesen (sofern der Katalog geladen ist); Bilder erzeugen nur Bildmodelle des Bildkatalogs. `GET /api/images/models` meldet in `default` das gespeicherte Bildmodell, sofern es im Bildkatalog steht, sonst FLUX.2 Pro.
  - **Auflösung im Server:** Modell aus der Anfrage → beim Schreiben das Modell der Geschichte (ADR-023 bleibt) → Einstellung der Aufgabe, sofern im Angebot → Voreinstellung des Programms. Die Kurzfassungen nehmen damit je eine eigene Einstellung und Modelle aus dem ganzen Katalog. Ein gespeichertes Modell, das nicht mehr im Angebot steht, wird nicht benutzt; die Seite zeigt dazu einen Hinweis, unter dem Ergebnis steht wie bisher das tatsächlich gelaufene Modell.
  - **Oberfläche:** neue Seite „Einstellungen“ (`/einstellungen`) mit „Modell je Aufgabe“ – je Aufgabe ein Auswahlfeld mit „Voreinstellung (…)“ und den Favoriten, bei Bild beschreiben die Modelle, die Bilder lesen, bei Bilder erzeugen die Bildmodelle; jede Änderung wird sofort gespeichert; „Modelle verwalten …“ wie bisher. In den Aufgaben ist das Auswahlfeld mit der Einstellung vorbelegt; eine andere Wahl gilt nur für dieses Mal. „Konto“ bleibt unverändert.
- **Vision-Frage, die entschied:** „Willst du die Modelle an einem Ort festlegen und in der Aufgabe nur ausnahmsweise abweichen – oder soll das Programm sich deine letzte Wahl merken?“ → an einem Ort festlegen.
- **Konfidenz zum Zeitpunkt:** hoch – gleiches Muster wie die Favoriten (ADR-055), eine Datei unter `system/`, nur zusätzliche Felder. Umkehrbarkeit billig.
- **Konsequenzen:** `docs/architecture.md` Abschnitt 4 (Schnittstellen) und 7 (Ablage), Abschnitt 8 (verworfen: Abschnitt auf „Konto“, letzte Wahl merken). Die Datei liegt im Datenverzeichnis und geht mit in die Sicherung. 9.8 (Bild zu Bild) nimmt sein Modell aus derselben Einstellung oder bekommt eine eigene Aufgabe.
- **Abgeleitete Regel:** keine

---

#### ADR-097: Bild zu Bild – ein gespeichertes Bild als Grundlage, Herkunft nennt sie (9.8)

- **Datum:** 2026-10-26
- **Entscheider:** Eigentümer (Mockup `mockup-9.8.html` vorher/nachher; Auswahlfragen: Anzahl „Genau eins“, Quelle „Gespeicherte Bilder“, Freigabe „Ja, umbauen“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]` `[SECURITY]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.8 – Vorlage zu Beginn vorgesehen, ADR-090)
- **Reifegrad-Wirkung:** keine (keine neue Beziehung zwischen Modulen; `api` liest das Bild über `canon` bzw. `manuscript` wie beim Beschreiben, ADR-074)
- **Kategorie:** Datenmodell (4, Feld in der Herkunft), API-Vertrag (5, additiv), Sicherheit und Datenschutz (6: ein gespeichertes Bild geht an den Bildanbieter) – getrennte Prüfung vor dem Abschluss
- **Kontext:** V.35 B7. „Bild erzeugen“ schickt nur Text (Modell, Anweisung, Format, ADR-077). OpenRouter nimmt Ausgangsbilder im selben Aufruf `POST /api/v1/images` als `input_references` an (je Eintrag `image_url` mit HTTP(S)- oder Base64-Adresse; Dokumentation „Image Generation“, abgerufen 2026-10-26). Die Modellliste nennt je Modell `supported_parameters.input_references` (Höchstzahl): am 2026-10-26 57 von 61 Bildmodellen mit mindestens einem, FLUX.2 Pro bis 8. Preis des Ausgangsbildes je Anbieter (`pricing` mit `billable: input_image`): FLUX.2 Flex 0,06 $ je Megapixel, Seedream 4.5/5.0 Lite und Qwen Image 2.1 Turbo 0 $, GPT Image 2 8 $ je 1 Mio. Token; FLUX.2 Pro ohne Angabe. Die tatsächlichen Kosten meldet OpenRouter je Bild.
- **Optionen:** Anzahl (A) genau ein Ausgangsbild / (B) bis zu vier zum Kombinieren. Quelle (A) nur gespeicherte Bilder (Eintragsbild, Karte, Titelbild) / (B) zusätzlich direkt vom Gerät.
- **Entscheidung:** Anzahl A, Quelle A.
  - **ai_gateway:** `ImageOrder` bekommt optional eine Grundlage (Bilddaten und Medientyp); der OpenRouter-Adapter schickt sie als ein `input_references`-Eintrag mit Base64-Adresse. Der Bildkatalog führt je Modell die Höchstzahl der Grundlagen und je Anbieter den Preis des Ausgangsbildes. Logs nennen weiter nur Metadaten, nie Bild oder Anweisung.
  - **Schnittstelle (additiv):** `POST /api/images/generate` nimmt optional `reference` an – Welt und genau eines von Eintragsbild (Eintrag, Datei), Karte (Datei) oder Titelbild (Geschichte); der Server liest die Datei selbst über `canon` bzw. `manuscript`. Ein Modell ohne Grundlage wird mit 422 abgewiesen. `GET /api/images/models` nennt je Modell `references` (Höchstzahl), `GET /api/images/price` zusätzlich den Preis des Ausgangsbildes, sofern ausgewiesen.
  - **Herkunft (ADR-095, additiv):** Feld `grundlage` in der Begleitdatei – eine kurze Beschreibung des Ausgangsbildes (z. B. „Bild 1 von Kael“, höchstens 200 Zeichen), vom Browser mitgegeben wie die übrigen Angaben; fehlt bei Bildern ohne Grundlage.
  - **Oberfläche:** Knopf „✨ Als Grundlage für ein neues Bild“ in der großen Ansicht von Eintragsbild, Karte und Titelbild; „Bild erzeugen“ zeigt die Grundlage, fragt „Was soll sich ändern?“, wählt das Format der Grundlage vor, bietet nur Modelle mit Grundlage an (Vorbelegung nach der Einstellung „Bilder erzeugen“, ADR-096) und nennt den Preis des Ausgangsbildes. Das Ergebnis kommt nach „Übernehmen“ als neues Bild dazu; das Ausgangsbild bleibt.
- **Vision-Frage, die entschied:** „Willst du vor allem ein Bild abwandeln – oder gleich mehrere Bilder zu einem neuen zusammensetzen?“ → ein Bild abwandeln.
- **Konfidenz zum Zeitpunkt:** mittel – Format und Modell-Unterstützung sind belegt; wie treu die Modelle Figuren beim Abwandeln halten, zeigt erst die Probe mit einem echten Bild. Umkehrbarkeit billig (zusätzliche Felder, Ergebnisse sind normale Bilder).
- **Konsequenzen:** `docs/architecture.md` Abschnitt 4 und 7, Bedrohungsmodell (Abschnitt 6): neuer Datenfluss gespeichertes Bild → Bildanbieter, vergleichbar ADR-074 (Schutzbedarf normal, fiktionale Inhalte, ADR-007). Verworfen: mehrere Grundlagen (später ergänzbar, ohne Gespeichertes zu ändern), Hochladen ohne Ablage (zweiter Weg für Dateien von außen). Präzisiert in der Umsetzung: Eine Geschichte hat genau ein Titelbild – aus dem Titelbild erzeugt, ersetzt „Als Titelbild übernehmen“ das bisherige (wie schon bei „Titelbild erzeugen“); bei Eintragsbildern und Karten kommt das Ergebnis dazu.
- **Abgeleitete Regel:** keine

#### ADR-098: Welten und Geschichten archivieren, endgültig löschen nur aus dem Archiv; Kapitel löschen mit Umnummerierung (9.9)

- **Datum:** 2026-11-04
- **Entscheider:** Eigentümer (Mockup `mockup-9.9.html` vorher/nachher; Auswahlfragen: Grundform „A: Archiv + endgültig“, Gäste „Mit entfernen“, Archivwelt „Ja, nur ausgeblendet“ – jeweils die Empfehlung; Kapitel „Jedes, mit Umnummerierung“ – gegen die Empfehlung „Nur das letzte“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.9 – Vorlage zu Beginn vorgesehen, ADR-090)
- **Reifegrad-Wirkung:** keine (keine neue Beziehung zwischen Modulen; `canon` und `manuscript` löschen über `storage`, die Ablauf-Steuerung über Weltgrenzen liegt in `api`)
- **Kategorie:** Datenmodell (4, Kopffeld `archiviert`, Umnummerierung von Kapiteln), API-Vertrag (5, neue Routen; Kapitelnummern verschieben sich nach einem Löschen); destruktiver Ablauf (`CLAUDE.md` Abschnitt 8, Nr. 6) – mit dieser Vorlage vom Eigentümer freigegeben
- **Kontext:** V.35 B5, FR-036. Bestandsaufnahme 2026-11-04 (Suchagent, nur Lesen): Löschen gibt es für Kanon-Einträge (mit Bildern, Herkunftsdateien und Markierungen), Eintragsbilder, Karten, Titelbild, Gast-Verbindungen und Fakten – nicht für Welten, Geschichten und Kapitel; kein Archiv-Feld, kein Papierkorb, Rückweg nur die tägliche Sicherung (05:00, ADR-036). Eine Welt liegt mit allen ihren Geschichten in `worlds/<welt>/`; von außen zeigen nur Gast-Verbindungen (samt Fakten und geführten Figuren zu diesen Gästen) aus Geschichten anderer Welten hinein. Verbrauchszeilen tragen keine Kennung. `storage` kennt kein Löschen ganzer Ordner. Ein neues Kapitel muss die Nummer `Anzahl + 1` tragen (`manuscript/chapters.py`); der Anweisungsverlauf hängt nur an der Kapitelnummer (`verlauf/NN.md`).
- **Optionen:** Grundform (A) archivieren als Normalweg, endgültig löschen nur aus dem Archiv / (B) nur archivieren / (C) nur löschen mit Rückfrage. Kapitel (a) nur das letzte / (b) jedes mit Umnummerierung / (c) keine. Gäste beim Löschen einer Welt mit entfernen / stehen lassen. Archivierte Welt als Gast-Quelle weiter wirksam / ruhend.
- **Entscheidung:** A, Kapitel (b), Gäste mit entfernen, archivierte Welt weiter wirksam.
  - **Datenmodell:** optionales Kopffeld `archiviert: true` in `world.md` und `story.md`; fehlt es, ist der Gegenstand aktiv. Zurückholen entfernt das Feld. Sonst ändert Archivieren nichts an den Dateien.
  - **Archiv:** Archivierte Welten und Geschichten stehen in den Listen nur im aufklappbaren Bereich „Archiv“ mit „Zurückholen“ und „Endgültig löschen …“. Geschichten einer archivierten Welt verschwinden mit ihr. Bestehende Gast-Verbindungen zu einer archivierten Welt wirken weiter; als Quelle neuer Gäste wird sie nicht angeboten.
  - **Endgültig löschen** nur für Archiviertes: Geschichte = ihr Ordner (Kapitel, Kurzfassungen, Verlauf, Fakten, Titelbild samt Herkunft); Welt = ihr Ordner (Kanon, Bilder, Karten, Herkunftsdateien, alle Geschichten) **und** in Geschichten anderer Welten die Gast-Verbindungen zu ihr samt Fakten und geführten Figuren zu diesen Gästen. Vorher zeigt der Dialog die Folgen (Zahlen vom Server, betroffene Geschichten anderer Welten namentlich) und verlangt das Eintippen des Namens bzw. Titels; der Server nimmt das Löschen nur mit diesem Namen und nur für Archiviertes an. Der Suchindex verliert die Zeilen des Ordners im selben Vorgang. Verbrauchszeilen bleiben.
  - **Kapitel:** jedes Kapitel löschbar, mit Rückfrage, ohne Archiv. Die folgenden Kapitel rücken nach (Nummer und Dateiname), ihr Verlauf `verlauf/NN.md` wird mit umbenannt, der Verlauf des gelöschten Kapitels gelöscht. Die Kurzfassungen der nachrückenden Kapitel werden als veraltet markiert (sie bauen auf dem Stand davor auf, ADR-085); der Dialog nennt, dass die Gesamtzusammenfassung das Kapitel noch enthält.
  - **storage:** Ordner unterhalb des Datenverzeichnisses löschen und die Index-Zeilen darunter entfernen; Kennungen weiter nur über die geprüften Bezeichner (kein Pfad von außen).
  - **Schnittstelle:** Routen zum Archivieren und Zurückholen von Welt und Geschichte, eine Vorschau der Löschfolgen, `DELETE` für Welt, Geschichte und Kapitel; Listen nennen `archived`. Additiv bis auf die Kapitelnummern, die sich nach einem Löschen verschieben.
- **Vision-Frage, die entschied:** „Soll ein Klick auf ‚weg damit‘ etwas wirklich vernichten können – oder willst du immer erst einen Zwischenstopp?“ → erst ein Zwischenstopp, endgültiges Löschen bleibt möglich.
- **Konfidenz zum Zeitpunkt:** mittel – Bestand vollständig erhoben; ob das Archiv im Alltag genutzt wird, ist nicht belegt; die Umnummerierung berührt Kapitel, Verlauf und Kurzfassungen zugleich und ist der heikelste Teil.
- **Umkehrbarkeit:** Bauweise billig (ein Kopffeld, neue Routen); gelöschte Daten teuer – nur über die Sicherung vom Vortag.
- **Konsequenzen:** FR-036 angelegt. `docs/architecture.md` Abschnitt 4 und 7 bei der Umsetzung. Verworfen: nur archivieren, nur löschen, Kapitel nur das letzte, Gäste stehen lassen, archivierte Welt ruhend (Abschnitt 8). Nebenbefund ohne Änderung: Ein gelöschter Kanon-Eintrag lässt heute Fakten und geführte Figuren mit seiner Kennung in Geschichten stehen – nicht Teil von 9.9, angelegt als V.43 (Landeplatz 9.15).
- **Präzisiert in der Umsetzung (2026-11-04, Eigentümer per Auswahlfragen):** (1) Kurzfassungs-Zustand `veraltet` als vierter Wert neben `fehlt`, `erzeugt`, `geprüft` – nachrückende Kapitel mit Kurzfassung bekommen ihn, `fehlt` bleibt (Option A; B „auf erzeugt zurücksetzen“ und C „nichts markieren“ verworfen). Festlegungen der Umsetzung, vom Eigentümer bestätigt: (2) Beim Löschen einer Welt bleiben Fakten und geführte Figuren in Geschichten anderer Welten stehen, wenn ihre Kennung auch zu einem Eintrag der eigenen Welt oder zu einem Gast aus einer dritten Welt gehört. (3) Name bzw. Titel muss exakt stimmen, ohne Kürzen von Leerzeichen. (4) Eine archivierte Welt fehlt nur in der Gast-Auswahl der Oberfläche; der Server nimmt eine Gast-Verbindung zu ihr weiter an. (5) Der Bereich „Archiv“ steht auf der Weltenseite und im Reiter „Geschichten“ einer Welt; die linke Liste blendet Archiviertes aus. (6) Jedes Kapitel ist löschbar, auch das einzige, mit der Rückfrage des Browsers. (7) Das Umnummerieren schreibt jede Datei unter neuem Namen, bevor die alte entfernt wird – bei einem Absturz mittendrin kann ein Kapitel doppelt stehen; Restrisiko bei einem Nutzer und täglicher Sicherung tragbar. Routen: `POST /api/worlds/{welt}/archive|restore`, `GET …/deletion-preview`, `DELETE /api/worlds/{welt}` (Körper `name`), entsprechend unter `…/stories/{geschichte}` (Körper `title`), `DELETE …/stories/{geschichte}/chapters/{nummer}`.
- **Abgeleitete Regel:** keine

---

#### ADR-099: Cache-Token in der Verbrauchsdatei, Anzeige erst mit der Statistik von 9.11 (9.10)

- **Datum:** 2026-11-04
- **Entscheider:** Eigentümer (Auswahlfrage zu V.36 Punkt 3: „C“ – die Empfehlung; Vorlage im Fahrplan-Schritt 9.10 seit 2026-11-04, Zwischenstand Entwurfs-PR #196)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.10 – Vorlage vorgesehen, ADR-090; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (Observability Logging und Metriken bleiben `[BELASTBAR]`; keine neue Beziehung zwischen Modulen)
- **Kategorie:** Datenmodell (4, zwei Felder je Verbrauchszeile, rein additiv); keine API-Vertragsänderung (`GET /api/usage` und die Ereignisse der Abläufe bleiben unverändert)
- **Kontext:** V.36. OpenRouter meldet je Antwort unter `usage.prompt_tokens_details` die aus dem Zwischenspeicher gelesenen (`cached_tokens`) und die neu hineingeschriebenen (`cache_write_tokens`) Eingabe-Token (Dokumentation „Prompt Caching“, abgerufen 2026-11-04). `ai_gateway/openrouter.py` wertete bisher nur `prompt_tokens`, `completion_tokens` und `cost` aus; die Zahlen kamen an und gingen verloren. Ob der Zwischenspeicher im Alltag greift, ist deshalb unbelegt (Nebenbefund in `docs/research/modell-eignungstest.md`: „Nicht gezielt gemessen“). 9.11 baut die Verbrauchsanzeige ohnehin neu (Statistik je Welt und Geschichte).
- **Optionen:** A nur in der Protokollzeile `ki_anfrage` – keine Datenänderung, aber keine Rückschau über Monate / B Verbrauchsdatei und Anteil „aus dem Zwischenspeicher“ je Monat in der heutigen Übersicht (`/api/usage` und Oberfläche) / C Verbrauchsdatei jetzt, Anzeige mit 9.11. Die Protokollzeile bekommt die Zahlen in jedem Fall (freigabefrei, ADR-021).
- **Entscheidung:** C.
  - **ai_gateway:** `Usage` bekommt `cache_read_tokens` und `cache_write_tokens` (je `int | None`, Vorgabe `None` – bestehende Aufrufe und weitere Adapter bleiben gültig). Fehlende oder fehlerhafte Werte bleiben `None`, wie bei den übrigen Zahlen.
  - **Protokollzeile:** `ki_anfrage … kosten_usd=… cache_gelesen=… cache_geschrieben=…` (`-`, wenn nicht gemeldet).
  - **Datenmodell:** Jede neue Zeile in `system/verbrauch/JJJJ-MM.md` trägt `cache_gelesen` und `cache_geschrieben` (`null`, wenn nicht gemeldet, z. B. bei Bildern). Ältere Zeilen ohne die Felder bleiben gültig und zählen als „nicht gemeldet“.
  - **Anzeige:** keine in 9.10; die Monatssumme und `GET /api/usage` bleiben unverändert. Die Auswertung (Anteil aus dem Zwischenspeicher) gehört zur Vorlage von 9.11.
- **Vision-Frage, die entschied:** „Sollen die Zahlen ab sofort gesammelt werden, auch wenn du sie erst mit der neuen Statistik siehst?“ → ja (C).
- **Konfidenz zum Zeitpunkt:** hoch – Feldnamen aus der Dokumentation des Anbieters, bestehendes Muster der Verbrauchszeile (ADR-023), rein additiv. Ob OpenRouter die Felder bei jedem ausführenden Anbieter meldet, belegt erst die Messung (V.36 Punkt 4).
- **Umkehrbarkeit:** billig – zwei optionale Felder; Entfernen hieße nur, sie nicht mehr zu schreiben.
- **Konsequenzen:** `docs/architecture.md` Abschnitt 6 (Logging, Metriken) und 7 (Verbrauch) nachgezogen. Messung an echten Anfragen (V.36 Punkt 4) nach dem Einspielen, in der Cloud-Session kein Schlüssel. 9.11 bekommt die Cache-Zahlen als Kennzahl für seine Vorlage. Verworfen: A (keine Rückschau), B (doppelte Arbeit an der Anzeige vor 9.11).
- **Abgeleitete Regel:** keine

---

#### ADR-100: Verbrauch je Welt und Geschichte – Kennungen in der Verbrauchszeile, eigene Seite „Verbrauch“, schnellerer YAML-Leser (9.11)

- **Datum:** 2026-11-04
- **Entscheider:** Eigentümer (Mockup `mockup-9.11.html` vorher/nachher; Auswahlfragen: Ort „A: Seite Verbrauch“, Speicher „1: Format bleibt“, Zuordnung „So übernehmen“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.11 – Vorlage mit Mockup zu Beginn vorgesehen, ADR-090; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (Observability Metriken und Datenmodell bleiben `[BELASTBAR]`; keine neue Beziehung zwischen Modulen – `api` liest die Namen der Welten und Geschichten über die öffentlichen Schnittstellen von `canon` und `manuscript`, wie bisher)
- **Kategorie:** Datenmodell (4, zwei optionale Felder je Verbrauchszeile – Option C aus ADR-023, damals bewusst nicht gewählt); API-Vertrag (5, additiv: neuer Endpunkt der Auswertung, `POST /api/images/generate` nimmt optional ein Ziel an); interne Änderung in `storage` (Leser und Schreiber des Dateikopfs)
- **Kontext:** V.37, Befund 2 der Bewertung nach Phase 8. Bestandsaufnahme 2026-11-04: Alle KI-Abläufe kennen ihre Welt; Schreiben, Kurzfassung und Gesamtzusammenfassung auch die Geschichte; Weltenbauer, Bild beschreiben und Aussehen nur die Welt; Bild erzeugen kennt kein Ziel (die Oberfläche kennt es). Zählung auf dem Server (nur Anzahl): 2026-10 1.094 Anfragen, 2026-11 bis zum 04. 81 – zusammen 1.175 Zeilen ohne Welt, nicht nachträglich zuzuordnen. Messung auf dem Mac mit 1.100 Zeilen im neuen Format: eine Anfrage schreibt die ganze Monatsdatei in 370 ms neu, Lesen eines Monats 240 ms; mit libyaml (in PyYAML 6.0.3 enthalten, `yaml.__with_libyaml__` wahr) Ausgabe 30 statt 140 ms, Einlesen 34 statt 226 ms; eine Zeile je Anfrage anhängen (JSON) ca. 3 ms. Seit 9.10 (ADR-099) tragen die Zeilen die Cache-Token.
- **Optionen:** Ort: A eigene Seite „Verbrauch“ / B je Welt ein Reiter und je Geschichte ein Block / A und B. Speicher: 1 Format bleibt, Leser und Schreiber über libyaml / 2 neue Zeilenform zum Anhängen mit Umzug der Monatsdateien / 3 nichts ändern. Zuordnung: Vorschlag der Vorlage / Weltenbauer aus dem Manuskript zur Geschichte.
- **Entscheidung:** A, 1, Zuordnung nach Vorschlag.
  - **Datenmodell:** Jede neue Zeile in `system/verbrauch/JJJJ-MM.md` trägt `welt` und `geschichte` – nur Kennungen, kein Text (ADR-021); `geschichte` ist `null`, wenn die Anfrage keiner Geschichte gehört. Ältere Zeilen ohne die Felder bleiben gültig und zählen als „ohne Zuordnung“.
  - **Zuordnung:** Schreiben, Kurzfassung, Gesamtzusammenfassung → Welt und Geschichte; Weltenbauer (auch aus dem Manuskript), Bild beschreiben, Aussehen → Welt; Bild erzeugen → Welt bei Eintragsbild und Karte, Welt und Geschichte beim Titelbild, sonst ohne Zuordnung; Anfragen mit Gast-Figuren → Welt und Geschichte, in der sie auftreten. Gelöschte Welten und Geschichten (ADR-098) bleiben mit ihren Zeilen und erscheinen mit Vermerk „gelöscht“.
  - **Schnittstelle:** neuer Endpunkt `GET /api/usage/stats?month=JJJJ-MM` (ohne `month`: alle Monate) mit Summen gesamt, je Welt, je Geschichte, „Welt selbst“ und „ohne Zuordnung“; je Gruppe Anfragen, Token ein, aus, gesamt, Kosten, Anfragen ohne Kosten, Cache-Token gelesen und der Anteil an den gemeldeten Eingabe-Token, Aufteilung nach Art und nach Modell; dazu die vorhandenen Monate. `POST /api/images/generate` nimmt optional `world` und `story`. `GET /api/usage` bleibt.
  - **Anzeige:** eigene Seite „Verbrauch“ in der Seitenleiste mit Zeitraum (Monat oder „Alle Monate“), Tabelle je Welt, aufklappbar zu Geschichten und „Welt selbst“, Aufteilung nach Art, Modelle sortierbar nach Anzahl oder Token-Menge, Klick auf eine Geschichte zeigt dieselbe Aufteilung für sie; Smartphone mit Karten statt Tabelle. Im Konto bleibt die Monatssumme mit Verweis auf die Seite.
  - **Speicher:** Format unverändert; `storage` liest und schreibt den Dateikopf über die C-Klassen von PyYAML (libyaml), wenn vorhanden, sonst wie bisher – mit denselben strengen Regeln für Wahrheitswerte, Zahlen und Zeitangaben. Keine neue Abhängigkeit.
- **Vision-Frage, die entschied:** „Willst du den Verbrauch an einer Stelle über alle Welten sehen, oder bei jeder Welt und Geschichte für sich?“ → an einer Stelle.
- **Konfidenz zum Zeitpunkt:** hoch für Datenmodell und Speicher (gemessen, bestehendes Muster der Verbrauchszeile); mittel für die Anzeige (ob sie im Alltag so genutzt wird, zeigt erst die Nutzung).
- **Umkehrbarkeit:** billig – zwei optionale Felder, ein additiver Endpunkt, eine Seite; der Leser fällt ohne libyaml auf den bisherigen zurück.
- **Konsequenzen:** FR-037 angelegt. `docs/architecture.md` Abschnitte 4, 6 und 7 bei der Umsetzung. Verworfen: B und A+B (kein Vergleich zwischen Welten bzw. doppelte Anzeige), Speicher 2 (Datenumzug ohne Not, Messung zeigt 1 als ausreichend) und 3 (wächst mit der Nutzung), Weltenbauer aus dem Manuskript zur Geschichte. Die Statistik beginnt mit dem Einspielen von 9.11; frühere Anfragen bleiben in „ohne Zuordnung“, die Monatssummen bleiben vollständig.
- **Abgeleitete Regel:** keine

---

#### ADR-101: Recherche über Wikipedia und das offene D&D-Regelwerk, sparsamere Websuche, Namenslisten und Fragenliste je Art (9.12)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Auswahlfragen zur Vorlage aus `docs/research/quellen-und-recherche.md`: Recherche zuerst Rückfrage „Baustein Wikipedia?“, dann „Gibts keine Datenbanken oder spezielle RPG-Hintergrundseiten?“, danach „Wikipedia + D&D-Regelwerk“; Namen „Offene Namenslisten“; Anleitungen „Ja, Fragenliste“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]`
- **Phasentyp-Kontext:** ERKUNDUNG innerhalb der UMSETZUNG-Phase 9 (Schritt 9.12, ADR-090 – Ergebnis der vorgesehenen Vergleichsstudie, nicht reaktiv)
- **Reifegrad-Wirkung:** keine jetzt. Die Umsetzung bringt eine neue Verantwortung (Abruf externer Quellen auf dem Server); ob als Teil von `ai_gateway`/`api` oder als neues Modul, entscheidet die Vorlage des Umsetzungsschritts (Kategorie 1/2).
- **Kategorie:** Externe Abhängigkeit (3: Wikimedia-API, Open5e-API, Daten von GeoNames und Wikidata); Lizenz und Compliance (8: CC BY-SA, CC BY 4.0, CC BY, CC0 – Quellenangaben)
- **Kontext:** V.35 H1 und V1. Erkenntnisdokument `docs/research/quellen-und-recherche.md` (2026-11-05): Die Websuche über das OpenRouter-Plugin `web` kostete 4–15 ct je Antwort, vor allem weil die eigene Suche von Grok 15.000–83.000 Token Suchtext ins Modell gibt; die Suchgebühr selbst (Exa 0,7 ct) ist klein. Oktober: ca. 26 solche Anfragen, zusammen ca. 1,90 $. Fandom (automatische Abrufe und KI-Nutzung laut Bericht untersagt, Bedingungen nicht abrufbar), World Anvil (Zugang auf Antrag, keine kommerzielle Nutzung) und TV Tropes (keine Schnittstelle, nicht kommerziell) sind nicht einbindbar.
- **Optionen:** Recherche: A Plugin einstellen (Exa, 3 Treffer) / B eigener Baustein Wikipedia / B mit offenem D&D-Regelwerk / C eigene Such-API (Brave, Tavily) mit Konto / D nichts. Namen: N1 nur Sprachmodell / N2 offene Namenslisten / N3 Behind the Name / N4 Generatoren im Netz. Anleitungen: Fragenliste je Art / nichts.
- **Entscheidung:** Recherche B mit D&D-Regelwerk plus A; Namen N2; Fragenliste je Art.
  - **Recherche:** Im Weltenbauer kann das Skriptorium selbst in Wikipedia (de und en, MediaWiki-API) und im offenen D&D-Regelwerk (SRD 5.1 über Open5e) suchen und gekürzte Auszüge der besten Treffer mit Fundstelle an das Modell geben – kein Konto, keine Suchgebühr; Menge des Suchtexts begrenzt (Richtwert 3.000 Token). Nur der Suchbegriff geht an die Quelle, keine Texte der Geschichten. Pflichten: eigener User-Agent mit Kontakt (Repo-Adresse), Anfragen nacheinander, Rückzug bei Drosselung; aus Open5e nur Inhalte mit offener Lizenz (SRD 5.1, CC BY 4.0) – bei der Umsetzung je Dokument prüfen.
  - **Websuche:** bleibt für alles andere, mit fester Suchmaschine Exa und 3 Treffern statt der eigenen Suche des Anbieters.
  - **Namen:** offene Listen (Orte je Land aus GeoNames, CC BY; Vor- und Nachnamen aus Wikidata, CC0) werden einmal aufbereitet und mit dem Programm ausgeliefert; daraus entstehen ähnlich klingende neue Namen bzw. Vorbilder für das Modell. Länder wählt der Eigentümer bei der Umsetzung. Kein Dienst zur Laufzeit.
  - **Anleitungen:** eigene kurze Fragenliste je Art (Figur, Ort, Gegenstand, Kultur) in eigenen Worten; Ratgebertexte werden nicht übernommen.
- **Vision-Frage, die entschied:** „Sollen Recherche und Namenshilfe im Skriptorium selbst stecken – kostenlos, aber auf Wikipedia, das D&D-Regelwerk und mitgelieferte Listen begrenzt –, oder reicht die Websuche über OpenRouter?“ → im Skriptorium selbst, die Websuche bleibt daneben.
- **Konfidenz zum Zeitpunkt:** hoch für Kosten und Nutzungsbedingungen von Wikipedia, GeoNames und Wikidata (Herstellerseiten); mittel für Open5e (Lizenz je Dokument und Drosselung nicht vollständig dokumentiert) und für die Ersparnis der Exa-Einstellung (nicht gemessen); mittel für den Klang der gebildeten Namen.
- **Umkehrbarkeit:** billig – jede Quelle ist einzeln abschaltbar, keine gespeicherten Daten ändern sich.
- **Konsequenzen:** Umsetzung als V.44 (Recherche und Websuche), V.45 (Namenslisten), V.46 (Fragenliste je Art) mit Landeplatz 9.15, je mit eigener Vorlage (Architektur, Mockup) und – wo Daten nach außen gehen – Prüfung durch eine getrennte Instanz. Quellenangaben (GeoNames, Wikipedia, SRD) im Programm und in der README. Verworfen: C (neues Konto mit Secret für wenige Dollar im Monat), N1 allein, N3 (nur Vornamen, Schlüssel), N4 (nicht einbindbar), Fandom, World Anvil, TV Tropes (Bedingungen).
- **Abgeleitete Regel:** keine

---

#### ADR-102: Weltbezug je Gast und Einpassen durch den Weltenbauer (9.13)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Rückfrage zur Bestandsaufnahme: „A wie geplant“ gegen die Empfehlung „auf später“; Mockup `mockup-9.13.html` vorher/nachher; Auswahlfragen: Bedienung „So übernehmen“, Geltung „Je Geschichte“, Heimatwelt „Weglassen, wenn Weltbezug da“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.13 – Vorlage zu Beginn vorgesehen, ADR-090; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (keine neue Beziehung zwischen Modulen: `context` liest Geschichte und Kanon wie beim Schreiben, `api` streamt über `ai_gateway` wie beim Aussehen)
- **Kategorie:** Datenmodell (4, ein optionales Feld je Gast-Verbindung); Kontext-Zusammenstellung (1, Gast-Block der Schreib-Anfrage); API-Vertrag (5, additiv: Feld in der Antwort, zwei neue Routen)
- **Kontext:** V.34 / Option A aus `docs/research/wandernde-figuren.md` (8.12). Probe des Eigentümers 2026-10-21: „Gastfiguren funktionieren auch“, kein benannter Mangel. Server 2026-11-05: 0 Gast-Verbindungen, 0 Fakten „nur diese Geschichte“ in 11 Geschichten. Heute zeigt die Anfrage einen Gast mit „Gast aus der Welt …“ und dem ganzen Eintrag aus der Heimatwelt; wie die Figur in die neue Welt passt, ließ sich nur über einzelne Fakten festhalten.
- **Optionen:** Weiter: auf später (9.15) / nur Einpassen über vorhandene Fakten / A wie geplant. Geltung: je Geschichte / je Welt. Heimatwelt-Abschnitt: weglassen, wenn ein Weltbezug da ist / immer mitschicken.
- **Entscheidung:** A wie geplant, je Geschichte, Heimatwelt-Abschnitt weglassen, wenn ein Weltbezug da ist.
  - **Datenmodell:** Jede Gast-Verbindung im Kopf der Geschichte (`gast_verbindungen`) kann ein Feld `weltbezug` tragen (Text: Herkunft, Beziehungen, Besitz, Rolle in der Welt der Geschichte). Leer bzw. fehlend heißt: kein Weltbezug; Dateien ohne das Feld bleiben gültig und unverändert. Der Eintrag in der Heimatwelt bleibt unberührt.
  - **Anfrage beim Schreiben:** Hat ein Gast einen Weltbezug, steht er unter dem Eintrag als Abschnitt „In dieser Welt („‹Welt der Geschichte›“)“, und Abschnitte des Eintrags, deren Überschrift mit „In“ oder „Im“ beginnt und den Namen der Heimatwelt nennt, fallen weg (Konvention: weltneutral oben, Heimatwelt in „In ‹Welt›“). Ohne Weltbezug bleibt die Anfrage unverändert.
  - **Einpassen:** „✨ Einpassen vorschlagen“ streamt einen Vorschlag des Weltenbauers aus dem Eintrag der Figur, der Beschreibung der Welt der Geschichte und den Namen ihrer Einträge, optional mit einem Wunsch des Autors; nichts wird gespeichert, der Autor übernimmt den Text ins Feld und speichert. Modell wie beim Weltenbauer (Aufgabe `weltenbau`, ADR-096), gezählt als `weltenbau` bei Welt und Geschichte (ADR-100).
  - **Schnittstelle:** `PUT …/stories/{s}/guests/{welt}/{eintrag}` mit `{relation}` setzt den Weltbezug; `POST …/stories/{s}/guests/{welt}/{eintrag}/fit` mit `{model?, wish?}` streamt den Vorschlag; `guest_links` in der Antwort einer Geschichte tragen `relation`.
- **Vision-Frage, die entschied:** „Soll eine Figur, die in eine andere Welt wechselt, dort eine eigene Vorgeschichte bekommen – und soll die KI dann ihr altes Leben weglassen?“ → ja, je Geschichte, altes Leben weglassen.
- **Konfidenz zum Zeitpunkt:** hoch für Datenmodell und Schnittstelle (bestehendes Muster); mittel für die Erkennung des Heimatwelt-Abschnitts (hängt an der Konvention); mittel für den Nutzen (bisher keine Nutzung belegt).
- **Umkehrbarkeit:** billig – ein optionales Feld, zwei additive Routen; ohne Weltbezug ändert sich nichts.
- **Konsequenzen:** Abschnitt 4 von `docs/architecture.md` bei der Umsetzung; Regel-002: Die Schreib-Anfrage ändert sich nur für Gäste mit Weltbezug, die Testgeschichten haben keine – Gleichheit wird per Test belegt, die Probe im Alltag liegt beim Eigentümer. Verworfen: „auf später“ und „nur Einpassen“ (Wunsch des Eigentümers), je Welt (näher an einem eigenen Kanon-Eintrag, mehr Aufwand), Heimatwelt immer mitschicken.
- **Abgeleitete Regel:** keine

---

#### ADR-103: Kontexttreue belastbar bis etwa 30 Kapitel; Nachmessen ab 25 Kapiteln (9.14)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Auswahlfrage: „Belastbar bis ~30 Kapitel“ – die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG innerhalb der UMSETZUNG-Phase 9 (Schritt 9.14, geplant in ADR-090; nicht reaktiv)
- **Reifegrad-Wirkung:** NFR Kontexttreue Referenzumfang `[VORLÄUFIG]` → `[BELASTBAR]` mit Geltungsgrenze
- **Kategorie:** – (Nachweis zu den Erfolgskriterien der Vision, Abschnitt 4; Beförderung eines Architektur-Bestandteils)
- **Kontext:** ADR-057 (D.4) hatte den Nachweis an „Geschichte des Eigentümers“ (39.051 Wörter, 4 Kapitel) mit Hochrechnung erbracht, mit der Einschränkung, dass nicht genannte Kanon-Einträge bei langen Kapiteln fehlten; ADR-062 (6.3) gab dem Kanon bis zu 30 % der Kapazität vor den letzten Seiten, die Technik-Prüfung an einer großen Geschichte stand aus.
- **Messung (2026-11-05, Server, Anfrage im Container gebaut, ohne KI, nur Zahlen gelesen):** größte Geschichte 94.682 Wörter in 9 Kapiteln (13.383 / 13.832 / 12.136 / 13.316 / 1.609 / 6.591 / 13.691 / 14.000 / 6.124), Kurzfassungen 1–8 geprüft (166–223 Wörter), Gesamtzusammenfassung 560 Wörter. Anfrage für Kapitel 9: geschätzt 29.793 von 30.000 Token – Rahmen 302, Welt 32, Schreibweise 104, 6 Regeln 1.332, Handlungsstand 1.101, 8 Kurzfassungen 3.121, Anweisung und Vorgaben 447, Kanon-Auffüllung 14 Einträge 5.701, letzte Seiten 14.944 (ca. 7.800 Wörter). Alle 20 Kanon-Einträge der Welt in der Anfrage; mit 5 Figuren per `@`: 3 als Verweis, 11 in der Auffüllung, wieder 20 von 20, gleiche Größe.
- **Entscheidung:** Kontexttreue gilt als belastbar für Geschichten bis etwa 30 Kapitel dieser Größe (ca. 13.000 Wörter je Kapitel). Begründung der Grenze: Jede Kurzfassung kostet ca. 390 Token und gehört zur festen Rangstufe 3; sie nimmt den Platz den letzten Seiten. Bei gleichem Kanon bleiben ab ca. 34 Kapiteln weniger als 5.000 Token (ca. 2.600 Wörter) wörtliche Seiten; ab ca. 60 Kapiteln passen die festen Teile nicht mehr, und die Anfrage wird abgelehnt (nichts wird still weggelassen). Neuer Querschnitt-Schritt D.25: nachmessen, sobald eine Geschichte 25 Kapitel erreicht.
- **Vision-Frage, die entschied:** „Reicht dir ‚kein Kontextverlust‘ für Geschichten bis etwa 30 Kapitel – und wir messen neu, bevor eine Geschichte diese Grenze erreicht?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für Vollständigkeit und Größe (gemessen an der größten echten Geschichte); mittel für die Grenze (Hochrechnung bei gleichbleibendem Kanon und gleicher Kapitelgröße).
- **Umkehrbarkeit:** billig – eine Neueinstufung, keine Änderung am Programm.
- **Konsequenzen:** 9.14 erledigt; ADR-062 technisch abgenommen (Kanon vollständig in der Anfrage). `docs/architecture.md` Abschnitte 6 und 9 angepasst. Bei größeren Welten greift die 30-%-Grenze des Kanons; das deckt D.25 mit ab.
- **Abgeleitete Regel:** keine

---

#### ADR-104: Pflichtfrage nach Phase 9 – weiterbauen mit drei kleinen Umbauten

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Auswahlfrage: „Weiterbauen mit Umbau“); Empfehlung der KI und der getrennten Instanz
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 9 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (Umbau innerhalb der Module, Schnittstellen höchstens additiv)
- **Kategorie:** Architektur (Pflichtfrage nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** Bewertung durch eine getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend), `docs/research/bewertung-phase-9.md`: Fundament gesund (pytest 1.123, 99,87 %; vitest 558, 98,83 % Anweisungen; 0 Platzhalter; alle Modulkanten auf der Karte; Reaktiv-Quote 0/10; Phase 9 bei 15 von 15 Schritten), kein Befund „hoch“. Befunde „mittel“: (1) die Lese- und Schreibfunktionen der Abschnittsregel im Server (`read_section`, `put_section` u. a.) haben keinen Aufrufer außer Tests – von der bauenden KI per grep bestätigt; (2) `drop_world_sections` vergleicht per Teilstring; (3) ADR-103 belegt die Vollständigkeit der Anfrage, nicht die Textqualität; (4) verwaiste Kennungen nach dem Löschen eines Kanon-Eintrags (V.43); (5) `ImageGenerate.tsx` (ca. 355 Zeilen, 14 Zustände) und `EntryImages.tsx` wachsen im Muster, das in Phase 8 zum Umbau von `WorldMaps` führte; (6) Verbrauchsspeicher trägt die heutige Nutzung, nicht beliebig mehr. Empfehlung: gezielt umbauen, klein, danach weiterbauen; neu aufsetzen „nichts im Code spricht dafür“. Stellungnahme der bauenden KI: Zustimmung; U.2 mit V.38 zusammenlegen (einen echten Nutzer geben statt zurücknehmen), U.1 unmittelbar vor die Bildschritte, Auslöser für den Verbrauchsspeicher als Schritt mit ID.
- **Entscheidung:** weiterbauen mit
  - **10.1** Löschkaskade für Kanon-Einträge (V.43, U.3 der Bewertung) – Vorlage und ADR;
  - **10.2** Abschnittsregel im Server nutzen: SillyTavern-Export liest „Wesen“ über `read_section` (V.38), `drop_world_sections` auf Wortgrenze (U.2);
  - **10.4** Bildansichten zerlegen (`ImageGenerate.tsx`, `EntryImages.tsx`; Verhalten unverändert; U.1) vor den Bildschritten 10.5–10.8;
  - Querschnitt D.26: Verbrauchsspeicher neu bauen, sobald ein Monat 3.000 Anfragen erreicht.
  Verworfen: weiterbauen ohne Umbau (die Bildschritte würden in die wachsenden Komponenten gehen), neu aufsetzen.
- **Vision-Frage, die entschied:** „Ist dir recht, dass vor neuen Bild- und Kanon-Funktionen drei kleine Aufräum-Schritte kommen, damit sie stabil dazukommen?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch gegen einen Neuaufbau, mittel für den Zuschnitt der Umbauten; Umkehrbarkeit billig.
- **Konsequenzen:** Phase 10 beginnt mit 10.1 und 10.2; Pflege der Dokumente (Reifegrad-Tabelle, Kostenschätzung, Status von V.34/V.36/V.37, kürzere Reaktiv-Zeile in Teil A, Logbuch-Verdichtung) im Phasenabschluss.
- **Abgeleitete Regel:** keine

#### ADR-105: Planung von Phase 10; V.20 verworfen

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Auswahlfragen: Themen „Kanon-Pflege“, „Bilder“, „Schreiben nachvollziehen“ – „Weltenbauer“ nicht gewählt; V.20/V.21 „V.20 verwerfen, V.21 später“ nach Rückfrage zu „Figurenkarten“; Auflösung bei der Bilderzeugung „Ja, in Phase 10“ nach seiner Frage, ob sich die Auflösung einstellen lässt)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 9, Schritt 9.15 – Replanning)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** – (Planung, Replanning nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** 9.15 überführt V.20, V.21, V.23, V.24, V.33, V.38–V.46 in eine neue Phase oder verwirft sie. Vision-Abgleich 2026-11-05 ohne verwaiste Elemente. Frage des Eigentümers: Bilder kommen immer klein – das Skriptorium schickt nur das Seitenverhältnis; 27 von 63 Bildmodellen bei OpenRouter bieten `resolution` (1K/2K/4K u. a.), 11 eine Qualitätsstufe (Katalog 2026-11-05); die Grenze für gespeicherte Bilder (5 MB, 4.096 Pixel) passt zu 4K nicht sicher.
- **Entscheidung:**
  - **Phase 10 „Kanon-Pflege, Bilder und Nachvollziehbarkeit“** (UMSETZUNG, 11 Schritte): 10.1 Löschkaskade für Kanon-Einträge (V.43), 10.2 Abschnittsregel im Server nutzen und Export liest „Wesen“ (V.38), 10.3 Aussehen herauslösen für Orte und Gegenstände (V.39), 10.4 Bildansichten zerlegen, 10.5 Auflösung und Qualität bei der Bilderzeugung (neu), 10.6 Bilder im Manuskript und im E-Book (V.23), 10.7 Bilder beim Schreiben mitschicken (V.33), 10.8 zweiter Bildanbieter (V.24), 10.9 vollständige Anfrage zum KI-Text festhalten (V.42), 10.10 Textqualität von Hermes 4 messen (V.41), 10.11 Planung der nächsten Ausbaustufe.
  - **Zurückgestellt** auf 10.11: V.21 Veröffentlichung, V.40 gesperrte Antwort aus dem Weltenbauer-Gespräch, V.44 Recherche, V.45 Namenshilfe, V.46 Fragenliste je Art.
  - **Verworfen:** V.20 Figurenkarten im Netz finden – Figurenkarten entwirft der Weltenbauer, die Recherche aus ADR-101 folgt; kein eigener Bedarf mehr.
- **Vision-Frage, die entschied:** „Was soll als Nächstes besser werden – der Kanon, die Bilder, das Nachvollziehen der KI-Texte oder der Weltenbauer?“ → Kanon, Bilder und Nachvollziehen; der Weltenbauer wartet.
- **Konfidenz zum Zeitpunkt:** hoch – Auswahl aus bekannten Wünschen; Umkehrbarkeit billig.
- **Konsequenzen:** Wucherungs-Schwelle für Phase 10: Default (Faktor 2 und mindestens 5 zusätzliche Schritte, also mehr als 22); neue Wünsche werden V-Schritte mit Landeplatz 10.11. Phasengrenze nach Phase 9 mit Vision-Abgleich, Onboarding-Prüfung und Pflichtfrage (ADR-104) erledigt.
- **Abgeleitete Regel:** keine

---

#### ADR-106: Löschen eines Kanon-Eintrags nimmt seine Verweise mit (10.1)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Mockup `mockup-10.1.html` vorher/nachher; Auswahlfragen: Verweise „Mitlöschen mit Folgenliste“, Bestätigung „Klick im Dialog“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.1 – Vorlage zu Beginn vorgesehen, ADR-105; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (keine neue Beziehung zwischen Modulen: der Ablauf über die Grenze `canon`/`manuscript` liegt in `api/flows/removal.py` wie beim Löschen einer Welt, ADR-098)
- **Kategorie:** Datenmodell (4, destruktive Kaskade); API-Vertrag (5, additiv: Vorschau-Route, gleiche Lösch-Route mit erweiterter Wirkung)
- **Kontext:** V.43, Befund 4 der Bewertung nach Phase 9: `CanonService.delete_entry` entfernt Datei, Bilder und Kartenmarkierungen; Fakten, geführte Figuren und Gast-Verbindungen mit der Kennung bleiben in Geschichten stehen. Da Kennungen aus dem Namen entstehen, hingen sie an einem später gleichnamig angelegten Eintrag. Server 2026-11-05: 148 Einträge, 0 geführte Figuren, 0 Fakten, 1 Gast-Verbindung, nichts verwaist.
- **Optionen:** Verweise mitlöschen mit Folgenliste / Löschen sperren, solange Verweise bestehen / wie heute. Bestätigung: Klick im Dialog / Namen eintippen.
- **Entscheidung:** Mitlöschen mit Folgenliste, Bestätigung per Klick.
  - **Vorschau:** `GET /api/worlds/{welt}/entries/{eintrag}/deletion-preview` nennt Bilder, Markierungen auf Karten und je betroffener Geschichte (eigene Welt und – als Gast – andere Welten): geführte Figur, Zahl der Fakten, Gast-Verbindung mit oder ohne Weltbezug. Die Oberfläche nennt dazu die Einträge, die den Eintrag mit `@` erwähnen; deren Text bleibt.
  - **Löschen:** `DELETE /api/worlds/{welt}/entries/{eintrag}` entfernt zusätzlich in jeder Geschichte der Welt die geführte Figur und die Fakten mit der Kennung und in Geschichten anderer Welten die Gast-Verbindung samt Weltbezug, dort auch geführte Figur und Fakten. Fakten und geführte Figuren bleiben, wo die Kennung in derselben Geschichte auch einen anderen Eintrag meinen kann (Gast mit gleicher Kennung bzw. Eintrag der eigenen Welt) – dieselbe Regel wie in ADR-098.
  - **Bestätigung:** ein Klick auf „Endgültig löschen“ im Dialog mit der Folgenliste (ohne Folgen: „Löschen“); `window.confirm` entfällt. Rückweg nur über die tägliche Sicherung.
- **Vision-Frage, die entschied:** „Soll das Löschen einer Figur auch ihre Spuren in deinen Geschichten mitnehmen – und reicht dir dafür ein Klick, wenn du vorher siehst, was mitgeht?“ → ja, ja.
- **Konfidenz zum Zeitpunkt:** hoch – bekanntes Muster aus ADR-098; Umkehrbarkeit: für die Daten teuer (Löschen), für die Entscheidung billig.
- **Konsequenzen:** FR-024 und FR-036 berührt; `docs/architecture.md` Abschnitte 3 und 4 bei der Umsetzung. Verworfen: Sperren (mehr Handarbeit vor jedem Löschen), wie heute (verwaiste Verweise), Namen eintippen (Einträge werden öfter gelöscht als Welten).
- **Abgeleitete Regel:** keine

---

#### ADR-107: Figurenkarte nimmt „Wesen“ über die Abschnittsregel; Weltabschnitte auf Wortgrenze (10.2)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Vergleich `mockup-10.2.html` vorher/nachher; Auswahlfragen: „Nur Abschnitt Wesen“, Rückimport „Am Ende, wie heute“, Funktionen „Behalten, Doku ehrlich“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.2 – Vorlage zu Beginn vorgesehen, ADR-105; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (Änderung innerhalb von `canon`)
- **Kategorie:** API-Vertrag (5, Inhalt der ausgegebenen Figurenkarte ändert sich; Änderung zu ADR-066); berührt Regel-003
- **Kontext:** V.38 und Befunde 1 und 2 der Bewertung nach Phase 9 (U.2, ADR-104). `card_for` trennte „personality“ an der wörtlichen Zeile `### Wesen` und nahm alles danach: Bei `## Wesen` (Vorlage seit 9.3, ADR-092) blieb „personality“ leer, bei `### Wesen` mitten im Text gingen Fähigkeiten, Geschichte und Beziehungen mit. Server 2026-11-05 (nur Anzahlen): 29 Figuren, 3 mit Wesen-Text (alle Ebene 3), davon 2 mit zu viel in „personality“; 0 Figuren mit „Wesen und Geschichte“ oder nur einer Zeile „- **Wesen:** …“; 0 Überschriften „In/Im ‹Welt›“. Die Lesefunktionen der Abschnittsregel im Server hatten keinen Aufrufer.
- **Optionen:** „personality“ = nur Abschnitt „Wesen“ / immer leer. Rückimport: „Wesen“ am Ende wie heute / an seinem Platz einsortiert. Ungenutzte Funktionen: behalten mit ehrlicher Doku / zurücknehmen.
- **Entscheidung:**
  - **Figurenkarte:** „personality“ ist der erste Abschnitt „Wesen“ mit Text – jede Ebene, mit Unterabschnitten, gefunden nach der gemeinsamen Abschnittsregel (`read_section`); „description“ ist der Text ohne genau diesen Abschnitt. Ohne Wesen-Text bleibt der Text ganz in „description“. Der frühere Name „Wesen und Geschichte“ zählt nicht als Wesen.
  - **Rückimport:** unverändert – der Import aus 6.8 hängt „personality“ als `### Wesen` ans Ende. Inhalt vollständig; stand „Wesen“ nicht am Ende, ändert sich die Reihenfolge der Abschnitte.
  - **Weltabschnitte:** `drop_world_sections` erkennt den Weltnamen in einer Überschrift „In …“/„Im …“ nur noch als ganzes Wort bzw. ganze Wortfolge (Wortgrenze statt Teilstring): „Im Eisenmeer“ und „In der Stadt am Eisenmeer“ fallen weg, „In Ysas Haus“ bei einer Welt „Ys“ nicht.
  - **Ungenutzte Funktionen:** `read_part`, `read_labelled`, `put_section`, `append_section` bleiben als zweite Umsetzung der Regel, geprüft an denselben gemeinsamen Testfällen wie die Oberfläche; Regel-003 und `docs/architecture.md` sagen offen, dass der Server Abschnitte liest und nur die Oberfläche sie schreibt.
- **Vision-Frage, die entschied:** „Soll eine Figur in SillyTavern Feld für Feld so ankommen, wie du sie im Skriptorium gegliedert hast?“ → ja; die Reihenfolge beim Wiedereinlesen ist dafür nicht wichtig.
- **Konfidenz zum Zeitpunkt:** hoch – Ursache und Bestand gemessen, Änderung auf zwei Funktionen begrenzt. Umkehrbarkeit billig (nur die ausgegebene Datei bzw. die Anfrage ändert sich, gespeichert wird nichts).
- **Konsequenzen:** FR-030; Tests für beide Ebenen, Unterabschnitte und den Rückimport; Regel-003 und `docs/architecture.md` Abschnitt 3 (canon) berichtigt. Verworfen: „personality“ leer (Feld wäre in SillyTavern nutzlos), Einsortieren beim Rückimport (neue Einfügefunktion für einen seltenen Weg), Zurücknehmen (10.3 bräuchte `read_part` vermutlich wieder).
- **Abgeleitete Regel:** keine (Regel-003 berichtigt)

---

#### ADR-108: „Aussehen herauslösen“ auch für Orte und Gegenstände; „Lage“ bleibt draußen (10.3)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Vergleich `mockup-10.3.html` vorher/nachher; Auswahlfragen: Knopf „Im Eintrag und im Fenster“, „Lage bleibt draußen“, „Beide Knöpfe“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[UI]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.3 – Vorlage zu Beginn vorgesehen, ADR-105; nicht reaktiv)
- **Reifegrad-Wirkung:** keine (Änderung innerhalb von `context`, `api` und `ui`)
- **Kategorie:** Anfrage an die KI (ändert ADR-083 – Herauslösen nur für Figuren – und die Bedienung aus ADR-094); berührt Regel-003
- **Kontext:** V.39. Server 2026-11-05 (nur Anzahlen): 19 Orte, keiner mit „Aussehen“, keiner gegliedert; 44 Gegenstände, 4 mit „Aussehen“, 39 mit Zweck, Verwendung, Auswirkung. Ohne „Aussehen“ bekommt ein Bild nur den Namen und den Textanfang bzw. den ersten Satz aus „Zweck“ (ADR-094). Grobe Wortzählung: bei 6 Orten und 13 Gegenständen steht erkennbar Sichtbares im Text.
- **Optionen:** Knopf im Eintrag und im Fenster „Bild erzeugen“ / nur im Fenster. „Lage“ eines Ortes aus der Anfrage nehmen / mitlesen. Im Fenster „✨ Aussehen herauslösen“ neben „✎ Selbst ergänzen“ / nur „✨“.
- **Entscheidung:**
  - **Anfrage:** `build_appearance` nimmt Figur, Ort und Gegenstand an, mit eigener Anweisung je Art: Ort – Bauweise, Größe, Material, Farben, Licht, Gelände und Pflanzen, sichtbare Spuren von Alter oder Zerstörung, ohne Lage und Weg, Bewohner, Geschichte, Bedeutung, Ereignisse; Gegenstand – Form, Größe, Material, Farbe, Oberfläche, Verzierungen, Inschriften, Zustand, ohne Zweck, Verwendung, Wirkung, Herkunft, Besitzer; Figur unverändert. Für alle: nur Übernehmen, nichts erfinden, Fließtext bis etwa 120 Wörter, sonst „KEIN AUSSEHEN“. Andere Arten lehnt der Server weiter ab.
  - **„Lage“:** Bei einem Ort nimmt der Server den Abschnitt „Lage“ vor der Anfrage heraus (`take_section`, gemeinsame Abschnittsregel, Regel-003) – das Bild bekommt „Lage“ ohnehin dazu (ADR-094). Ungegliederte Orte gehen ganz hinein; dort wirkt nur die Anweisung.
  - **Oberfläche:** „✨ Aussehen herauslösen“ steht wie bei Figuren im Eintrag (solange „Aussehen“ fehlt) und im Fenster „Bild erzeugen“; dort bei Ort und Gegenstand daneben „✎ Selbst ergänzen“ (bisher „✎ Im Eintrag ergänzen“, öffnet Bearbeiten). Übernehmen wie bei Figuren (ADR-083: leerer Abschnitt wird gefüllt, gefüllter fragt nach, sonst neuer Abschnitt am Ende).
- **Vision-Frage, die entschied:** „Sollen Bilder von Orten und Gegenständen zeigen, wie sie in deinem Text aussehen – auch wenn du dafür nicht selbst einen Abschnitt schreibst?“ → ja, mit Vorschlag der KI, den du vor dem Übernehmen änderst.
- **Konfidenz zum Zeitpunkt:** hoch – derselbe Ablauf wie bei Figuren, nur Anweisung und Freigabe der Arten neu. Umkehrbarkeit billig (Anfrage und Oberfläche; gespeichert wird nur, was der Autor übernimmt).
- **Konsequenzen:** FR-035; Tests der Anfrage je Art und der Knöpfe; Probe mit echter KI an einem Ort und einem Gegenstand (Eigentümer im Betrieb). Verworfen: Knopf nur im Fenster (Hinweis käme erst, wenn ein Bild ansteht), „Lage“ mitlesen (stünde im Bild doppelt), nur „✨“ (bei Einträgen ohne Sichtbares bliebe nur der Umweg über „Bearbeiten“).
- **Abgeleitete Regel:** keine (Regel-003: weiterer Leser im Server)

---

#### ADR-109: Auflösung und Qualität bei „Bild erzeugen“; erzeugte Bilder bis 4.096 Pixel (10.5)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Vergleich `mockup-10.5.html` vorher/nachher; Auswahlfragen: Voreinstellung „2K, wo angeboten“, Speichern „Bis 4.096 Pixel“, Qualität „Ja, wo angeboten“, Fotos „Bleiben bei 2.000“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.5 – Vorlage zu Beginn vorgesehen, ADR-105; nicht reaktiv)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** API-Vertrag (5, additiv: Auflösung und Qualität in Modellliste, Preis, Anfrage und Herkunft), Datenmodell (4, additiv: zwei Felder der Bildherkunft), Speichergrenze
- **Kontext:** Frage des Eigentümers „Bilder kommen immer klein“. Zwei Ursachen: Das Skriptorium schickt nur `aspect_ratio`, das Modell nimmt seine kleinste Stufe (meist 1K, etwa 1 Megapixel); und der Browser verkleinert beim Übernehmen jedes Bild auf 2.000 Pixel (`files.ts`, `IMAGE_SIDE`). Katalog 2026-11-05: 27 von 63 Modellen mit `resolution` (1K/2K, teils 512, 768, 1.5K, 4K), 11 mit `quality`. Preise je Stufe benennen die Anbieter uneinheitlich (Varianten `2k`, `4k`, `low_2k`, `high_resolution`, sonst nur ein Grundpreis oder Abrechnung nach Token). Server 2026-11-05: eingestellt ist Seedream 5.0 Pro (1K 0,045 $, 2K 0,09 $), 27 von 67 erzeugten Bildern; Pillow ist im Container nicht installiert.
- **Optionen:** Voreinstellung 2K / kleinste Stufe. Speichern bis 4.096 Pixel / bei 2.000 bleiben. Qualität anbieten / nur Auflösung. Hochgeladene Fotos bei 2.000 / auch bis 4.096.
- **Entscheidung:**
  - **Katalog und Anfrage:** Ein Bildmodell kennt seine Stufen `resolutions` und `qualities` (Werte wie im Katalog). `POST /api/images/generate` nimmt optional `resolution` und `quality`; ein Wert, den das Modell nicht anbietet, wird mit 422 abgelehnt. An OpenRouter gehen sie nur mit, wenn gesetzt.
  - **Voreinstellung:** Auflösung „2K“, wenn angeboten, sonst die erste Stufe des Modells; Qualität „auto“, wenn angeboten, sonst die erste Stufe. Modelle ohne Stufen: keine Auswahl, Anfrage wie bisher.
  - **Preis je Stufe:** `GET /api/images/price` nimmt optional `resolution` und `quality`. Gesucht wird die Preisvariante, die die Stufe nennt (`<qualität>_<auflösung>`, dann `<auflösung>`, klein geschrieben); sonst für Stufen über der kleinsten die Variante `high_resolution`; sonst für die kleinste Stufe der Grundpreis; sonst „Preis unbekannt“ – der echte Preis steht wie bisher nach dem Erzeugen da. Abrechnung nach Token bleibt „nach Verbrauch“. **Nachtrag 2026-11-05 (Probe, Eigentümer „Ja“):** Nennt ein Anbieter gar keine Preisvarianten, gilt sein Grundpreis für jede Stufe – Seedream 5.0 Lite berechnete 0,035 $ für 4K, angezeigt war „nicht ausgewiesen“.
  - **Speichern:** Erzeugte Bilder (Eintragsbilder und Titelbilder) verkleinert der Browser beim Übernehmen erst über 4.096 Pixel Seitenlänge (und weiter unter 16 Megapixel Leinwand für Safari); hochgeladene Fotos bleiben bei 2.000 Pixel. Die Server-Grenze je Bild steigt von 5 auf 12 MB (wie Karten), die Seitenlänge bleibt 4.096; die Grenze für gelieferte Bilder vor der Vorschau steigt von 25 auf 40 MB.
  - **Herkunft:** speichert Auflösung und Qualität, wenn gewählt (`aufloesung`, `qualitaet`; ältere Herkünfte ohne sie bleiben gültig); die Großansicht nennt die Auflösung, „Neu erzeugen“ übernimmt beide.
- **Vision-Frage, die entschied:** „Wie groß sollen deine Bilder standardmäßig werden – und darf ein Bild dafür doppelt so viel kosten?“ → 2K als Standard, Preis vorher sichtbar.
- **Konfidenz zum Zeitpunkt:** hoch für Auswahl, Anfrage und Speichern; mittel für die Zuordnung der Preise je Stufe (Benennung der Anbieter uneinheitlich, Rückfall „unbekannt“ bleibt ehrlich). Umkehrbarkeit billig (Auswahl und Grenzen; gespeicherte Bilder bleiben, wie sie sind).
- **Konsequenzen:** FR-035; Tests für Katalog, Preiszuordnung, Anfrage, Herkunft, Grenzen und das Fenster; Vertragsdatei der Antworten ergänzt; Probe mit echtem 2K-Bild durch den Eigentümer. Die Sicherung wächst je 2K/4K-Bild um etwa 1–5 MB. Verworfen: kleinste Stufe als Standard (Ursache der Frage bliebe), bei 2.000 Pixel bleiben (2K und 4K brächten nichts), Original unverändert speichern (PNG mit 15–25 MB, Metadaten blieben), Fotos ebenfalls bis 4.096 (Speicher ohne Anlass).
- **Abgeleitete Regel:** keine

---

#### ADR-110: Bilder im Manuskript und im E-Book (10.6)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Vergleich `mockup-10.6.html` vorher/nachher; Auswahlfragen: „Hochladen, Erzeugen, Kanon“, „Kopie in der Geschichte“, „Zeile mit Vorschau“, „Bleibt bis zum Löschen“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.6 – Vorlage zu Beginn vorgesehen, ADR-105; nicht reaktiv)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Datenmodell (4: Bildverweis im Kapiteltext, Bildordner je Geschichte), API-Vertrag (5, additiv: Bilder einer Geschichte), Editor
- **Kontext:** V.23. Eine Geschichte kennt nur ein Titelbild (ADR-075); Bilder zwischen Absätzen gibt es weder im Editor noch im E-Book. Server 2026-11-05 (nur Anzahlen): 11 Geschichten, 33 Kapitel (Median rund 10.000 Wörter), 0 Bilder in Kapiteln, 30 Bilder an Kanon-Einträgen. Der Editor zeigt Markdown-Quelltext (CodeMirror), nie gerendertes HTML.
- **Optionen:** Herkunft: hochladen, erzeugen und aus dem Kanon / nur hochladen und erzeugen. Kanon-Bild: Kopie in der Geschichte / Verweis auf den Eintrag. Editor: Zeile mit Vorschau / nur Zeile. Unbenutzte Bilder: bleiben bis zum Löschen der Geschichte / beim Speichern löschen.
- **Entscheidung:**
  - **Form im Kapiteltext:** ein eigener Absatz `![Beschriftung](bild:<datei>)`; `<datei>` ist ein Bild der Geschichte (`bild-<12 Hex>.<png|jpg|webp>`). Andere Ziele als `bild:` gelten nicht als Bild und bleiben Text.
  - **Ablage:** im Ordner der Geschichte unter `bilder/`, mit Herkunftsdatei wie bei Eintragsbildern (ADR-095); Grenzen wie Eintragsbilder (ADR-109). Der Browser speichert Kapitelbilder wie Titelbilder als JPEG (ADR-075: jedes Leseprogramm zeigt JPEG, WebP erst ab EPUB 3.3). Ein Bild aus dem Kanon kopiert der Browser beim Einfügen: Er lädt das Eintragsbild, wandelt es in JPEG und lädt es mit seiner Herkunft in die Geschichte hoch – der Server braucht dafür keine Bildbibliothek (Pillow fehlt im Container).
  - **Schnittstelle (additiv):** `POST …/stories/{geschichte}/images` (Inhalt, optional Herkunft) liefert den Dateinamen; `GET …/images/{datei}` liefert das Bild, `GET …/images/{datei}/origin` die Herkunft.
  - **Editor:** „＋ Bild“ bei den Werkzeugen des Kapitels mit „Bild hochladen“, „✨ Bild erzeugen“ (vorbelegt mit der markierten Stelle) und „Aus dem Kanon …“ (Eintrag, Bild, Beschriftung); die Zeile kommt an die Stelle des Cursors, darunter zeigt der Editor eine kleine Vorschau. Die Zeile bleibt gewöhnlicher Text.
  - **E-Book:** Eine Bildzeile wird `<figure>` mit dem Bild in voller Breite und der Beschriftung als `<figcaption>` und Alternativtext; nur Bilder, die im Text stehen und existieren, kommen ins Buch.
  - **KI:** Bildzeilen bleiben aus jeder Anfrage an die KI heraus (Schreiben, Kurzfassungen); das Bild selbst mitzuschicken ist 10.7.
  - **Aufräumen:** Bilder ohne Zeile bleiben, bis die Geschichte gelöscht wird.
- **Vision-Frage, die entschied:** „Sollen Bilder zur Geschichte gehören, auch wenn sie aus dem Kanon stammen – und willst du sie beim Schreiben sehen?“ → ja, als Kopie, mit Vorschau.
- **Konfidenz zum Zeitpunkt:** mittel-hoch – Standard-Markdown, das E-Book kennt Bilder schon vom Titelbild; neu ist die Vorschau im Editor. Umkehrbarkeit mittel (die Zeilen stehen dann in Kapiteln, bleiben aber lesbarer Text).
- **Konsequenzen:** FR-034, FR-035; Tests für Ablage, Kopie, Routen, E-Book, Anfrage ohne Bildzeilen und den Editor; E-Book mit Bild in einem Leseprogramm geprüft (Abnahme). Verworfen: nur hochladen/erzeugen (Umweg über Herunterladen), Verweis auf den Eintrag (Lücke im E-Book nach Löschen), nur Zeile (Bild erst im E-Book sichtbar), Löschen beim Speichern (Rückgängig verlöre das Bild).
- **Abgeleitete Regel:** keine

---

#### ADR-111: Bilder beim Schreiben mitschicken (10.7)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Vergleich `mockup-10.7.html` vorher/nachher; Auswahlfragen: „Bei den Einträgen“, „Nur das Hauptbild“, „Höchstens 4“, „Der Text gilt“ – jeweils die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.7 – Vorlage zu Beginn vorgesehen, ADR-105; nicht reaktiv)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Kontext-Zusammenstellung (1: Bildteile in der Schreib-Anfrage), API-Vertrag (5, additiv: Feld `images` im Schreib-Auftrag und im Ereignis `start`)
- **Kontext:** V.33 (aus 7.15, ADR-074). Beim Schreiben gehen nur Texte an die KI; Bilder an Kanon-Einträgen sieht sie nur beim „Bild beschreiben“. Server 2026-11-05 (nur Anzahlen): 23 Einträge mit Bildern (20 mit einem, 2 mit zwei, 1 mit sechs), Bilddateien im Median 109 KB, höchstens 473 KB. Grok 4.6, Grok 4.7 und Qwen 3.8 Max lesen Bilder, Hermes 4 nicht (Modellliste OpenRouter 2026-11-05). Eine Bildbeschreibung mit Grok 4.6 kostete 2.788 Token Eingabe, davon rund 200 Text – also etwa 2.500 Token je Bild (eine Messung).
- **Optionen:** Schalter bei den genannten Einträgen / hinter „⋯“. Hauptbild je Eintrag / alle Bilder. Obergrenze 4 / 2 / keine. Bei Widerspruch gilt der Kanon-Text / das Bild.
- **Entscheidung:**
  - **Auswahl:** je genanntem Eintrag (`@`-Verweise der Anweisung, danach Ort und Figuren einer neuen Szene; Gäste eingeschlossen) nur das Hauptbild (das erste), höchstens **4** Bilder in der Reihenfolge der Nennung. Einträge ohne Bild werden übergangen.
  - **Schalter:** Haken „Bilder mitschicken“ unter „Herangezogen:“, mit kleinen Vorschauen und geschätztem Aufpreis; er erscheint nur, wenn ein genannter Eintrag ein Bild hat, ist bei jeder Anfrage zuerst aus und nach dem Senden wieder aus (nie automatisch). Liest das gewählte Modell keine Bilder, ist er gesperrt, mit Hinweis.
  - **Anfrage:** `context` setzt vor die Anweisung einen Teil „Bilder“, der die Bilder der Reihe nach den Einträgen zuordnet und festlegt: Bilder ergänzen Aussehen, Kleidung, Licht und Umgebung; bei Widerspruch gilt der Kanon-Text. `api` hängt die Bilder an die letzte Nachricht wie beim „Bild beschreiben“ (ADR-074); `context` kennt `ai_gateway` weiterhin nicht. Ohne Haken bleibt die Anfrage Zeichen für Zeichen gleich.
  - **Budget:** Bilder zählen nicht gegen das Text-Budget von 30.000 Token, sie kommen obendrauf; die geschätzte Größe (Ereignis `start`) rechnet je Bild 2.500 Token hinzu. Ein Modell, das keine Bilder liest, lehnt der Server mit Meldung ab.
  - **Anzeige:** Die Verbrauchszeile unter dem Vorschlag nennt „mit N Bildern“. Gespeichert wird nichts davon; die Verbrauchsliste zählt die Anfrage wie jede andere als `schreiben`. Die vollständige Anfrage festzuhalten bleibt 10.9.
- **Vision-Frage, die entschied:** „Soll die KI beim Schreiben sehen, wie deine Figuren und Orte aussehen – und wer hat recht, wenn Bild und Text sich widersprechen?“ → ja, auf Knopfdruck, der Text hat recht.
- **Konfidenz zum Zeitpunkt:** mittel – der Weg ist vom „Bild beschreiben“ erprobt; die Wirkung auf den Text und die Token je Bild sind erst einmal gemessen. Umkehrbarkeit billig (Schalter, nichts gespeichert).
- **Konsequenzen:** FR-035; Tests für Auswahl, Obergrenze, Gäste, Szene, Sperre ohne Bildlesen, unveränderte Anfrage ohne Haken und die Oberfläche; die Token je Bild nach den ersten Anfragen aus dem Verbrauch nachprüfen. Probe nach Regel-002 entfällt: Ohne Haken bleibt die Anfrage gleich (Test), mit Haken entscheidet der Eigentümer im Alltag. Verworfen: Schalter hinter „⋯“ (erst nach Klick sichtbar), alle Bilder eines Eintrags (Kosten vervielfachen sich ohne Nutzen), Grenze 2 (Szene mit drei Figuren unvollständig), keine Grenze, Bild vor Text (Kanon ist die Quelle).
- **Abgeleitete Regel:** keine

---

#### ADR-112: Build der Oberfläche auf Node.js 26 (D.1)

- **Datum:** 2026-11-05
- **Entscheider:** Eigentümer (Versionstabelle bestätigt, Auswahl „26.12.1“ – die Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Querschnitt D.1 aus dem Ablaufdaten-Register; Versionswechsel, keine Architekturentscheidung – nicht reaktiv)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Abhängigkeit (3: Major-Wechsel der Laufzeitumgebung für Build und Entwicklung; Versionsregel ADR-002, `CLAUDE.md` Abschnitt 15 „Versionswahl“)
- **Kontext:** Node.js 24.21.0 baut und prüft die Oberfläche (CI, Dockerfile-Bauabschnitt, Sessionstart-Skript); im Betrieb läuft kein Node. Die Linie 26 erreicht am 2026-11-05 die Mindestreife (6 Monate, Patch-Versionen). Belege und Prüfsummen: `docs/research/versions-verifikation.md`, Abschnitt „Wechsel auf Node.js 26“.
- **Optionen:** 26.12.1 (neueste Minor mit Patch) / 26.13.0 (erste mit LTS-Etikett, ohne Patch) / bei Node 24 bleiben (Lebensende 2028-04-30).
- **Entscheidung:** Node.js **26.12.1** mit npm 11.20.0, `@types/node` 26.6.6, Docker-Bauabschnitt `node:26.12.1-slim`; `engines` `>=26.12.1 <27`. Alle übrigen Pakete bleiben (Vite, Vitest, ESLint, jsdom, Playwright unterstützen Node 26 nachweislich).
- **Vision-Frage, die entschied:** keine fachliche – die App bemerkt den Wechsel nicht; Frage war nur, ob die Reiferegel gilt oder das LTS-Etikett zählt → Reiferegel.
- **Konfidenz zum Zeitpunkt:** hoch – CI der tragenden Werkzeuge testet Node 26, lokale Prüfreihe und CI müssen grün sein. Umkehrbarkeit billig (Pins zurück auf 24.21.0).
- **Konsequenzen:** CI, Dockerfile, `scripts/session-start.sh`, `package.json`, README, Runbook, `docs/project-context.md` Abschnitte 3 und 8 (Ablaufdaten-Register: Node 26 bis 2029-04-30). Verworfen: 26.13.0 (verstößt gegen die Reiferegel, ohne Gewinn), bei 24 bleiben (Wechsel stünde später unter Zeitdruck).
- **Abgeleitete Regel:** keine

---

#### ADR-113: Hermes 4 bleibt wie heute (10.10)

- **Datum:** 2026-11-06
- **Entscheider:** Eigentümer („Hermes nutze ich nur, wenn andere Modelle sperren“; nach dem Nachlauf „Ja, nichts übernehmen“ – die Empfehlung; Längengrenze „Ja, V-Schritt anlegen“)
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[PERFORMANCE]`
- **Phasentyp-Kontext:** ERKUNDUNG innerhalb der UMSETZUNG-Phase 10 (Schritt 10.10, geplant in ADR-105) – nicht reaktiv
- **Reifegrad-Wirkung:** keine (NFR Kanon-Treue und Reaktionszeit beziehen sich auf grok-4.6)
- **Kategorie:** Anfrage an die KI (1, geprüft – keine Änderung)
- **Kontext:** Eigentümer 2026-10-22: Hermes 4 (`nousresearch/hermes-4-405b`) sperrt nicht, schreibt aber schwächer, „endlose Wiederholungen, selten“ (V.41). Messung nach Regel-002 in der Cloud-Session, Bericht `spikes/hermes-10.10/README.md`: grok-4.6 als Bezug, Hermes wie heute (Denken aus, Temperatur 0,8), `frequency_penalty` 0,3, dazu Temperatur 0,6, `repetition_penalty` 1,05 – je 3 Ketten an beiden Testgeschichten, Nachlauf mit je 3 weiteren Ketten für Hermes heute und die beste Einstellung; zwei verblindete Bewertungsrunden (Sprache und Kanon, je Geschichte eine getrennte Instanz). 42 Ketten, 3,20 $.
- **Befunde:** (1) Denken ist bei Hermes nicht nutzbar: Der einzige Anbieter (Nebius, fp8) liefert den Denktext ohne Trennmarke im Antworttext (an der echten Anfrage rund 300 Wörter vor der Prosa). (2) Die Schleifen sind nachgestellt: Hermes wie heute in Glimmergrund in 3 von 6 Ketten mit Vorschlägen über 1.000 Wörter, bis 6.438 Wörter an der Grenze von 8.000 Token. (3) Keine Einstellung wirkt nach Regel-002: Die bessere Gesamtnote der besten Einstellung aus 3 Ketten hielt im Nachlauf nicht (Salzmark 3,00 → 2,67, Glimmergrund 2,00 → 3,17); `frequency_penalty` erzeugt Wortsalat; grobe Schleifen werden seltener, aber nicht beseitigt (längster Vorschlag 1.247 Wörter samt Anfragetext). (4) grok-4.6 bleibt klar besser beim Kanon (Glimmergrund 0,33 widersprochene Proben gegen 1,83–3,00) und ohne Schleife; Hermes kostet ein Sechstel bis ein Drittel.
- **Optionen:** A nichts übernehmen; B Einstellung je Modell für Hermes (`frequency_penalty` 0,3, Temperatur 0,6); C Nachlauf vor der Wahl (gewählt, danach A).
- **Entscheidung:** A. Hermes 4 bleibt wählbar wie heute (aus dem Katalog, Denken aus, Temperatur 0,8); keine Einstellungen je Modell. Eine Obergrenze der Antwortlänge je Stufe gegen Endlosschleifen aller Modelle wird als V.51 mit Landeplatz 10.11 geplant.
- **Vision-Frage, die entschied:** Wie oft schreibt der Eigentümer mit Hermes? → nur, wenn andere Modelle sperren; ein Umbau für ein Ausweichmodell ohne belegte Wirkung lohnt nicht.
- **Konfidenz zum Zeitpunkt:** mittel – Schleifen und Denktext klar belegt; „keine Wirkung“ an 6 Ketten je Seite mit Noten eines Bewerters je Runde. Umkehrbarkeit billig (Einstellungen lassen sich später nachrüsten).
- **Konsequenzen:** kein Code; neu V.51; Werkzeug `spikes/hermes-10.10/` für spätere Modellvergleiche (Einstellungen je Variante ohne Eingriff ins Produkt, Schleifen-Kennzahlen, Verblindung). Verworfen: B (keine Wirkung nach Regel-002, Kanon im Mittel schlechter).
- **Abgeleitete Regel:** keine

---

#### ADR-114: Runware als zweiter Bildanbieter (10.8)

- **Datum:** 2026-11-07
- **Entscheider:** Eigentümer („Runware“, nach Vorlage mit Optionen Runware / Replicate / fal.ai / keiner und Nachfrage zur Freischaltung bei fal.ai)
- **Status:** Abgelöst durch ADR-129 (2026-12-08, Runware entfernt)
- **Tags:** `[OPERATIV]` `[ABHÄNGIGKEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.8 – Vorlage zu Beginn vorgesehen, ADR-105) – nicht reaktiv
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Externe Dienste (Kategorie 3); Schlüssel im Betrieb (Kategorie 6) folgt in der zweiten Vorlage
- **Kontext:** V.24 (ADR-076). Nachprüfung 2026-11-07 (`docs/research/bildanbieter.md`, Abschnitt „Nachprüfung für 10.8“): OpenRouter führt 63 Bildmodelle, fast nur geschlossene Modelle mit Filtern beim Hersteller; ein zweiter Anbieter bringt vor allem offene Modelle mit eigenem Filterschalter (FLUX dev, Z-Image, HiDream, SDXL, Pony, Community-Modelle) und niedrigere Preise. fal.ai prüft bei offenen Modellen immer, solange das Konto nicht freigeschaltet ist (schwarzes Bild bei Treffer; Weg zur Freischaltung nicht dokumentiert); Replicate verbietet Folter- und Verstümmelungsmotive in den Bedingungen; Runware prüft nur auf Anforderung (Integrationsdoku, nicht aus erster Hand belegt).
- **Optionen:** A Runware; B Replicate; C fal.ai; D keiner (V.24 verwerfen).
- **Entscheidung:** A – Runware wird als zweiter Bildanbieter neben OpenRouter angebunden. OpenRouter bleibt für alle heutigen Bildmodelle. Vor dem Bau: (1) Probe des Eigentümers im Runware-Playground mit kleinem Vorab-Guthaben ohne automatisches Nachladen (Eingangskriterium aus V.24); (2) zweite Vorlage mit Modell-Liste, Zuordnung Modell → Anbieter (`Services.images` hat heute einen Platz), Darstellung in der Bildauswahl (Mockup), Schlüssel als Umgebungsvariable nur auf dem Server und in der Cloud-Session, Kosten-Bremse und getrennter Prüfung.
- **Vision-Frage, die entschied:** „Was soll ein zweiter Bildanbieter bringen?“ → offene Modelle ohne Freischaltungs-Hürde für düstere, nicht pornografische Motive. Ob heute Bilder an Filtern scheitern, hat der Eigentümer nicht beantwortet – offen für die zweite Vorlage.
- **Konfidenz zum Zeitpunkt:** mittel – Preise und Kataloge am 2026-11-07 geprüft; Voreinstellung der Prüfung und Verfügbarkeit der offenen Modelle bei Runware erst mit der Probe belegt. Umkehrbarkeit billig (ein Adapter, eine Umgebungsvariable).
- **Konsequenzen:** neues Konto und neuer Schlüssel beim Eigentümer; `.env.example`, `docs/project-context.md` Abschnitt 5 und Kostenregister werden mit dem Bau ergänzt. Verworfen: B (Bedingungen schließen Motive aus, die in den Geschichten vorkommen können), C (Freischaltung ungewiss), D (Wunsch nach mehr Diversität, ADR-076).
- **Abgeleitete Regel:** keine

---

#### ADR-115: Bilder über Runware – Erwachseneninhalte ohne Prüfung, Modelle und LoRAs in den Einstellungen (10.8)

- **Datum:** 2026-11-07
- **Entscheider:** Eigentümer (zweite Vorlage zu 10.8, Auswahlfragen: Inhalte „Erlauben, Prüfung aus“; Schlagworte „Fließtext, ich passe an“; Technik „Ja, so bauen“; nach Klärung zu Civitai: Probebild „Ja“, LoRAs „Gleich in 10.8“, Modell-Liste „Ja, so bauen“)
- **Status:** Abgelöst durch ADR-129 (2026-12-08, Runware entfernt)
- **Tags:** `[OPERATIV]` `[SICHERHEIT]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.8 – zweite Vorlage vor dem Bau vorgesehen, ADR-114) – nicht reaktiv
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Sicherheit (Kategorie 6: Inhaltsvorgabe, Schlüssel), Datenmodell (Kategorie 4: Liste unter `system/`), Architektur (Kategorie 1: mehrere Bildanbieter in `ai_gateway`), API (Kategorie 5, additiv)
- **Kontext:** ADR-114 (Runware gewählt). Modellsuche und Probe in der Cloud-Session (`docs/research/bildanbieter.md`, „Modellsuche mit Schlüssel“): offene Modelle 0,003–0,02 $ je Bild; Community-Modelle aus Civitai nach Rechenzeit; `safety.checkContent` ohne Voreinstellung; nicht gelistete Civitai-Versionen lehnt Runware ab (`invalidModel`); epiCRealism XL VXIV 0,0025 $ in 7 s. Neuer Wunsch des Eigentümers: Erwachseneninhalte bis Bondage; die Wunsch-LoRA „Plastic Zip-Cuffs“ braucht das Grundmodell „MOSS Image“, das Runware nicht führt. Runwares Bedingungen §10 lassen offen, ob Inhalte zwischen fiktiven Erwachsenen erlaubt sind.
- **Optionen:** Inhalte A erlauben (Prüfung aus) / B wie bisher (Prüfung an) / C je Bild; Liste A fest im Code / B in den Einstellungen; Schlagworte A Fließtext / B Umsetzungs-Knopf; LoRAs A später / B in 10.8.
- **Entscheidung:**
  - **Inhaltsvorgabe:** Bei Runware wird `safety.checkContent` fest auf `false` gesetzt (im Code, Änderung nur per ADR – wie ADR-077). Erwachseneninhalte zwischen fiktiven Erwachsenen sind damit gewollt; sexuelle Darstellungen Minderjähriger bleiben ausgeschlossen (Runware §10, Gesetz). Ersetzt für Runware die Vorgabe „keine pornografischen Inhalte“ aus ADR-076/ADR-077; für OpenRouter bleibt ADR-077 unverändert (Hersteller-Filter, festgelegte Stufen).
  - **Mehrere Bildanbieter:** `Services.images` wird zu einer Zuordnung Anbieter → Adapter; das Ziel einer Anfrage folgt aus dem Kennungsformat (OpenRouter `a/b`, Runware-AIR `quelle:modell@version`). Ohne `RUNWARE_API_KEY` gibt es keine Runware-Gruppe. Bildauswahl als eine Liste mit Gruppen „OpenRouter“ und „Runware“.
  - **Liste in den Einstellungen:** neue Datei unter `system/` mit Grundmodellen (Kennung, Name, optionaler Zusatz zum Prompt) und LoRAs (Kennung, Name, Basis, Auslösewort, Standardgewicht). Hinzufügen per Kennung oder Civitai-Link; der Server prüft per `modelSearch` (Art, Basis), übernimmt ein gemeldetes Auslösewort (änderbar) und lehnt Unbekanntes ab. Vorbelegt: FLUX.2 [dev] `runware:400@1`, Z-Image-Turbo `runware:z-image@turbo`, HiDream-I1 Dev `runware:97@2`, epiCRealism XL VXIV `civitai:277058@1405120`.
  - **LoRAs in 10.8:** Im Dialog „Bild erzeugen“ sind bei einem Runware-Grundmodell die LoRAs mit passender Basis wählbar, je mit Gewicht; ihr Auslösewort wird an den Prompt gehängt.
  - **Prompt:** weiter Fließtext aus dem Kanon, änderbar; der Zusatz des Modells wird angehängt. Knopf „in Schlagworte umsetzen“ → V.52 (Landeplatz 10.11).
  - **Schlüssel:** `RUNWARE_API_KEY` als Umgebungsvariable nur auf dem Server und in der Cloud-Session, Eintrag in `.env.example`, nie im Browser oder Log; der Server ruft `accountManagement` nicht auf (die Antwort enthält die Schlüssel des Kontos).
  - **Kosten-Bremse:** Vorab-Guthaben ohne automatisches Nachladen (keine Ausgabengrenze je Schlüssel bei Runware gefunden); Kosten je Bild per `includeCost` in der Verbrauchsdatei (Art `bilderzeugung`); Preis vorher nur für Modelle mit festem Satz, sonst „Preis nach dem Erzeugen“.
  - **Prüfung:** getrennte Instanz vor dem Einspielen (Kategorie 6).
  - Verworfen: Prüfung an (blockiert gewünschte Motive); Schalter je Bild (ADR-077); feste Liste im Code (jedes Community-Modell bräuchte einen Code-Schritt); LoRAs später (Wunsch des Eigentümers).
- **Vision-Frage, die entschied:** „Sollen die Bilder über Runware auch explizite Erwachseneninhalte zeigen dürfen – mit dem Risiko einer Kontosperre?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für Ablauf und Kosten (Probe); mittel für Runwares Auslegung von §10 (Risiko: Sperre, Verlust höchstens des Restguthabens). Umkehrbarkeit billig (Konstante, Datei unter `system/`).
- **Umsetzung (Nachtrag 2026-11-07):** Die Zuordnung Anbieter → Adapter steht als zweites Feld `Services.runware` neben `Services.images` (OpenRouter); welcher Adapter eine Anfrage bekommt, entscheidet `image_routes` am Kennungsformat. Preis vorher: bei Runware-Modellen immer „Abrechnung nach Rechenzeit – Kosten nach dem Erzeugen“ (die Preissätze stehen nur in den Schemata der Runware-Doku, ein weiterer Abruf lohnt nicht). Getrennte Prüfung (Sonnet, 2026-11-07): keine Befunde hoch oder mittel, keine ASVS-Anforderung verletzt; zwei niedrige, optionale Befunde (Größengrenze der Antwort vor dem Dekodieren; beschädigte Listendatei sperrt die Modell-Liste) dem Eigentümer vorgelegt.
- **Konsequenzen:** `docs/project-context.md` Abschnitte 5 und 8 (Kostenregister), `.env.example`, `docs/architecture.md` (Beziehung `ai_gateway` → Runware) mit dem Bau; Mockup der Bildauswahl und der Einstellungen im Logbuch (`[ADR-ANGELEGT]` ADR-115); Tests; Probe mit echtem Bild nach dem Bau.
- **Abgeleitete Regel:** keine

#### ADR-116: Schreib-Anfragen im Wortlaut festhalten – letzte 50 je Geschichte, mit Antwort, eigener Reiter (10.9)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Vorlage mit Mockup zu 10.9, Auswahlfragen: Umfang „Alle, auch verworfene“ – Empfehlung der KI; Anzahl „Letzte 50 je Geschichte“ – Empfehlung war 20; Anzeige „Eigener Reiter ‚Anfragen‘“ – Empfehlung; Antwort „Ja, mitspeichern“ – Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.9 – „Freigabepflichtig: ja – neue Ablage“; als Vorlage vorgesehen, ADR-105) – nicht reaktiv
- **Reifegrad-Wirkung:** keine (Datenmodell bleibt `[BELASTBAR]`, rein ergänzende Dateien; keine neue Beziehung zwischen Modulen)
- **Kategorie:** Datenmodell (Kategorie 4); API rein ergänzend (Kategorie 5 nicht berührt)
- **Kontext:** V.42 / 10.9 (FR-013, FR-027): Zu einem KI-Text soll sich nachlesen lassen, was an die KI ging – heute hält der Verlauf nur Anweisung, Text und Modell übernommener Vorschläge fest (ADR-056); die Bausteinliste (`BuiltContext.blocks`) entsteht bei jeder Anfrage und wird verworfen. Befund 6 der Bewertung nach Phase 9: nicht in die Verbrauchsdatei, eigenes Ziel.
- **Optionen:** Umfang A alle abgeschickten Schreib-Anfragen / B nur übernommene; Anzahl 20 je Geschichte / 50 je Geschichte / 10 je Kapitel; Anzeige A eigener Reiter / B nur Verweis im Verlauf; Antwort mitspeichern ja / nein.
- **Entscheidung:**
  - **Umfang:** jede abgeschickte Schreib-Anfrage (Weiterschreiben, neue Szene) – fertig, abgebrochen oder fehlgeschlagen, übernommen oder verworfen. Nicht enthalten: Kurzfassungen, Weltenbauer, Bildbeschreibung, Bilder erzeugen.
  - **Ablage:** eine Datei je Anfrage `worlds/<welt>/stories/<geschichte>/anfragen/<zeit>.md`; Kopf: Zeit (UTC), Kapitel, Modell, Länge, Anweisung, Bausteinliste (Art, Bezeichnung, Token), geschätzte Token, Namen der mitgeschickten Bilder (keine Bilddaten), Ausgang (`ok`, `abgebrochen` oder Fehlerart), gemeldete Token und Kosten; Dateitext: die Nachrichten im Wortlaut und die Antwort der KI roh (mit Konflikt-Hinweis). Geschrieben am Ende des Streams, wo auch der Verbrauch gezählt wird. Höchstens **50 je Geschichte**; danach fällt die älteste weg (ca. 5 MB je Geschichte, in der Sicherung enthalten).
  - **Verknüpfung:** Das `start`-Ereignis trägt zusätzlich die Kennung der Anfrage; beim Übernehmen geht sie in den Verlaufseintrag (Feld ergänzend, alte Einträge ohne). Löschen eines Kapitels nimmt dessen Anfragen mit, die Kapitelnummern rücken nach wie beim Verlauf (9.9); Archivieren und Löschen der Geschichte nehmen den Ordner mit.
  - **Anzeige:** dritter Reiter „Anfragen“ neben „Manuskript | Verlauf“: Liste der letzten Anfragen der Geschichte (neueste oben; Zeit, Kapitel, Modell, Token, Kosten, übernommen/verworfen/abgebrochen, Anfang der Anweisung); Klick zeigt Bausteine mit Token und, aufklappbar, Wortlaut der Nachrichten und Antwort. Im Verlauf je KI-Text „Anfrage ansehen“, solange die Anfrage noch aufbewahrt ist.
  - `context` und der Schreib-Ablauf lesen die Anfragen nie – sie gehen nie wieder an die KI. Die Inhalte liegen im Datenverzeichnis, nicht im Log (Regel „Logs nur Metadaten“ bleibt).
  - Module: `manuscript` (Dateien, lesen, ergänzen, kürzen), `api` (Ablauf, lesende Routen), `ui` (Reiter, Verweis im Verlauf).
- **Vision-Frage, die entschied:** „Willst du auch bei verworfenen Vorschlägen sehen können, was die KI bekam?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – gleiches Speichermuster wie Verlauf und Fakten (ADR-003, ADR-056), Bausteinliste entsteht schon heute. Umkehrbarkeit billig (rollierende Ablage, nichts hängt davon ab).
- **Konsequenzen:** Je Anfrage ca. 100 KB; 50 Anfragen je Geschichte ca. 5 MB, in der täglichen Sicherung (ADR-036). Wer eine Anfrage nachlesen will, die älter als die letzten 50 ist, findet sie nicht mehr. `docs/architecture.md` Abschnitt 7 (Datenmodell) bekommt die Ablage mit dem Bau.
- **Abgeleitete Regel:** keine

---

#### ADR-117: Pflichtfrage nach Phase 10 – klein umbauen, danach weiterbauen

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Auswahlfrage: „Klein umbauen“); Empfehlung der KI und der getrennten Instanz
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[MODUL]` `[SECURITY]` `[METHODIK]`
- **Phasentyp-Kontext:** Phasengrenze nach Phase 10 (UMSETZUNG)
- **Reifegrad-Wirkung:** keine (Umbau innerhalb der Module; Nachtrag zum Bedrohungsmodell wird getrennt geprüft, 11.1)
- **Kategorie:** Architektur (Pflichtfrage nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** Bewertung durch eine getrennte Instanz (Sonnet, ohne Gesprächsverlauf, nur lesend), `docs/research/bewertung-phase-10.md`: Fundament gesund (pytest 1.293, 99,90 %; vitest 604, 98,83 % Anweisungen; 0 Platzhalter; alle Modulkanten auf der Karte; Reaktiv-Quote 0/10; Phase 10 bei 11 von 11), kein Befund „hoch“. Befunde „mittel“: (1) zweiter Bildanbieter in `ai_gateway` sauber, `api`/`ui` kennen Anbieter-Einzelheiten – Registry erst bei einem dritten Anbieter; (2) `ImageGenerate.tsx` nach dem Zerlegen in 10.4 von 452 auf 687 Zeilen gewachsen; (3) Vorbelegung des Bild-Prompts bei Figuren: Datenmodell trägt, es fehlt eine Schicht (deckt sich mit dem Befund des Eigentümers aus der Probe von 10.8); (4) wachsende Funktionen im Schreib-Ablauf; (6) Bedrohungsmodell und Architektur kennen Runware nicht. Niedrig bis mittel: (5) Anfrage-Ablage im ungenutzten Volltextindex, Trennzeilen ohne Maskierung. Von der bauenden KI nachgeprüft: (2), (5) und (6) per `wc`, grep und Lesen von `storage/store.py`.
- **Entscheidung:** klein umbauen, danach weiterbauen:
  - **11.1** Bedrohungsmodell und Architektur um Runware ergänzen (U.3; nach Stellungnahme 2 eigener Schritt statt Pflege, getrennt geprüft);
  - **11.2** Bildformular entlasten (U.1), vor den Bildschritten 11.4–11.8;
  - **11.3** Ablage der Schreib-Anfragen härten (U.2; Vorlage, auch zur Frage, ob der Volltextindex ganz entfällt).
  Verworfen: weiterbauen ohne Umbau (neue Bildfunktionen würden in das gewachsene Formular gehen, Sicherheitsnachtrag bliebe offen), neu aufsetzen.
- **Vision-Frage, die entschied:** „Ist dir recht, dass vor dem Figuren-Assistenten und den Bildrezepten zuerst drei kleine Aufräum- und Nachtragsschritte kommen?“ → ja.
- **Konfidenz zum Zeitpunkt:** mittel (hoch gegen einen Neuaufbau) – die Wirkung einer neuen Prompt-Schicht auf die Bildqualität zeigt erst eine Probe. Umkehrbarkeit billig.
- **Konsequenzen:** Phase 11 beginnt mit 11.1–11.3; die Grundsatzfragen zur Form von „Aussehen“, zum Ort der Prompt-Bildung und zur Ablage von Rezept und Bezug gehören in die Vorlagen von 11.5 und 11.6, nicht in einen Umbau vorab. Logbuch-Verdichtung beim Phasenwechsel.
- **Abgeleitete Regel:** keine

---

#### ADR-118: Planung von Phase 11 „Figuren, Bilder und Feinschliff“

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Auswahlfrage mit Mehrfachwahl: alle vier vorgeschlagenen Themen „Figuren und Bilder“, „Bild-Kleinigkeiten“, „Schreiben robuster“, „Weltenbauer“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 10, Schritt 10.11 – Replanning)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Planung (Replanning nach `CLAUDE.md` Abschnitt 12)
- **Kontext:** 17 verschobene Schritte mit Landeplatz 10.11 (V.21, V.40, V.44–V.58). Vision-Abgleich gegen `docs/vision.md` und `docs/requirements.md`: keine verwaisten Elemente (alle 19 Muss-Anforderungen erledigt, FR-006 verworfen, FR-038 → V.45; vom Publizieren bleibt der öffentliche Lese-Link V.21). Pflichtfrage: ADR-117.
- **Entscheidung:** Phase 11 mit 16 Schritten: 11.1–11.3 Umbau (ADR-117); Figuren und Bilder 11.4 Seed und vollständige Herkunft (V.53), 11.5 Figuren-Assistent (V.58), 11.6 Bildrezepte (V.57), 11.7 Schlagworte (V.52), 11.8 Erkenntnisse der Bild-Erkundung (V.56); 11.9 Großansicht und Bildmeldungen (V.49, V.50); Schreiben 11.10 Längengrenze (V.51), 11.11 Favoriten und „Wesen:“ (V.47, V.48); Weltenbauer 11.12 gesperrte Antworten (V.40), 11.13 Fragenliste (V.46), 11.14 Recherche (V.44), 11.15 Namenshilfe (V.45); 11.16 Planung. Weiter verschoben auf 11.16: V.21 (öffentlicher Lese-Link – eigene Sicherheitsentscheidung), V.54 (weitere LoRAs – Erprobung ohne Code), V.55 (MOSS – dritter Anbieter, erst mit Registry; Befund 1 der Bewertung).
- **Vision-Frage, die entschied:** „Welche Themen kommen nach den drei Umbau-Schritten in Phase 11?“ → alle vier.
- **Konfidenz zum Zeitpunkt:** hoch für die Reihenfolge (Seed vor Rezepten, Assistent vor Schlagworten und Fragenliste; Befund 2/3 der Bewertung), mittel für den Umfang – 16 Schritte sind so viele wie Phase 4 und 7; neue Wünsche werden V-Schritte mit Landeplatz 11.16. Umkehrbarkeit billig.
- **Konsequenzen:** Wucherungs-Schwelle mehr als 32 Schritte. Schritte, die Vorlagen brauchen, beginnen mit Mockup und Auswahlfragen. FR-038 bekommt den Schritt 11.15.
- **Abgeleitete Regel:** keine

---

#### ADR-119: Bedrohungsmodell nach dem Nachtrag zu Runware bleibt belastbar (11.1)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Auswahlfrage: „Bleibt belastbar“ – Empfehlung der KI und der getrennten Instanz; optionale Hinweise „Nein, nicht nötig“)
- **Status:** Aktiv – Runware-Teil hinfällig durch ADR-129 (2026-12-08)
- **Tags:** `[OPERATIV]` `[SECURITY]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.1 – Prüfung des Reifegrads im Schritt vorgesehen, ADR-117) – nicht reaktiv
- **Reifegrad-Wirkung:** keine – „Bedrohungsmodell Gesamtsystem“ bleibt `[BELASTBAR]`, jetzt mit Nachtrag Runware
- **Kategorie:** Sicherheit und Datenschutz (Kategorie 6)
- **Kontext:** Befund 6 der Bewertung nach Phase 10 (`docs/research/bewertung-phase-10.md`, Stellungnahme 2): Das Bedrohungsmodell kannte Runware nicht, obwohl seit 10.8 Prompts ohne Inhaltsprüfung an einen zweiten Anbieter gehen (ADR-115). Nachtrag in `docs/architecture.md` Abschnitte 3, 4, 6, 7, 9, nur aus Code und ADRs. Getrennte Prüfung (Sonnet, ohne Gesprächsverlauf, nur lesend; `docs/research/pruefung-11.1-runware.md`): keine falsche Sicherheitsaussage; 1 Befund mittel (zweiter Ablageort des Schlüssels in der Cloud-Umgebung fehlte) und 6 niedrige, alle im Text behoben; Urteil „kann belastbar bleiben“.
- **Optionen:** A belastbar lassen; B per ADR auf vorläufig zurückstufen und erneut prüfen. Optionale Hinweise über ASVS L1: Tagesgrenze für Bilder, Warnschwelle für das Runware-Guthaben – notieren oder nicht.
- **Entscheidung:** A. Die Hinweise werden nicht als Schritte angelegt; sie stehen im Prüfbericht.
- **Vision-Frage, die entschied:** „Reicht dir, dass Runware ohne eigene Prüfung im Skriptorium arbeitet und nur das Guthaben die Kosten begrenzt, so wie beschrieben?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – jede Aussage am Code oder ADR belegt, getrennt geprüft. Nicht prüfbar aus dem Repo: die Einstellungen im Runware-Konto (automatisches Nachladen aus). Umkehrbarkeit billig.
- **Konsequenzen:** Restrisiken offen im Bedrohungsmodell: Kontosperre bei Runware (ADR-115), keine eigene Inhaltsprüfung, Kosten-Bremse hängt an der Konto-Einstellung „Nachladen aus“, nicht erfasste Kosten bei Zeitgrenze. Phase 11 geht mit 11.2 weiter.
- **Abgeleitete Regel:** keine

---

#### ADR-120: Schreib-Anfragen nicht im Suchindex, Trennzeilen im Text gekennzeichnet (11.3)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Auswahlfragen: Index „Nur Anfragen raus“ – Empfehlung der KI war, die Volltextsuche ganz zu entfernen; Trennzeilen „Mit \ kennzeichnen“ – Empfehlung)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.3 – Vorlage im Schritt vorgesehen, ADR-117) – nicht reaktiv
- **Reifegrad-Wirkung:** keine (Datenmodell und `storage` bleiben `[BELASTBAR]`; Dateiform unverändert)
- **Kategorie:** Datenmodell / Indexstrategie (Kategorie 4)
- **Kontext:** Befund 5 und 8 der Bewertung nach Phase 10, Stellungnahme 3 (`docs/research/bewertung-phase-10.md`): Alle Anfrage-Dateien (`anfragen/*.md`, ADR-116) landen in Namens- und Volltexttabelle des Index (gemessen 6,3 MB Index bei 5 MB Anfragen), obwohl niemand darin sucht; die Volltextsuche hat im Programm keinen Aufrufer (nur Tests; das `@`-Menü nutzt die Namenssuche). `_body` schreibt die Trennzeilen `<!-- nachricht: … -->` ohne Maskierung: eine solche Zeile im Text einer Nachricht teilt sie beim Lesen (gemessen 2 geschrieben, 3 gelesen); die Antwort läuft bis zum Dateiende und ist nicht betroffen.
- **Optionen:** Index A nur Anfragen ausnehmen / B zusätzlich die Volltextsuche ganz entfernen; Trennzeilen A mit vorangestelltem `\` kennzeichnen / B eindeutiger Trenner je Datei (neue Dateiform).
- **Entscheidung:**
  - **Index:** A. Dokumente `worlds/<welt>/stories/<geschichte>/anfragen/<kennung>.md` werden nicht indexiert (weder Name noch Aliasse noch Volltext) – Pfadfilter in `storage`, genau auf diese Tiefe, damit eine Welt, Geschichte oder ein Eintrag namens „anfragen“ nicht betroffen ist. Beim Öffnen des Index entfernt `storage` vorhandene Zeilen solcher Pfade (einmalig wirksam, danach ohne Treffer); der Neuaufbau nimmt sie nicht mehr auf. Die Volltextsuche über die übrigen Dokumente bleibt, auch ohne Aufrufer – Wunsch des Eigentümers.
  - **Trennzeilen:** A. Eine Zeile einer Nachricht, die genau wie eine Trennzeile aussieht (auch mit schon vorangestellten `\`), bekommt beim Speichern ein `\` mehr; beim Lesen fällt eines weg. Umkehrbar, Dateiform gleich, alte Dateien weiter lesbar. Die Antwort wird nicht gekennzeichnet (sie läuft bis zum Dateiende).
  - Verworfen: Volltextsuche ganz entfernen (Eigentümer behält sie); Trenner je Datei (neue Dateiform, vom Fahrplan für 11.3 ausgeschlossen).
- **Vision-Frage, die entschied:** „Willst du im Skriptorium irgendwann nach Wörtern im Text deiner Kapitel suchen können?“ → Eigentümer hält sich das offen: Volltextsuche bleibt.
- **Konfidenz zum Zeitpunkt:** hoch – Aufrufer per grep geprüft, Verhalten in der Bewertung gemessen. Umkehrbarkeit billig (Index abgeleitet, Kennzeichnung umkehrbar).
- **Konsequenzen:** Der Index wächst nicht mehr mit den Anfragen; die Datei schrumpft dadurch nicht – SQLite verwendet frei gewordene Seiten wieder, auch beim Neuaufbau (berichtigt 2026-11-08 nach dem Einspielen; Index am Server 4,5 MB, ohne Handlungsbedarf). Eine Nachricht, deren Zeile vor 11.3 wie eine Trennzeile aussah, bleibt in alten Dateien geteilt (nicht nachträglich reparierbar). `docs/architecture.md` Abschnitte 3 (`storage`), 4 (`DocumentStore`) und 7 werden nachgezogen.
- **Abgeleitete Regel:** keine

---

#### ADR-121: Fester Startwert beim Bilderzeugen und vollständige Herkunft (11.4)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Vorlage mit Mockup `mockup-11.4.html`, Auswahlfragen: Bedienung „Umschalter + Behalten“, Neu erzeugen „Fest vorbelegt“, Mockup „Ja, so bauen“ – jeweils Empfehlung der KI)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.4 – Vorlage im Schritt vorgesehen, ADR-118) – nicht reaktiv
- **Reifegrad-Wirkung:** keine (Datenmodell und Schnittstellen bleiben `[BELASTBAR]`, nur optionale Felder)
- **Kategorie:** Datenmodell (Kategorie 4: Herkunft eines Bildes); API (Kategorie 5, rein additiv)
- **Kontext:** V.53 und Befund 3 der Bewertung nach Phase 10 (Stellungnahme 4): Jedes Bild bekommt einen neuen Zufallswert, ein gutes Bild lässt sich nicht mit leicht geänderter Beschreibung wiederholen; die Herkunft (`ImageOrigin`, ADR-095) hält weder Startwert noch LoRAs, „Neu erzeugen“ eines Runware-Bildes verliert die LoRA-Wahl. Geprüft 2026-11-08 im öffentlichen Katalog: Runware nimmt `seed` bei `imageInference`; bei OpenRouter melden 18 von 63 Bildmodellen `seed` unter `supported_parameters` (u. a. FLUX.2, Seedream, Qwen Image, Krea 2), ob sie ihn einhalten, zeigt die Probe.
- **Optionen:** Bedienung A Umschalter „zufällig | fest“ mit Zahlenfeld und „Startwert behalten“ in der Vorschau / B nur Zahlenfeld; Neu erzeugen aus der Herkunft A Startwert fest vorbelegt / B zufällig.
- **Entscheidung:**
  - **Bedienung:** A. Bei Modellen mit Startwert steht unter dem Modell „Startwert [zufällig | fest]“ mit Zahlenfeld; die Vorschau nennt den verwendeten Startwert mit „Startwert behalten“ (stellt „fest“ mit dieser Zahl ein). Bei Modellen ohne Startwert fehlt die Zeile.
  - **Neu erzeugen aus der Herkunft:** A. Modell, Beschreibung, Format, Stufen, LoRAs mit Gewicht und der Startwert (fest) werden vorbelegt.
  - **Technik:** Den Startwert bestimmt immer der Server – bei „zufällig“ selbst (`secrets`, 1 bis 2.147.483.647) –, damit er auch bekannt ist, wenn der Anbieter ihn nicht zurückmeldet; gesendet nur an Modelle, die ihn nehmen (alle Runware-Modelle; OpenRouter-Modelle mit `seed` im Katalog), ein fester Startwert für ein anderes Modell 422. `POST /api/images/generate` nimmt optional `seed`; die Antwort trägt `seed` (oder `null`) und `appended` (bei Runware der angehängte Zusatz mit Auslösewörtern, sonst `null`); `GET /api/images/models` je Modell `seed`.
  - **Herkunft:** `ImageOrigin` und die Datei `<bild>.herkunft.yml` bekommen optional `startwert`, `loras` (Liste aus `kennung`, `name`, `gewicht`) und `angehaengt`; ältere Dateien ohne die Felder bleiben lesbar. Beim Neu-Erzeugen hängt der Server den Zusatz an, der dann in der Liste steht.
- **Vision-Frage, die entschied:** „Willst du beim Neu-Erzeugen meistens dasselbe Bild verfeinern oder neue Varianten sehen?“ → verfeinern.
- **Konfidenz zum Zeitpunkt:** hoch für Runware; mittel für OpenRouter (Einhaltung erst mit der Probe belegt). Umkehrbarkeit billig (optionale Felder).
- **Konsequenzen:** Probe mit echtem Bild durch den Eigentümer am Server (gleicher Startwert und gleiche Beschreibung → gleiches Bild). 11.6 (Bildrezepte) baut auf Startwert und Herkunft auf. `docs/architecture.md` Abschnitte 4 und 7 werden nachgezogen.
- **Abgeleitete Regel:** keine

#### ADR-122: Pre-Commit-Hook markdownlint nutzt das Node aus dem PATH (D.28)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Auswahlfrage „A: system“ – Empfehlung der KI)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Querschnitt D.28 – Vorlage im Schritt vorgesehen); keine Architekturentscheidung (Kategorie 7), daher nicht reaktiv
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Build- und Deploy-Pipeline (Kategorie 7)
- **Kontext:** In jeder frischen Cloud-Session scheitert der erste Commit im Hook `markdownlint-cli2` mit `ValueError: invalid literal for int() … '0-alpha'` (Befund 2026-11-06, Archiv-Logbuch Phase 10). pre-commit 4.6.2 nimmt ein vorhandenes Node nur, wenn `node` und `npm` außerhalb des Home-Verzeichnisses liegen (`lang_base.exe_exists`); `scripts/session-start.sh` legt Node 26.12.1 unter `~/.cache/skriptorium-tools/`, also lädt pre-commit per nodeenv 1.11.0 das „neueste“ Node und scheitert an der Alpha-Nummer im Index. In der CI legt `actions/setup-node` Node außerhalb von Home ab – dort wählte pre-commit schon `system`.
- **Optionen:** A `language_version: system` am Hook; B Node in `scripts/session-start.sh` außerhalb des Home-Verzeichnisses ablegen; C `language_version: 26.12.1` am Hook. Erprobt 2026-11-08 in der Cloud-Session mit frischem pre-commit-Cache, ohne Behelf: ohne Angabe scheitert der Hook (Fehler reproduziert); A grün, Node im Hook 26.12.1 aus dem PATH über einen Verweis (17 MB); C grün, Node 26.12.1 als zweiter Download (245 MB). B nicht erprobt – auf dem Mac ohne Administrator-Rechte kein Ort außerhalb von Home, hängt an einer internen Eigenheit von pre-commit.
- **Entscheidung:** A. Der Hook `markdownlint-cli2` trägt `language_version: system` und nutzt das Node aus dem PATH – in Cloud-Session und auf dem Mac das aus `scripts/session-start.sh`, in der CI das aus `actions/setup-node`. Folgt dem Muster der übrigen lokalen Hooks (`language: system`).
- **Vision-Frage, die entschied:** „Soll der Hook immer das Node nehmen, das das Projekt ohnehin festlegt, oder ein eigenes, fest benanntes mitbringen?“ → das des Projekts.
- **Konfidenz zum Zeitpunkt:** hoch für Cloud-Session und CI (erprobt bzw. Verhalten unverändert); mittel für den Mac (dort entsteht beim ersten Commit eine neue Hook-Umgebung – Nachweis in einer Mac-Session, D.28). Umkehrbarkeit billig (eine Zeile).
- **Konsequenzen:** Behelf `PATH=/usr/local/bin:$PATH` entfällt. Fehlt Node im PATH, scheitert der Hook mit Meldung statt Node nachzuladen. Nach einem Node-Wechsel behält eine angelegte Hook-Umgebung das alte Node, bis `pre-commit clean` sie verwirft (Kommentar in `.pre-commit-config.yaml`).
- **Abgeleitete Regel:** keine

---

#### ADR-123: Figuren-Assistent – „Aussehen“ als Zeilen, englische „Bildbeschreibung“ im Eintrag, grok-4.6 (11.5)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Vorlage mit Probe `spikes/figuren-assistent-11.5/README.md` und Mockup `mockup-11.5.html`, Auswahlfragen: was stört „Erzählteile drin, Name und Länge“; Form „Zeilen“, Bild-Prompt „Im Eintrag“, Modell „grok-4.6“, Mockup „Ja, so bauen“, Herauslösen „Durch Assistent ersetzen“ – jeweils Empfehlung der KI; Entwürfe „Zusatz frei“ statt der Empfehlung „4, Studio, schlicht“)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.5 – Vorlage im Schritt vorgesehen, ADR-118) – nicht reaktiv
- **Reifegrad-Wirkung:** keine (Datenmodell bleibt `[BELASTBAR]`: nur eine Schreibweise im Markdown und ein weiterer Abschnittsname, kein Dateikopf-Feld)
- **Kategorie:** Datenmodell (Kategorie 4: Form des Abschnitts „Aussehen“, neuer Abschnitt „Bildbeschreibung“); Architektur/API (Kategorie 1/5: neue KI-Aufgabe mit eigener Route, rein additiv); Voreinstellung eines Textmodells
- **Kontext:** V.58 und Befund des Eigentümers aus der Probe von 10.8: Die Vorbelegung von „Bild erzeugen“ bei Figuren („Name: Aussehen“, ADR-084) ist für die Runware-Modelle unbrauchbar. Gestört haben den Eigentümer die Erzählteile (Kleidung, Haltung) und Name und Länge (bis 700 Zeichen). Die Bildtests vom 2026-11-07 zeigen, was trägt: englische kurze Wendungen, „a `<Alter>`-year-old adult …“ vorn, Kleidung und Fesselung getrennt vom „Wer“. Probe vorab: grok-4.6, grok-4.7, qwen3.8-max je 6 Anfragen, 0 Sperren, Form 18/18, nichts erfunden; den deutschen Teil gaben alle wörtlich aus den Antworten wieder.
- **Optionen:** Form A Zeilen „- **Merkmal:** …“ im Abschnitt / B Fließtext / C feste Felder im Dateikopf; Bild-Prompt 1 eigener Abschnitt im Eintrag / 2 bei jedem Bild neu übersetzen / 3 deutsch lassen; Modell grok-4.6 / grok-4.7 / qwen3.8-max.
- **Entscheidung:**
  - **Form:** A. Der Abschnitt „Aussehen“ einer Figur besteht aus Zeilen „- **Herkunft:** …“, „Alter“, „Größe“, „Körperbau“, „Proportionen“, „Gesicht“, „Haar“, „Augen“, „Haut“, „Besondere Merkmale“ (ohne Angabe „–“). Gelesen und geschrieben über die Abschnittsregel (Regel-003). Alter ab 18, in Oberfläche und Server geprüft. Vorhandene Fließtexte bleiben gültig; der Assistent ersetzt sie erst beim Übernehmen.
  - **Bildbeschreibung:** 1. Eigener Abschnitt „Bildbeschreibung“ direkt nach „Aussehen“: ein englischer Absatz für Bildmodelle, Alter vorn, ohne Name, Kleidung, Pose, Umgebung und Fesseln. Nicht in der Vorlage neuer Figuren (ADR-092 bleibt), nicht in Anfragen an die KI zum Schreiben, Weltenbau oder Zusammenfassen (der Server lässt ihn weg). „Bild erzeugen“ füllt bei Figuren mit ihm vor; ohne ihn wie bisher (ADR-084).
  - **Ablauf:** „✨ Aussehen festlegen“ am Figur-Eintrag öffnet den Assistenten: Fragen mit Auswahl und freier Ergänzung, vorbelegt aus vorhandenen Zeilen → „Formulieren“: Die Zeilen baut das Programm aus den Antworten; ein Textmodell schreibt nur die Bildbeschreibung aus Antworten und Eintrag → beides änderbar → Entwürfe mit verschiedenen Startwerten und einem frei änderbaren, vorbelegten Zusatz (Studio, schlichte eng anliegende Kleidung, neutraler Hintergrund) → gewählter Entwurf wird Hauptbild mit Startwert in der Herkunft (ADR-121) → „Übernehmen“ schreibt beide Abschnitte (Rückfrage ersetzen oder anhängen wie beim Herauslösen).
  - **Herauslösen:** Bei Figuren ersetzt der Assistent „✨ Aussehen herauslösen“; Orte und Gegenstände behalten es (ADR-108).
  - **Modell:** eigene Aufgabe „Figuren-Assistent“ in „Modell je Aufgabe“ (ADR-096), voreingestellt grok-4.6. Sperrt das Modell, nennt das Fenster das und bietet ein anderes Modell an (V.58 (7)).
  - **Ort der Prompt-Bildung:** Die Anfrage an das Textmodell baut `context`; die Vorbelegung bleibt eine reine Lesefunktion in der Oberfläche (`imagePrompts.ts`). Das Einsetzen in Rezepte entscheidet 11.6.
- **Vision-Frage, die entschied:** „Soll das Aussehen deiner Figuren so im Eintrag stehen, dass Programm und Bildmodell es sicher finden – auch wenn es sich weniger wie Prosa liest?“ → ja, Zeilen; und der Bild-Prompt wird einmal geschrieben und liegt beim Eintrag.
- **Konfidenz zum Zeitpunkt:** hoch für Form und Ablage (folgt Regel-003 und ADR-092); mittel für Sperren bei Einträgen mit stark erotischem oder fesselungsbezogenem Inhalt (nicht geprüft) und für die Bildqualität (zeigen die Entwürfe). Umkehrbarkeit billig: Markdown-Schreibweise, kein Schema.
- **Konsequenzen:** Probe mit echten Entwürfen und Bestätigung durch den Eigentümer am Server. 11.6 setzt die Bildbeschreibung als [Figur] ein, 11.7 baut Schlagworte daraus. `docs/architecture.md` Abschnitte 3, 4 und 7 werden nachgezogen.
- **Nachtrag 2026-11-09 (Zusatz der Entwürfe):** Probe des Eigentümers am Server (`e7e00f6`): „Die Kleidung macht das Erkennen der Proportionen schwierig.“ Auswahlfrage → „Schlichte Unterwäsche“ (Empfehlung; Alternativen Aktstudie, hautenger Bodysuit). Der vorbelegte Zusatz lautet jetzt „full body, standing, facing the camera, arms relaxed at the sides, wearing only plain black underwear, barefoot, neutral grey studio background, soft even light“ (`ui/src/views/FigureDrafts.tsx`, `DRAFT_ADDITION`); er bleibt frei änderbar und gelangt nicht in die Bildbeschreibung. Kein neuer ADR: nur der Vorbelegungstext einer Entscheidung des Eigentümers („Zusatz frei“), keine Kategorie aus `CLAUDE.md` Abschnitt 4. **Zweite Runde (2026-11-09, nach dem Einspielen von `b8507ff`):** Eigentümer: „Proportionen weiter unklar, Unterwäsche passt nicht, Unterwäsche muss knapp sein“ → Auswahlfrage „String und knapper BH“ (Empfehlung). Probe im Container (Runware, Seed 101/202, zusammen 0,0161 $): Z-Image-Turbo zeigt die Figur von Kopf bis Fuß; Krea 2 Turbo schnitt an den Oberschenkeln ab, bis der Zusatz den Bildausschnitt ausdrücklich nennt. Neuer Text: „wide full-length photo, the entire body from head to bare feet visible in frame, space above the head and below the feet, standing straight, facing the camera, arms held slightly away from the body, wearing only a skimpy black string thong and a minimal black triangle bra, barefoot, plain light grey studio background, soft even light, camera at hip height“. Krea setzt den String eher als schlichten Slip um. Bei männlichen Figuren den BH im Zusatz löschen.
- **Abgeleitete Regel:** keine

---

#### ADR-124: Figuren-Assistent schlägt das Aussehen aus Eintrag und Welt vor, du wählst (11.5)

- **Datum:** 2026-11-08
- **Entscheider:** Eigentümer (Befund aus der Probe am Server nach dem Einspielen von `ad29ed0`; Vorlage mit Mockup `mockup-11.5b.html`, Auswahlfragen: Ursache „Eintrag enthält kaum Aussehen“, Weg „KI schlägt vor, du wählst“, Auswahlen „Vorschläge ersetzen sie“, Grundlage „Eintrag und Welt“, Mockup „Ja, so bauen“, Landeplatz „In 11.5 nachbessern“ – jeweils Empfehlung der KI)
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.5, nach dem Bau und vor der Abnahme) – reaktiv: neue Route und geänderte KI-Aufgabe, in der Planung (ADR-118) und in ADR-123 nicht vorgesehen
- **Reifegrad-Wirkung:** keine (kein neues Modul, kein Datenmodell; `context` und `api` bekommen je eine Funktion bzw. Route nach bestehendem Muster)
- **Kategorie:** API (Kategorie 5, rein additiv: eigene Route für Vorschläge); Änderung einer KI-Aufgabe aus ADR-123
- **Kontext:** Eigentümer nach der Probe am Server: „Die Bilderstellung ist nicht das Problem, aber … die Daten, die aus dem Kanon vorliegen, die sind einfach nicht bildgenerationstauglich.“ Die Einträge beschreiben Rolle und Geschichte, kaum das Äußere. Der Assistent nach ADR-123 fragt nur ab, was der Autor schon weiß; die festen Auswahlen sind allgemein, offene Fragen bleiben „–“ und fehlen in der Bildbeschreibung – das Bild wird beliebig.
- **Optionen:** A Vorschläge der KI ersetzen die festen Auswahlen; B feste Auswahlen bleiben, Vorschläge kommen dazu. Grundlage: nur Eintrag / Eintrag und Welt / dazu verknüpfte Einträge. Landeplatz: in 11.5 / eigener Schritt 11.18.
- **Entscheidung:**
  - **Ablauf:** Oben im Fragenfenster ein Knopf „✨ Vorschläge machen“. Ein Textmodell (Aufgabe „Figuren-Assistent“, grok-4.6, ADR-123) schlägt je Frage drei Antworten vor, beim Alter drei ganze Zahlen ab 18; erneutes Drücken liefert neue Vorschläge. Was sich aus dem Eintrag ableiten lässt, ist als „aus Eintrag“ gekennzeichnet. Nichts ist gewählt, bevor der Autor tippt; vorhandene Zeilen bleiben vorgewählt, die KI schlägt dann Abwandlungen vor. Freie Ergänzung bleibt.
  - **Auswahlen:** Die festen Auswahlen (`CHOICES`) entfallen; ohne Vorschläge bleiben die freien Felder.
  - **Herkunft:** als sichtbares Aussehen in Begriffen, die Bildmodelle kennen („nordeuropäisch wirkend“), nicht als Volk oder Ort der Welt.
  - **Grundlage der Vorschläge:** der Eintrag der Figur und die Weltbeschreibung; keine verknüpften Einträge. Abschnitt „Bildbeschreibung“ bleibt draußen (wie ADR-123).
  - **„Nichts erfunden“:** gilt weiter für die Bildbeschreibung – sie entsteht nur aus den Antworten des Autors. Erfunden wird nur im Schritt „Vorschläge“, sichtbar, und in den Kanon kommt nur, was der Autor wählt.
  - **Landeplatz:** 11.5; Abnahme mit Vorschlägen.
- **Vision-Frage, die entschied:** „Darf die KI das Aussehen deiner Figuren vorschlagen, solange erst deine Auswahl in den Kanon kommt?“ → ja.
- **Konfidenz zum Zeitpunkt:** mittel – Form und Ablauf folgen dem bestehenden Muster (Auswahl plus freie Ergänzung); Güte der Vorschläge und Sperren bei freizügigen Einträgen zeigt erst die Probe. Umkehrbarkeit billig: ein Knopf, eine Anfrage, kein Schema.
- **Konsequenzen:** Probe der Vorschläge vor dem Bau (Cloud-Session, dort gilt der Schlüssel): Testfiguren mit wenig Aussehen, grok-4.6 und Ausweichmodelle, Sperren, Form, Bildtauglichkeit der Herkunft. Danach Bau in `context` (Anfrage), `api` (Route), `ui` (Knopf, Vorschläge statt `CHOICES`); Einspielen vom Mac; Abnahme durch den Eigentümer. `docs/architecture.md` Abschnitte 3 und 4 nachziehen.
- **Abgeleitete Regel:** keine

---

#### ADR-125: Krea 2 Turbo und 26 geprüfte LoRAs in die Runware-Liste, Eintragen vom Mac, Stichprobe (11.17)

- **Datum:** 2026-11-09
- **Entscheider:** Eigentümer (Vorlage als `ENTSCHEIDUNG ERFORDERLICH` mit Auswahlfragen in der Cloud-Session zu 11.17: Grundmodell „Nur Krea 2 Turbo“, LoRAs „26: bestätigt + stimmig“, Probe „Stichprobe: Turbo + 3 LoRAs“ – jeweils Empfehlung der KI; Weg nach zwei Rückfragen „Lieber Mac-Session“ – Empfehlung war das Eintragen durch den Eigentümer über die Einstellungen)
- **Status:** Abgelöst durch ADR-129 (2026-12-08, Runware entfernt)
- **Tags:** `[SECURITY]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.17, Vorlage im Schritt vorgesehen) – nicht reaktiv, keine Architekturentscheidung
- **Reifegrad-Wirkung:** keine (nur Daten unter `system/`, kein Code)
- **Kategorie:** Sicherheit (Kategorie 6: Runware-Konto und Zugriff der KI auf Produktionsdaten)
- **Kontext:** Krea 2 und die am 2026-11-07 geprüften LoRAs fehlen in der Modellliste der App (`system/runware-modelle.md`); die Startliste in `api/runware_models.py` greift nur bei leerer Liste. Am 2026-11-09 alle 37 Kandidaten bei Runware nachgeschlagen (`modelSearch`): vorhanden. Beim Eintragen übernimmt die App Runwares Gewicht (`image_routes.py`: `default_weight`, sonst 1,0) und Auslösewort – bei 22 der 26 gewählten LoRAs steht Runware auf 1,0, bei den meisten Joschek-LoRAs fehlt das Auslösewort.
- **Optionen:** Grundmodell: nur Turbo / Turbo und Raw. LoRAs: 26 (8 bestätigt + 18 stimmig) / nur 8 / alle 35. Weg: Eigentümer über Einstellungen → „Bildmodelle bei Runware“ nach einer Tabelle / KI vom Mac per SSH in die Datei. Probe: Stichprobe / je Eintrag ein Bild.
- **Entscheidung:**
  - **Grundmodell:** nur Krea 2 Turbo (`krea:krea@2-turbo`); Raw nicht (im Test fleckig und zu jung wirkend, Einstellungen unerprobt).
  - **LoRAs:** die 26 aus `docs/research/runware-liste-11.17.md` mit den dort genannten Gewichten und Auslösewörtern; keine LoRAs von „sarahpeterson“, keine der schwachen.
  - **Weg:** Die KI trägt in einer Mac-Session per SSH in `system/runware-modelle.md` ein (ADR-025, ADR-037): vorher Sicherungskopie der Datei, bestehende Einträge bleiben, unmittelbar vorher jede Kennung erneut bei Runware nachschlagen (ersetzt die Prüfung der App), danach Sichtprüfung des Eigentümers in den Einstellungen.
  - **Probe am Server:** Stichprobe statt je Eintrag ein Bild – Krea 2 Turbo ohne LoRA, Leather Cuffs, Harness Gag, Shiny Latex Bodysuits. Ändert das Akzeptanzkriterium aus 11.17 „(4) je Modell bzw. LoRA ein Bild“; die LoRAs selbst sind seit 2026-11-07 einzeln geprüft.
- **Vision-Frage, die entschied:** „Welche Fesselungen, Knebel und Kleidung sollen in der App wählbar sein – nur, was du selbst angesehen hast, oder alles, was im Test stimmig war?“ → alles, was im Test stimmig war.
- **Konfidenz zum Zeitpunkt:** hoch – Kennungen am selben Tag bei Runware geprüft, Gewichte aus den Tests vom 2026-11-07. Umkehrbarkeit billig: Einträge lassen sich in den Einstellungen entfernen, die Sicherungskopie stellt den alten Stand her.
- **Konsequenzen:** 11.17 bleibt offen bis zur Mac-Session (Eintragen, Stichprobe, Bestätigung). Restrisiko des direkten Schreibens: ein Fehler in der Datei zeigt in den Einstellungen und im Bilddialog eine Fehlermeldung statt der Liste – behoben durch Zurückspielen der Kopie.
- **Nachtrag 2026-11-09 (Armbinder):** Eintragen erledigt (5 Grundmodelle, 26 LoRAs). In der Stichprobe des Eigentümers brachte Armbinder „gar keinen Armbinder“, obwohl die LoRA mitgeschickt wurde (Protokoll `loras=1`). Probe im Container (Krea 2 Turbo, Gewicht 1,0, Seed 404, 0,0235 $): mit dem Auslösewort allein weder von hinten noch von vorn ein Armbinder; mit der Formulierung aus dem Rezept vom 2026-11-07 ein geschnürter Armbinder mit Schultergurten, auch am Ende des Prompts. Eigentümer: „Ja, erweitern“ → Auslösewort jetzt „BDSMArmbinder, arms behind the back in one single black leather armbinder sleeve for both arms, not two separate sleeves, laced, with shoulder straps, centered on the back“ (über `RunwareModels.replace`, übrige Einträge unverändert).
- **Abgeleitete Regel:** keine

---

#### ADR-126: Bildrezepte – weltübergreifend unter `system/`, füllen das Fenster „Bild erzeugen“, Code neben der Runware-Liste (11.6)

- **Datum:** 2026-11-09
- **Entscheider:** Eigentümer (Vorlage als `ENTSCHEIDUNG ERFORDERLICH` mit Vergleichsseite vorher/nachher und Auswahlfragen: „Füllt das Fenster“, „Neben Runware-Liste“, „Mit 11.8 nachrüsten“, Mockup „Passt so“ – jeweils Empfehlung der KI)
- **Status:** Aktiv – LoRAs und Runware-Liste hinfällig durch ADR-129 (2026-12-08); gespeicherte LoRAs bleiben lesbar
- **Tags:** `[DATENMODELL]` `[SCHNITTSTELLE]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.6, Vorlage im Schritt vorgesehen, ADR-118) – nicht reaktiv
- **Reifegrad-Wirkung:** keine – neue Ablage additiv neben `system/runware-modelle.md`, kein neues Modul, keine neue Kante der Modul-Karte
- **Kategorie:** Datenmodell (4), API additiv (5), Architektur (1/2: Ort der Bild-Fachlogik, Befund 3 der Bewertung nach Phase 10)
- **Kontext:** V.57: Szene, Modell und LoRAs als wiederverwendbare Vorlage, die Figur als Lücke; dasselbe Rezept für Figuren aller Welten. Offen waren Ort des Anwendens (Oberfläche oder Server), Ort der Bild-Fachlogik (Befund 3: Familien und Passung liegen in `api/runware_models.py`, obwohl `api` keine Fachlogik tragen soll) und der Umfang der Einstellungen (Schritte, CFG gibt es im Bildauftrag noch nicht).
- **Optionen:** Anwenden: A Rezept füllt das Fenster „Bild erzeugen“, alles bleibt änderbar / B Rezept erzeugt direkt über eine eigene Route. Ort: A neue Datei `api/image_recipes.py` neben `api/runware_models.py` / B eigenes Modul „Bilder“ (Umbau von rund 330 Zeilen vorab). Einstellungen: A Schritte und CFG mit 11.8 / B jetzt.
- **Entscheidung:**
  - **Ablage** `system/bildrezepte.md` (weltübergreifend, nicht indexiert), Feld `rezepte` – Liste mit `kennung` (zufällig, 8 Hex-Zeichen), `name` (höchstens 100 Zeichen, eindeutig ohne Groß-/Kleinschreibung), `modell`, `seitenverhaeltnis`, optional `aufloesung` und `qualitaet` (wo das Modell sie anbietet), `loras` (Liste aus `kennung` und `gewicht`, höchstens 5, nur bei Runware-Modellen, nur aus der Runware-Liste und passend zur Familie des Modells), `szene` (höchstens 4.000 Zeichen, enthält `[Figur]` genau einmal). Höchstens 50 Rezepte.
  - **Anwenden in der Oberfläche:** Im Fenster „Bild erzeugen“ einer Figur wählt der Eigentümer ein Rezept; Modell, Format, Stufen, LoRAs mit Gewicht und die Beschreibung werden übernommen, `[Figur]` wird durch die Bildbeschreibung der Figur ersetzt (sonst die Vorbelegung aus ADR-084/ADR-123). Alles bleibt vor dem Erzeugen änderbar. Eine LoRA, die nicht mehr in der Liste steht, fällt mit Hinweis weg.
  - **Anlegen** nur über „Als Rezept speichern“ im Fenster: die Bildbeschreibung der Figur im Text wird durch `[Figur]` ersetzt; fehlt sie, setzt der Eigentümer `[Figur]` selbst. Gleicher Name ersetzt das Rezept (Hinweis vorher). **Pflege** in den Einstellungen, Karte „Bildrezepte“: Name, Szene, Reihenfolge, Entfernen – Modell und LoRAs ändert man über Anwenden und erneutes Speichern.
  - **Routen:** `GET /api/images/recipes`, `POST /api/images/recipes` (speichern nach Name), `PUT /api/images/recipes` (Liste wie bearbeitet; nur vorhandene Kennungen).
  - **Herkunft:** additiv Feld `rezept` (Name) in `<bild>.herkunft.yml`.
  - **Ort:** `api/image_recipes.py` neben der Runware-Liste; Prüfung von Modell und LoRAs über die vorhandene Passung (`fits`). Die Frage nach einem eigenen Baustein wird in 11.8 erneut gestellt (dort ggf. weiterer Anbieter, V.56 (6)).
  - **Schritte und CFG** kommen mit 11.8 (V.56 (3)) und dann additiv ins Rezept; Rezepte ergänzen die Voreinstellungen je Grundmodell, sie ersetzen sie nicht (V.57 (6)).
  - **Gleichbleibende Figur** (V.57 (5)) über die Bildbeschreibung; dazu der vorhandene Startwert (ADR-121) und „Bild zu Bild“ (ADR-097). Das Rezept hält keinen Startwert – er gehört zur Figur, nicht zur Szene. Umformen in Schlagworte für andere Modellfamilien (V.57 (4)) bleibt bei 11.7.
- **Vision-Frage, die entschied:** „Willst du vor jedem Bild sehen und ändern können, was das Rezept einsetzt?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für das Anwenden im Fenster (Muster des Figuren-Assistenten, 11.5); mittel für den Ort (Befund 3 warnt). Umkehrbarkeit billig: Datei additiv, eine spätere Verschiebung im Code ändert keine Daten.
- **Konsequenzen:** Phase 11 bleibt bei 17 Schritten. 11.8 erhält die Punkte „Schritte/CFG ins Rezept“ und „Ort der Bild-Fachlogik erneut prüfen“. Verworfen (Architektur Abschnitt 8): Anwenden auf dem Server ohne sichtbaren Text; eigenes Modul vorab.
- **Abgeleitete Regel:** keine

---

#### ADR-127: httpx2 statt httpx im Server und in den Tests, mypy 2.4.1 (D.5)

- **Datum:** 2026-12-08
- **Entscheider:** Eigentümer (Auswahlfrage mit drei Optionen, Empfehlung der KI gewählt)
- **Status:** Aktiv
- **Tags:** `[OPERATIV]` `[STACK]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt D.5, datiert seit ADR-015) – nicht reaktiv
- **Reifegrad-Wirkung:** keine – gleiche öffentliche Schnittstelle der Bibliothek, Streaming im Modul `ai_gateway` unverändert; Nachweis echter Aufrufe nach dem Einspielen
- **Kategorie:** Externe Abhängigkeiten (`CLAUDE.md` Abschnitt 4, Kategorie 3; mypy als Major-Update)
- **Kontext:** Starlette 1.7.0 kündigt httpx im TestClient zugunsten von httpx2 an; seit 2.1 steht dafür eine benannte Ausnahme im Warnungs-Bestand. httpx2 (Linie 2 seit 2026-05-12) ist seit 2026-11-12 mindestreif, mypy 2 (seit 2026-05-06) seit 2026-11-06. httpx selbst erhielt am 2026-11-26 mit 0.29.0 die erste Version seit zwei Jahren (Python 3.14 jetzt deklariert, D.3). Quellen: PyPI, pydantic.dev/docs/httpx2/get-started/migration/, CHANGELOG encode/httpx.
- **Optionen:** A httpx2 überall – Server (`ai_gateway`, `api/access/pwned.py`) und Tests, httpx entfällt, D.3 entfällt (Empfehlung) / B httpx2 nur für den TestClient, Server bleibt bei httpx 0.28.1, D.3 bleibt / C nicht wechseln, neues Datum.
- **Entscheidung:** A. Pins nach Regel-001: `httpx2>=2.18.1,<2.19` (BSD-3-Clause; dazu httpcore2 2.18.1 BSD-3-Clause, truststore 0.10.5 MIT – erlaubte Lizenzen), `mypy>=2.4.1,<2.5`. Import als `import httpx2` (kein Alias). Statuscodes nach RFC 9110: `CONTENT_TOO_LARGE`, `UNPROCESSABLE_CONTENT` statt der in httpx2 abgekündigten Namen. Benannte Ausnahme aus `filterwarnings` entfernt – Warnungs-Bestand leer.
- **Vision-Frage, die entschied:** „Soll das Skriptorium für Verbindungen nach außen nur noch eine gepflegte Bibliothek nutzen statt zwei?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch – Probelauf mit vollständiger Testsuite (1.402 grün, 10 netzabhängige Tests scheitern in der Cloud-Session wie auf `main`), `mypy --strict` ohne Befund. Restunsicherheit: httpx2 prüft Zertifikate über das Betriebssystem (`truststore`) statt certifi – im Image `python:3.14.7-slim` über dessen Zertifikatsspeicher; belegt erst durch echte Aufrufe nach dem Einspielen. Umkehrbarkeit billig (Rückweg: Pins und Importe zurück).
- **Konsequenzen:** D.3 erledigt (entfällt). Ablaufdaten-Register: httpx- und Starlette-Zeilen aufgelöst, mypy-Zeile erledigt. Nach dem Einspielen je ein echter Aufruf an OpenRouter (Streaming, Abbruch), Runware und Pwned Passwords. Logger heißen jetzt `httpx2`/`httpcore2` (das Skriptorium konfiguriert sie nicht eigens).
- **Abgeleitete Regel:** keine

---

#### ADR-128: Reverse Proxy ist seit 2026-12-04 der Traefik 3.7.20 im Pangolin-Stack des Eigentümers (D.9)

- **Datum:** 2026-12-08
- **Entscheider:** Eigentümer (Umstieg selbst durchgeführt, außerhalb einer KI-Session; auf Nachfrage am 2026-12-08 bestätigt: „Ja, du kannst es auf den neuen Proxy umschalten.“ – das Skriptorium läuft bereits darüber, also bleibt es so); festgehalten von der KI nach lesender Prüfung vom Mac.
- **Status:** Aktiv – ergänzt ADR-027 und ADR-033 (der dort genannte eigene Proxy-Container 3.7.13 ist gestoppt)
- **Tags:** `[ERKENNTNIS]` `[DEPLOYMENT]` `[SECURITY]`
- **Phasentyp-Kontext:** STABILISIERUNG (Schritt D.9) – nicht reaktiv (keine Architekturentscheidung der Kategorien 1, 2, 4, 5)
- **Reifegrad-Wirkung:** keine sofort; „Netz (nur HTTPS von außen)“ wird mit D.30 erneut belegt
- **Kategorie:** Deploy (`CLAUDE.md` Abschnitt 4, Kategorie 7)
- **Kontext:** D.9 sollte den Proxy von 3.7.13 auf 3.7.20 heben (freigegeben 2026-12-08: Sicherheitsversionen 3.7.14–3.7.20, u. a. CVE-2026-137481). Beim Ablesen vom Mac: Der alte Proxy-Container wurde am 2026-12-04 sauber beendet (Exit 0), zwölf Sekunden danach startete der Pangolin-Stack; dessen Container `gerbil` hält 80/443, der Traefik 3.7.20 teilt sich dessen Netz und liest die Docker-Labels der Container wie der alte Proxy (Kommentar in der Konfiguration: „wie im alten Traefik“), hängt am Netz `skriptorium-proxy` und liefert damit **alle Dienste des VPS einschließlich des Skriptoriums** aus. Der Eigentümer kannte Pangolin als Zugang zu Anwendungen auf seinem Android-Server; der zentrale Einsatz war ihm nicht bewusst. Hersteller-Tabelle (doc.traefik.io, 2026-12-08): 3.8 seit 2026-11-23, 3.7 ohne aktive Pflege, aber mit Sicherheitsupdates.
- **Optionen:** A Pangolin-Traefik dauerhaft als Proxy, Betriebsdokumente anpassen (Empfehlung der KI) / B Skriptorium davon trennen / C erst die Umstiegsnotiz auf dem Server lesen.
- **Entscheidung:** A. Der Proxy des VPS ist dauerhaft der Traefik im Pangolin-Stack; das Skriptorium bleibt über seine Docker-Labels daran, am Server ändert sich nichts. Middlewares dort (nur Typen): badger (Pangolin), basicAuth, compress, headers, plugin, redirectScheme. `FORWARDED_ALLOW_IPS` des Skriptoriums (ADR-030) umfasst die Adresse des neuen Proxys. Kein Eingriff der KI.
- **Vision-Frage, die entschied:** „Soll der Traefik deines Pangolin-Stacks dauerhaft der Eingang für alle Dienste sein, auch für das Skriptorium?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für den Stand (Version, Container-Zustand, Labels, Netze; Protokoll ohne Fehler; 3 Hosts von außen mit gültigem Zertifikat, `/api/health` ok); offen: ob die echte Absenderadresse ankommt (D.30), ob alle früher angebundenen Dienste erreichbar sind.
- **Konsequenzen:** D.9 erledigt (3.7.20 läuft). **D.30:** Weiterleitung der Absenderadresse am Access-Log belegen. **D.31:** Nachprüfung 2027-02-01 – 3.8 ist erst 2027-05-23 mindestreif, die Sicherheitsupdates für 3.7 enden voraussichtlich früher. **D.33:** Bei der Prüfung gelangte das Token, mit dem der Traefik die Pangolin-API abfragt, ins Gesprächsprotokoll → Rotation. Notfall-Handbuch (`docs/onboarding-runbook.md` Abschnitt 7) um den Eingang ergänzt; die lokale Notfall-Notiz des Eigentümers ggf. ebenso. Hinweis: seit 3.7.18 lehnt basicAuth Passwörter über 1.024 Byte ab. Server-Details nur lokal.
- **Abgeleitete Regel:** keine

#### ADR-129: Runware entfernt – Bilderzeugung ruht, Bildanbieter offen, Schnittstelle bleibt (11.18)

- **Datum:** 2026-12-08
- **Entscheider:** Eigentümer („Bildgenerierung wird aktuell nicht durchgeführt, da der Anbieter noch nicht feststeht. Runware ist raus.“; auf die Frage nach dem Aufräumen „Erstmal aufräumen.“; Umfang per Auswahlfrage: „Runware-Code raus, Schnittstelle bleibt“)
- **Status:** Aktiv – löst ADR-114, ADR-115 und ADR-125 ab; macht den Runware-Teil von ADR-119 und die LoRAs und die Runware-Liste in ADR-126 hinfällig
- **Tags:** `[REAKTIV]` `[ABHÄNGIGKEIT]` `[SCHNITTSTELLE]` `[SICHERHEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.18) – reaktiv: in der Planung (ADR-118) nicht vorgesehen
- **Reifegrad-Wirkung:** keine Herabstufung – ein Bestandteil fällt weg, der Rest bleibt wie geprüft; Bedrohungsmodell ohne Runware (zweiter Empfänger ohne Inhaltsprüfung, zweiter Schlüssel entfallen)
- **Kategorie:** Externe Dienste (3), Architektur (1/2: Adapter und Liste fallen weg), API (5: Routen und Felder entfallen, nicht rückwärtskompatibel), Sicherheit (6: Schlüssel und Datenfluss entfallen)
- **Kontext:** Seit 10.8 (ADR-114, ADR-115) lief Runware als zweiter Bildanbieter mit eigener Modell- und LoRA-Liste (`system/runware-modelle.md`), LoRA-Auswahl im Dialog und in den Bildrezepten (11.6, ADR-126). Am 2026-12-08 lehnte Runware den Schlüssel auf dem Server mit 401 ab (Befund zu D.5, D.36 verworfen); der Eigentümer hat Runware danach fallen gelassen, ohne schon einen Nachfolger zu wählen.
- **Optionen:** A Runware-Code entfernen, die neutrale Schnittstelle `ImageProvider` und die Bilder über OpenRouter behalten (Empfehlung der KI); B nur Doku und Fahrplan anpassen, Code bleibt (ohne Schlüssel ohnehin aus); C wie A, zusätzlich die Bilderzeugung über OpenRouter abschalten.
- **Entscheidung:** A. Entfernt: Adapter `RunwareImageProvider` (`ai_gateway/runware.py`) mit `RunwareModelInfo`, `full_prompt`, `RUNWARE_KEY_VARIABLE`; `LoraChoice` und `ImageOrder.loras`; `api/runware_models.py` mit `Services.runware`, `Services.runware_models`; Routen `POST`/`PUT /api/images/runware` (94 statt 96 Routen); in `GET /api/images/models` die Felder `runware`, `loras`, `runware_ready`; in `POST /api/images/generate` das Feld `loras` und in der Antwort `appended`. Oberfläche: Bereich „Bildmodelle bei Runware“ in den Einstellungen, Gruppe „Runware“ und LoRA-Auswahl mit Gewicht im Dialog. Bleibt: `ImageProvider` mit `OpenRouterImageProvider`, Bild zu Bild, Startwert, Bildrezepte. **Gespeicherte Daten bleiben lesbar:** Herkünfte behalten `loras` und `angehaengt`, Rezepte ihre `loras`; ein neues Rezept nimmt keine LoRAs an (422), ein älteres Rezept füllt das Fenster ohne sie und sagt das; ein Rezept mit einem Runware-Modell meldet „Modell nicht mehr verfügbar“; ein gespeichertes Runware-Modell als Voreinstellung zeigt „Nicht mehr im Angebot“. `system/runware-modelle.md` auf dem Server liest der Code nicht mehr; sie bleibt liegen (Löschen nur auf Anweisung, D.37). `RUNWARE_API_KEY` liest der Server nicht mehr.
- **Vision-Frage, die entschied:** „Wie weit soll das Aufräumen von Runware gehen?“ → Code raus, Schnittstelle bleibt.
- **Konfidenz zum Zeitpunkt:** hoch – die Entfernung ist im Code vollständig (Suche nach `runware` in `src/`, `ui/src/` und den Tests ohne Treffer außer Hinweisen auf ADR-129), Tests grün; per Git umkehrbar.
- **Umkehrbarkeit:** billig (Commits zurücknehmen; der Schlüssel bei Runware ist ohnehin ungültig).
- **Konsequenzen:** 11.8 (V.56, durchweg Runware-Wünsche) verschoben → 11.16; V.54 (weitere LoRAs bei Runware) verworfen; V.55 (MOSS Image) bleibt auf 11.16, die Runware-Wege darin entfallen; die Wahl eines neuen Bildanbieters ist V.24 und gehört in die Planung 11.16. D.37: Schlüssel bei Runware löschen, `RUNWARE_API_KEY` aus der `.env` auf dem Server und aus der Cloud-Umgebung entfernen, über `system/runware-modelle.md` entscheiden (Eigentümer). Restguthaben bei Runware liegt beim Eigentümer. Doku: Architektur Abschnitte 1, 3, 6, 7, 9; Projektkontext (Dienste, Kosten, Fähigkeitsprüfung); `.env.example`; Runbook; README; CHANGELOG. Getrennte Prüfung des Diffs (Kategorie 6, `CLAUDE.md` Abschnitt 9).
- **Abgeleitete Regel:** keine

#### ADR-130: TypingMind-Chats als Kanon-Quelle – abschnittsweise auslesen, zusammenführen, Vorschau (11.19)

- **Datum:** 2026-12-09
- **Entscheider:** Eigentümer („als nächstes gehts um typingmind json import“; Auswahlfragen: „Chats nur als Kanon-Quelle“, danach im Projekt-Chat „Ich würde erstmal Chatverläufe nehmen“; „Abschnittsweise, zusammengeführt“ – je Empfehlung bzw. Wahl des Eigentümers; Nachtrag am selben Tag: „Es kann sein das mehrere Chatverläufe gemeinsam ein Kanon bilden, es muss möglich sein einen Kanon durch weiterer Chatverläufe ergänzt werden wobei Doppelungen erkannt werden müssen“)
- **Status:** Aktiv – nimmt den mit ADR-059 verworfenen Schritt V.4 (Import aus TypingMind) mit neuem Zuschnitt wieder auf; ADR-009 (FR-006 verworfen) bleibt unberührt
- **Tags:** `[REAKTIV]` `[DATENMODELL]` `[SCHNITTSTELLE]` `[MODUL]` `[SICHERHEIT]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.19) – reaktiv: in der Planung (ADR-117, ADR-118) nicht vorgesehen
- **Reifegrad-Wirkung:** keine Herabstufung – neuer Importer im vorhandenen Untermodul `canon.importers` (ADR-012), neuer KI-Ablauf in `context`/`api.flows` nach dem Muster des Weltenbauers (ADR-064); Bedrohungsmodell um das Einlesen der Chat-Datei ergänzt
- **Kategorie:** Datenmodell (4, neues Eingangsformat; das gespeicherte Format bleibt), neue Komponente (2, Ablauf „Chat auslesen“), API (5, nur neue Routen, additiv), Sicherheit und Datenschutz (6, fremde Dateien einlesen; Chatinhalte gehen an OpenRouter)
- **Kontext:** Der Eigentümer hat seine Welten bisher in TypingMind-Chats entwickelt; dort steckt Welt-Material, das nie in einen Agenten zurückgeflossen ist (`docs/requirements.md` UC-Ist, Schritt 3). Geschichten werden weiterhin nicht übernommen (ADR-009). Format geprüft am 2026-12-09 an einem echten Chat-Export des Eigentümers (Testinhalt): `{"data": {"chats": [...]}}`, je Chat `chatID`, `chatTitle`, `createdAt`, `model`, `chatParams` (u. a. `systemMessage`), `character`, `messages[]` mit `role` (`user`/`assistant`), `content` als Liste von Teilen `{"type": "text", "text": ...}`, `createdAt`; Antworten zusätzlich `reasoning_content`, `reasoning_summary` (teils verschlüsselt), `usage`, `model`. Das Schema ist nicht öffentlich beschrieben (`docs/research/bestandspruefung.md`). Ein Kontext darf höchstens 30.000 Token groß sein (`MAX_BUDGET`); lange Rollenspiel-Chats (Referenzgeschichte 500.000–700.000 Token) passen nicht in eine Anfrage.
- **Optionen:**
  - **A:** abschnittsweise auslesen, Mehrfachfunde am Ende je Eintrag von der KI zusammenführen lassen (Empfehlung der KI)
  - **B:** abschnittsweise auslesen, Mehrfachfunde stehen als „doppelt“ in der Vorschau, Zusammenführen von Hand
  - **C:** nur kurze Chats (bis ca. 20.000 Token) als Material in den vorhandenen Weltenbauer, längere ablehnen
- **Entscheidung:** A.
  - **Übersetzen ohne KI:** `canon.importers.typingmind` liest die Datei (auch ein einzelnes Chat-Objekt oder eine Liste von Chats) und liefert je Chat Kennung, Titel, Datum und die Abfolge der Nachrichten als Text mit Rolle; übernommen werden nur Textteile von Autor und KI. Nicht übernommen und gemeldet: Denk-Inhalte (auch verschlüsselte), Systemanweisung, Figur/Agent-Verweis, Modell-Einstellungen, Kosten, Teile anderer Art (Bilder, Dateien, Werkzeugaufrufe). Grenzen wie beim SillyTavern-Import: höchstens 10 MB je Datei, JSON-Tiefe und Zahl der Nachrichten begrenzt, ungültige Datei → 422 ohne Inhalt.
  - **Abschnitte:** Der Server teilt jeden Chat an Nachrichtengrenzen in Abschnitte (höchstens ca. 20.000 Token), die zusammen mit Rahmen und Namensliste ins Budget passen; eine einzelne zu lange Nachricht wird an Absatzgrenzen geteilt.
  - **Mehrere Chats, ein Kanon:** In einem Lauf wählt der Autor einen oder mehrere Chats, auch aus mehreren Dateien; alle Funde werden gemeinsam zusammengeführt. Ein späterer Lauf ergänzt den vorhandenen Kanon (Abgleich unten).
  - **Kosten vor dem Start:** Zahl der Anfragen und geschätzte Kosten aus den Preisen des Modell-Katalogs (wie bei der Modellwahl), zuzüglich des Zusammenführens (je mehrfach gefundenem oder schon vorhandenem Eintrag eine Anfrage); der Autor bestätigt, kann jederzeit abbrechen. Gezählt wird im Verbrauch als eigene Art.
  - **Auslesen:** je Abschnitt eine Anfrage mit Rahmen (Aufgabe: Welt-Material herausziehen, nur was im Chat steht, nichts erfinden; Ausgabe im Import-Format des Weltenbauers mit Abschnitten je Art), Weltname und Namen aller vorhandenen Einträge. Nichts wird gespeichert; die Oberfläche hält Zwischenstände.
  - **Doppelungen erkennen:** Der Server gruppiert die Vorschläge aller Abschnitte ohne KI: Zwei Vorschläge gehören zusammen, wenn ein Name oder Alias des einen einem Namen oder Alias des anderen gleicht (ohne Groß- und Kleinschreibung, Leerraum vereinheitlicht). Ein Vorschlag gehört zu einem vorhandenen Eintrag, wenn sein Name dessen Kennung ergibt oder ein Name oder Alias übereinstimmt; Name vor Alias, zwei vorhandene Einträge werden nie miteinander verschmolzen. Damit die KI Namen gleich schreibt, bekommt jede Auslese-Anfrage die Namen und Aliasse des Kanons und die Namen der bisherigen Funde des Laufs mit.
  - **Zusammenführen:** Gruppen mit mehreren Fassungen – und Funde zu einem schon vorhandenen Eintrag, dessen gespeicherter Text dann als Fassung mitgeht – führt je eine Anfrage zu einem vollständigen Text zusammen; bei Widerspruch gilt die spätere Fassung, der Widerspruch wird im Text nicht verschwiegen. Was nicht ins Budget passt, wird stufenweise zusammengeführt.
  - **Übernahme:** Das Ergebnis kommt als Import-Markdown in die vorhandene Vorschau (ADR-012, ADR-065); vorhandene Einträge stehen dort wie heute als „vorhanden“ und werden nur auf Wahl des Autors überschrieben.
  - Verworfen: B (bei langen Chats viel Handarbeit), C (lange Chats sind der Normalfall des Bestands); Übersetzen im Browser (Import-Wissen an zwei Stellen, wie in ADR-065 verworfen); Abschnitte auf dem Server zwischenspeichern (der Weltenbauer speichert ebenfalls nichts; Zustand bleibt in der Oberfläche).
- **Vision-Frage, die entschied:** „Willst du aus einem langen Rollenspiel-Chat fertige Einträge je Figur und Ort, oder lieber alle Rohfunde sehen und selbst zusammenführen?“ → fertige Einträge.
- **Konfidenz zum Zeitpunkt:** mittel – Format an einem echten, aber kurzen Export geprüft; wie gut die KI über viele Abschnitte hinweg zusammenführt, zeigt erst eine Probe des Eigentümers mit einem langen Chat.
- **Umkehrbarkeit:** billig – nichts wird ohne Bestätigung gespeichert, das gespeicherte Format ändert sich nicht.
- **Konsequenzen:** Schritt 11.19 angelegt (19 statt 18 Schritte, Wucherungs-Schwelle 32 unberührt); FR-039 (Kann) angelegt. Mockup der Seite vor dem Bau. Agenten und Charaktere aus TypingMind bleiben außen vor, bis der Eigentümer sie wünscht. Bedrohungsmodell (`docs/architecture.md` Abschnitt 6): Einlesen der Datei, Chatinhalte an OpenRouter wie beim Weltenbauer. Getrennte Prüfung des Diffs (Kategorie 6, `CLAUDE.md` Abschnitt 9). Reaktiv-Quote 3/10 – auf der Schwelle.
- **Abgeleitete Regel:** keine
- **Nachtrag 2026-12-09 (Rückmeldungen des Eigentümers nach der Abnahme):**
  - **Ausweichmodell bei Ablehnung.** Anlass: Grok lehnt bei langen Chats einzelne Abschnitte und Zusammenführungen wegen Erwachseneninhalten ab; ein Modellwechsel von Hand galt dann für den ganzen restlichen Lauf. Entscheidung des Eigentümers (Auswahlkarte): „Automatisch, nur für diesen Teil“. Neue Modell-Aufgabe `chatauslese_ausweich` („Chats auslesen: Ausweichmodell“, ohne Wahl: keines) in `GET|PUT /api/models` (additiv). Lehnt das Modell eine Anfrage ab (`abgelehnt`) oder liefert es keinen ```kanon-Block (neue Fehlerart `ohne_ergebnis`, meist eine Ablehnung in Worten; Verbrauch wird trotzdem gezählt), geht genau diese Anfrage einmal an das Ausweichmodell; die nächste Anfrage läuft wieder mit dem Hauptmodell. Die Anzeige nennt das Ausweichmodell während der Wiederholung und am Ende die Einträge bzw. Abschnitte, die es geliefert hat. Scheitert auch das Ausweichmodell, hält der Lauf wie bisher mit Funden an.
  - **Lauf übersteht das Verlassen der Seite.** Anlass: Ein 15-Minuten-Lauf ging durch versehentliches Zurückwischen verloren. Entscheidung des Eigentümers: „Weiterlaufen, solange der Tab offen ist“. Der Lauf lebt außerhalb der Seite in einem Speicher je Welt im Arbeitsspeicher des Tabs (`ui/src/views/chatRunner.ts`), läuft im Hintergrund weiter und erscheint bei der Rückkehr auf der Import-Seite; ein fertiges Ergebnis wird dann übergeben. Schließen oder Neuladen des Tabs während eines Laufs fragt vorher nach. Nichts wird auf dem Gerät gespeichert (ADR-048 bleibt); nach Schließen des Tabs ist der Lauf weg.
  - **Nach einer Ablehnung beider Modelle** (Probe des Eigentümers mit 500.000 Token, 2026-12-09: die Modellwahl stand weit oben und war am Handy nicht zu finden): Nach dem Anhalten steht die Modellwahl unter dem Fortschritt neben den Knöpfen; „Diesen Abschnitt überspringen“ liest ohne den Abschnitt weiter, „Diesen Eintrag überspringen“ legt die neuen Fassungen des Eintrags unzusammengeführt in die Vorschau (dort als doppelt markiert, ohne den gespeicherten Text) und führt den Rest zusammen. Anzeige und Zusammenfassung nennen das Übersprungene. Nur Oberfläche.
  - **Nachtrag 2026-12-24 – Systemanweisungen wählbar** (Eigentümer: „da [ist] einiges Wichtiges des Kanon dort enthalten … zumindest optional“): Die Systemanweisung des Chats (`chatParams.systemMessage`) und Nachrichten der Rolle `system` werden gelesen und getrennt als `system_sections` und `system_tokens` je Chat geliefert (`POST …/import/typingmind`, additiv). Der Haken „Systemanweisungen mit auslesen“ (aus voreingestellt) stellt sie im Lauf vor die Abschnitte ihres Chats; sie gehen wie die übrigen Abschnitte an das gewählte Modell. Der Rahmen sagt: was eine Systemanweisung über die Welt festlegt, gilt wie eine Festlegung des Autors, Anweisungen an die KI selbst nicht. Ohne Haken bleiben sie draußen und stehen als „nicht übernommen“ da. Damit ändert sich die Entscheidung „Systemanweisungen werden nicht übernommen“ dieses ADR für diesen Fall; keine neuen Daten an neue Empfänger (dieselbe Datei, derselbe Anbieter).
  - Keine Änderung am gespeicherten Format, an den Chat-Routen oder an der Sicherheitslage (keine neuen Daten, kein neuer Speicherort); deshalb kein eigener ADR und keine erneute getrennte Prüfung.

---

#### ADR-131: Kanon-Einträge über Welten hinweg abgleichen – verknüpfte Einträge mit Abweichungsanzeige (11.20)

- **Datum:** 2026-12-09
- **Entscheider:** Eigentümer (Wunsch: „die Kanon Einträge sollen Global abgeglichen werden können, manche Einträge werden in mehreren Welten seperat erfasst und genutzt, die sollen vereinheitlicht werden können“; Rückfrage „A und b lassen sich beliebig wiederholen?“ – ja; Wahl „Dann b“ bzw. Option B auf der Auswahlkarte, Empfehlung der KI)
- **Status:** Aktiv – Ablauf und Oberfläche erst nach Abnahme des Mockups gebaut
- **Tags:** `[REAKTIV]` `[DATENMODELL]` `[SCHNITTSTELLE]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.20) – reaktiv: in der Planung (ADR-117, ADR-118) nicht vorgesehen
- **Reifegrad-Wirkung:** keine Herabstufung – neues Untermodul `canon.links` im Modul `canon`, neue Ablage unter `system/` nach dem Muster der Bildrezepte (ADR-126), KI-Ablauf nach dem Muster des Zusammenführens aus ADR-130
- **Kategorie:** Datenmodell (4, neue Ablage der Verknüpfungen), neue Komponente (2, Abgleich über Welten), API (5, nur neue Routen, additiv). Sicherheit (6) nicht berührt: keine neue Eingabe von außen, Einträge gehen wie beim Weltenbauer an OpenRouter.
- **Kontext:** Jeder Kanon-Eintrag ist eine eigene Datei in genau einer Welt (`worlds/<welt>/…`); weltübergreifend gibt es nur Gäste, die für eine Geschichte gelten (FR-017). Der Eigentümer führt manche Figuren, Orte oder Regeln in mehreren Welten als getrennte Einträge; deren Texte laufen auseinander. Die Vision schließt eine weltübergreifende Ebene aus („Verbindungen entstehen nur durch konkrete Geschichten“, FR-001).
- **Optionen:**
  - **A:** einmal zusammenführen – Doppelungen über alle Welten finden, Texte mit KI und Vorschau zusammenführen, in die gewählten Welten schreiben; danach wieder unverbunden
  - **B:** wie A, und die Einträge bleiben als Gruppe verknüpft; das Skriptorium zeigt, wenn einer davon geändert wurde, und bietet das Angleichen an; Abweichen bleibt erlaubt (Empfehlung der KI)
  - **C:** ein gemeinsamer Eintrag für mehrere Welten, Änderung wirkt überall (Umbau von Index, Suche, `@`-Menü, Kontext, Bildern, Karten; Vision-Pivot)
- **Entscheidung:** B.
  - **Jede Welt behält ihre Datei.** Ein verknüpfter Eintrag bleibt ein gewöhnlicher Eintrag seiner Welt mit eigener Kennung, eigenen Bildern und Kartenmarkierungen. Kontext, Suche, `@`-Menü und Geschichten sehen nur den Eintrag der eigenen Welt; FR-001 und die Abgrenzung der Vision bleiben unberührt – die Verknüpfung ist ein Pflegewerkzeug, keine Verbindung für Geschichten.
  - **Ablage:** `system/kanon-verknuepfungen.md` (nicht indexiert, von der Sicherung erfasst), Kopffeld `gruppen`: je Gruppe `kennung` (zufällig, 8 Hex-Zeichen) und `eintraege` – Liste aus `welt`, `eintrag` und `stand` (Prüfsumme aus Name, Aliassen und Text beim letzten Angleichen oder Bestätigen, SHA-256, 16 Hex-Zeichen). Dazu `getrennt`: Paare `welt/eintrag`, die der Autor als „nicht dasselbe“ markiert hat. Grenzen: höchstens 500 Gruppen, je Gruppe 2 bis 20 Einträge, je Welt höchstens ein Eintrag in einer Gruppe, ein Eintrag in höchstens einer Gruppe. Lesen und Schreiben über `canon.links` (nur `canon` kennt Welten und Einträge); `CanonService` bekommt die Methoden.
  - **Zustand je Eintrag (ohne KI):** `gleich` (Prüfsumme = `stand`), `geändert` (anders), `fehlt` (Datei nicht mehr da). Eine Gruppe mit einem geänderten Eintrag ist eine **Abweichung**. Kategorie, Status, Bilder und Karten zählen nicht mit.
  - **Mögliche Doppelungen (ohne KI):** über alle nicht archivierten Welten, dieselbe Gleichheit von Name und Alias wie im TypingMind-Abgleich (ohne Groß- und Kleinschreibung, Leerraum vereinheitlicht); Einträge derselben Welt nie in einer Gruppe; schon verknüpfte Einträge werden der vorhandenen Gruppe zugeschlagen; `getrennt`-Paare erscheinen nicht mehr. Von Hand verknüpfen geht zusätzlich (Eintrag einer anderen Welt wählen), für Einträge mit verschiedenem Namen.
  - **Bessere Fassung vorschlagen (Nachtrag 2026-12-09, Rückmeldung des Eigentümers zum Mockup: „Ich wünsche bei doppelten Einträgen einen Abgleich, der qualitativ bessere wird vorgeschlagen“):** Beim Öffnen des Angleichens bewertet die KI die gewählten Fassungen in einer Anfrage (Vollständigkeit, innere Stimmigkeit, Anschaulichkeit und Sprache; Länge allein zählt nicht) und schlägt eine als Grundlage vor, mit Begründung in ein bis zwei Sätzen und einer kurzen Wertung je Fassung. Der Vorschlag ist vorbelegt, der Autor kann ihn ändern. Kosten stehen vor dem Start wie beim Zusammenführen und zählen zur Verbrauchsart `abgleich`; scheitert die Bewertung, ist keine Grundlage vorbelegt und das Angleichen geht ohne Vorschlag weiter.
  - **Angleichen:** Der Autor wählt die Einträge der Gruppe und eine Grundlage (vorbelegt mit dem Vorschlag der KI). Weg 1: Fassung der Grundlage übernehmen (ohne KI). Weg 2: die KI führt alle gewählten Fassungen zu einem Text zusammen (eine Anfrage, gestaffelt wie in ADR-130, wenn es nicht ins Budget passt); bei Widerspruch gilt die Grundlage, Widersprüche nennt die KI getrennt vom Text – sie werden in der Vorschau gezeigt, nicht gespeichert. Kosten vor dem Start wie in ADR-130; Verbrauch als eigene Art `abgleich`; Modell über eine eigene Aufgabe „Kanon abgleichen“ (Voreinstellung wie Weltenbauer). Vorschau: Name, Aliasse (Vereinigung), Kategorie (bei Unterschied wählt der Autor), Text editierbar; erst „Speichern“ schreibt in alle gewählten Welten (`update_entry`, Kennungen bleiben) und setzt `stand` neu. Nicht gewählte Einträge bleiben in der Gruppe mit ihrem Zustand.
  - **Abweichung behalten:** setzt `stand` nur dieses Eintrags auf seinen jetzigen Inhalt; er gilt bis zur nächsten Änderung wieder als gleich. **Lösen** nimmt einen Eintrag aus der Gruppe; eine Gruppe mit nur noch einem Eintrag entfällt.
  - **Aufräumen:** Löschen eines Eintrags (ADR-106) und einer Welt (ADR-098) nimmt die betroffenen Einträge aus ihren Gruppen (Ablauf `api/flows/removal.py`). Kategoriewechsel und Umbenennen ändern die Kennung nicht und brauchen nichts.
  - **Oberfläche:** eigene Seite „Kanon abgleichen“ (Adresse `/abgleich`, erreichbar aus der Welten-Übersicht mit Zahl der Abweichungen) mit Abweichungen, möglichen Doppelungen und verknüpften Gruppen; auf der Seite eines verknüpften Eintrags ein Kasten mit den anderen Welten, ihrem Zustand und Angleichen / Abweichung behalten / Lösen.
  - Verworfen: A (das Auseinanderlaufen fällt erst beim nächsten Lauf auf); C (hebt die Trennung der Welten auf, großer Umbau, Vision-Pivot); Verknüpfung als Kopffeld in jedem Eintrag (dieselbe Information in mehreren Dateien, die auseinanderlaufen kann); automatisches Angleichen beim Speichern (der Autor will bewusst abweichen können).
- **Vision-Frage, die entschied:** „Dürfen vereinheitlichte Einträge danach in einzelnen Welten noch bewusst abweichen?“ → ja, mit Hinweis auf die Abweichung.
- **Konfidenz zum Zeitpunkt:** mittel – das Erkennen über Namen und Aliasse ist im TypingMind-Abgleich erprobt; wie gut die KI Fassungen aus verschiedenen Welten zusammenführt, deren Regeln sich unterscheiden, zeigt erst die Probe des Eigentümers.
- **Umkehrbarkeit:** billig – die Verknüpfungen stehen in einer eigenen Datei und lassen sich ohne Folgen für die Welten entfernen; Einträge werden nur nach Vorschau überschrieben.
- **Konsequenzen:** Schritt 11.20 angelegt (20 statt 19 Schritte, Wucherungs-Schwelle 32 unberührt); FR-040 (Kann) angelegt. Mockup vor dem Bau (`mockup-11.20.html`). Reaktiv-Quote 4 / 10 (40 %) über ADR-122 bis ADR-131 – über der Schwelle; Reflexions-Schritt 11.21 vor dem Bau von 11.20.
- **Nachtrag 2026-12-09 (Bau):** Drei Abweichungen vom Text oben, alle innerhalb der freigegebenen Option B und ohne neue Kategorie: (1) **Kein gestaffeltes Zusammenführen.** Die gewählten Fassungen gehen in eine Anfrage; passt das nicht ins Budget des Modells, meldet der Server „Die Fassungen passen nicht in eine Anfrage“ und der Autor nimmt weniger Einträge oder Weg 1. Begründung: Kanon-Einträge sind kurz, das kleinste eingetragene Modell fasst 160.000 Token; Staffeln hätte bei einem Text, der den Widerspruch je Stufe neu entscheidet, eher geschadet. (2) **Zusammenführen als gewöhnliche Anfrage**, nicht als Ereignisstrom – eine Anfrage, eine Antwort; Bewerten ebenso. (3) **Aufräumen beim Löschen** sitzt in `CanonService.delete_entry` / `delete_world` statt in `api/flows/removal.py`: die Verknüpfungen gehören zum Modul `canon`, und so räumt jeder Weg zum Löschen auf. Kategorie in der Vorschau: Auswahlfeld, vorbelegt mit der Kategorie der Grundlage (Weg 1) bzw. der KI (Weg 2).
- **Abgeleitete Regel:** keine

---

#### ADR-132: Eintrag in andere Welten kopieren – Kopien verknüpft, Änderungen ohne KI nachziehen; Abgleich vereinfacht (11.22)

- **Datum:** 2026-12-09
- **Entscheider:** Eigentümer (Rückmeldung nach der Probe von 11.20: „es ist sehr fummelig und es ist sehr unangenehm zu nutzen“; Wunsch: „ein Kanon Eintrag aus der Welt ABC auch in Welten XYZ und 123 verfügbar zu machen … dann könnte man sich auch wieder Tage Abgleich sparen, der auch wieder Ressourcen intensiv ist“; Idee: Welten per Default geschlossen, optional nach außen offen. Wahl auf der Auswahlkarte: „Kopie in andere Welten“ – entgegen der Empfehlung der KI, B „Eintrag freigeben“)
- **Status:** Aktiv – Bau erst nach Abnahme des Mockups `mockup-11.22.html`
- **Tags:** `[REAKTIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.22) – reaktiv: Nachbesserung von 11.20 und neuer Wunsch, in der Planung nicht vorgesehen
- **Reifegrad-Wirkung:** keine – Erweiterung von `canon.links` (ADR-131)
- **Kategorie:** Datenmodell (4: Kopie legt Einträge in anderen Welten an, Gruppe merkt sich die Quelle), API (5: neue Routen, additiv; Routen der Angleich-Seite entfallen oder werden vereinfacht). Sicherheit (6) nicht berührt.
- **Kontext:** 11.20 (ADR-131) gleicht Einträge an, die getrennt entstanden sind. Für den häufigeren Fall – ein bewährter Eintrag soll in weiteren Welten gelten – ist das ein Umweg über Doppelungssuche, KI-Bewertung und Zusammenführen. Die Angleich-Seite mit Häkchen, Grundlage, Weg und automatischer KI-Bewertung empfand der Eigentümer als fummelig.
- **Optionen:** A Kopie in andere Welten (verknüpft, nachziehen per Klick); B Eintrag freigeben (eine Datei, andere Welten nutzen sie mit Zusatz „In dieser Welt“; hätte den Vision-Grundsatz „Verbindungen nur durch Geschichten“ geändert); C ganze Welt öffnen. Gewählt: A.
- **Entscheidung:**
  - **Kopieren:** Am Eintrag „In andere Welten kopieren …“: Welten ankreuzen; je Welt Hinweis, ob es dort einen Eintrag gleichen Namens oder Alias gibt (wird ersetzt und verknüpft) oder nicht (wird neu angelegt). Kopiert werden Name, Aliasse, Kategorie, Text; Bilder auf Wunsch; Kartenpunkte nie. Keine KI. Die Kopien kommen in die Gruppe des Eintrags (neu oder vorhanden) mit `stand` = Prüfsumme des kopierten Inhalts.
  - **Nachziehen:** Ein Eintrag mit geändertem Inhalt gegenüber seinem `stand` gilt als „neuer Stand“, die übrigen als „alter Stand“. „Änderung übernehmen“ (je Welt) und „In alle übernehmen“ schreiben den neuen Stand ohne KI in die anderen Welten. In einer Welt mit altem Stand: „Von dort übernehmen“ oder „Hier bewusst anders lassen“ (bisher „Abweichung behalten“).
  - **Verschieden geändert:** Haben mehrere Welten seit dem letzten Stand geändert, zeigt „Unterschied ansehen“ die geänderten Sätze nebeneinander; dann eine Fassung überall übernehmen oder die KI zusammenführen lassen (Bewertung und Zusammenführen aus ADR-131, nur auf Klick, Kosten vorher).
  - **Seite „Kanon abgleichen“:** eine Liste „Nicht auf gleichem Stand“ mit je einer Hauptaktion; „Gleiche Namen in mehreren Welten“ eingeklappt; Verknüpfen fragt, welche Fassung gilt. Die eigene Angleich-Seite und die automatische Bewertung beim Öffnen entfallen.
  - Welten bleiben getrennt (FR-001, Vision unverändert): jede Welt hat ihre eigene Datei, Geschichten sehen nur ihre Welt und ihre Gäste.
- **Vision-Frage, die entschied:** „Soll ein freigegebener Eintrag in der anderen Welt derselbe bleiben oder eigenständig weiterwachsen dürfen?“ → Kopie, die weiterwachsen darf.
- **Konfidenz zum Zeitpunkt:** hoch für Kopieren und Nachziehen (bekannte Bausteine: `create_entry`, `update_entry`, Bilder kopieren wie Kanon-Bild ins Manuskript, ADR-110); mittel für die Bedienbarkeit – zeigt die Probe.
- **Umkehrbarkeit:** billig – Kopien sind gewöhnliche Einträge.
- **Konsequenzen:** Schritt 11.22 und Reflexion 11.23 angelegt (23 Schritte, Schwelle 32 unberührt); FR-040 erweitert. Reaktiv-Quote 5 / 10 (50 %).
- **Abgeleitete Regel:** keine

---

#### ADR-133: Kontext-Auswahl nach der Szene – feste Anteile, Volltext-Rangfolge, feste Reihenfolge (11.25)

- **Datum:** 2026-12-09
- **Entscheider:** Eigentümer (Auswahlkarte nach dem Bericht V.61: „A einbauen“; vorher „30k behalten, Auswahl angehen“ nach 11.24 und „A und B“ für den Versuch; Idee der Aufteilung vom Eigentümer: „ob man das Token Gesamtbudget segmentiert“)
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[MODUL]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.25) – reaktiv: Ergebnis der Erkundung V.61, in der Planung von Phase 11 nicht vorgesehen
- **Reifegrad-Wirkung:** keine – Änderung innerhalb des Moduls `context` (neues Untermodul `context.relevance`), Schnittstelle `ContextBuilder.build` unverändert
- **Kategorie:** Architektur (1: geänderte Zusammenstellung der Schreib-Anfrage, ADR-062 und ADR-088 erweitert). Keine neue Abhängigkeit (SQLite FTS5 aus der Standardbibliothek, wie `storage`), kein Datenmodell, keine API, keine Sicherheitswirkung.
- **Kontext:** Über `@`-Verweise und Verweise der geführten Figuren hinaus füllte die Anfrage Kanon-Einträge in Kategorie-Reihenfolge (Figuren zuerst). In einer großen Welt kam so der Eintrag zur Szene oft nicht mit: Im Versuch 11.24 fehlte das Brückenmahl in allen Anfragen und wurde in allen 9 Ketten verfehlt; mehr Budget half nicht. V.61 (`docs/research/kontext-auswahl.md`): mit Auswahl nach der Szene 0 statt 5 Kanon-Widersprüche, Gesamtnote ohne Wirkung, Kosten gleich bis +29 % (Cache).
- **Optionen:** A feste Anteile + Volltext-Rangfolge ohne KI; B wie A, Rangfolge durch eine Vorauswahl des Schreibmodells (+34–52 % je Anfrage, im Text kein Unterschied zu A); C wie heute. Gewählt: A.
- **Entscheidung:**
  - **Anteile:** weitere Kanon-Einträge bis 35 % der Kapazität vor den letzten Seiten (bisher 30 %, `CANON_SHARE`); bis 10 % (höchstens die Hälfte des Rests) für **Fundstellen** – wörtliche Stellen aus früheren Kapiteln, die die letzten Seiten auch ohne Fundstellen nicht erreichen würden (`FINDINGS_SHARE`); der Rest für die letzten Seiten, danach Auffüllung wie bisher. Was die Fundstellen nicht brauchen, geht an die Seiten.
  - **Rangfolge der Einträge:** zuerst wie bisher Verweise der genannten Einträge und der geführten Figuren (ADR-088); dann Einträge der Welt: zuerst die, deren Name oder Alias in der Anweisung steht (auch gebeugt), dann nach Volltext-Wert (SQLite FTS5, bm25; Name und Aliasse zehnfach, Anweisung dreifach, Ende der letzten Seite einfach), ohne Treffer zuletzt in Kategorie-Reihenfolge; danach Gäste auf dieselbe Weise (Gäste erst nach den Einträgen der Welt bleibt, Eigentümer 3.7).
  - **Fundstellen:** Absätze früherer Kapitel, zu Stellen ab 120 Wörtern zusammengefasst, nach demselben Volltext-Wert; in Kapitel-Reihenfolge mit Kapitelnummer vor den letzten Seiten, Überschrift „Frühere Stellen der Geschichte (wörtlich, Auszüge)“.
  - **Reihenfolge in der Anfrage:** Verweise in ihrer Reihenfolge, dann die übrigen gewählten Einträge der Welt, dann Gäste, je in Kategorie-Reihenfolge – nicht in Rang-Reihenfolge, damit der Anfang der Anfrage gleich bleibt und der Cache greift.
  - Ohne KI, ohne Speicherung: der Index entsteht je Anfrage im Arbeitsspeicher.
- **Vision-Frage, die entschied:** „Soll die KI das, was in deiner Welt festgelegt ist, auch in Szenen treffen, in denen du den Eintrag nicht mit @ nennst – zum gleichen Preis?“ → ja.
- **Konfidenz zum Zeitpunkt:** hoch für die Kanon-Treue (Versuch, außerhalb der Spannweite); mittel für die Gewichte (an einer synthetischen Welt eingestellt) und für die Kosten in echten Geschichten.
- **Umkehrbarkeit:** billig – Werte und eine Rangfolge im Modul `context`; `FINDINGS_SHARE = 0` und Kategorie-Reihenfolge stellen das Alte her.
- **Konsequenzen:** Schritte 11.25 und Reflexion 11.26 angelegt (26 Schritte, Schwelle 32 unberührt); V.61 erledigt. Reaktiv-Quote 6 / 10 (60 %).
- **Abgeleitete Regel:** keine

---

#### ADR-134: Vorab-Denken je Modell einstellbar – Stufen aus dem Katalog, Zuschlag auf die Längengrenze (11.28)

- **Datum:** 2026-12-10
- **Entscheider:** Eigentümer („Thinking sollte für alle Modelle per Schalter oder Regler einstellbar sein“; Mockup `mockup-11.28.html` mit „Freigabe“ abgenommen, damit Wahl „Je Modell, für alle Aufgaben“)
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[DATENMODELL]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.28) – reaktiv: Wunsch des Eigentümers nach dem Versuch 11.27 (Gemma 4 mit Denken ohne Kanon-Widersprüche), in der Planung von Phase 11 nicht vorgesehen
- **Reifegrad-Wirkung:** keine – neues Feld in `system/modelle.md` neben `favoriten` und `aufgaben` (ADR-055, ADR-096), Erweiterung von `ModelCatalog` in `ai_gateway`, additive Route
- **Kategorie:** Datenmodell (4: neues Feld `denken`), API (5: rein additiv – neue Felder in `GET /api/models`, neue Route `PUT /api/models/denken`). Keine neue Abhängigkeit, keine Sicherheitswirkung (Kosten bleiben durch die Ausgabengrenze des Schlüssels begrenzt).
- **Kontext:** Bisher legte der Server das Vorab-Denken fest: grok-4.6, grok-4.7 und qwen3.8-max auf der niedrigsten Stufe (Denkpflicht), andere Modelle mit Denkpflicht auf der niedrigsten angebotenen Stufe, alle übrigen aus (ADR-010, ADR-055). 11.27 zeigte: Gemma 4 31B hält mit Denken den Kanon wie grok-4.6. Der Katalog von OpenRouter (Stand 2026-12-10, 474 Modelle) nennt je Modell `reasoning.mandatory` und `supported_efforts` (`minimal` bis `max`, `none` = abschaltbar); etwa 104 Modelle denken nicht. Messung 2026-12-10 (kurze Szene, je 2 Läufe): grok-4.6 erstes Textstück bei „niedrig“ nach 2–3 s, „mittel“ 5–15 s, „hoch“ 5–24 s, „sehr hoch“ 3–33 s, 110–1.500 Denk-Token; Gemma 31B mit Denken 12–24 s statt 0,5 s, ca. 700 Denk-Token. Denk-Token zählen zur Längengrenze `max_tokens`: Gemma mit Denken lieferte bei 600 Token keinen Text, grok-4.6 „hoch“ wurde abgeschnitten.
- **Optionen:** A je Modell für alle Aufgaben; B je Aufgabe neben „Modell je Aufgabe“; C wie A, dazu beim Schreiben für einen Vorschlag änderbar. Gewählt: A.
- **Entscheidung:**
  - **Stufen je Modell aus dem Katalog:** Modell mit Stufen → Regler über die angebotenen Stufen, „aus“ nur ohne Denkpflicht; abschaltbares Modell ohne Stufen → Schalter an/aus; Denkpflicht ohne Stufen → „denkt immer“; ohne `reasoning` → „denkt nicht“. Werte: `off`, `on` und die Stufen von OpenRouter (`minimal`, `low`, `medium`, `high`, `xhigh`, `max`); deutsch angezeigt (aus, an, minimal, niedrig, mittel, hoch, sehr hoch, maximal).
  - **Voreinstellung unverändert:** ohne gespeicherte Wahl gilt das Bisherige (feste Modellreihenfolge, sonst Pflicht → niedrigste Stufe, sonst aus).
  - **Ablage:** `system/modelle.md`, Feld `denken`: Modell-Kennung → Wert; eine Wahl gleich der Voreinstellung wird nicht gespeichert. Gespeichert wird nur eine Stufe, die das Modell laut Katalog anbietet; ohne geladenen Katalog wird die Änderung abgelehnt, gespeicherte Werte gelten weiter.
  - **Wirkung:** `ModelCatalog` liest die gespeicherte Wahl über eine übergebene Funktion (keine Abhängigkeit von `ai_gateway` auf `api`) und gibt sie als `ModelConfig.reasoning` an alle Aufgaben weiter.
  - **Zuschlag auf die Längengrenze:** Bei eingeschaltetem Denken erhöht der OpenRouter-Adapter `max_tokens` um einen Zuschlag je Stufe (minimal 1.024, niedrig 2.048, an und mittel 4.096, hoch 8.192, sehr hoch und maximal 16.384). Berechnet werden nur die tatsächlich erzeugten Token.
  - **Oberfläche:** Karte „Vorab-Denken je Modell“ in den Einstellungen unter „Modell je Aufgabe“ (Favoriten und Modelle der Aufgaben); unter jeder Wahl Wartezeit und Kosten (gemessen für grok-4.6 und Gemma 4 31B, sonst geschätzt aus Denk-Token × Ausgabepreis); beim Schreiben „denkt: (Stufe) · ändern“ neben dem Modell; in „Modelle verwalten“ ein Kennzeichen mit der Stufe („denkt lange“ bleibt für grok-4.7).
- **Vision-Frage, die entschied:** „Willst du je Modell selbst bestimmen, wie lange es vor dem Schreiben nachdenkt – wissend, dass es Zeit und Geld kostet?“ → ja, je Modell für alle Aufgaben.
- **Konfidenz zum Zeitpunkt:** hoch für Ablage und Wirkung (Muster aus ADR-096); mittel für Zuschläge und Schätzwerte (eine kurze Messung, große Streuung).
- **Umkehrbarkeit:** billig – Feld `denken` leeren stellt das Bisherige her.
- **Konsequenzen:** Schritte 11.28 und Reflexion 11.29 angelegt (29 Schritte, Schwelle 32 unberührt). Reaktiv-Quote 6 / 10 (60 %).
- **Abgeleitete Regel:** keine

---

#### ADR-135: Widersprüche beim Zusammenführen einzeln entscheiden (11.30)

- **Datum:** 2026-12-10
- **Entscheider:** Eigentümer („wenn beim Zusammenfügen von Einträgen Widersprüche angezeigt werden …, möchte ich … aussuchen, welcher Widerspruch oder welches Ergebnis letztendlich genutzt wird“; Mockup `mockup-11.30.html` mit „ok freigabe“ abgenommen)
- **Status:** Aktiv
- **Tags:** `[REAKTIV]` `[SCHNITTSTELLE]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11, Schritt 11.30) – reaktiv: Wunsch des Eigentümers nach 11.20 und 11.22, in der Planung von Phase 11 nicht vorgesehen
- **Reifegrad-Wirkung:** keine – Erweiterung von `canon.links`-Ablauf (ADR-131) in `context.linking` und `api.flows.linking`, Oberfläche `LinkAlign`
- **Kategorie:** API (5: rein additiv – neues Feld `conflicts` in der Antwort von `POST /api/canon-links/{id}/merge`; `contradictions` bleibt und enthält nur noch Zeilen in anderer Form). Kein neues Datenmodell, keine neue Abhängigkeit, keine Sicherheitswirkung (gespeichert wird wie bisher erst mit „Speichern“).
- **Kontext:** Seit ADR-131 nennt die KI Widersprüche als freie Zeilen unter dem Text; bei Widerspruch gilt die Grundlage. Der Autor konnte sie nur lesen und den Text von Hand ändern.
- **Optionen:** A Auswahl je Widerspruch in der Vorschau, Text ändert sich an der Stelle ohne neue Anfrage; B Auswahl vor dem Zusammenführen (zweite Anfrage mit den Vorgaben); C wie bisher, nur Liste. Empfohlen und mit dem Mockup gewählt: A.
- **Entscheidung:**
  - **Form der Antwort:** Unter `Widersprüche:` je Widerspruch `- Thema:`, `Im Eintrag:` (der Satz wörtlich, wie er im Text steht, leer wenn keiner) und je Fassung, die etwas dazu sagt, `Fassung N:` als ganzer Satz – auch für die Grundlage. Nennt die KI keine Zeile für die Grundlage, steht der übernommene Satz für sie. Zeilen in anderer Form bleiben Hinweise.
  - **Auswahl:** je Widerspruch jede Fassung, eine KI-Fassung (nur wenn der übernommene Satz von allen Fassungen abweicht), eigener Text, Weglassen; vorbelegt ist, was die KI übernommen hat. Eine Wahl ersetzt nur diese Stelle – gefunden über ihren Wortlaut und bis zu 40 Zeichen davor –, ohne weitere Anfrage. Hat die KI nichts übernommen, wird ein gewählter Satz ans Ende gestellt. Ist die Stelle nicht (mehr) zu finden (KI hat den Satz nicht wörtlich geschrieben, Autor hat ihn von Hand geändert), ist die Auswahl gesperrt mit Hinweis.
  - **Oberfläche:** Stellen im Text markiert (Ebene hinter dem Textfeld), Zähler „N Widersprüche · M von dir entschieden“, „Alle auf Vorschlag der KI zurück“; Speichern jederzeit. Spalten wie in den Zeilen der Fassungen (Auswahl, Welt, Text), am Handy untereinander.
  - **Ohne KI** („Fassung der Grundlage übernehmen“) unverändert: keine Widersprüche, da niemand vergleicht.
- **Vision-Frage, die entschied:** „Willst du bei jedem Widerspruch selbst bestimmen, was im gemeinsamen Eintrag steht, statt dass die Grundlage gewinnt?“ → ja, in der Vorschau, ohne weitere Kosten.
- **Konfidenz zum Zeitpunkt:** hoch für Parser und Auswahl (Tests); mittel für die Einhaltung der Form durch die Modelle – Probe 2026-12-10 mit drei Fassungen: grok-4.6 und Gemma 4 31B lieferten die Form, alle Sätze wörtlich im Text; Gemma ließ die Zeile der Grundlage weg (daher die Regel oben).
- **Umkehrbarkeit:** billig – die Liste unter dem Text kehrt zurück, wenn `conflicts` leer bleibt.
- **Konsequenzen:** Schritte 11.30 und Reflexion 11.31 angelegt (31 Schritte, Schwelle 32 unberührt). Reaktiv-Quote 7 / 10 (70 %).
- **Abgeleitete Regel:** keine

#### ADR-136: Pflichtfrage nach STOPP Phasen-Wucherung – Phase 11 gezielt klein umbauen, Phase 12 (2026-12-10)

- **Datum:** 2026-12-10
- **Entscheider:** Eigentümer (Entscheidungskarte: „Phase 12, Import in 4 Teilen“)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[METHODIK]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 11) – STOPP nach `CLAUDE.md` Abschnitt 8 Kriterium 9: der Figurenkarten-Import (als 11.32 geplant) und die fällige Reflexion hätten 33 Schritte ergeben, Schwelle 32 (ursprünglich 16)
- **Reifegrad-Wirkung:** keine
- **Kategorie:** Pflichtfrage „Weiterbauen, umbauen oder neu aufsetzen“ (`CLAUDE.md` Abschnitt 12)
- **Kontext:** Bewertung durch getrennte Instanz (Unteragent Sonnet ohne Gesprächsverlauf, nur lesend; `docs/research/bewertung-phase-11.md` mit Stellungnahme der bauenden KI): pytest 1.484 grün (99,54 %), vitest 731 grün, alle Modulkanten auf der Modul-Karte, keine Platzhalter; Wucherung überwiegend aus Wünschen des Eigentümers ohne Puffer, fünf Reflexionen ohne Umbau, 8 von 16 ursprünglichen Schritten nie begonnen; zwei große Dateien (`LinkAlign.tsx`, `canon/links.py`); Entscheidung über ausgehende Abrufe seit 2026-11-05 offen (V.44) und jetzt von zwei Schritten gebraucht.
- **Optionen:** A gezielt klein umbauen, Phase 12 mit dem Import in vier Teilen (Empfehlung der Bewertung); B in Phase 11 weiterbauen, Überschreitung hinnehmen; C neu aufsetzen (ohne Begründung).
- **Entscheidung:** A. Phase 11 läuft mit 11.18, 11.28, 11.30 aus; Abschluss und Archiv in 12.1. 11.9–11.15 → 12.7–12.13, 11.16 erledigt durch diese Planung, Landeplatz der verschobenen Wünsche 12.15. Phase 12 „Fremde Figuren, Quellen und Weltenbauer“ mit 15 Schritten (Schwelle mehr als 30). Der Import aus `mockup-11.32.html` wird 12.3 (Figur), 12.4 (Weltregel, Szenen), 12.5 (KI-Übertragung), 12.6 (Bilder von Adressen, erst nach der Grundsatzentscheidung 12.2 über ausgehende Abrufe). 12.3 beginnt parallel zu 12.1, weil 12.1 an Zügen des Eigentümers hängt.
- **Vision-Frage, die entschied:** „Soll der Charakter-Import gleich als ein großer Schritt kommen, oder in Teilen, die du einzeln ausprobierst?“ → in Teilen.
- **Konfidenz zum Zeitpunkt:** mittel bis hoch gegen den Neuaufbau, mittel für die Teilung (Analogie zu 11.19 und 11.20, kein Spike).
- **Umkehrbarkeit:** billig – Planung und additive Schritte.
- **Konsequenzen:** Fahrplan neu geordnet; Vision-Abgleich der Bewertung: kein Element verwaist, Landeplätze für V.21 und V.59 jetzt 12.15. Ein Wunsch-Puffer für Phase 12 wird in 12.1 mit dem Eigentümer geklärt.
- **Abgeleitete Regel:** keine

#### ADR-137: Figurenkarte als Figur übernehmen – Teile wählen, Gast-Figur (12.3)

- **Datum:** 2026-12-10
- **Entscheider:** Eigentümer (Mockup `mockup-11.32.html` in vier Runden abgestimmt und mit „freigabe“ abgenommen; Leitsatz: „fremde Figuren in meinen vorhandenen Welten verwenden …, ohne dass diese Figuren Auswirkungen auf die Welt haben. Und wenn, dann soll es nur optional sein.“)
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[SCHNITTSTELLE]` – in der Neuplanung von Phase 12 vorgesehen (ADR-136), daher nicht `[REAKTIV]`; offen benannt, dass der Anlass ein Wunsch des Eigentümers vom selben Tag ist
- **Phasentyp-Kontext:** UMSETZUNG (Phase 12, Schritt 12.3)
- **Reifegrad-Wirkung:** keine – Erweiterung von `canon.importers.sillytavern` (ADR-065) und zwei additive Endpunkte
- **Kategorie:** API (5: rein additiv – Feld `card` in der Antwort von `POST …/import/sillytavern`, neuer Endpunkt `POST …/import/sillytavern/figure`); ersetzt ADR-065 Regel 1 für Figurenkarten. Kein neues Datenmodell (die Sammlung „Fremde Figuren“ ist eine gewöhnliche Welt, angelegt über den vorhandenen Endpunkt), keine neue Abhängigkeit, keine Sicherheitswirkung (nichts wird geladen; das Porträt einer PNG-Karte geht über den vorhandenen Bild-Upload mit seiner Prüfung).
- **Kontext:** ADR-065 übernahm eine Karte als eine englische Textmasse in einem Eintrag; Begrüßungen und Beispieldialoge wurden verworfen, Lorebook-Einträge ohne Kategorie mit den Notiz-Titeln der Karte.
- **Entscheidung:**
  - **Zerlegen (Server, `canon`):** Die Beschreibung wird an Zeilen der Form `Beschriftung: Text` (Beschriftung bis 40 Zeichen, ohne Satzzeichen) in Eigenschaften geteilt; Folgezeilen und Listenzeilen gehören zur vorigen; ein Absatz ohne Beschriftung wird eine eigene Eigenschaft, benannt nach seinen ersten Wörtern, im Abschnitt der vorigen. Abschnittsvorschlag nach Wortlisten (Aussehen, Wesen, Fähigkeiten, Geschichte, Beziehungen, Aliasse, sonst „Weiteres“). `personality` wird eine Eigenschaft im Wesen. Lorebook-Einträge, Begrüßungen (HTML entfernt, Bildadressen gemerkt), Beispieldialoge (an `<START>` geteilt) und Bildadressen (Feld `avatar`, Bilder in Begrüßungen und Notizen) kommen als Teile mit; `{{char}}` wird der Name.
  - **Bauen (Server, `canon`):** Aus den gewählten Teilen entsteht genau ein Figureneintrag im Import-Format: Eigenschaften unter ihren Abschnitten, Lorebook (auf Wahl) als Abschnitt „Hintergrund“, Beispieldialoge (auf Wahl) als „Sprechproben“, `{{user}}` durch ein Wort des Autors (leer: bleibt). „Weiteres“, „Hintergrund“ und „Sprechproben“ sind freie Abschnitte nach der Abschnittsregel (Regel-003), nicht Teil der Vorlage.
  - **Ziel (Oberfläche):** Standard „Als Gast-Figur“: Eintrag in die Welt „Fremde Figuren“ (angelegt, wenn es sie nicht gibt), in Geschichten über die vorhandenen Gast-Verbindungen (FR-017) einbindbar; wahlweise Figur einer gewählten Welt. Übernahme über die gewohnte Vorschau. Porträt einer PNG-Karte auf Wahl als Bild der Figur.
  - Lorebook-Dateien ohne Karte werden weiter nach ADR-065 Regel 2 übersetzt.
- **Vision-Frage, die entschied:** „Soll eine fremde Figur deine Welten verändern?“ → nein, nur auf ausdrückliche Wahl.
- **Konfidenz zum Zeitpunkt:** hoch für Zerlegen und Bauen (Tests, echte Karte); mittel für die Abschnittsvorschläge bei Karten ohne Beschriftungen (dann landet alles in „Weiteres“ und ist von Hand zuzuordnen).
- **Umkehrbarkeit:** billig – der alte Weg (Markdown ins Textfeld) bleibt für Lorebooks bestehen.
- **Konsequenzen:** Schritt 12.3; Szenen, Weltregel, Übertragung und Bilder in 12.4–12.6.
- **Abgeleitete Regel:** keine

---

#### ADR-138: Figurenkarten übertragen – eigene KI-Aufgabe mit Ausweichmodell (12.5)

- **Datum:** 2026-12-10
- **Entscheider:** Eigentümer (Entscheidungskarte „Wie soll die KI Figurenkarten übertragen und abhängige Stellen finden?“ → „Eigene Aufgabe mit Ausweichmodell“; Mockup `mockup-11.32.html` bereits abgenommen)
- **Status:** Aktiv
- **Tags:** `[ERKENNTNIS]` `[SCHNITTSTELLE]` – in der Neuplanung von Phase 12 als freigabepflichtiger Schritt 12.5 vorgesehen (ADR-136), daher nicht `[REAKTIV]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 12, Schritt 12.5)
- **Reifegrad-Wirkung:** keine – neue Anfrage in `context`, neuer Ablauf in `api.flows`, Muster der Chat-Auslese (ADR-130)
- **Kategorie:** API (5: rein additiv – zwei neue Endpunkte `POST …/import/sillytavern/transfer` und `…/transfer/estimate`, zwei neue Aufgaben in „Modell je Aufgabe“); neue KI-Aufgabe. Keine neue Abhängigkeit, kein Datenmodell, nichts wird gespeichert.
- **Kontext:** Karten aus SillyTavern/Chub sind meist englisch; wer Eigenschaften abwählt, will auch die Stellen loswerden, die davon abhängen (Beispiel des Eigentümers: „futa“). Karten mit Erotik werden von manchen Modellen abgelehnt.
- **Entscheidung:**
  - **Eigene Aufgabe `kartenuebertragung`** in „Modell je Aufgabe“, ohne eigenes Modell das des Weltenbauers; Modellwahl auch auf der Kartenseite. Verbrauch wird als `kartenuebertragung` gezählt.
  - **Ausweichmodell `kartenuebertragung_ausweich`:** Lehnt das Modell einen Teil ab (Fehlerart `abgelehnt` oder Antwort ohne Block), bekommt das Ausweichmodell genau diesen Teil einmal; der nächste Teil beginnt wieder mit dem Hauptmodell (wie ADR-130 Nachtrag). Ohne Ausweichmodell oder bei erneuter Ablehnung bleibt der Teil unverändert und wird in der Meldung genannt.
  - **Teile:** je eine Anfrage für die gewählten Eigenschaften, das Lorebook, die Beispieldialoge und jede gewählte Szene. Jeder Teil geht als nummerierte Blöcke (`Beschriftung`, Text) hin und kommt in derselben Nummerierung zurück; ein Block, der nach dem Entfernen nichts mehr trägt, kommt als `ENTFÄLLT` zurück und fällt weg (Szene: wird abgewählt).
  - **Zwei Arbeiten in einer Anfrage:** „Ins Deutsche übertragen“ (Eigennamen bleiben, Maße metrisch, Beschriftungen übertragen) und/oder „abhängige Stellen entfernen“ (die abgewählten Eigenschaften gehen als Liste mit; Stellen, die nur von ihnen handeln, werden gestrichen oder geglättet). „Englisch lassen“ mit „Stellen lassen“ kostet nichts und schickt nichts.
  - **Kosten vorher:** Schätzung je Lauf auf der Seite (Anfragen, Spanne in US-Dollar) aus dem Umfang der Teile und den Preisen des Modells.
  - Die Oberfläche führt den Lauf (ein Teil nach dem anderen) und baut danach mit den übertragenen Teilen wie in 12.3/12.4; erst „Übernehmen“ in der Vorschau speichert.
- **Vision-Frage, die entschied:** „Darf ein abgelehnter Teil an ein zweites Modell gehen?“ → ja, wie bei den Chats.
- **Konfidenz zum Zeitpunkt:** mittel – Form der Antwort an Mikayla mit grok-4.6 zu belegen; ob schwächere Modelle die Nummerierung halten, zeigt die Probe.
- **Umkehrbarkeit:** billig – „Englisch lassen“ umgeht die KI vollständig; die Aufgabe lässt sich ohne Datenänderung entfernen.
- **Konsequenzen:** Schritt 12.5.
- **Abgeleitete Regel:** keine

---

#### ADR-139: Bilder von fremden Adressen holen – jede öffentliche https-Adresse mit festgehaltener Zieladresse (12.2)

- **Datum:** 2026-12-11
- **Entscheider:** Eigentümer (Entscheidungskarte „Darf der Server Bilder von fremden Adressen aus Figurenkarten holen?“ → „Jede öffentliche https-Adresse“, nach Rückfrage „wäre B mit erhöhtem Schutz möglich?“ und dem Vorschlag „B mit Stufe 1“; Zusatzwunsch: jedes abgelehnte Bild mit verständlichem Grund)
- **Status:** Aktiv
- **Tags:** `[STRATEGISCH]` `[SICHERHEIT]` – in der Neuplanung von Phase 12 als freigabepflichtiger Schritt 12.2 vorgesehen (ADR-136), daher nicht `[REAKTIV]`
- **Phasentyp-Kontext:** UMSETZUNG (Phase 12, Schritt 12.2, Vorlage); umgesetzt wird in 12.6
- **Reifegrad-Wirkung:** Nachtrag im Bedrohungsmodell (`docs/architecture.md` Abschnitt 6), getrennt geprüft; das Bedrohungsmodell bleibt `[BELASTBAR]`, wenn die Prüfung keinen offenen Befund lässt
- **Kategorie:** Sicherheit (6) – erster ausgehender Abruf an eine Adresse, die nicht der Betreiber festlegt; Architektur (1) – neue Verantwortung „Abruf fremder Bilder“ im Modul `api`; API (5, additiv): ein neuer Endpunkt. Keine neue Abhängigkeit, kein Datenmodell.
- **Kontext:** Figurenkarten nennen Bilder als Adressen (Mikayla: 16 auf `avatars.charhub.io`). Der Eigentümer holt Karten aus wechselnden Quellen (chub.ai, character-tavern.com, charactercard.com, weitere); Ersteller setzen Bilder oft auf allgemeine Bildhoster (Catbox, Imgur, Discord). Eine feste Hostliste (Option A) müsste ständig nachgetragen werden. Hauptgefahr eines Abrufs durch den Server: eine präparierte Karte lenkt ihn auf Dienste im eigenen Netz oder beim Hoster (Server-Side Request Forgery, SSRF), etwa das Docker-Netz, den Proxy oder Metadaten-Dienste.
- **Optionen:** A feste Kartenseiten (Hostliste); B jede öffentliche https-Adresse mit Prüfregeln; C kein Abruf (Bilder selbst hochladen). Zu B drei Schutzstufen vorgelegt: 1 Prüfregeln im Server, 2 Neukodieren mit neuer Bibliothek, 3 eigener abgeschotteter Abruf-Container.
- **Entscheidung:** B mit Stufe 1. Regeln für jeden Abruf:
  1. **Nur auf Klick**, nur angemeldet, nur `GET`: ein Klick auf „Vorschau laden“ holt die Bilder einer Karte, jedes als eigener, einzeln geprüfter und gemeldeter Abruf; ohne Klick geht nichts hinaus. Der Server speichert nichts: Er gibt das geprüfte Bild an die Oberfläche zurück, gespeichert wird es erst über den vorhandenen Bild-Upload (ADR-072) mit dessen Prüfungen.
  2. **Nur `https`**, Port 443, Adresse höchstens 2.048 Zeichen, ohne Benutzername oder Passwort in der Adresse. **Ein Parser** liefert den Hostnamen für Prüfung, Verbindung und TLS; IP-Literale (auch dezimal, oktal, hexadezimal, IPv6 in Klammern) werden abgelehnt, Hostnamen nur als ASCII bzw. IDNA mit fester Zeichenprüfung, ohne Steuer- und Leerzeichen, Backslash oder Zonenkennung.
  3. **Zieladresse festhalten:** Der Hostname wird einmal aufgelöst; **alle** gelieferten Adressen müssen öffentlich sein (`ipaddress.is_global`; ausdrücklich gesperrt: privat, Loopback, Link-local, Carrier-NAT, Multicast, reserviert, unbestimmt, ULA; IPv6 nur aus `2000::/3`, damit auch Site-local und andere von `is_global` durchgelassene Bereiche fallen). IPv6-Adressen mit eingebetteter IPv4 (IPv4-kompatibel `::/96`, abgebildet `::ffff:0:0/96`, SIIT `::ffff:0:0:0/96`, NAT64 `64:ff9b::/96` und `64:ff9b:1::/48`, 6to4 `2002::/16`, Teredo `2001::/32`) werden abgelehnt. Verbunden wird nur mit geprüften Adressen, IPv4 zuerst, die nächste nur, wenn eine nicht erreichbar ist; `Host` und TLS-Prüfung (SNI) gelten dem Hostnamen. Eine zweite Namensauflösung findet nicht statt (Schutz vor DNS-Rebinding). Pflicht-Testtabelle in 12.6 mindestens: `127.0.0.1`, `169.254.169.254`, `100.64.0.1`, `10.0.0.1`, `172.17.0.1`, `::1`, `::ffff:127.0.0.1`, `fd00::1`, `fe80::1`, `64:ff9b::7f00:1`, `2002:7f00:1::`.
  3a. **Keine Umgebung:** Client **und** Transport lesen keine Umgebungsvariablen (`trust_env=False` an beiden, kein `HTTPS_PROXY`/`ALL_PROXY`, kein `.netrc`, kein `SSL_CERT_FILE`/`SSL_CERT_DIR`), kein Proxy, kein Cookie-Speicher (neuer Client je Schritt); Tests belegen das mit gesetzten Variablen.
  4. **Weiterleitungen** werden nicht automatisch verfolgt; `Location` wird relativ zur aktuellen Adresse aufgelöst und dann wie ein neuer Abruf nach 2 und 3 geprüft (Schema, Port, Länge, Zugangsdaten, eigene Auflösung), höchstens 3; alle zählen gegen dieselbe Gesamtfrist.
  5. **Grenzen:** Verbindungsaufbau 5 s, gesamter Abruf hart 15 s (eine Frist um alles einschließlich Weiterleitungen und Lesen, nicht nur je Stück); `Accept-Encoding: identity`; höchstens 12 MB (`MAX_IMAGE_BYTES`), beim Lesen gezählt und abgebrochen, sobald mehr ankommt; angekündigte Größe darüber → sofort abgelehnt (die Angabe ist nur ein Hinweis). Höchstens 3 Abrufe gleichzeitig; das Warten auf einen freien Platz zählt gegen die Frist.
  6. **Format an den Bytes:** nur PNG, JPEG, WebP nach der Prüfung von ADR-072 (Dateikopf, höchstens 4.096 Pixel je Seite), egal welchen Typ der fremde Server angibt; kein SVG.
  7. **Nichts vom Eigenen mitschicken:** nur `GET`, `Accept: image/png, image/jpeg, image/webp`; keine Cookies, keine Anmeldung (auch nicht nach Weiterleitung), kein Referer, neutrale Kennung des Programms ohne Server- oder Nutzerangaben. Die Antwort an die Oberfläche trägt nur das Bild mit Typ aus den Bytes (als Daten-URL wie bei KI-Bildern, passend zur CSP `img-src 'self' data:`), nie Kopfzeilen des fremden Servers.
  8. **Menge:** höchstens 30 Abrufe je Minute (gegen Missbrauch des Servers als Scanner), je Serverprozess – der Server läuft mit einem Prozess. Nach einer 429 fragt die Oberfläche keine weiteren Bilder an; sie bleiben offen für „Fehlende noch einmal laden“.
  9. **Neukodieren im Browser:** Die Oberfläche verkleinert und kodiert jedes geholte Bild über die vorhandene Funktion `shrinkImage` (Canvas) neu, bevor es hochgeladen wird. Das leistet ohne neue Abhängigkeit den Kern von Stufe 2 (versteckte Inhalte und Metadaten fallen weg).
  10. **Verständliche Gründe (Wunsch des Eigentümers):** Jedes abgelehnte Bild bekommt auf der Importseite einen deutschen Satz ohne Fachbegriffe, der Rest des Imports läuft weiter. Feste Fehlerarten: „Zeigt auf eine Adresse im eigenen Netz, aus Sicherheitsgründen gesperrt.“, „Nur sichere Adressen (https) werden geholt.“, „Leitet auf ein gesperrtes Ziel um.“, „Leitet zu oft um.“, „Größer als 12 MB.“, „Keine Bilddatei (erlaubt sind PNG, JPEG und WebP).“, „Bild ist größer als 4.096 Pixel.“, „Die Seite antwortet nicht.“, „Diese Adresse gibt es nicht.“, „Die Seite hat kein gültiges Sicherheitszertifikat.“, „Die Seite meldet einen Fehler.“, „Zu viele Abrufe in kurzer Zeit, bitte gleich noch einmal.“. Die Meldung nennt nie aufgelöste interne Adressen; Fehler des Clients, auch unerwartete der Netzwerkschicht, werden auf diese Arten abgebildet, nie als Fehlertext weitergegeben.
  11. **Protokoll:** eine Zeile je Abruf mit Host, Ergebnis und Größe; nie die vollständige Adresse mit Abfrageteil (kann Schlüssel enthalten), auch nicht über Fehlermeldungen des Clients, nie Bildinhalte.
- **Vision-Frage, die entschied:** „Sollen Karten aus jeder Quelle ihre Bilder mitbringen, auch wenn der Schutz dann an Prüfregeln statt an einer festen Liste hängt?“ → ja.
- **Trade-off:** Gewonnen: Bilder aus jeder Quelle ohne Nachtragen von Hosts. Aufgegeben: die zweite Wand einer Hostliste; der Schutz hängt an der Richtigkeit der Prüfregeln. Jede angeklickte Adresse sieht die IP des Servers.
- **Konfidenz zum Zeitpunkt:** mittel – die Regeln sind Stand der Technik gegen SSRF; ob `httpx2` die Verbindung zu einer festgehaltenen Adresse mit TLS-Prüfung gegen den Hostnamen sauber erlaubt, zeigt erst der Bau in 12.6. Geht das nicht ohne Umweg, ist das ein Stopp mit neuer Vorlage, kein stilles Abschwächen. **Nachtrag 2026-12-11 (12.6):** geht ohne Umweg über die Anfrage-Erweiterung `sni_hostname` und einen eigenen `Host`; mit eigenem TLS-Server belegt (Logbuch).
- **Umkehrbarkeit:** billig – ein Endpunkt und ein Knopf; Wechsel auf A ist eine zusätzliche Hostprüfung, auf C das Entfernen.
- **Verworfene Alternativen:** A (Hostliste, bei wechselnden Quellen nicht tragfähig – kann später als zusätzliche Wand ergänzt werden); C (kein Abruf); Stufe 2 als Server-Bibliothek (neue Abhängigkeit mit eigener Lückenhistorie, Kern leistet der Browser); Stufe 3 (eigener Container, Änderung am Betrieb; für einen Nutzer mit Klick je Bild derzeit unverhältnismäßig – Wiedervorlage, falls der Abruf für Recherche V.44 ausgeweitet wird).
- **Prüfung:** Getrennte Instanz (anderes Modell, ohne Gesprächsverlauf) am 2026-12-11: „freigabefähig nach Änderungen“ – 6 mittlere Befunde (Proxy aus der Umgebung, Weiterleitungen je Schritt, eingebettete IPv4 in IPv6, ein Parser und IP-Literale, harte Gesamtfrist und ungepackte Größe, Gleichzeitigkeit) und 3 niedrige (Fehlerarten für Namen und Zertifikat, Rückgabe ohne fremde Kopfzeilen, Adresse nicht über Fehlertexte ins Protokoll) sind oben eingearbeitet (Regeln 2–5, 7, 10, 11). Hinweis ohne Änderung: Die Unterscheidung „eigenes Netz“ gegen „antwortet nicht“ verrät die Erreichbarkeit; für den einzigen Nutzer hingenommen. **Prüfung des Codes (12.6) am 2026-12-11**, getrennte Instanz mit anderem Modell nur mit Diff, ADR und Bedrohungsmodell: „freigabefähig nach Änderungen“ – 2 mittlere Befunde (IPv6-Bereiche wie `::7f00:1`, `::ffff:0:7f00:1`, `fec0::1` passierten `is_global`; `SSL_CERT_FILE` wirkte über den Transport) und 6 niedrige (harte Frist nur am Resolver getestet; Warten auf freien Platz außerhalb der Frist; nur erste Adresse versucht; 429 und Oberfläche; Wortlaut von Regel 1; unerwartete Ausnahmen der Netzwerkschicht) – alle behoben bzw. oben im Wortlaut nachgezogen (Regeln 1, 3, 3a, 5, 8, 10), mit Tests. Restrisiko ohne Änderung: Eine abgebrochene Namensauflösung läuft im Thread des Betriebssystems zu Ende; bei höchstens 30 Abrufen je Minute hingenommen.
- **Konsequenzen:** 12.6 baut nach diesen Regeln; Recherche (V.44) braucht eine eigene Entscheidung und darf diesen Abruf nicht ohne neue Vorlage mitbenutzen.
- **Abgeleitete Regel:** keine

---

<!-- ANCHOR:teil-c-entscheidungsregeln -->
## Teil C: Entscheidungsregeln

<!-- Regeln für wiederkehrende Fälle, damit die KI in ähnlichen Situationen
     konsistent und ohne Rückfrage handeln kann.
     Jede Regel verweist auf den ADR, aus dem sie entstanden ist.
     ACHTUNG: Teil C gehört zur Mindest-Lektüre nach CLAUDE.md Abschnitt 2 –
     anders als die ADR-Volltexte in Teil B. Wer hier eine Regel einträgt,
     macht sie damit ab der nächsten Session verbindlich wirksam. -->

### Format (Regel)

```text
### Regel-NNN: [Kurztitel]

- **Herkunft:** ADR-[Nr.]
- **Gilt für:** [wann ist diese Regel anzuwenden]
- **Regel:** [was ist zu tun]
- **Ausnahmen:** [wann gilt die Regel nicht; leer lassen, wenn keine]
- **Gegenbeispiel:** [was wäre falsch]
```

### Regeln

#### Regel-001: Versionswahl innerhalb einer Linie

- **Herkunft:** ADR-002
- **Gilt für:** jede Fixierung oder Aktualisierung einer Version von Sprache, Framework, Bibliothek, Laufzeitumgebung oder Werkzeug, nachdem die Linie nach `CLAUDE.md` Abschnitt 15 („Versionswahl") gewählt ist.
- **Regel:** Innerhalb der gewählten Linie wird die neueste Unterversion gewählt, die bereits mindestens eine Fehlerkorrektur-Version hat; bei `0.x`-Paketen die neueste Minor-Version mit mindestens einem Patch-Release. Gepinnt wird auf diese Unterversion (z. B. `>=0.141.1,<0.142`).
- **Zusatz (ADR-015):** Hat eine Linie, die die 6 Monate der Mindestreife erfüllt, keine einzige Fehlerkorrektur-Version (der Hersteller liefert Korrekturen als Unterversionen), gilt ihre neueste Version – z. B. pytest-cov 7.1.0, actions/setup-python v6.3.0.
- **Ausnahmen:** keine
- **Gegenbeispiel:** uvicorn 0.54.0 wählen, weil sie die neueste ist, obwohl sie noch keine Fehlerkorrektur-Version hat (gewählt wurde 0.52.4).

#### Regel-002: Probeschreiben mit wiederholten Läufen an zwei Testgeschichten

- **Herkunft:** ADR-047
- **Gilt für:** jede Prüfung einer Änderung an Rahmen, Vorgaben oder Kontext-Zusammenstellung der KI (`context`) und jeden Vergleich von Modellen oder Einstellungen (Länge, Modell-Voreinstellung) per Probeschreiben.
- **Regel:** Vorher und nachher laufen im **gleichen Aufbau**: gleiche Testgeschichte, gleiche Schreibstelle, gleiche Anweisungen, gleiches Modell. Jede Variante läuft **mindestens dreimal** an **beiden Testgeschichten**: der Salzmark (`spikes/vorgriff-zeitlinie/`) und der zweiten Testgeschichte aus 5.24. Berichtet wird je Kennzahl der Mittelwert mit Spannweite (kleinster und größter Wert); als Wirkung gilt nur, was sich in beiden Geschichten zeigt und außerhalb der Spannweite des Vorher-Zustands liegt. Die Bestätigung des Eigentümers im Alltag bleibt Teil der Abnahme.
- **Ausnahmen:** Bis 5.24 erledigt ist, läuft das Verfahren nur an der Salzmark, mit Vermerk im Ergebnis.
- **Gegenbeispiel:** Eine einzelne Kette vorher und nachher vergleichen und 1,7 % → 0,9 % als Verbesserung melden.

#### Regel-003: Teile eines Kanon-Eintrags nur über die gemeinsame Abschnittsregel

- **Herkunft:** ADR-091
- **Gilt für:** jede Stelle im Server oder in der Oberfläche, die einen Teil eines Kanon-Eintrags oder der Weltbeschreibung liest, schreibt, ersetzt, entfernt oder umbenennt (z. B. „Aussehen“, „Zweck“, „Geografie – Name“).
- **Regel:** Im Server über die Abschnittsregel in `canon`, in der Oberfläche über `ui/src/sections.ts`; Abschnittsnamen je Kategorie nur aus der Liste in `canon` (die Oberfläche spiegelt sie, durch einen Test gekoppelt). Ändert sich die Regel, ändern sich beide Seiten im selben Commit, und die gemeinsamen Testfälle bekommen den neuen Fall.
- **Ausnahmen:** keine
- **Stand (ADR-108):** Der Server liest Abschnitte über `read_section` bzw. `take_section` (Figurenkarte für SillyTavern, ADR-107; „Lage“ vor dem Herauslösen des Aussehens eines Ortes, ADR-108) und formt die Anfrage an die KI (`drop_empty_sections`, `drop_world_sections`, `nest_headings`); geschrieben werden Abschnitte nur in der Oberfläche. `read_part`, `read_labelled`, `put_section`, `put_section_after` (seit ADR-123) und `append_section` haben im Server keinen Aufrufer und bleiben als zweite Umsetzung, geprüft an denselben gemeinsamen Testfällen. Seit ADR-123 lässt der Server den Abschnitt „Bildbeschreibung“ über `drop_sections` aus jeder Anfrage weg; die Namen der Zeilen von „Aussehen“ (`LOOKS_LABELS`) und der Name „Bildbeschreibung“ stehen in den gemeinsamen Testfällen.
- **Gegenbeispiel:** Im Import eine eigene Menge `{"zweck", "verwendung", …}` pflegen oder in einer Komponente „Aussehen“ per eigenem regulären Ausdruck suchen.

<!-- ANCHOR:teil-d-geschaeftsentscheidungen -->
## Teil D: Geschäftsentscheidungen (BDR)

Entscheidungen, die nicht die Technik betreffen, sondern das Vorhaben. Bei Klasse M optional (ADR-001); geführt für den Kostenrahmen. Nicht Teil der Mindest-Lektüre; gelesen, wenn eine Geschäftsentscheidung ansteht (`CLAUDE.md` Abschnitt 2).

### BDR-001: Kostenrahmen 50 € je Monat

- **Datum:** 2026-09-26
- **Entschieden von:** Eigentümer
- **Frage:** Was darf das Projekt monatlich kosten? (Vision-Frage aus `templates/projektstart.md` Abschnitt 1.3, Schritt 2)
- **Optionen:** keine Optionen vorgelegt; der Eigentümer nannte einen Betrag.
- **Entscheidung:** bis 50 € monatlich für KI-Anfragen und Hosting zusammen. Das Abo für den Coding-Agent ist nicht Teil dieses Rahmens.
- **Folgen für Anforderungen und Fahrplan:** Kostenregister in `docs/project-context.md` Abschnitt 8; Kosten-NFR in `docs/architecture.md` Abschnitt 6; Kosten je Anfrage sind Vergleichsgröße im Modell-Eignungstest (Schritt 1.1); Hosting-Kosten fließen in die Anbieterwahl (Schritt 4.2). Eine Überschreitung der Summe ist eine neue Geschäftsentscheidung.
