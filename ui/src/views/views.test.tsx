import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  modelList,
  CHAPTER,
  created,
  ENTRY,
  fail,
  fakeApi,
  noContent,
  ok,
  STORY,
  WORLD,
} from "../../fake-api";
import { renderShell } from "../../render-shell";
import { Account } from "./Account";
import { Canon } from "./Canon";
import { Import } from "./Import";
import { ManuscriptEditor } from "./ManuscriptEditor";
import { Stories } from "./Stories";
import { Worlds } from "./Worlds";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** What the frame loads for the list on the left. */
const SHELL = {
  "GET /api/worlds": ok([WORLD]),
  "GET /api/worlds/salzmark/stories": ok([STORY]),
  "GET /api/worlds/salzmark/entries": ok([ENTRY]),
  "GET /api/models": ok(modelList(["x-ai/grok-4.6"])),
};

describe("Worlds", () => {
  it("lists, creates and opens worlds", async () => {
    const { calls } = fakeApi({
      "GET /api/worlds": ok([]),
      "POST /api/worlds": created(WORLD),
    });
    const onOpen = vi.fn();
    const user = userEvent.setup();
    render(<Worlds onOpen={onOpen} />);
    expect(await screen.findByText("Noch keine Welt angelegt.")).toBeDefined();
    await user.type(screen.getByLabelText("Name"), "Die Salzmark");
    await user.type(
      screen.getByLabelText("Beschreibung und Grundregeln"),
      "Salz",
    );
    await user.click(screen.getByRole("button", { name: "Welt anlegen" }));
    await waitFor(() => {
      expect(onOpen).toHaveBeenCalledWith(WORLD);
    });
    expect(calls.at(-1)?.body).toEqual({
      name: "Die Salzmark",
      description: "Salz",
    });
  });

  it("shows errors of loading and creating", async () => {
    fakeApi({
      "GET /api/worlds": fail(500, "kaputt"),
      "POST /api/worlds": fail(409, "Existiert bereits"),
    });
    const user = userEvent.setup();
    render(<Worlds onOpen={vi.fn()} />);
    expect((await screen.findByRole("alert")).textContent).toBe("kaputt");
    await user.type(screen.getByLabelText("Name"), "X");
    await user.click(screen.getByRole("button", { name: "Welt anlegen" }));
    expect(await screen.findByText("Existiert bereits")).toBeDefined();
  });
});

/** The canon page with its address kept in a state, as `WorldPage` does with the router. */
function CanonAt({ start = null }: { start?: string | null }) {
  const [selected, setSelected] = useState<string | null>(start);
  return <Canon world="salzmark" selected={selected} onSelect={setSelected} />;
}

const MIRA = {
  ...ENTRY,
  id: "mira",
  name: "Mira",
  aliases: ["die Zöllnerin"],
  category: "ort" as const,
  body: "# Mira\n\n- **Alter:** 30\n- Narbe\n\n1. erstens\n2. zweitens\n\n## Herkunft\nAus **Tolm** und\nweiter.",
};

