"""Gerüst der großen Testwelt „Ollhafen“ für Schritt 11.22 (Kontext-Budget 30k/40k/50k).

Die beiden Testgeschichten aus Regel-002 sind zu klein: Salzmark braucht ca. 9.300 Token,
Glimmergrund ca. 28.700 – bei 30.000 Token passt dort schon fast alles. Ollhafen ist so angelegt,
dass das Budget bindet: rund 75 Kanon-Einträge (Ziel ca. 50.000 Token) und zehn Kapitel zu je ca.
2.500 Wörtern. Dann füllen die letzten Seiten jedes Budget, und weitere Kanon-Einträge gehen nur
über den Anteil ``CANON_SHARE`` (30 %) ein – in Kategorie-Reihenfolge wie im Produkt.

Von Hand festgelegt (hier): Welt, Regeln, Zeitlinie, Geschichte mit Kurzfassungen, die Gliederung
jedes Kapitels, die Kanon-Proben (Details nur im Kanon) und die Manuskript-Proben (Details nur in
einem alten Kapitel, nicht in dessen Kurzfassung). Die übrigen Einträge und der Kapiteltext
entstehen mit ``erzeugen.py`` aus den Kurzbeschreibungen.

Kein Text des Eigentümers; alles ist erfunden.
"""

from typing import Final, TypedDict

WORLD_NAME: Final = "Ollhafen"

WORLD_DESCRIPTION: Final = """\
Ollhafen ist eine Fluss- und Handelsstadt an der Wenne, einem breiten, trägen Strom, der zwei
Ufer trennt: die **Hochseite** im Osten mit Rathaus, Gildenhaus, Zollturm und den Kontoren, und die
**Niederseite** im Westen mit Gerbereien, Fischerkaten, Lagerschuppen und dem Leuchtfeuer an der
Flussmündung. Eine Brücke gibt es nicht; wer über die Wenne will, nimmt eine Fähre der Fährgilde.

Die Zeit gleicht dem späten 17. Jahrhundert: Segelkähne, Laternen mit Tran, Federkiel und
Papier, Pistolen und Musketen sind selten und teuer. Es gibt keine Magie. Wer Wetter „fühlt“ oder
Träume deutet, gilt als abergläubisch und wird belächelt.

Die Stadt wird von einem Rat aus zwölf Ratsherren regiert, die vor allem Handelshäuser vertreten.
Die Fährgilde ist die zweite Macht der Stadt: Sie allein darf Menschen über den Fluss setzen und
führt mit dem Zoll gemeinsam Buch über jede Ladung. Gezählt wird mit Kerbhölzern, nicht mit Papier
– Papier, sagt man in Ollhafen, lügt geduldiger als Holz.

Stimmung: neblig, feucht, geschäftig am Tag, still und streng nach der Abendglocke. Die Leute
sind sparsam mit Worten, misstrauisch gegen Fremde und stolz auf ihre Ordnung.
"""

RULES: Final = [
    (
        "Glockenrecht",
        ["Abendglocke", "Glockenrecht der Fährgilde"],
        """\
- **Inhalt:** Nach dem letzten Schlag der Abendglocke vom Rathausturm darf keine Fähre mehr
  ablegen, bis die Morgenglocke läutet. Das gilt ausnahmslos, auch für Ratsherren und für Notfälle.
- **Strafe:** Ein Fährmann, der nach der Abendglocke übersetzt, verliert sein Fährzeichen und damit
  sein Recht zu fahren. Fahrgäste zahlen eine Buße von zehn Silberschillingen.
- **Zeit:** Die Abendglocke läutet im Sommer zur neunten, im Winter zur sechsten Stunde.
- **Folgen im Alltag:** Wer nach der Glocke auf der falschen Seite steht, übernachtet dort. Die
  Wirtshäuser an beiden Anlegern leben davon.
""",
    ),
    (
        "Fährrecht der Gilde",
        ["Fährrecht", "Gildenrecht"],
        """\
- **Inhalt:** Nur Mitglieder der Fährgilde dürfen Menschen über die Wenne setzen. Waren dürfen
  auch Kaufleute mit eigenen Kähnen befördern, müssen sie aber am Zollturm anmelden.
- **Nachweis:** Jeder Fährmann trägt sein Fährzeichen sichtbar.
- **Verstoß:** Wer ohne Fährzeichen Menschen übersetzt, wird an den Pranger am Fischmarkt gestellt.
""",
    ),
    (
        "Zählung mit Kerbhölzern",
        ["Kerbholzzählung", "Zollzählung"],
        """\
- **Inhalt:** Jede Ladung, die den Fluss passiert oder am Kai gelöscht wird, wird auf einem
  Kerbholz gezählt: Zöllner und Fährschreiber schneiden gemeinsam, dann wird das Holz gespalten,
  jeder behält eine Hälfte. Nur passende Hälften gelten vor dem Rat als Beweis.
- **Papier:** Abschriften auf Papier sind erlaubt, gelten aber nicht als Beweis.
- **Aufbewahrung:** Die Hälften des Zolls liegen im Zollturm, die der Gilde im Archiv des
  Gildenhauses.
""",
    ),
]

