import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  CharacterCard,
  ImportPreview,
  TranslatedMaterial,
  World,
} from "../api";
import { fail, fakeApi, ok } from "../../fake-api";
import { Import } from "./Import";

vi.mock("../files", () => ({
  shrinkImage: vi.fn(() => Promise.resolve(new Blob(["klein"]))),
  base64: vi.fn(() => Promise.resolve("S0FSVEU=")),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

const BASE = "/api/worlds/salzmark";

function world(id: string, name: string, archived = false): World {
  return { id, name, description: "", maps: [], archived };
}

const SALZMARK = world("salzmark", "Die Salzmark");
const GUESTS = world("fremde-figuren", "Fremde Figuren");

const CARD: CharacterCard = {
  name: "Mira Ostwind",
  aliases: ["Mira"],
  creator: "jemand",
  traits: [
    { label: "Age", text: "25", section: "Aussehen", labelled: true },
    {
      label: "Personality",
      text: "Misstrauisch, schlagfertig.",
      section: "Wesen",
      labelled: true,
    },
    {
      label: "Job",
      text: "Schmugglerin",
      section: "Geschichte",
      labelled: true,
    },
  ],
  lore: [{ name: "Hafen", keys: ["kai"], text: "Ein Hafen." }],
  scenes: [{ text: "*Mira lehnt an der Wand.*", image: null }],
  dialogs: ["{{user}}: Hallo"],
  images: [{ url: "https://example.org/a.png", kind: "scene" }],
};

const MATERIAL: TranslatedMaterial = {
  markdown: "# Figuren\n\n## Mira Ostwind\n",
  not_taken_over: ["Nicht übernommen (Chat-Zubehör): Szenario."],
  card: CARD,
};

function previewOf(target: string): ImportPreview {
  return {
    world: target,
    introduction: "",
    items: [
      {
        id: "mira-ostwind",
        name: "Mira Ostwind",
        category: "figur",
        aliases: [],
        body: "",
        conflict: null,
      },
    ],
    not_taken_over: [],
  };
}

const PNG = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "Mira.png", {
  type: "image/png",
});

describe("Character card as a figure (step 12.3)", () => {
  it("makes a guest figure with the chosen properties and the portrait", async () => {
    const guests = "/api/worlds/fremde-figuren";
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK]),
      "POST /api/worlds": ok(GUESTS),
      [`POST ${guests}/import/sillytavern/figure`]: ok({
        markdown: "# Figuren\n\n## Mira\n",
      }),
      [`POST ${guests}/import/preview`]: ok(previewOf("fremde-figuren")),
      [`POST ${guests}/import`]: ok({
        created: ["mira-ostwind"],
        overwritten: [],
        skipped: [],
      }),
      [`POST ${guests}/entries/mira-ostwind/images`]: ok({}),
    });
    const onImported = vi.fn();
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={onImported} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    expect(
      await screen.findByRole("heading", {
        name: "Figurenkarte erkannt: Mira Ostwind",
      }),
    ).toBeDefined();
    expect(
      screen.getByText(
        "1 Figur · 1 Lorebook-Eintrag · 1 Einstiegsszene · 1 Beispieldialog",
      ),
    ).toBeDefined();
    expect(screen.getByLabelText("Aliasse")).toHaveProperty("value", "Mira");
    expect(
      screen.getByRole("img", { name: "Porträt von Mira Ostwind" }),
    ).toHaveProperty("src", "data:image/png;base64,S0FSVEU=");
    expect(
      screen.getByRole("button", {
        name: "Vorschau laden (1 Bild von example.org)",
      }),
    ).toBeDefined();

    await user.click(screen.getByRole("checkbox", { name: "Age" }));
    expect(
      screen.getByText(/1 Eigenschaft abgewählt\. Sie kann/),
    ).toBeDefined();
    await user.click(screen.getByRole("radio", { name: /Stellen lassen/ }));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Abschnitt für Job" }),
      "Weiteres",
    );
    await user.clear(screen.getByLabelText("{{user}} wird"));
    await user.type(screen.getByLabelText("{{user}} wird"), "Jona");
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    expect(await screen.findByText("Vorschau: 1 Einträge")).toBeDefined();
    const created = calls.find(
      (call) => call.method === "POST" && call.path === "/api/worlds",
    );
    expect(created?.body).toMatchObject({ name: "Fremde Figuren" });
    const built = calls.find((call) => call.path.endsWith("/figure"));
    expect(built?.body).toEqual({
      name: "Mira Ostwind",
      aliases: ["Mira"],
      traits: [CARD.traits[1], { ...CARD.traits[2], section: "Weiteres" }],
      lore: [{ name: "Hafen", text: "Ein Hafen." }],
      dialogs: ["{{user}}: Hallo"],
      user_word: "Jona",
    });

    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(
      await screen.findByText(
        /Mira Ostwind ist jetzt in „Fremde Figuren“\. .*Gäste aus anderen Welten.* Das Porträt ist dabei\./,
      ),
    ).toBeDefined();
    const image = calls.find((call) => call.path.endsWith("/images"));
    expect(image?.body).toMatchObject({ content: "S0FSVEU=" });
    expect(onImported).toHaveBeenCalled();
  });

  it("puts the figure into a chosen world without lore, dialogs or portrait", async () => {
    const other = world("gegenwart", "Gegenwart");
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok({
        ...MATERIAL,
        card: { ...CARD, creator: "", images: [] },
      }),
      "GET /api/worlds": ok([
        SALZMARK,
        other,
        GUESTS,
        world("alt", "Alt", true),
      ]),
      "POST /api/worlds/gegenwart/import/sillytavern/figure": ok({
        markdown: "# Figuren\n\n## Mira\n",
      }),
      "POST /api/worlds/gegenwart/import/preview": ok(previewOf("gegenwart")),
      "POST /api/worlds/gegenwart/import": ok({
        created: [],
        overwritten: ["mira-ostwind"],
        skipped: [],
      }),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(
      screen.getByLabelText("Datei"),
      new File(["{}"], "mira.json", { type: "application/json" }),
    );
    await screen.findByRole("heading", { name: "Wohin kommt Mira Ostwind?" });
    expect(screen.queryByText("Von")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Porträt" })).toBeNull();
    await user.click(
      screen.getByRole("radio", { name: /Als Figur in eine Welt/ }),
    );
    const select = await screen.findByRole("combobox", { name: "Welt" });
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Die Salzmark", "Gegenwart"]);
    await user.selectOptions(select, "gegenwart");
    await user.click(
      screen.getByRole("checkbox", { name: /Alles in die Figur/ }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: /Als „Sprechproben“/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await screen.findByText("Vorschau: 1 Einträge");
    expect(
      calls.some(
        (call) => call.method === "POST" && call.path === "/api/worlds",
      ),
    ).toBe(false);
    const built = calls.find((call) => call.path.endsWith("/figure"));
    expect(built?.body).toMatchObject({ lore: [], dialogs: [] });
    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(
      await screen.findByText(
        "Mira Ostwind ist jetzt eine Figur in „Gegenwart“.",
      ),
    ).toBeDefined();
  });

  it("reuses the guest collection and reports a missing portrait", async () => {
    const guests = "/api/worlds/fremde-figuren";
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      [`POST ${guests}/import/sillytavern/figure`]: ok({ markdown: "# F\n" }),
      [`POST ${guests}/import/preview`]: ok(previewOf("fremde-figuren")),
      [`POST ${guests}/import`]: ok({
        created: ["mira-ostwind"],
        overwritten: [],
        skipped: [],
      }),
      [`POST ${guests}/entries/mira-ostwind/images`]: fail(413, "Zu groß"),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(
      await screen.findByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await screen.findByText("Vorschau: 1 Einträge");
    expect(
      calls.some(
        (call) => call.method === "POST" && call.path === "/api/worlds",
      ),
    ).toBe(false);
    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(await screen.findByText(/Das Porträt fehlt: Zu groß/)).toBeDefined();
  });

  it("takes a ticked picture of the card along (12.6)", async () => {
    const guests = "/api/worlds/fremde-figuren";
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      "POST /api/import/image": ok({
        content: "QklMRA==",
        media_type: "image/png",
      }),
      [`POST ${guests}/import/sillytavern/figure`]: ok({ markdown: "# F\n" }),
      [`POST ${guests}/import/preview`]: ok(previewOf("fremde-figuren")),
      [`POST ${guests}/import`]: ok({
        created: ["mira-ostwind"],
        overwritten: [],
        skipped: [],
      }),
      [`POST ${guests}/entries/mira-ostwind/images`]: ok({}),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(
      await screen.findByRole("button", {
        name: "Vorschau laden (1 Bild von example.org)",
      }),
    );
    await user.click(
      await screen.findByRole("checkbox", { name: "Szenenbild" }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: /Bild der Karte als/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await screen.findByText("Vorschau: 1 Einträge");
    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(
      await screen.findByText(/1 Bild der Karte ist dabei\./),
    ).toBeDefined();
    expect(calls.filter((call) => call.path.endsWith("/images"))).toHaveLength(
      1,
    );
    expect(
      calls.find((call) => call.path === "/api/import/image")?.body,
    ).toEqual({ url: "https://example.org/a.png" });
  });

  it("says when nothing was taken over and keeps the portrait out when unticked", async () => {
    const guests = "/api/worlds/fremde-figuren";
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      [`POST ${guests}/import/sillytavern/figure`]: ok({ markdown: "# F\n" }),
      [`POST ${guests}/import/preview`]: ok(previewOf("fremde-figuren")),
      [`POST ${guests}/import`]: ok({
        created: [],
        overwritten: [],
        skipped: ["mira-ostwind"],
      }),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(
      await screen.findByRole("checkbox", {
        name: /Bild der Karte als Figurenbild/,
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await user.click(await screen.findByRole("button", { name: "Übernehmen" }));
    expect(await screen.findByText("Figur nicht übernommen.")).toBeDefined();
    expect(calls.some((call) => call.path.endsWith("/images"))).toBe(false);
  });

  it("shows a refused figure and a refused world list", async () => {
    fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": fail(500, "Welten nicht lesbar"),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    expect(await screen.findByText("Welten nicht lesbar")).toBeDefined();
    await user.click(
      screen.getByRole("radio", { name: /Als Figur in eine Welt/ }),
    );
    expect(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    ).toHaveProperty("disabled", true);
  });

  it("offers another world when the open one is the guest collection", async () => {
    const guests = "/api/worlds/fremde-figuren";
    const { calls } = fakeApi({
      [`POST ${guests}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([GUESTS, SALZMARK]),
      [`POST ${BASE}/import/sillytavern/figure`]: ok({ markdown: "# F\n" }),
      [`POST ${BASE}/import/preview`]: ok(previewOf("salzmark")),
    });
    const user = userEvent.setup();
    render(<Import world="fremde-figuren" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(
      await screen.findByRole("radio", { name: /Als Figur in eine Welt/ }),
    );
    expect(screen.getByRole("combobox", { name: "Welt" })).toHaveProperty(
      "value",
      "salzmark",
    );
    await user.click(screen.getByRole("radio", { name: /Als Gast-Figur/ }));
    expect(screen.queryByRole("combobox", { name: "Welt" })).toBeNull();
    await user.click(
      screen.getByRole("radio", { name: /Als Figur in eine Welt/ }),
    );
    await user.clear(screen.getByLabelText("Name"));
    expect(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    ).toHaveProperty("disabled", true);
    await user.type(screen.getByLabelText("Name"), "Mira");
    await user.clear(screen.getByLabelText("Aliasse"));
    await user.type(screen.getByLabelText("Aliasse"), "Ostwind, , Mi");
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await screen.findByText("Vorschau: 1 Einträge");
    const built = calls.find((call) => call.path.endsWith("/figure"));
    expect(built?.path).toBe(`${BASE}/import/sillytavern/figure`);
    expect(built?.body).toMatchObject({
      name: "Mira",
      aliases: ["Ostwind", "Mi"],
    });
  });

  it("refuses a figure the server does not build", async () => {
    fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      "POST /api/worlds/fremde-figuren/import/sillytavern/figure": fail(
        422,
        "Text zu lang",
      ),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(
      await screen.findByRole("button", { name: "Weiter zur Vorschau" }),
    );
    expect(await screen.findByText("Text zu lang")).toBeDefined();
  });

  it("can still take the card as world material, or be left", async () => {
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK]),
      [`POST ${BASE}/import/preview`]: ok(previewOf("salzmark")),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(
      await screen.findByRole("button", {
        name: "Stattdessen als Welt-Material importieren",
      }),
    );
    expect(await screen.findByText("Aus „Mira.png“ übersetzt.")).toBeDefined();
    expect(screen.getByLabelText("oder Text einfügen")).toHaveProperty(
      "value",
      "# Figuren\n\n## Mira Ostwind\n",
    );
    expect(calls.some((call) => call.path.endsWith("/import/preview"))).toBe(
      true,
    );

    await user.upload(screen.getByLabelText("Datei"), PNG);
    await user.click(await screen.findByRole("button", { name: "Abbrechen" }));
    expect(screen.getByLabelText("Datei")).toBeDefined();
    expect(
      screen.queryByRole("heading", { name: /Figurenkarte erkannt/ }),
    ).toBeNull();
  });
});