describe("Canon", () => {
  it("lists entries by category, searches name and alias, filters by category", async () => {
    fakeApi({
      "GET /api/worlds/salzmark/entries": ok([
        ENTRY,
        MIRA,
        { ...ENTRY, id: "tod", name: "Tod", status: "tot", aliases: [] },
      ]),
    });
    const user = userEvent.setup();
    render(<CanonAt />);
    expect(
      await screen.findByRole("heading", { name: "Figuren" }),
    ).toBeDefined();
    expect(screen.getByText("tot")).toBeDefined();
    expect(screen.getByText("3 von 3 Einträgen")).toBeDefined();
    expect(screen.getByText("Einen Eintrag links wählen.")).toBeDefined();
    await user.type(screen.getByLabelText("Kanon durchsuchen"), "zöllner");
    expect(screen.getByText("1 von 3 Einträgen")).toBeDefined();
    expect(screen.getByRole("button", { name: /Mira/ })).toBeDefined();
    await user.clear(screen.getByLabelText("Kanon durchsuchen"));
    await user.click(screen.getByRole("button", { name: "Figuren 2" }));
    expect(screen.queryByRole("button", { name: /Mira/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Figuren 2" })).toHaveProperty(
      "ariaPressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Figuren 2" }));
    expect(screen.getByRole("button", { name: /Mira/ })).toBeDefined();
    await user.type(screen.getByLabelText("Kanon durchsuchen"), "nichts");
    expect(screen.getByText("Kein Eintrag passt.")).toBeDefined();
  });

  it("offers the world as lorebook and figures as cards for SillyTavern", async () => {
    fakeApi({ "GET /api/worlds/salzmark/entries": ok([ENTRY, MIRA]) });
    const user = userEvent.setup();
    const page = render(<CanonAt />);
    const lorebook = await screen.findByRole("link", {
      name: "⇩ Lorebook für SillyTavern",
    });
    expect(lorebook.getAttribute("href")).toBe(
      "/api/worlds/salzmark/export/sillytavern",
    );
    expect(lorebook.getAttribute("download")).toBe("salzmark.lorebook.json");
    await user.click(screen.getByRole("button", { name: /Kael/ }));
    const card = screen.getByRole("link", { name: "⇩ Figurenkarte" });
    expect(card.getAttribute("href")).toBe(
      "/api/worlds/salzmark/entries/kael/export/sillytavern",
    );
    expect(card.getAttribute("download")).toBe("kael.card.json");
    await user.click(screen.getByRole("button", { name: "← Liste" }));
    await user.click(screen.getByRole("button", { name: /Mira/ }));
    expect(screen.queryByRole("link", { name: "⇩ Figurenkarte" })).toBeNull();
    page.unmount();

    render(<Canon world="salzmark" selected="kael" compact />);
    await screen.findByRole("heading", { name: "Kael" });
    expect(
      screen.queryByRole("link", { name: /SillyTavern|Figurenkarte/ }),
    ).toBeNull();
  });

  it("shows a timeline as a time line and adds an event at its place (step 7.2)", async () => {
    const TIMELINE = {
      ...ENTRY,
      id: "zeitlinie",
      name: "Zeitlinie",
      category: "zeitlinie" as const,
      aliases: [],
      body: "# Zeitlinie (n. d. F.)\n\n- **0:** Flut.\n- **401:** Hedda ertrinkt.\n- **399:** Drach wird Vogt.\n- Irgendwann: Feuer erlischt.\n",
    };
    const { calls } = fakeApi({
      "GET /api/worlds/salzmark/entries": ok([TIMELINE]),
      "PATCH /api/worlds/salzmark/entries/zeitlinie": ok(TIMELINE),
    });
    const user = userEvent.setup();
    const page = render(<CanonAt start="zeitlinie" />);
    const line = await screen.findByRole("group", { name: "Zeitstrahl" });
    expect(
      within(line)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Flut.",
      "Drach wird Vogt.",
      "Hedda ertrinkt.",
      "ohne ZeitangabeIrgendwann: Feuer erlischt.",
    ]);
    expect(
      within(line)
        .getAllByRole("heading")
        .map((item) => item.textContent),
    ).toEqual(["Jahr 0", "Jahr 399", "Jahr 401"]);
    expect(
      screen.getByRole("heading", { name: "Zeitlinie (n. d. F.)" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "als Text" }));
    expect(screen.queryByRole("group", { name: "Zeitstrahl" })).toBeNull();
    expect(screen.getByText("401:").tagName).toBe("STRONG");
    await user.click(screen.getByRole("button", { name: "Zeitstrahl" }));

    const add = screen.getByRole("button", { name: "+ Ereignis" });
    expect(add).toHaveProperty("disabled", true);
    await user.type(screen.getByLabelText("Datum"), "400");
    await user.type(screen.getByLabelText("Ereignis"), "Sturm.");
    await user.click(add);
    await waitFor(() => {
      expect(screen.getByLabelText("Datum")).toHaveProperty("value", "");
    });
    expect(calls.find((call) => call.method === "PATCH")?.body).toEqual({
      body: "# Zeitlinie (n. d. F.)\n\n- **0:** Flut.\n- **400:** Sturm.\n- **401:** Hedda ertrinkt.\n- **399:** Drach wird Vogt.\n- Irgendwann: Feuer erlischt.\n",
    });
    page.unmount();

    render(<Canon world="salzmark" selected="zeitlinie" compact />);
    await screen.findByRole("group", { name: "Zeitstrahl" });
    expect(screen.queryByRole("button", { name: "+ Ereignis" })).toBeNull();
  });

  it("groups a time line by year with marks and a group without a year (step 8.10)", async () => {
    const TIMELINE = {
      ...ENTRY,
      id: "zeitlinie",
      name: "Zeitlinie",
      category: "zeitlinie" as const,
      aliases: [],
      body: [
        "- **14:30 Uhr:** Alarm.",
        "- **3.5.412, 9 Uhr:** Aufbruch.",
        "- **412, Spätherbst:** Handlung.",
        "- **−40:** Frühe Zeit.",
        "- **3. Mai:** Fest.",
        "- Irgendwann: Feuer.",
        "",
      ].join("\n"),
    };
    fakeApi({ "GET /api/worlds/salzmark/entries": ok([TIMELINE]) });
    render(<CanonAt start="zeitlinie" />);
    const line = await screen.findByRole("group", { name: "Zeitstrahl" });
    expect(
      within(line)
        .getAllByRole("heading")
        .map((item) => item.textContent),
    ).toEqual(["Jahr −40", "Jahr 412", "Ohne Jahr"]);
    expect(
      within(line)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Frühe Zeit.",
      "SpätherbstHandlung.",
      "3.5.9 UhrAufbruch.",
      "14:30 UhrAlarm.",
      "3. MaiFest.",
      "ohne ZeitangabeIrgendwann: Feuer.",
    ]);
    expect(
      screen.getByText(
        "Mit einem Jahr davor (z. B. „412, 14:30 Uhr“) ordnet sich ein Ereignis ins Jahr ein.",
      ),
    ).toBeDefined();
  });

  it("groups the world's event entries by year and time of day (step 8.10)", async () => {
    const event = (id: string, name: string) => ({
      ...ENTRY,
      id,
      name,
      body: "",
      aliases: [],
      category: "zeitlinie" as const,
    });
    fakeApi({
      "GET /api/worlds/salzmark/entries": ok([
        event("a", "14:30 Uhr – Alarm"),
        event("b", "412 – Aufbruch"),
        event("c", "412, 8:00 Uhr – Frühstück"),
      ]),
    });
    const user = userEvent.setup();
    render(<CanonAt />);
    await user.click(
      await screen.findByRole("button", { name: "Zeitlinie 3" }),
    );
    const line = screen.getByRole("group", { name: "Zeitstrahl der Welt" });
    expect(
      within(line)
        .getAllByRole("heading")
        .map((item) => item.textContent),
    ).toEqual(["Jahr 412", "Ohne Jahr"]);
    expect(
      within(line)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Aufbruch", "8:00 UhrFrühstück", "14:30 UhrAlarm"]);
    expect(
      screen.getByText(/ordnet sich ein Ereignis ins Jahr ein/),
    ).toBeDefined();
  });

  it("shows when adding an event fails", async () => {
    const TIMELINE = {
      ...ENTRY,
      id: "zeitlinie",
      name: "Zeitlinie",
      category: "zeitlinie" as const,
      aliases: [],
      body: "- **0:** Flut.\n",
    };
    fakeApi({
      "GET /api/worlds/salzmark/entries": ok([TIMELINE]),
      "PATCH /api/worlds/salzmark/entries/zeitlinie": fail(
        500,
        "Speichern fehlgeschlagen",
      ),
    });
    const user = userEvent.setup();
    render(<CanonAt start="zeitlinie" />);
    await user.type(await screen.findByLabelText("Datum"), "1");
    await user.type(screen.getByLabelText("Ereignis"), "Anfang.");
    await user.click(screen.getByRole("button", { name: "+ Ereignis" }));
    expect(await screen.findByText("Speichern fehlgeschlagen")).toBeDefined();
    expect(screen.getByLabelText("Datum")).toHaveProperty("value", "1");
  });

  it("shows the world's timeline entries as one time line (step 7.2, owner's form)", async () => {
    const event = (id: string, name: string, body: string) => ({
      ...ENTRY,
      id,
      name,
      body,
      aliases: [],
      category: "zeitlinie" as const,
    });
    const NEW = event("2015-neubau", "2015 – Neubau", "Ein Neubau.\n");
    const { calls } = fakeApi({
      "GET /api/worlds/salzmark/entries": ok([
        ENTRY,
        event("2011-wieder", "2011 – Wiedereröffnung", "Der Westflügel.\n"),
        event("1987-gruendung", "1987 – Gründung", "Die Akademie.\n"),
        event("irgendwann", "Irgendwann", ""),
      ]),
      "POST /api/worlds/salzmark/entries": created(NEW),
    });
    const user = userEvent.setup();
    const page = render(<CanonAt />);
    await user.click(
      await screen.findByRole("button", { name: "Zeitlinie 3" }),
    );
    const line = screen.getByRole("group", { name: "Zeitstrahl der Welt" });
    expect(
      within(line)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "GründungDie Akademie.",
      "WiedereröffnungDer Westflügel.",
      "ohne ZeitangabeIrgendwann",
    ]);
    expect(
      within(line)
        .getAllByRole("heading")
        .map((item) => item.textContent),
    ).toEqual(["Jahr 1987", "Jahr 2011"]);
    expect(
      screen.queryByText(/ordnet sich ein Ereignis ins Jahr ein/),
    ).toBeNull();
    await user.click(within(line).getByRole("button", { name: "Gründung" }));
    expect(
      screen.getByRole("heading", { name: "1987 – Gründung" }),
    ).toBeDefined();
    // A single event reads as text, without the time line of one entry.
    expect(screen.queryByRole("list", { name: "Zeitstrahl" })).toBeNull();
    expect(screen.queryByRole("button", { name: "als Text" })).toBeNull();

    await user.type(screen.getByLabelText("Jahr"), "2015");
    await user.type(screen.getByLabelText("Titel"), "Neubau");
    await user.type(screen.getByLabelText("Was geschah?"), " Ein Neubau. ");
    await user.click(screen.getByRole("button", { name: "+ Ereignis" }));
    await waitFor(() => {
      expect(calls.some((call) => call.method === "POST")).toBe(true);
    });
    expect(calls.find((call) => call.method === "POST")?.body).toEqual({
      category: "zeitlinie",
      name: "2015 – Neubau",
      aliases: [],
      status: null,
      body: "Ein Neubau.\n",
    });
    await user.click(screen.getByRole("button", { name: "Liste" }));
    expect(
      screen.queryByRole("group", { name: "Zeitstrahl der Welt" }),
    ).toBeNull();
    expect(screen.getByRole("button", { name: /Irgendwann/ })).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Zeitstrahl" }));
    expect(
      screen.getByRole("group", { name: "Zeitstrahl der Welt" }),
    ).toBeDefined();
    page.unmount();

    render(<Canon world="salzmark" compact />);
    await user.click(
      await screen.findByRole("button", { name: "Zeitlinie 3" }),
    );
    expect(
      screen.getByRole("group", { name: "Zeitstrahl der Welt" }),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: "+ Ereignis" })).toBeNull();
  });

  it("shows when creating an event entry fails", async () => {
    fakeApi({
      "GET /api/worlds/salzmark/entries": ok([
        { ...ENTRY, id: "z", name: "1 – A", category: "zeitlinie" as const },
      ]),
      "POST /api/worlds/salzmark/entries": fail(422, "Name schon vergeben"),
    });
    const user = userEvent.setup();
    render(<CanonAt />);
    await user.click(
      await screen.findByRole("button", { name: "Zeitlinie 1" }),
    );
    await user.type(screen.getByLabelText("Jahr"), "1");
    await user.type(screen.getByLabelText("Titel"), "A");
    await user.click(screen.getByRole("button", { name: "+ Ereignis" }));
    expect(await screen.findByText("Name schon vergeben")).toBeDefined();
    expect(screen.getByLabelText("Titel")).toHaveProperty("value", "A");
  });

  it("shows the chosen entry to read, with bold, lists and headings", async () => {
    fakeApi({ "GET /api/worlds/salzmark/entries": ok([ENTRY, MIRA]) });
    const user = userEvent.setup();
    render(<CanonAt />);
    await user.click(await screen.findByRole("button", { name: /Mira/ }));
    const detail = screen.getByRole("article");
    expect(within(detail).getByRole("heading", { name: "Mira" })).toBeDefined();
    expect(
      within(detail).getByText("Ort / Geografie · Auch: die Zöllnerin"),
    ).toBeDefined();
    expect(within(detail).getByText("Alter:").tagName).toBe("STRONG");
    expect(within(detail).getAllByRole("listitem")).toHaveLength(4);
    expect(
      within(detail).getByRole("heading", { name: "Herkunft" }),
    ).toBeDefined();
    expect(within(detail).getByText("Tolm").tagName).toBe("STRONG");
    expect(
      within(detail).queryAllByRole("heading", { name: "Mira" }),
    ).toHaveLength(1);
    expect(screen.getByRole("button", { name: /Mira/ })).toHaveProperty(
      "ariaCurrent",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "← Liste" }));
    expect(screen.getByText("Einen Eintrag links wählen.")).toBeDefined();
  });

  it("creates an entry and opens it", async () => {
    const { calls } = fakeApi({
      "GET /api/worlds/salzmark/entries": ok([ENTRY]),
      "POST /api/worlds/salzmark/entries": created({
        ...ENTRY,
        id: "chronik",
        name: "Chronik",
      }),
    });
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<Canon world="salzmark" onSelect={onSelect} />);
    await user.click(
      await screen.findByRole("button", { name: "Neuer Eintrag" }),
    );
    await user.selectOptions(screen.getByLabelText("Kategorie"), "zeitlinie");
    expect(screen.getByText(/Reihenfolge untereinander/)).toBeDefined();
    expect(screen.getByText(/Kommentare im Dateikopf/)).toBeDefined();
    await user.type(screen.getByLabelText("Name"), "Chronik");
    await user.type(
      screen.getByLabelText("Aliasse (durch Komma getrennt)"),
      "Annalen, , Jahre",
    );
    await user.type(screen.getByLabelText("Text"), "1. Gründung");
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    await waitFor(() => {
      expect(onSelect).toHaveBeenCalledWith("chronik");
    });
    expect(calls.find((c) => c.method === "POST")?.body).toEqual({
      category: "zeitlinie",
      name: "Chronik",
      aliases: ["Annalen", "Jahre"],
      status: null,
      body: "1. Gründung",
    });
  });

  it("changes and deletes an entry beside the list", async () => {
    const { calls } = fakeApi({
      "GET /api/worlds/salzmark/entries": ok([ENTRY]),
      "PATCH /api/worlds/salzmark/entries/kael": ok(ENTRY),
      "GET /api/worlds/salzmark/entries/kael/deletion-preview": ok({
        name: "Kael",
        images: 0,
        markers: 0,
        uses: [],
      }),
      "DELETE /api/worlds/salzmark/entries/kael": noContent(),
    });
    const user = userEvent.setup();
    render(<CanonAt start="kael" />);
    await user.click(await screen.findByRole("button", { name: "Bearbeiten" }));
    expect(screen.getByLabelText("Kanon durchsuchen")).toBeDefined();
    expect(
      screen.getByLabelText("Aliasse (durch Komma getrennt)"),
    ).toHaveProperty("value", "der Fährmann");
    await user.type(
      screen.getByLabelText("Status (z. B. tot, verschollen)"),
      "tot",
    );
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    await user.click(await screen.findByRole("button", { name: "Bearbeiten" }));
    await user.click(screen.getByRole("button", { name: "Löschen" }));
    let dialog = await screen.findByRole("dialog", { name: "„Kael“ löschen?" });
    expect(
      within(dialog).getByText(/nur der Eintrag selbst verschwindet/),
    ).toBeDefined();
    await user.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(calls.some((c) => c.method === "DELETE")).toBe(false);
    await user.click(screen.getByRole("button", { name: "Löschen" }));
    dialog = await screen.findByRole("dialog", { name: "„Kael“ löschen?" });
    await user.click(within(dialog).getByRole("button", { name: "Löschen" }));
    expect(
      await screen.findByText("Einen Eintrag links wählen."),
    ).toBeDefined();
    expect(calls.find((c) => c.method === "PATCH")?.body).toMatchObject({
      status: "tot",
    });
    expect(calls.some((c) => c.method === "DELETE")).toBe(true);
  });

  it("shows errors and cancels", async () => {
    fakeApi({
      "GET /api/worlds/salzmark/entries": ok([ENTRY]),
      "PATCH /api/worlds/salzmark/entries/kael": fail(422, "Name fehlt"),
      "GET /api/worlds/salzmark/entries/kael/deletion-preview": ok({
        name: "Kael",
        images: 0,
        markers: 0,
        uses: [],
      }),
      "DELETE /api/worlds/salzmark/entries/kael": fail(404, "weg"),
    });
    const user = userEvent.setup();
    render(<CanonAt start="kael" />);
    await user.click(await screen.findByRole("button", { name: "Bearbeiten" }));
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    expect(await screen.findByText("Name fehlt")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Löschen" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Löschen" }));
    expect(await within(dialog).findByText("weg")).toBeDefined();
    await user.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(
      await screen.findByRole("button", { name: "Bearbeiten" }),
    ).toBeDefined();
  });

  it("gives each entry its own address", async () => {
    fakeApi({
      ...SHELL,
      "GET /api/worlds/salzmark/entries": ok([ENTRY, MIRA]),
    });
    const user = userEvent.setup();
    renderShell("/welt/salzmark/kanon/kael");
    const detail = await screen.findByRole("article");
    expect(within(detail).getByRole("heading", { name: "Kael" })).toBeDefined();
    await user.click(screen.getByRole("button", { name: /Mira/ }));
    expect(screen.getByLabelText("Adresse").textContent).toBe(
      "/welt/salzmark/kanon/mira",
    );
    await user.click(screen.getByRole("button", { name: "← Liste" }));
    expect(screen.getByLabelText("Adresse").textContent).toBe(
      "/welt/salzmark/kanon",
    );
  });

  it("says when an entry from the address is missing", async () => {
    fakeApi({ "GET /api/worlds/salzmark/entries": ok([ENTRY]) });
    render(<CanonAt start="weg" />);
    expect(await screen.findByText("Eintrag nicht gefunden.")).toBeDefined();
  });

  it("says when there are no entries and still creates the first", async () => {
    fakeApi({ "GET /api/worlds/salzmark/entries": ok([]) });
    const user = userEvent.setup();
    render(<Canon world="salzmark" />);
    expect(await screen.findByText("Noch keine Kanon-Einträge.")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Neuer Eintrag" }));
    expect(screen.getByLabelText("Name")).toBeDefined();
  });
});