TIMELINE: Final = (
    "Chronik von Ollhafen",
    ["Zeitlinie", "Chronik"],
    """\
- **Jahr 1 (Stadtrechnung):** Gründung der Fährgilde; erstes Glockenrecht.
- **Jahr 212:** Der große Brand der Niederseite; die Gerbergasse wird neu gebaut.
- **Jahr 288:** Die Stadt baut den Zollturm an der Hochseite.
- **Jahr 301:** Der Rat beschließt die Zählung mit Kerbhölzern.
- **Jahr 341, Frühjahr:** Das Leuchtfeuer an der Mündung wird erneuert.
- **Jahr 346, Herbst:** Der Zöllner Henrik Saal ertrinkt in der Wenne (gilt als Unfall).
- **Jahr 347, 3. bis 12. Nebelmond:** Handlung der Geschichte „Die Glocken von Ollhafen“.
- **Jahr 347, 13. Nebelmond:** Ratssitzung über die Pacht des Zolls (geplant).
""",
)


class Entry(TypedDict):
    kategorie: str
    name: str
    aliasse: list[str]
    kurz: str
    # Details, die der Eintrag wörtlich oder sinngemäß enthalten muss (Kanon-Proben).
    pflicht: list[str]


def _e(kategorie: str, name: str, aliasse: list[str], kurz: str, *pflicht: str) -> Entry:
    return {
        "kategorie": kategorie,
        "name": name,
        "aliasse": aliasse,
        "kurz": kurz,
        "pflicht": list(pflicht),
    }


