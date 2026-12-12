import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CharacterCard, ImportPreview, ImportResult, World } from "../api";
import { fail, fakeApi, ok } from "../../fake-api";
import { Import } from "./Import";

vi.mock("../files", () => ({
  shrinkImage: vi.fn(() => Promise.resolve(new Blob(["klein"]))),
  base64: vi.fn(() => Promise.resolve("S0FSVEU=")),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

function world(id: string, name: string): World {
  return { id, name, description: "", maps: [], archived: false };
}

const SALZMARK = world("salzmark", "Die Salzmark");
const GEGENWART = world("gegenwart", "Gegenwart");
const GUESTS = world("fremde-figuren", "Fremde Figuren");

const CARD: CharacterCard = {
  name: "Mira Ostwind",
  aliases: [],
  creator: "",
  traits: [{ label: "Age", text: "25", section: "Aussehen", labelled: true }],
  lore: [
    { name: "Hafen", keys: ["kai"], text: "Der Hafen gehört {{user}}." },
    { name: "Zoll", keys: [], text: "Der Zoll schläft." },
  ],
  scenes: [
    { text: "*Mira wartet auf {{user}} vor {{user}}'s Tür.*", image: null },
    { text: "*Mira zählt Münzen.*", image: null },
    { text: "*Mira schläft.*", image: null },
  ],
  dialogs: [],
  images: [],
};

const PREVIEW: ImportPreview = {
  world: "x",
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

function story(id: string, title: string) {
  return { id, title };
}

/** The routes of a run in which the figure lands in `figureWorld`. */
function routes(
  card: CharacterCard,
  figureWorld: string,
  result: ImportResult,
  more: Parameters<typeof fakeApi>[0] = {},
) {
  const at = `/api/worlds/${figureWorld}`;
  return {
    "POST /api/worlds/salzmark/import/sillytavern": ok({
      markdown: "",
      not_taken_over: [],
      card,
    }),
    "GET /api/worlds": ok([SALZMARK, GEGENWART, GUESTS]),
    [`POST ${at}/import/sillytavern/figure`]: ok({ markdown: "# F\n" }),
    [`POST ${at}/import/preview`]: ok(PREVIEW),
    [`POST ${at}/import`]: ok(result),
    ...more,
  };
}

const CREATED: ImportResult = {
  created: ["mira-ostwind"],
  overwritten: [],
  skipped: [],
};

async function upload() {
  const user = userEvent.setup();
  render(<Import world="salzmark" onImported={vi.fn()} />);
  await user.upload(
    screen.getByLabelText("Datei"),
    new File(["{}"], "mira.json", { type: "application/json" }),
  );
  await screen.findByRole("heading", { name: /Figurenkarte erkannt/ });
  return user;
}

async function take(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Weiter zur Vorschau" }));
  await user.click(await screen.findByRole("button", { name: "Übernehmen" }));
}

describe("Lorebook as a rule and scenes as stories (step 12.4)", () => {
  it("adds nothing to a world unless asked", async () => {
    const { calls } = fakeApi(routes(CARD, "fremde-figuren", CREATED));
    const user = await upload();
    expect(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    ).toHaveProperty("checked", false);
    expect(
      screen
        .getAllByRole("checkbox", { name: /Szene \d übernehmen/ })
        .map((box) => (box as HTMLInputElement).checked),
    ).toEqual([false, false, false]);
    expect(screen.getByText("ca. 7 Wörter")).toBeDefined();
    await take(user);
    await screen.findByText(/ist jetzt in „Fremde Figuren“/);
    expect(
      calls.some(
        (call) =>
          call.path.endsWith("/entries") || call.path.endsWith("/stories"),
      ),
    ).toBe(false);
  });

  it("makes one rule entry and stories with the guest figure", async () => {
    const { calls } = fakeApi(
      routes(CARD, "fremde-figuren", CREATED, {
        "POST /api/worlds/gegenwart/entries": ok({}),
        "POST /api/worlds/salzmark/stories": (body) => ({
          status: 200,
          body: story(
            (body as { title: string }).title === "Am Kai" ? "am-kai" : "s3",
            (body as { title: string }).title,
          ),
        }),
        "PUT /api/worlds/salzmark/stories/*/chapters/1": ok({}),
        "POST /api/worlds/salzmark/stories/*/guests": ok({}),
      }),
    );
    const user = await upload();
    await user.click(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    );
    expect(screen.getByLabelText("Name des Eintrags")).toHaveProperty(
      "value",
      "Mira Ostwind: Hintergrund",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Welt der Regel" }),
      "gegenwart",
    );
    await user.clear(screen.getByLabelText("Name des Eintrags"));
    await user.type(screen.getByLabelText("Name des Eintrags"), "Hafenrecht");
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 1 übernehmen" }),
    );
    await user.clear(screen.getByLabelText("Titel der Szene 1"));
    await user.type(screen.getByLabelText("Titel der Szene 1"), "Am Kai");
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 3 übernehmen" }),
    );
    await take(user);
    expect(
      await screen.findByText(
        /In „Gegenwart“ neu: „Hafenrecht“\. Geschichten in „Die Salzmark“ mit Mira Ostwind: „Am Kai“, „Mira Ostwind: Szene 3“\./,
      ),
    ).toBeDefined();
    const entry = calls.find((call) => call.path.endsWith("/entries"));
    expect(entry?.body).toEqual({
      name: "Hafenrecht",
      category: "regel",
      aliases: [],
      status: null,
      body: "### Hafen\nDer Hafen gehört du.\n\n### Zoll\nDer Zoll schläft.",
    });
    const stories = calls.filter((call) => call.path.endsWith("/stories"));
    expect(stories.map((call) => call.body)).toEqual([
      { title: "Am Kai", form: "roman", perspective: null },
      { title: "Mira Ostwind: Szene 3", form: "roman", perspective: null },
    ]);
    const chapter = calls.find((call) =>
      call.path.endsWith("/am-kai/chapters/1"),
    );
    expect(chapter?.body).toEqual({
      title: "Am Kai",
      text: "*Mira wartet auf du vor dein Tür.*",
    });
    const guests = calls.filter((call) => call.path.endsWith("/guests"));
    expect(guests.map((call) => call.body)).toEqual([
      { world: "fremde-figuren", entry: "mira-ostwind" },
      { world: "fremde-figuren", entry: "mira-ostwind" },
    ]);
  });

  it("makes single rule entries, reports what failed and needs no guest in the same world", async () => {
    const { calls } = fakeApi(
      routes(
        CARD,
        "salzmark",
        { created: [], overwritten: [], skipped: ["mira-ostwind"] },
        {
          "POST /api/worlds/salzmark/entries": (body) =>
            (body as { name: string }).name === "Zoll"
              ? { status: 409, body: { detail: "Gibt es schon" } }
              : { status: 200, body: {} },
          "POST /api/worlds/salzmark/stories": (body) =>
            (body as { title: string }).title.endsWith("2")
              ? { status: 422, body: { detail: "Titel zu lang" } }
              : { status: 200, body: story("s1", "x") },
          "PUT /api/worlds/salzmark/stories/s1/chapters/1": ok({}),
        },
      ),
    );
    const user = await upload();
    await user.click(
      screen.getByRole("radio", { name: /Als Figur in eine Welt/ }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    );
    await user.click(screen.getByRole("radio", { name: /Einzeln übernehmen/ }));
    expect(screen.queryByLabelText("Name des Eintrags")).toBeNull();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Kategorie" }),
      "kultur",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 1 übernehmen" }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 2 übernehmen" }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 2 übernehmen" }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 2 übernehmen" }),
    );
    await user.click(screen.getByRole("radio", { name: /Zu einem Eintrag/ }));
    await user.click(screen.getByRole("radio", { name: /Einzeln übernehmen/ }));
    await user.click(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    );
    await take(user);
    expect(
      await screen.findByText(
        "Figur nicht übernommen. In „Die Salzmark“ neu: „Hafen“. „Zoll“ fehlt: Gibt es schon Geschichte „Mira Ostwind: Szene 2“: Titel zu lang Geschichten in „Die Salzmark“ mit Mira Ostwind: „Mira Ostwind: Szene 1“.",
      ),
    ).toBeDefined();
    const entries = calls.filter((call) => call.path.endsWith("/entries"));
    expect(entries.map((call) => call.body)).toEqual([
      {
        name: "Hafen",
        category: "kultur",
        aliases: [],
        status: null,
        body: "Der Hafen gehört du.",
      },
      {
        name: "Zoll",
        category: "kultur",
        aliases: [],
        status: null,
        body: "Der Zoll schläft.",
      },
    ]);
    expect(calls.some((call) => call.path.endsWith("/guests"))).toBe(false);
  });

  it("names a single rule after the card's one entry and keeps {{user}} without a word", async () => {
    const one: CharacterCard = {
      ...CARD,
      lore: CARD.lore.slice(0, 1),
      scenes: [],
    };
    const { calls } = fakeApi(
      routes(one, "fremde-figuren", CREATED, {
        "POST /api/worlds/salzmark/entries": ok({}),
      }),
    );
    const user = await upload();
    expect(
      screen.queryByRole("heading", { name: /Einstiegsszenen/ }),
    ).toBeNull();
    await user.clear(screen.getByLabelText("{{user}} wird"));
    await user.click(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    );
    expect(screen.queryByRole("radio", { name: /Einzeln/ })).toBeNull();
    expect(screen.getByLabelText("Name des Eintrags")).toHaveProperty(
      "value",
      "Hafen",
    );
    await take(user);
    await screen.findByText(/In „Die Salzmark“ neu: „Hafen“\./);
    const entry = calls.find((call) => call.path.endsWith("/entries"));
    expect(entry?.body).toMatchObject({ body: "Der Hafen gehört {{user}}." });
  });

  it("adds nothing when the figure did not arrive at all", async () => {
    const { calls } = fakeApi(
      routes(CARD, "fremde-figuren", {
        created: [],
        overwritten: [],
        skipped: [],
      }),
    );
    const user = await upload();
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 1 übernehmen" }),
    );
    await take(user);
    expect(await screen.findByText("Figur nicht übernommen.")).toBeDefined();
    expect(calls.some((call) => call.path.endsWith("/stories"))).toBe(false);
  });

  it("shows a story whose guest is refused", async () => {
    fakeApi(
      routes(CARD, "fremde-figuren", CREATED, {
        "POST /api/worlds/gegenwart/stories": ok(story("s1", "x")),
        "PUT /api/worlds/gegenwart/stories/s1/chapters/1": ok({}),
        "POST /api/worlds/gegenwart/stories/s1/guests": fail(
          422,
          "Welt im Archiv",
        ),
      }),
    );
    const user = await upload();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Welt der Geschichten" }),
      "gegenwart",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 2 übernehmen" }),
    );
    await take(user);
    expect(
      await screen.findByText(
        /Geschichte „Mira Ostwind: Szene 2“: Welt im Archiv/,
      ),
    ).toBeDefined();
  });
});