describe("Import", () => {
  const preview = {
    world: "salzmark",
    introduction: "Einleitung",
    items: [
      {
        id: "kael",
        name: "Kael",
        category: "figur",
        aliases: [],
        body: "",
        conflict: "vorhanden",
      },
      {
        id: "mira",
        name: "Mira",
        category: null,
        aliases: [],
        body: "",
        conflict: null,
      },
    ],
    not_taken_over: [],
  };

  it("previews, adjusts and takes over material", async () => {
    const { calls } = fakeApi({
      "POST /api/worlds/salzmark/import/preview": ok(preview),
      "POST /api/worlds/salzmark/import": ok({
        created: ["mira"],
        overwritten: ["kael"],
        skipped: [],
      }),
    });
    const onImported = vi.fn();
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={onImported} />);
    const file = new File(["# Figuren\n\n## Kael\n"], "welt.md", {
      type: "text/markdown",
    });
    await user.upload(screen.getByLabelText("Datei"), file);
    await waitFor(() => {
      expect(screen.getByLabelText("oder Text einfügen")).toHaveProperty(
        "value",
        "# Figuren\n\n## Kael\n",
      );
    });
    await user.click(screen.getByRole("button", { name: "Vorschau" }));
    expect(await screen.findByText("Vorschau: 2 Einträge")).toBeDefined();
    expect(screen.getByText(/Einleitung wird/)).toBeDefined();
    await user.selectOptions(
      screen.getByLabelText("Kategorie für Mira"),
      "kultur",
    );
    const conflict = screen.getByRole("checkbox");
    await user.click(conflict);
    await user.click(conflict);
    await user.click(conflict);
    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(
      await screen.findByText(/1 neu, 1 überschrieben, 0 übersprungen/),
    ).toBeDefined();
    expect(onImported).toHaveBeenCalled();
    expect(calls.at(-1)?.body).toEqual({
      markdown: "# Figuren\n\n## Kael\n",
      categories: { mira: "kultur" },
      overwrite: ["kael"],
    });
  });

  it("translates a SillyTavern card, shows what was left out and previews it", async () => {
    const { calls } = fakeApi({
      "POST /api/worlds/salzmark/import/sillytavern": ok({
        markdown: "# Figuren\n\n## Mira\n",
        not_taken_over: ["Nicht übernommen (Chat-Zubehör): Szenario."],
      }),
      "POST /api/worlds/salzmark/import/preview": ok(preview),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    const card = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47])],
      "Mira.PNG",
      {
        type: "image/png",
      },
    );
    await user.upload(screen.getByLabelText("Datei"), card);
    expect(await screen.findByText("Vorschau: 2 Einträge")).toBeDefined();
    expect(screen.getByText("Aus „Mira.PNG“ übersetzt.")).toBeDefined();
    expect(
      screen.getByText("Nicht übernommen (Chat-Zubehör): Szenario."),
    ).toBeDefined();
    expect(screen.getByLabelText("oder Text einfügen")).toHaveProperty(
      "value",
      "# Figuren\n\n## Mira\n",
    );
    // The chat import below loads the models on its own (step 11.19).
    const posts = calls.filter((call) => call.method === "POST");
    expect(posts[0]?.body).toEqual({ content: "iVBORw==" });
    expect(posts[1]?.body).toEqual({ markdown: "# Figuren\n\n## Mira\n" });
  });

  it("shows a refused SillyTavern file and keeps the field", async () => {
    fakeApi({
      "POST /api/worlds/salzmark/import/sillytavern": fail(
        422,
        "Keine Figurenkarte und kein Lorebook aus SillyTavern",
      ),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.type(screen.getByLabelText("oder Text einfügen"), "# A");
    await user.upload(
      screen.getByLabelText("Datei"),
      new File(["{}"], "liste.json", { type: "application/json" }),
    );
    expect(await screen.findByText(/Keine Figurenkarte/)).toBeDefined();
    expect(screen.getByLabelText("oder Text einfügen")).toHaveProperty(
      "value",
      "# A",
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("names the file of a translation without notes", async () => {
    fakeApi({
      "POST /api/worlds/salzmark/import/sillytavern": ok({
        markdown: "# Aus SillyTavern\n\n## See\n",
        not_taken_over: [],
      }),
      "POST /api/worlds/salzmark/import/preview": ok(preview),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(
      screen.getByLabelText("Datei"),
      new File(["{}"], "welt.json", { type: "application/json" }),
    );
    expect((await screen.findByRole("status")).textContent).toBe(
      "Aus „welt.json“ übersetzt.",
    );
  });

  it("shows errors of preview and apply", async () => {
    fakeApi({
      "POST /api/worlds/salzmark/import/preview": fail(404, "Welt fehlt"),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.type(screen.getByLabelText("oder Text einfügen"), "# A");
    await user.click(screen.getByRole("button", { name: "Vorschau" }));
    expect(await screen.findByText("Welt fehlt")).toBeDefined();
  });

  it("shows an error when taking over fails", async () => {
    fakeApi({
      "POST /api/worlds/salzmark/import/preview": ok({
        ...preview,
        introduction: "",
      }),
      "POST /api/worlds/salzmark/import": fail(
        422,
        "Eintrag 'Mira' hat keine Kategorie",
      ),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.type(screen.getByLabelText("oder Text einfügen"), "# A");
    await user.click(screen.getByRole("button", { name: "Vorschau" }));
    await user.click(await screen.findByRole("button", { name: "Übernehmen" }));
    expect(await screen.findByText(/keine Kategorie/)).toBeDefined();
  });
});

describe("Stories and chapters", () => {
  it("lists and creates stories", async () => {
    const { calls } = fakeApi({
      "GET /api/worlds/salzmark/stories": ok([STORY]),
      "POST /api/worlds/salzmark/stories": created(STORY),
    });
    const onOpen = vi.fn();
    const user = userEvent.setup();
    render(<Stories world="salzmark" onOpen={onOpen} />);
    expect(await screen.findByText("Roman")).toBeDefined();
    // With stories to choose from the form waits behind the button (step 12.17).
    expect(screen.queryByLabelText("Titel")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Neue Geschichte" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Titel"));
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByLabelText("Titel")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Neue Geschichte" }));
    await user.type(screen.getByLabelText("Titel"), "Neu");
    await user.selectOptions(screen.getByLabelText("Form"), "fragment");
    await user.click(
      screen.getByRole("button", { name: "Geschichte anlegen" }),
    );
    await waitFor(() => {
      expect(onOpen).toHaveBeenCalledWith(STORY);
    });
    expect(calls.at(-1)?.body).toEqual({
      title: "Neu",
      form: "fragment",
      perspective: null,
    });
    await user.type(
      screen.getByLabelText("Erzählperspektive (optional)"),
      " ich ",
    );
    await user.click(
      screen.getByRole("button", { name: "Geschichte anlegen" }),
    );
    await waitFor(() => {
      expect(calls.at(-1)?.body).toMatchObject({ perspective: "ich" });
    });
  });

  it("shows errors when creating a story", async () => {
    fakeApi({
      "GET /api/worlds/salzmark/stories": ok([]),
      "POST /api/worlds/salzmark/stories": fail(409, "Existiert bereits"),
    });
    const user = userEvent.setup();
    render(<Stories world="salzmark" onOpen={vi.fn()} />);
    expect(await screen.findByText("Noch keine Geschichte.")).toBeDefined();
    await user.type(screen.getByLabelText("Titel"), "X");
    await user.click(
      screen.getByRole("button", { name: "Geschichte anlegen" }),
    );
    expect(await screen.findByText("Existiert bereits")).toBeDefined();
  });

  it("adds chapters in the list, switches, saves and completes them (step 5.11)", async () => {
    let chapters = [CHAPTER];
    const { calls } = fakeApi({
      ...SHELL,
      "GET /api/worlds/salzmark/stories/ueberfahrt/chapters": () => ({
        status: 200,
        body: chapters,
      }),
      "PUT /api/worlds/salzmark/stories/ueberfahrt/chapters/2": (body) => {
        const added = {
          ...CHAPTER,
          number: 2,
          title: (body as { title: string }).title,
          text: "",
        };
        chapters = [...chapters, added];
        return { status: 200, body: added };
      },
      "PUT /api/worlds/salzmark/stories/ueberfahrt/chapters/1": ok(CHAPTER),
      "POST /api/worlds/salzmark/stories/ueberfahrt/chapters/1/complete":
        () => {
          chapters = [
            { ...CHAPTER, status: "abgeschlossen" as const },
            ...chapters.slice(1),
          ];
          return { status: 200, body: chapters[0] };
        },
      "POST /api/worlds/salzmark/stories/ueberfahrt/chapters/1/summarize":
        () => ({
          status: 200,
          body: { chapter: chapters[0], story: STORY, failure: null },
        }),
    });
    const user = userEvent.setup();
    renderShell("/welt/salzmark/geschichte/ueberfahrt");
    expect(await screen.findByText("Perspektive: ich")).toBeDefined();
    const list = screen.getByRole("list", { name: "Kapitel" });
    await user.click(
      await within(list).findByRole("button", { name: "+ Kapitel" }),
    );
    await user.type(screen.getByLabelText("Titel des neuen Kapitels"), "Sturm");
    await user.click(screen.getByRole("button", { name: "Kapitel anlegen" }));
    expect(
      await within(list).findByRole("link", { name: "2. Sturm" }),
    ).toBeDefined();
    // The new chapter opens once the list knows it; the address may follow a moment later.
    await waitFor(() => {
      expect(screen.getByLabelText("Adresse").textContent).toBe(
        "/welt/salzmark/geschichte/ueberfahrt/kapitel/2",
      );
    });
    expect(await screen.findByDisplayValue("Sturm")).toBeDefined();
    await user.click(within(list).getByRole("link", { name: "1. Aufbruch" }));
    const title = await screen.findByLabelText("Kapiteltitel");
    await waitFor(() => {
      expect(title).toHaveProperty("value", "Aufbruch");
    });
    expect(screen.getByRole("button", { name: "Speichern" })).toHaveProperty(
      "disabled",
      true,
    );
    await user.type(title, "!");
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    expect(await screen.findByText("Gespeichert.")).toBeDefined();
    expect(
      calls.find((c) => c.method === "PUT" && c.path.endsWith("/1"))?.body,
    ).toEqual({
      title: "Aufbruch!",
      text: "Es war kalt.",
    });
    await user.click(
      screen.getByRole("button", { name: "Kapitel abschließen" }),
    );
    expect(await screen.findByText("Kapitel abgeschlossen")).toBeDefined();
  });

  it("shows chapter errors; short stories have no new chapters", async () => {
    fakeApi({
      ...SHELL,
      "GET /api/worlds/salzmark/stories/ueberfahrt/chapters": ok([CHAPTER]),
      "PUT /api/worlds/salzmark/stories/ueberfahrt/chapters/1": fail(
        500,
        "Speichern fehlgeschlagen",
      ),
      "POST /api/worlds/salzmark/stories/ueberfahrt/chapters/1/complete": fail(
        404,
        "weg",
      ),
      "PUT /api/worlds/salzmark/stories/ueberfahrt/chapters/2": fail(
        422,
        "Titel fehlt",
      ),
    });
    const user = userEvent.setup();
    const { unmount } = renderShell("/welt/salzmark/geschichte/ueberfahrt");
    await user.click(await screen.findByRole("button", { name: "+ Kapitel" }));
    await user.type(screen.getByLabelText("Titel des neuen Kapitels"), "x");
    await user.click(screen.getByRole("button", { name: "Kapitel anlegen" }));
    expect(await screen.findByText("Titel fehlt")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByLabelText("Titel des neuen Kapitels")).toBeNull();
    await user.type(await screen.findByLabelText("Kapiteltitel"), "!");
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    expect(await screen.findByText("Speichern fehlgeschlagen")).toBeDefined();
    // Unsaved own text is saved first; if that fails, the chapter is not completed.
    await user.click(
      screen.getByRole("button", { name: "Kapitel abschließen" }),
    );
    await waitFor(() => {
      expect(screen.getAllByText("Speichern fehlgeschlagen")).toHaveLength(1);
    });
    unmount();
    fakeApi({
      ...SHELL,
      "GET /api/worlds/salzmark/stories": ok([
        { ...STORY, form: "kurzgeschichte", perspective: null },
      ]),
      "GET /api/worlds/salzmark/stories/ueberfahrt/chapters": ok([CHAPTER]),
    });
    renderShell("/welt/salzmark/geschichte/ueberfahrt");
    expect(await screen.findByDisplayValue("Aufbruch")).toBeDefined();
    expect(await screen.findByText("Kurzgeschichte")).toBeDefined();
    expect(screen.queryByRole("button", { name: "+ Kapitel" })).toBeNull();
  });
});

describe("ManuscriptEditor", () => {
  it("shows the text, reports edits and follows new values", async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ManuscriptEditor
        label="Manuskript"
        value="Es war kalt."
        onChange={onChange}
      />,
    );
    const content = await screen.findByLabelText("Manuskript");
    expect(content.textContent).toBe("Es war kalt.");
    rerender(
      <ManuscriptEditor
        label="Manuskript"
        value="Neu <b>kein HTML</b>"
        onChange={onChange}
      />,
    );
    expect(content.textContent).toBe("Neu <b>kein HTML</b>");
    expect(container.querySelector("b")).toBeNull();
    const view = (await import("@codemirror/view")).EditorView.findFromDOM(
      content,
    );
    view?.dispatch({ changes: { from: 0, insert: "A" } });
    expect(onChange).toHaveBeenCalledWith("ANeu <b>kein HTML</b>");
  });

  it("opens at the end of the text and returns there for new text (step 5.9)", async () => {
    const { rerender } = render(
      <ManuscriptEditor
        label="Manuskript"
        value={"Erster Absatz.\n\nLetzter Satz."}
        onChange={vi.fn()}
      />,
    );
    const content = await screen.findByLabelText("Manuskript");
    const view = (await import("@codemirror/view")).EditorView.findFromDOM(
      content,
    );
    expect(view?.state.selection.main.head).toBe(29);
    expect(content.parentElement?.closest(".editor.manuscript")).not.toBeNull();
    rerender(
      <ManuscriptEditor
        label="Manuskript"
        value={"Erster Absatz.\n\nLetzter Satz.\n\nÜbernommen."}
        onChange={vi.fn()}
      />,
    );
    expect(view?.state.selection.main.head).toBe(42);
  });
});

describe("Account", () => {
  it("changes the password", async () => {
    const { calls } = fakeApi({
      "GET /api/auth/sessions": ok([]),
      "POST /api/auth/password": noContent(),
    });
    const user = userEvent.setup();
    render(<Account />);
    await user.type(
      screen.getByLabelText("Bisheriges Passwort"),
      "alt alt alt alt alt",
    );
    await user.type(
      screen.getByLabelText("Neues Passwort"),
      "neu neu neu neu neu",
    );
    await user.type(
      screen.getByLabelText("Neues Passwort wiederholen"),
      "anders",
    );
    await user.click(screen.getByRole("button", { name: "Passwort ändern" }));
    expect(await screen.findByText(/stimmen nicht/)).toBeDefined();
    await user.clear(screen.getByLabelText("Neues Passwort wiederholen"));
    await user.type(
      screen.getByLabelText("Neues Passwort wiederholen"),
      "neu neu neu neu neu",
    );
    await user.click(screen.getByLabelText("Alle anderen Sitzungen beenden"));
    await user.click(screen.getByRole("button", { name: "Passwort ändern" }));
    expect(await screen.findByText("Passwort geändert.")).toBeDefined();
    expect(calls.find((c) => c.path === "/api/auth/password")?.body).toEqual({
      current_password: "alt alt alt alt alt",
      new_password: "neu neu neu neu neu",
      end_other_sessions: false,
    });
  });

  it("reports a wrong current password", async () => {
    fakeApi({
      "GET /api/auth/sessions": ok([]),
      "POST /api/auth/password": fail(403, "Bisheriges Passwort falsch"),
    });
    const user = userEvent.setup();
    render(<Account />);
    await user.type(screen.getByLabelText("Bisheriges Passwort"), "x");
    await user.type(screen.getByLabelText("Neues Passwort"), "y");
    await user.type(screen.getByLabelText("Neues Passwort wiederholen"), "y");
    await user.click(screen.getByRole("button", { name: "Passwort ändern" }));
    expect(await screen.findByText("Bisheriges Passwort falsch")).toBeDefined();
  });

  it("lists and ends sessions", async () => {
    const sessions = [
      {
        id: "a",
        created: "2026-09-26T10:00:00Z",
        last_seen: "2026-09-26T11:00:00Z",
        client: "Handy",
        current: false,
      },
      {
        id: "b",
        created: "2026-09-26T09:00:00Z",
        last_seen: "2026-09-26T12:00:00Z",
        client: "",
        current: true,
      },
    ];
    const { calls } = fakeApi({
      "GET /api/auth/sessions": ok(sessions),
      "DELETE /api/auth/sessions/a": noContent(),
      "DELETE /api/auth/sessions": fail(500, "kaputt"),
    });
    const user = userEvent.setup();
    render(<Account />);
    const list = (await screen.findByText("Handy")).closest("ul");
    expect(list).not.toBeNull();
    expect(
      within(list as HTMLElement).getByText(
        /Unbekanntes Gerät \(diese Sitzung\)/,
      ),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Beenden" }));
    await user.click(
      screen.getByRole("button", { name: "Alle anderen Sitzungen beenden" }),
    );
    expect(await screen.findByText("kaputt")).toBeDefined();
    expect(
      calls.filter((c) => c.method === "DELETE").map((c) => c.path),
    ).toEqual(["/api/auth/sessions/a", "/api/auth/sessions"]);
  });
});

describe("WorldPage", () => {
  it("has an address per area and changes the world (step 5.11)", async () => {
    const { calls } = fakeApi({
      ...SHELL,
      "GET /api/worlds/salzmark/stories": ok([]),
      "GET /api/worlds/salzmark/entries": ok([]),
      "PATCH /api/worlds/salzmark": ok({ ...WORLD, name: "Neue Mark" }),
    });
    const user = userEvent.setup();
    renderShell("/welt/salzmark");
    expect(await screen.findByText("Noch keine Geschichte.")).toBeDefined();
    expect(screen.getByLabelText("Adresse").textContent).toBe(
      "/welt/salzmark/geschichten",
    );
    const areas = screen.getByRole("navigation", { name: "Bereiche der Welt" });
    await user.click(within(areas).getByRole("link", { name: "Kanon" }));
    expect(await screen.findByText("Noch keine Kanon-Einträge.")).toBeDefined();
    await user.click(within(areas).getByRole("link", { name: "Import" }));
    expect(
      screen.getByRole("heading", { name: "Welt-Material importieren" }),
    ).toBeDefined();
    await user.click(within(areas).getByRole("link", { name: "Welt" }));
    expect(screen.getByLabelText("Adresse").textContent).toBe(
      "/welt/salzmark/beschreibung",
    );
    const name = screen.getByLabelText("Name");
    await user.clear(name);
    await user.type(name, "Neue Mark");
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    expect(await screen.findByText("Gespeichert.")).toBeDefined();
    expect(calls.find((c) => c.method === "PATCH")?.body).toEqual({
      name: "Neue Mark",
      description: "Salz",
    });
    expect(
      await screen.findByRole("heading", { name: "Neue Mark" }),
    ).toBeDefined();
  });

  it("shows errors when saving the world; unknown areas lead to the stories", async () => {
    fakeApi({
      ...SHELL,
      "GET /api/worlds/salzmark/stories": ok([]),
      "PATCH /api/worlds/salzmark": fail(422, "Name fehlt"),
    });
    const user = userEvent.setup();
    const { unmount } = renderShell("/welt/salzmark/beschreibung");
    await user.type(
      await screen.findByLabelText("Beschreibung und Grundregeln"),
      "!",
    );
    await user.click(screen.getByRole("button", { name: "Speichern" }));
    expect(await screen.findByText("Name fehlt")).toBeDefined();
    unmount();
    renderShell("/welt/salzmark/irgendwas");
    expect(await screen.findByText("Noch keine Geschichte.")).toBeDefined();
    expect(screen.getByLabelText("Adresse").textContent).toBe(
      "/welt/salzmark/geschichten",
    );
  });
});