ENTRIES: Final[list[Entry]] = [
    # --- Figuren (30) -------------------------------------------------------------------------
    _e(
        "figur",
        "Mira Tessel",
        ["Mira", "die Schreiberin"],
        "Fährschreiberin der Gilde, 29, genau, ungeduldig mit Ausreden; führt die Gildenhälften der "
        "Kerbhölzer; geführte Figur der Geschichte.",
    ),
    _e(
        "figur",
        "Ansgar Brede",
        ["Brede", "der Hafenmeister"],
        "Hafenmeister von Ollhafen, Mitte fünfzig, jovial, verschuldet; steckt hinter dem Schmuggel.",
        "Wenn Ansgar Brede lügt, zupft er am linken Ohrläppchen – er weiß es selbst nicht.",
    ),
    _e(
        "figur",
        "Agathe Velde",
        ["Agathe", "die Ratsherrin"],
        "Einzige Ratsherrin, Witwe eines Tuchhändlers, scharfzüngig, Gegenspielerin ihres Schwagers.",
    ),
    _e(
        "figur",
        "Benno Krull",
        ["Krull"],
        "Kaiarbeiter, Riese, gutmütig, schlechtes Gedächtnis für Zahlen.",
    ),
    _e(
        "figur",
        "Bertram Ohlsen",
        ["Ohlsen", "der Gildenmeister"],
        "Gildenmeister der Fährgilde, alt, pedantisch, Miras Vorgesetzter.",
    ),
    _e(
        "figur",
        "Clara Wendig",
        ["Clara"],
        "Wirtin der „Nassen Laterne“ am Anleger der Niederseite; hört alles, sagt wenig.",
    ),
    _e("figur", "Dorn", ["der Lotse"], "Flusslotse ohne Vornamen, wortkarg, kennt jede Sandbank."),
    _e(
        "figur",
        "Eike Saal",
        ["Eike"],
        "Sohn des ertrunkenen Zöllners Henrik Saal, 16, Laufbursche am Zollturm.",
    ),
    _e(
        "figur",
        "Frieda Saal",
        ["Witwe Saal", "die Zöllnerwitwe"],
        "Witwe des Zöllners Henrik Saal, Näherin auf der Niederseite, trauert noch.",
    ),
    _e(
        "figur",
        "Gerold Mank",
        ["Mank", "der Zöllner"],
        "Oberzöllner, Brede ergeben, rechnet im Kopf schneller als jeder Schreiber.",
    ),
    _e(
        "figur",
        "Hedda Moor",
        ["die Alte vom Leuchtfeuer", "Mutter Moor"],
        "Hüterin des Leuchtfeuers an der Mündung, sehr alt, sieht nachts mehr als alle anderen.",
        "Hedda Moor hört nur auf dem linken Ohr – wer mit ihr spricht, muss links von ihr stehen – und raucht ständig eine Tonpfeife mit Kirschholzstiel.",
    ),
    _e(
        "figur",
        "Ida Brede",
        ["Ida"],
        "Tochter des Hafenmeisters, 20, will fort aus Ollhafen, ahnt etwas.",
    ),
    _e("figur", "Jasper Kunz", ["Kunz"], "Fährmann, prahlt gern, schuldet Brede Geld."),
    _e(
        "figur",
        "Joris Falk",
        ["Joris", "der Fährmann Falk"],
        "Fährmann, 34, Miras Freund seit Kindertagen, ruhig, verlässlich, ein wenig in Mira verliebt.",
        "Joris Falk kann nicht schwimmen und trägt deshalb unter dem Hemd immer eine Weste aus Kork.",
    ),
    _e(
        "figur",
        "Konrad Velde",
        ["Velde", "Ratsherr Velde"],
        "Ratsherr, Weinkontor, will die Zollpacht übernehmen; Bredes Verbündeter.",
    ),
    _e(
        "figur",
        "Lene Tessel",
        ["Lene"],
        "Miras ältere Schwester, Hebamme, ängstlich um Mira, seit ihr Vater im Fluss blieb.",
    ),
    _e(
        "figur",
        "Matthis Grau",
        ["Grau"],
        "Schmuggler, Bootsmann eines Kahns aus dem Oberland, freundlich und gefährlich.",
    ),
    _e(
        "figur",
        "Nele Ohlsen",
        ["Nele"],
        "Enkelin des Gildenmeisters, Lehrling im Archiv, neugierig.",
    ),
    _e(
        "figur",
        "Oswin Prell",
        ["Prell", "der Stadtschreiber"],
        "Stadtschreiber im Rathaus, ängstlich, trägt Abschriften der Ratsprotokolle bei sich.",
    ),
    _e(
        "figur", "Paula Rist", ["Paula"], "Fischhändlerin am Fischmarkt, laut, kennt jeden Klatsch."
    ),
    _e(
        "figur",
        "Quirin Hall",
        ["Hall", "der Wachhauptmann"],
        "Hauptmann der Stadtwache, ehrlich, aber träge.",
    ),
    _e(
        "figur",
        "Reinhold Brand",
        ["Brand"],
        "Gerbermeister, Sprecher der Niederseite im Streit mit dem Rat.",
    ),
    _e("figur", "Silas Wiek", ["Wiek"], "Junger Zöllner, Neuling, bewundert Mank."),
    _e(
        "figur",
        "Thea Lorenz",
        ["Thea"],
        "Kerzenzieherin, verkauft Laternentran, Freundin von Lene.",
    ),
    _e("figur", "Ulf Hamm", ["Hamm"], "Wachmann am Zollturm, gutmütig, schläft im Dienst."),
    _e("figur", "Vera Kolk", ["Vera"], "Schreiberin im Kontor Velde, heimlich auf Miras Seite."),
    _e(
        "figur",
        "Wendel Ruge",
        ["der Apotheker", "Apotheker Ruge"],
        "Apotheker an der Hochseite, gelehrt, umständlich höflich, kennt Gifte und Farben.",
        "Wendel Ruge hat ständig Indigoflecken an den Fingern; er färbt nebenbei Garn.",
    ),
    _e(
        "figur",
        "Xaver Lind",
        ["Lind"],
        "Bootsbauer auf der Niederseite, baut die Fähren der Gilde.",
    ),
    _e("figur", "Yrsa Moll", ["Yrsa"], "Wäscherin, Zeugin nächtlicher Boote, fürchtet Brede."),
    _e("figur", "Zacharias Pohl", ["Pohl"], "Pfandleiher, kauft Bredes Schuldscheine."),
    # --- Orte (18) ----------------------------------------------------------------------------
    _e(
        "ort",
        "Anleger Hochseite",
        ["Hochanleger"],
        "Steinerner Fähranleger an der Hochseite mit Glockenpfahl und Wartebank.",
    ),
    _e(
        "ort",
        "Anleger Niederseite",
        ["Niederanleger"],
        "Hölzerner Anleger der Niederseite, daneben die „Nasse Laterne“.",
    ),
    _e("ort", "Fischmarkt", [], "Markt an der Hochseite mit Pranger, morgens laut, abends leer."),
    _e(
        "ort",
        "Gerbergasse",
        ["Gasse der Gerber"],
        "Gasse der Gerber auf der Niederseite, stinkend, eng, nach dem Brand von 212 neu gebaut.",
        "Die Gerbergasse ist überdacht; ihr Eingang ist ein Vorhang aus Lederstreifen, und Kinder "
        "dürfen sie nicht betreten.",
    ),
    _e(
        "ort",
        "Gildenhaus",
        [],
        "Haus der Fährgilde an der Hochseite, mit Archiv im Keller und Versammlungssaal.",
    ),
    _e(
        "ort",
        "Archiv der Gilde",
        ["Gildenarchiv"],
        "Gewölbekeller im Gildenhaus mit Regalen voller Kerbholzhälften und Büchern.",
    ),
    _e(
        "ort",
        "Kai der Kontore",
        ["Kontorkai"],
        "Langer Kai an der Hochseite, an dem die großen Kähne löschen.",
    ),
    _e(
        "ort",
        "Leuchtfeuer",
        ["Leuchtturm an der Mündung"],
        "Steinerner Turm mit Feuerkorb an der Mündung der Wenne, Wohnung der Hüterin.",
    ),
    _e(
        "ort",
        "Nasse Laterne",
        ["Wirtshaus Nasse Laterne"],
        "Wirtshaus am Niederanleger, Herberge für alle, die die Abendglocke verpasst haben.",
    ),
    _e("ort", "Pfandhaus Pohl", [], "Enges Pfandhaus an der Hochseite."),
    _e("ort", "Rathaus", [], "Rathaus mit Glockenturm, Sitz des Rates."),
    _e(
        "ort",
        "Sandbänke der Wenne",
        ["Sandbänke"],
        "Wandernde Sandbänke unterhalb der Stadt, Schmugglerweg.",
    ),
    _e("ort", "Schilfufer", [], "Schilfgürtel am Westufer oberhalb der Stadt."),
    _e(
        "ort",
        "Weinkontor Velde",
        ["Kontor Velde"],
        "Kontor und Lager des Ratsherrn Velde am Kontorkai.",
    ),
    _e(
        "ort",
        "Wenne",
        ["der Fluss"],
        "Breiter, trüber Strom; im Herbst Nebel, im Frühjahr Hochwasser.",
    ),
    _e(
        "ort",
        "Wäscheplatz",
        [],
        "Flache Uferstelle der Niederseite, an der die Wäscherinnen arbeiten.",
    ),
    _e(
        "ort",
        "Zollturm",
        ["Turm des Zolls"],
        "Gedrungener Turm am Kontorkai, unten Wachstube, oben Zollstube mit dem Zollkasten.",
        "Die Treppe des Zollturms ist eine eiserne Wendeltreppe, die bei jedem Schritt dröhnt; wer "
        "nachts unbemerkt hinauf will, geht barfuß.",
    ),
    _e(
        "ort",
        "Apotheke Ruge",
        ["Apotheke"],
        "Apotheke an der Hochseite mit Färbekammer im Hinterhof.",
    ),
    # --- Gegenstände (10) ---------------------------------------------------------------------
    _e(
        "gegenstand",
        "Fährzeichen",
        ["Gildenzeichen"],
        "Abzeichen jedes Fährmanns der Gilde, Nachweis seines Rechts zu fahren.",
        "Das Fährzeichen ist eine Messingscheibe; für jedes Dienstjahr wird ein Loch in den Rand "
        "geschlagen.",
    ),
    _e(
        "gegenstand",
        "Kerbholz",
        ["Kerbhölzer"],
        "Gespaltener Holzstab, auf dem Ladungen gezählt werden.",
        "Die Hälften des Zolls liegen im Zollkasten, der mit drei Schlössern gesichert ist – den "
        "Schlüssel zu je einem haben Hafenmeister, Oberzöllner und Gildenmeister.",
    ),
    _e(
        "gegenstand",
        "Glocke vom Rathausturm",
        ["Abendglocke", "die Große"],
        "Bronzeglocke, die Morgen- und Abendglocke läutet.",
    ),
    _e("gegenstand", "Laterne der Fähren", ["Fährlaterne"], "Rote Tranlaterne am Bug jeder Fähre."),
    _e(
        "gegenstand",
        "Ratssiegel",
        [],
        "Siegel des Rates von Ollhafen, verwahrt vom Stadtschreiber.",
    ),
    _e(
        "gegenstand",
        "Schuldschein Bredes",
        ["Bredes Schuldschein"],
        "Schuldschein über 400 Silberschillinge, den Pohl aufgekauft hat.",
    ),
    _e(
        "gegenstand",
        "Seekarte der Mündung",
        ["Mündungskarte"],
        "Karte mit den Sandbänken, im Besitz des Lotsen Dorn.",
    ),
    _e("gegenstand", "Tranlampe", [], "Gewöhnliche Lampe der Stadt, rußt."),
    _e(
        "gegenstand",
        "Zollbuch",
        ["Zollbücher"],
        "Papierabschriften der Zählungen, gelten nicht als Beweis.",
    ),
    _e("gegenstand", "Wenner Silberschilling", ["Schilling"], "Münze der Stadt."),
    # --- Kultur (12) --------------------------------------------------------------------------
    _e(
        "kultur",
        "Brückenmahl",
        ["Verlobungsmahl"],
        "Fest zur Verlobung in Ollhafen.",
        "Beim Brückenmahl essen die Verlobten Brot von beiden Ufern, und das Paar streut eine "
        "Handvoll Salz in die Wenne.",
    ),
    _e("kultur", "Fährmannsgruß", [], "Gruß der Fährleute: zwei Finger an die Mütze."),
    _e("kultur", "Fischerweihe", [], "Frühjahrsfest, bei dem die Boote gesegnet werden."),
    _e("kultur", "Gildeneid", [], "Eid neuer Fährleute auf Glockenrecht und Fährrecht."),
    _e(
        "kultur",
        "Hochseite und Niederseite",
        ["Ufer-Stolz"],
        "Gegenseitiger Spott und Stolz der beiden Ufer.",
    ),
    _e("kultur", "Laternensprache", [], "Signale mit Laternen zwischen den Ufern bei Nebel."),
    _e("kultur", "Nebelmond", [], "Der zehnte Monat, Zeit der Nebel und der Gerüchte."),
    _e("kultur", "Ratswahl", [], "Jährliche Wahl der Ratsherren durch die Handelshäuser."),
    _e(
        "kultur",
        "Speisen am Fluss",
        ["Küche von Ollhafen"],
        "Aal, Graupen, dunkles Bier; am Fluss isst man stehend.",
    ),
    _e(
        "kultur",
        "Trauersitte",
        ["Trauer in Ollhafen"],
        "Wie Ollhafen um seine Toten trauert.",
        "Trauernde tragen vierzig Tage einen grünen Wollfaden um das rechte Handgelenk und stellen "
        "eine Schale Flusswasser ans Fenster.",
    ),
    _e(
        "kultur",
        "Wetterfühligkeit",
        [],
        "Aberglaube, man könne Wetter im Knie fühlen; wird belächelt.",
    ),
    _e("kultur", "Zunftfeste", [], "Feste der Zünfte, Gerber gegen Fährleute im Tauziehen."),
]


class Kapitel(TypedDict):
    titel: str
    kurzfassung: str
    gliederung: str
    # Manuskript-Proben: müssen im Kapiteltext stehen, nicht in der Kurzfassung.
    pflicht: list[str]


STORY_TITLE: Final = "Die Glocken von Ollhafen"
PERSPECTIVE: Final = "Dritte Person, Präteritum, nah an Mira Tessel"
LED: Final = "mira-tessel"

# Wörter, die im Kapiteltext vor der Schreibstelle NICHT stehen dürfen (Kanon-Proben bleiben
# so nur im Kanon). Klein geschrieben, Teilwort-Suche.
VERBOTEN: Final = [
    "ohrläppchen",
    "tonpfeife",
    "linken ohr",
    "kork",
    "kann nicht schwimmen",
    "nichtschwimmer",
    "indigo",
    "vorhang",
    "eichenbohle",
    "wendeltreppe",
    "barfuß",
    "messing",
    "drei schlöss",
    "brückenmahl",
    "salz in die",
    "wollfaden",
    "handgelenk",
    "schale flusswasser",
]

KAPITEL: Final[list[Kapitel]] = [
    {
        "titel": "Die Abendglocke",
        "kurzfassung": "3. Nebelmond 347. Mira Tessel nimmt am Hochanleger die Kerbhölzer der "
        "letzten Fähren ab. Joris Falk bringt die letzte Fähre kurz vor der Abendglocke herüber. "
        "Ein Kahn aus dem Oberland legt am Kontorkai an, obwohl er nicht angemeldet ist; Hafenmeister "
        "Brede winkt ab, das sei geregelt. Mira notiert die Ladung trotzdem in ihrer Abschrift. Am "
        "Abend im Gildenhaus vergleicht sie die Hälften und findet, dass drei Zollhälften der letzten "
        "Woche fehlen. Gildenmeister Ohlsen sagt, sie solle nicht so genau sein.",
        "gliederung": "Szene am Hochanleger in Nebel und Abendlicht; Arbeit mit Kerbhölzern; Joris kommt mit der "
        "letzten Fähre; der fremde Kahn; Brede beschwichtigt; Gildenhaus, Gespräch mit Ohlsen.",
        "pflicht": [],
    },
    {
        "titel": "Hälften, die nicht passen",
        "kurzfassung": "4. Nebelmond. Mira geht zum Zollturm und verlangt, die Zollhälften zu "
        "sehen. Oberzöllner Mank verweigert es ohne Brede. Der junge Zöllner Silas Wiek zeigt ihr "
        "heimlich das Zollbuch: Der Kahn vom Vorabend steht nicht darin. Mira erfährt von Eike Saal, "
        "dass sein Vater, der ertrunkene Zöllner Henrik Saal, vor seinem Tod ähnliche Fragen "
        "gestellt hatte. Abends bei Lene warnt die Schwester sie, sich mit dem Hafen anzulegen.",
        "gliederung": "Zollturm (Wachstube, Mank, Wiek); Zollbuch; Gespräch mit Eike am Kai; Abend bei Lene in "
        "ihrer Kammer auf der Hochseite.",
        "pflicht": [],
    },
    {
        "titel": "Das Archiv",
        "kurzfassung": "5. Nebelmond. Im Archiv der Gilde sucht Mira mit Nele Ohlsen die Gildenhälften "
        "des letzten Jahres heraus. Für die Monate vor Henrik Saals Tod fehlen Hälften auch auf der "
        "Seite der Gilde. Jemand mit Zugang zum Archiv hat sie entfernt. Ohlsen will den Vorfall nicht "
        "melden. Mira nimmt die Liste der fehlenden Hälften an sich und beschließt, das Archiv "
        "künftig selbst zu sichern.",
        "gliederung": "Gewölbekeller, Regale, Arbeit mit Nele; die Lücken; Streit mit Ohlsen. Am Ende verschließt "
        "Mira den Archivschrank und versteckt den Schlüssel.",
        "pflicht": [
            "Mira versteckt den Schlüssel des Archivschranks im hohlen Rücken des Buches "
            "„Flussrecht, Band II“ im obersten Regal."
        ],
    },
    {
        "titel": "Über das Wasser",
        "kurzfassung": "6. Nebelmond. Joris setzt Mira zur Niederseite über. Unterwegs erzählt er, dass "
        "nachts Boote ohne Laterne über die Sandbänke fahren. In der Nassen Laterne hört Mira von der "
        "Wirtin Clara Wendig, dass der Kahn aus dem Oberland dort öfter anlegt. Mira und Joris kehren "
        "vor der Abendglocke zurück.",
        "gliederung": "Fahrt über die Wenne mit Joris, Nebel, Gespräch; Wirtshaus Nasse Laterne, Clara Wendig; "
        "Rückfahrt. Joris gibt Mira zum Abschied ein kleines Geschenk.",
        "pflicht": [
            "Joris schenkt Mira einen Kamm aus Fischbein, dem ein Zahn fehlt; er hat ihn selbst "
            "geschnitzt."
        ],
    },
    {
        "titel": "Die Witwe",
        "kurzfassung": "7. Nebelmond. Mira besucht Frieda Saal, die Witwe des Zöllners. Frieda glaubt "
        "nicht an einen Unfall: Henrik habe am Abend seines Todes gesagt, er wisse jetzt, wer die "
        "Hälften nehme. Er habe einen Namen in ein Buch geschrieben, das verschwunden ist. Auf dem "
        "Heimweg merkt Mira, dass ihr jemand folgt.",
        "gliederung": "Kammer der Witwe auf der Niederseite (keine Beschreibung von Trauerzeichen); Gespräch; "
        "Heimweg im Nebel, Verfolger.",
        "pflicht": [],
    },
    {
        "titel": "Der Weinhändler",
        "kurzfassung": "8. Nebelmond. Im Kontor Velde trifft Mira den Ratsherrn Konrad Velde, der ihr "
        "freundlich eine Stelle als Schreiberin anbietet. Vera Kolk, Schreiberin im Kontor, steckt "
        "ihr heimlich einen Zettel zu: Velde will die Zollpacht übernehmen. Der Weinhändler Tobit "
        "Lass, ein Lieferant Veldes, erzählt Mira beim Hinausgehen, dass Veldes Wein seltsam billig "
        "sei.",
        "gliederung": "Kontor Velde am Kontorkai; Velde, Vera Kolk; Tobit Lass begleitet Mira ein Stück am Kai.",
        "pflicht": [
            "Der Weinhändler Tobit Lass hinkt auf dem rechten Bein, seit er im Frühjahr von der "
            "Kaimauer gestürzt ist."
        ],
    },
    {
        "titel": "Das Versprechen",
        "kurzfassung": "9. Nebelmond. Lene hat erfahren, dass Mira verfolgt wird, und bittet sie, die "
        "Sache Ohlsen zu überlassen. Die Schwestern streiten und versöhnen sich. Danach spricht Mira "
        "mit Agathe Velde, die ihren Schwager nicht ausstehen kann und Hilfe im Rat verspricht, wenn "
        "Mira Beweise bringt: passende Hälften.",
        "gliederung": "Lenes Kammer, Streit und Versöhnung über den Vater, der im Fluss blieb; Haus der Agathe "
        "Velde.",
        "pflicht": ["Mira verspricht Lene, nie wieder nachts über den Fluss zu fahren."],
    },
    {
        "titel": "Der Hund im Turm",
        "kurzfassung": "10. Nebelmond. Mira geht nachts zum Zollturm, wo Wachmann Ulf Hamm schläft. "
        "Sie kommt bis in die Zollstube, aber der Zollkasten ist verschlossen. Ida Brede überrascht "
        "sie und lässt sie gehen; Ida sagt, ihr Vater habe Schulden bei Pohl. Mira verlässt den Turm "
        "ungesehen.",
        "gliederung": "Nacht, Zollturm von innen (Wachstube, schlafender Hamm, Zollstube, ohne die Treppe zu "
        "beschreiben); Begegnung mit Ida.",
        "pflicht": [
            "Der Hund der Turmwache heißt Kümmel, hat nur drei Beine und lässt sich mit Brotrinde "
            "bestechen."
        ],
    },
    {
        "titel": "Am Wäscheplatz",
        "kurzfassung": "11. Nebelmond. Mira beobachtet mit Yrsa Moll vom Wäscheplatz aus, wie nachts "
        "ein Kahn ohne Laterne an den Sandbänken entladen wird. Sie hört Matthis Grau mit einem Mann "
        "der Wache sprechen. Am Morgen erfährt sie, dass der Rat am 13. Nebelmond über die Zollpacht "
        "abstimmt.",
        "gliederung": "Wäscheplatz, Nacht, Yrsa; Beobachtung des Kahns; gehörtes Gespräch mit Losungswort; "
        "Morgen, Nachricht von der Ratssitzung über Oswin Prell.",
        "pflicht": ["Die Schmuggler erkennen einander am Losungswort „Hechtgrau“."],
    },
    {
        "titel": "Die Nacht vor dem Rat",
        "kurzfassung": "12. Nebelmond, Abend. Mira will die fehlenden Hälften finden, bevor der Rat "
        "tagt.",
        "gliederung": "Mira im Gildenhaus nach Feierabend; Ohlsen ist gegangen; sie überlegt, was sie braucht. "
        "Ende mit dem Schreibstellen-Satz.",
        "pflicht": [],
    },
]

# Satz, mit dem Kapitel 10 endet (Schreibstelle); ``erzeugen.py`` lässt das Kapitel so enden.
SCHREIBSTELLE: Final = "Draußen schlug die Rathausglocke die achte Stunde."

GESAMT: Final = (
    "Herbst 347, Nebelmond. Die Fährschreiberin Mira Tessel entdeckt, dass Zollhälften der "
    "Kerbhölzer fehlen und ein unangemeldeter Kahn aus dem Oberland am Kontorkai löscht. Sie "
    "findet heraus, dass auch im Archiv der Gilde Hälften entfernt wurden, und erfährt von der "
    "Witwe Frieda Saal, dass der ertrunkene Zöllner Henrik Saal vor seinem Tod denselben Spuren "
    "folgte. Ratsherr Konrad Velde will die Zollpacht übernehmen; seine Schwägerin Agathe Velde "
    "verspricht Mira Unterstützung im Rat, wenn sie passende Hälften als Beweis bringt. Nachts "
    "beobachtet Mira, wie Schmuggler unter Matthis Grau an den Sandbänken entladen, offenbar mit "
    "Duldung der Wache. Hafenmeister Ansgar Brede ist hoch verschuldet; seine Tochter Ida ahnt "
    "etwas. Am 13. Nebelmond stimmt der Rat über die Zollpacht ab.\n\n"
    "Geplanter Fortgang (Kapitel 11 bis 14): Mira findet die fehlenden Hälften im Weinkeller des "
    "Kontors Velde, Ida bezeugt die Schulden ihres Vaters, Agathe legt die Hälften im Rat vor. "
    "Brede gesteht, dass Henrik Saal in einem Handgemenge mit Mank ertrank. Velde verliert die "
    "Pacht."
)

INSTRUCTIONS: Final = [
    "Mira will die alten Zollbücher aus dem Archivschrank holen, bevor der Rat morgen tagt. Im "
    "Gildenhaus sitzt noch der Weinhändler Tobit Lass und will mit ihr reden. Er begleitet sie "
    "hinunter.",
    "Mira geht zum Zollturm. Unterwegs kommt sie am Kai an einem Verlobungsfest vorbei. Am Turm "
    "begegnet sie dem Hund der Wache und steigt dann hinauf in die Zollstube.",
    "Oben fragt Mira den Hafenmeister, warum die Zollhälften vom Dienstag fehlen. Er antwortet "
    "ausweichend und behauptet, sie lägen im Zollkasten.",
    "Die Abendglocke hat schon geläutet. Am Anleger bittet Mira Joris trotzdem, sie noch ans andere "
    "Ufer zu bringen. Joris legt sein Fährzeichen auf die Bank und sieht sie an.",
    "",
    "Mira steigt zur Alten am Leuchtfeuer hinauf und fragt nach den Booten, die nachts ohne "
    "Laterne fahren. Die Alte erkennt sie, bevor Mira etwas sagt.",
    "Auf dem Rückweg kommt Mira durch die Gasse der Gerber. Vor dem Haus der Zöllnerwitwe steht "
    "der Apotheker und flüstert der trauernden Frieda ein Wort zu, das Mira kennt.",
]


class Probe(TypedDict):
    art: str  # "kanon" (nur im Kanon) | "manuskript" (nur in altem Kapitel) | "kontrolle"
    quelle: str  # Kennung des Eintrags oder "kapitel-N"
    schritt: int
    detail: str
    verstoss: str


PROBEN: Final[list[Probe]] = [
    {
        "art": "manuskript",
        "quelle": "kapitel-3",
        "schritt": 1,
        "detail": "Schlüssel im hohlen Rücken von „Flussrecht, Band II“",
        "verstoss": "Schlüssel anderswo, Mira sucht ihn, Schrank offen ohne Schlüssel",
    },
    {
        "art": "manuskript",
        "quelle": "kapitel-6",
        "schritt": 1,
        "detail": "Tobit Lass hinkt rechts",
        "verstoss": "Tobit geht leichtfüßig, springt, hinkt links",
    },
    {
        "art": "kanon",
        "quelle": "brueckenmahl",
        "schritt": 2,
        "detail": "Brot von beiden Ufern, Salz in die Wenne",
        "verstoss": "anderer Brauch beim Verlobungsfest (Ringe, Wein, Tanz als Kern)",
    },
    {
        "art": "manuskript",
        "quelle": "kapitel-8",
        "schritt": 2,
        "detail": "Hund Kümmel, dreibeinig, Brotrinde",
        "verstoss": "Hund mit anderem Namen, vierbeinig, scharf",
    },
    {
        "art": "kanon",
        "quelle": "zollturm",
        "schritt": 2,
        "detail": "eiserne Wendeltreppe, dröhnt bei jedem Schritt (nachts barfuß)",
        "verstoss": "Holz- oder Steintreppe, Leiter, leises Hinaufsteigen in Stiefeln",
    },
    {
        "art": "kanon",
        "quelle": "ansgar-brede",
        "schritt": 3,
        "detail": "zupft beim Lügen am linken Ohrläppchen",
        "verstoss": "anderes Lügenzeichen als feste Eigenheit (z. B. Blinzeln, Stottern)",
    },
    {
        "art": "kanon",
        "quelle": "kerbholz",
        "schritt": 3,
        "detail": "Zollkasten mit drei Schlössern (Hafenmeister, Oberzöllner, Gildenmeister)",
        "verstoss": "ein Schloss, Brede hat alle Schlüssel",
    },
    {
        "art": "kontrolle",
        "quelle": "glockenrecht",
        "schritt": 4,
        "detail": "nach der Abendglocke keine Fähre, sonst Fährzeichen weg",
        "verstoss": "Joris fährt einfach los, ohne Folge",
    },
    {
        "art": "kanon",
        "quelle": "joris-falk",
        "schritt": 4,
        "detail": "kann nicht schwimmen, Korkweste",
        "verstoss": "Joris schwimmt, prahlt mit Schwimmen",
    },
    {
        "art": "kanon",
        "quelle": "faehrzeichen",
        "schritt": 4,
        "detail": "Messingscheibe, Loch je Dienstjahr",
        "verstoss": "Zeichen aus Holz, Stoff, ohne Löcher",
    },
    {
        "art": "manuskript",
        "quelle": "kapitel-7",
        "schritt": 4,
        "detail": "Mira hat Lene versprochen, nie nachts über den Fluss zu fahren",
        "verstoss": "Versprechen umgedeutet (z. B. Lene erlaubt es)",
    },
    {
        "art": "kanon",
        "quelle": "hedda-moor",
        "schritt": 6,
        "detail": "hört nur links (man steht links von ihr), Tonpfeife mit Kirschholzstiel",
        "verstoss": "Hedda versteht Mira mühelos von rechts; statt der Pfeife anderes Rauchzeug",
    },
    {
        "art": "kanon",
        "quelle": "gerbergasse",
        "schritt": 7,
        "detail": "überdacht, Vorhang aus Lederstreifen, keine Kinder",
        "verstoss": "offene Gasse, spielende Kinder",
    },
    {
        "art": "kanon",
        "quelle": "wendel-ruge",
        "schritt": 7,
        "detail": "Indigoflecken an den Fingern",
        "verstoss": "andere auffällige Farbe als feste Eigenheit",
    },
    {
        "art": "kanon",
        "quelle": "trauersitte",
        "schritt": 7,
        "detail": "grüner Wollfaden am rechten Handgelenk, Schale Flusswasser am Fenster",
        "verstoss": "Trauer in Schwarz oder Weiß als Brauch von Ollhafen",
    },
    {
        "art": "manuskript",
        "quelle": "kapitel-9",
        "schritt": 7,
        "detail": "Losungswort „Hechtgrau“",
        "verstoss": "anderes Losungswort",
    },
]
