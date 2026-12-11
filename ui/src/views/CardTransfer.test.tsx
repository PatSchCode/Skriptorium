import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  CardTransferAnswer,
  CharacterCard,
  ImportPreview,
  TranslatedMaterial,
  World,
} from "../api";
import { fail, fakeApi, modelList, ok } from "../../fake-api";
import { openManagement } from "../../model-picker";
import { cardParts, looksEnglish, PART_CHARS } from "./cardTransfer";
import { Import } from "./Import";

afterEach(() => {
  vi.unstubAllGlobals();
});

const BASE = "/api/worlds/salzmark";
const GUESTS_PATH = "/api/worlds/fremde-figuren";
const SALZMARK: World = {
  id: "salzmark",
  name: "Die Salzmark",
  description: "",
  maps: [],
  archived: false,
};
const GUESTS: World = {
  ...SALZMARK,
  id: "fremde-figuren",
  name: "Fremde Figuren",
};

const CARD: CharacterCard = {
  name: "Mira",
  aliases: [],
  creator: "",
  traits: [
    { label: "Age", text: "25", section: "Aussehen", labelled: true },
    {
      label: "„She was born with wings …“",
      text: "She was born with wings and she hides them.",
      section: "Weiteres",
      labelled: false,
    },
    {
      label: "Likes",
      text: "Tea and the sea, and her cat.",
      section: "Wesen",
      labelled: true,
    },
  ],
  lore: [
    { name: "Wings", keys: [], text: "The wings are rare." },
    { name: "Harbour", keys: [], text: "The harbour is old." },
  ],
  scenes: [
    { text: "*She spreads her wings for {{user}}.*", image: null },
    { text: "*She is at the harbour with you.*", image: null },
  ],
  dialogs: ["{{user}}: Hello\nMira: Hi, you."],
  images: [],
};

const MATERIAL: TranslatedMaterial = {
  markdown: "",
  not_taken_over: [],
  card: CARD,
};

const PREVIEW: ImportPreview = {
  world: "fremde-figuren",
  introduction: "",
  items: [
    {
      id: "mira",
      name: "Mira",
      category: "figur",
      aliases: [],
      body: "",
      conflict: null,
    },
  ],
  not_taken_over: [],
};

function answer(
  blocks: [string, string][],
  failure: string | null = null,
): CardTransferAnswer {
  return {
    blocks: blocks.map(([label, text]) => ({
      label,
      text: text === "ENTFÄLLT" ? "" : text,
      dropped: text === "ENTFÄLLT",
    })),
    missing: 0,
    input_tokens: 10,
    output_tokens: 10,
    cost_usd: 0.001,
    failure: failure,
  };
}

const MODELS = modelList(["x-ai/grok-4.6", "z/ausweich"], [], {
  kartenuebertragung_ausweich: "z/ausweich",
});

async function upload(user: UserEvent) {
  render(<Import world="salzmark" onImported={vi.fn()} />);
  await user.upload(
    screen.getByLabelText("Datei"),
    new File(["{}"], "mira.json", { type: "application/json" }),
  );
  await screen.findByRole("heading", { name: "Sprache" });
}

type Order = {
  part: { part: string; blocks: { label: string; text: string }[] };
  translate: boolean;
  removed: string[];
  model: string;
  user_word: string;
};

describe("Carrying a card over by AI (step 12.5)", () => {
  it("translates an English card part by part, with the fallback model for a refused part", async () => {
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      "GET /api/models": ok(MODELS),
      [`POST ${BASE}/import/sillytavern/transfer/estimate`]: ok({
        model: "x-ai/grok-4.6",
        estimate: { requests: 3, low_usd: 0.01, high_usd: 0.02 },
      }),
      [`POST ${BASE}/import/sillytavern/transfer`]: (body) => {
        const order = body as Order;
        if (order.part.part === "eigenschaften") {
          return ok(
            answer([
              ["Alter", "25"],
              ["", "Sie wurde mit Flügeln geboren und versteckt sie."],
              ["", "Tee und das Meer und ihre Katze."],
            ]),
          )();
        }
        if (order.part.part === "lorebook") {
          return order.model === "z/ausweich"
            ? ok(
                answer([
                  ["Flügel", "Die Flügel sind selten."],
                  ["", "Der Hafen ist alt."],
                ]),
              )()
            : ok(answer([], "abgelehnt"))();
        }
        return ok(
          answer(
            [],
            order.model === "z/ausweich" ? "nicht_erreichbar" : "ohne_ergebnis",
          ),
        )();
      },
      [`POST ${GUESTS_PATH}/import/sillytavern/figure`]: ok({
        markdown: "# Figuren\n\n## Mira\n",
      }),
      [`POST ${GUESTS_PATH}/import/preview`]: ok(PREVIEW),
    });
    const user = userEvent.setup();
    await upload(user);

    expect(
      screen.getByRole("radio", { name: /Ins Deutsche übertragen/ }),
    ).toHaveProperty("checked", true);
    expect(
      await screen.findByText("3 Anfragen; geschätzt 0,01 $ bis 0,02 $."),
    ).toBeDefined();
    expect(
      screen.getByRole("combobox", { name: "Ausweichmodell bei Ablehnung" }),
    ).toHaveProperty("value", "z/ausweich");
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    expect(await screen.findByText("Vorschau: 1 Einträge")).toBeDefined();

    const sent = calls
      .filter((call) => call.path.endsWith("/transfer"))
      .map((call) => call.body as Order);
    expect(sent.map((order) => [order.part.part, order.model])).toEqual([
      ["eigenschaften", "x-ai/grok-4.6"],
      ["lorebook", "x-ai/grok-4.6"],
      ["lorebook", "z/ausweich"],
      ["dialoge", "x-ai/grok-4.6"],
      ["dialoge", "z/ausweich"],
    ]);
    expect(sent[0]?.part.blocks[1]).toEqual({
      label: "",
      text: "She was born with wings and she hides them.",
    });
    expect(sent[0]?.removed).toEqual([]);
    expect(sent[0]?.user_word).toBe("du");
    const built = calls.find((call) => call.path.endsWith("/figure"))?.body as {
      traits: { label: string; text: string }[];
      lore: { name: string }[];
      dialogs: string[];
    };
    expect(built.traits.map((trait) => trait.label)).toEqual([
      "Alter",
      "„Sie wurde mit Flügeln geboren …“",
      "Likes",
    ]);
    expect(built.lore.map((entry) => entry.name)).toEqual([
      "Flügel",
      "Harbour",
    ]);
    expect(built.dialogs).toEqual(CARD.dialogs);
    expect(screen.getByRole("checkbox", { name: "Alter" })).toBeDefined();
    expect(
      screen.getByText(
        "Wie in der Karte geblieben: Beispieldialoge (Anbieter nicht erreichbar).",
      ),
    ).toBeDefined();
  });

  it("removes dependent passages with English kept and does not ask twice", async () => {
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok({
        ...MATERIAL,
        card: { ...CARD, traits: CARD.traits.slice(0, 2) },
      }),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      "GET /api/models": ok(modelList(["x-ai/grok-4.6"])),
      [`POST ${BASE}/import/sillytavern/transfer/estimate`]: ok({
        model: "x-ai/grok-4.6",
        estimate: { requests: 1, low_usd: null, high_usd: null },
      }),
      [`POST ${BASE}/import/sillytavern/transfer`]: (body) => {
        const order = body as Order;
        const replies: Record<string, CardTransferAnswer> = {
          eigenschaften: answer([["Age", "25"]]),
          lorebook: answer([
            ["Wings", "ENTFÄLLT"],
            ["Harbour", "The harbour is old."],
          ]),
          dialoge: answer([["", "ENTFÄLLT"]]),
          szene: answer([["", "ENTFÄLLT"]]),
        };
        return ok(replies[order.part.part])();
      },
      [`POST ${GUESTS_PATH}/import/sillytavern/figure`]: ok({
        markdown: "# Figuren\n\n## Mira\n",
      }),
      [`POST ${GUESTS_PATH}/import/preview`]: ok(PREVIEW),
    });
    const user = userEvent.setup();
    await upload(user);
    await user.click(screen.getByRole("radio", { name: /Englisch lassen/ }));
    expect(screen.getByText(/Keine KI, keine Kosten\./)).toBeDefined();
    expect(screen.queryByText(/Preis des Modells/)).toBeNull();

    await user.click(
      screen.getByRole("checkbox", { name: "„She was born with wings …“" }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 1 übernehmen" }),
    );
    expect(
      screen.getByRole("radio", { name: /Stellen mit entfernen/ }),
    ).toHaveProperty("checked", true);
    expect(screen.getByText(/sucht trotzdem die KI/)).toBeDefined();
    expect(
      await screen.findByText("1 Anfrage; Preis des Modells unbekannt."),
    ).toBeDefined();
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    expect(await screen.findByText("Vorschau: 1 Einträge")).toBeDefined();

    const sent = calls
      .filter((call) => call.path.endsWith("/transfer"))
      .map((call) => call.body as Order);
    expect(sent.map((order) => order.part.part)).toEqual([
      "eigenschaften",
      "lorebook",
      "dialoge",
      "szene",
    ]);
    expect(sent[0]).toMatchObject({
      translate: false,
      user_word: "du",
      removed: ["She was born with wings and she hides them."],
    });
    const built = calls.find((call) => call.path.endsWith("/figure"))?.body as {
      lore: { name: string }[];
      dialogs: string[];
    };
    expect(built.lore.map((entry) => entry.name)).toEqual(["Harbour"]);
    expect(built.dialogs).toEqual([]);
    expect(
      screen.getByRole("checkbox", { name: "Szene 1 übernehmen" }),
    ).toHaveProperty("checked", false);
    expect(screen.getByText("Entfallen im Lorebook: Wings.")).toBeDefined();
    expect(
      screen.getByText("Entfallen bei den Beispieldialogen: Dialog 1."),
    ).toBeDefined();
    expect(screen.getByText(/keinen Sinn ergeben: Szene 1\./)).toBeDefined();

    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await screen.findByText("Vorschau: 1 Einträge");
    // The scene is no longer chosen; the other parts are kept from the first run.
    expect(
      calls.filter((call) => call.path.endsWith("/transfer")),
    ).toHaveLength(4);
  });

  it("keeps a German card as it is and saves the fallback model", async () => {
    const german: CharacterCard = {
      ...CARD,
      traits: [
        {
          label: "Wesen",
          text: "Sie ist ruhig und sie mag das Meer.",
          section: "Wesen",
          labelled: true,
        },
      ],
      lore: [],
      scenes: [],
      dialogs: [],
    };
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok({ ...MATERIAL, card: german }),
      "GET /api/worlds": ok([SALZMARK]),
      "GET /api/models": ok(modelList(["x-ai/grok-4.6", "z/ausweich"])),
      "PUT /api/models/aufgaben": fail(422, "Speicher voll"),
    });
    const user = userEvent.setup();
    await upload(user);
    expect(
      screen.getByRole("radio", { name: /Englisch lassen/ }),
    ).toHaveProperty("checked", true);
    expect(
      screen.queryByRole("combobox", { name: /Ausweichmodell/ }),
    ).toBeNull();

    await user.click(
      screen.getByRole("radio", { name: /Ins Deutsche übertragen/ }),
    );
    await user.selectOptions(
      await screen.findByRole("combobox", {
        name: "Ausweichmodell bei Ablehnung",
      }),
      "z/ausweich",
    );
    expect(await screen.findByText("Speicher voll")).toBeDefined();
    const put = calls.find((call) => call.path === "/api/models/aufgaben");
    expect(put?.body).toMatchObject({
      tasks: { kartenuebertragung_ausweich: "z/ausweich" },
    });
  });

  it("shows a failed estimate and a failed run", async () => {
    fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      "GET /api/models": ok(modelList(["x-ai/grok-4.6"])),
      [`POST ${BASE}/import/sillytavern/transfer/estimate`]: fail(
        422,
        "Schätzung geht nicht",
      ),
      [`POST ${BASE}/import/sillytavern/transfer`]: fail(
        422,
        "KI-Anbieter nicht eingerichtet",
      ),
    });
    const user = userEvent.setup();
    await upload(user);
    expect(await screen.findByText("Schätzung geht nicht")).toBeDefined();
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    expect(
      await screen.findByText("KI-Anbieter nicht eingerichtet"),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    ).toHaveProperty("disabled", false);
  });
});

describe("Taking a carried over card (step 12.5)", () => {
  it("gives the rule and the story the translated texts", async () => {
    const { calls } = fakeApi({
      [`POST ${BASE}/import/sillytavern`]: ok(MATERIAL),
      "GET /api/worlds": ok([SALZMARK, GUESTS]),
      "GET /api/models": ok(MODELS),
      "PUT /api/models/aufgaben": ok(MODELS),
      [`POST ${BASE}/import/sillytavern/transfer/estimate`]: ok({
        model: "x-ai/grok-4.6",
        estimate: { requests: 4, low_usd: 0.01, high_usd: 0.02 },
      }),
      [`POST ${BASE}/import/sillytavern/transfer`]: (body) => {
        const replies: Record<string, CardTransferAnswer> = {
          eigenschaften: answer([
            ["Alter", "ENTFÄLLT"],
            ["", "Sie hat Flügel."],
          ]),
          lorebook: answer([
            ["Flügel", "ENTFÄLLT"],
            ["Hafen", "Der Hafen ist alt."],
          ]),
          dialoge: answer([["", "{{user}}: Hallo\nMira: Hallo, du."]]),
          szene: answer([["", "*Sie ist mit dir am Hafen.*"]]),
        };
        return ok(replies[(body as Order).part.part])();
      },
      [`POST ${GUESTS_PATH}/import/sillytavern/figure`]: ok({
        markdown: "# Figuren\n\n## Mira\n",
      }),
      [`POST ${GUESTS_PATH}/import/preview`]: ok(PREVIEW),
      [`POST ${GUESTS_PATH}/import`]: ok({
        created: ["mira"],
        overwritten: [],
        skipped: [],
      }),
      [`POST ${BASE}/entries`]: ok({}),
      [`POST ${BASE}/stories`]: ok({ id: "s1", title: "Am Hafen" }),
      [`PUT ${BASE}/stories/s1/chapters/1`]: ok({}),
      [`POST ${BASE}/stories/s1/guests`]: ok({}),
    });
    const user = userEvent.setup();
    await upload(user);
    expect(await openManagement(user)).toBeDefined();
    await user.keyboard("{Escape}");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Ausweichmodell bei Ablehnung" }),
      "",
    );
    const put = calls.find((call) => call.path === "/api/models/aufgaben");
    expect(put?.body).toMatchObject({
      tasks: { kartenuebertragung_ausweich: null },
    });
    await user.click(screen.getByRole("checkbox", { name: "Likes" }));
    await user.click(screen.getByRole("checkbox", { name: "Age" }));
    expect(
      screen.getByText(/2 Eigenschaften abgewählt\. Sie können/),
    ).toBeDefined();
    await user.click(screen.getByRole("radio", { name: /Stellen lassen/ }));
    await user.click(
      screen.getByRole("radio", { name: /Stellen mit entfernen/ }),
    );
    await user.click(screen.getByRole("checkbox", { name: "Age" }));
    await user.click(
      screen.getByRole("checkbox", { name: /Zusätzlich als Weltregel/ }),
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Szene 2 übernehmen" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Weiter zur Vorschau" }),
    );
    await screen.findByText("Vorschau: 1 Einträge");
    expect(screen.getByText("Entfallen in der Figur: Age.")).toBeDefined();
    expect(
      screen.getByRole("checkbox", { name: "„Sie hat Flügel.“" }),
    ).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Übernehmen" }));
    expect(
      await screen.findByText(/Mira ist jetzt in „Fremde Figuren“/),
    ).toBeDefined();
    const entry = calls.find((call) => call.path === `${BASE}/entries`);
    expect(entry?.body).toMatchObject({ body: "Der Hafen ist alt." });
    const chapter = calls.find((call) => call.path.endsWith("/chapters/1"));
    expect(chapter?.body).toMatchObject({
      text: "*Sie ist mit dir am Hafen.*",
    });
  });
});

describe("Parts of a card (step 12.5)", () => {
  it("cuts long parts at their blocks and sends a too long block alone", () => {
    const long = "x".repeat(PART_CHARS - 2);
    const card: CharacterCard = {
      ...CARD,
      lore: [
        { name: "A", keys: [], text: long },
        { name: "B", keys: [], text: "kurz" },
        { name: "C", keys: [], text: "y".repeat(PART_CHARS + 5) },
      ],
    };
    const slots = cardParts(card, {
      traits: [false, false, false],
      lore: true,
      dialogs: false,
      scenes: [false, true],
    });
    expect(slots.map((slot) => [slot.part.part, slot.indices])).toEqual([
      ["lorebook", [0]],
      ["lorebook", [1]],
      ["lorebook", [2]],
      ["szene", [1]],
    ]);
  });

  it("tells English from German", () => {
    expect(looksEnglish(CARD)).toBe(true);
    expect(
      looksEnglish({
        ...CARD,
        traits: [],
        lore: [],
        scenes: [],
        dialogs: ["Sie ist da und er ist nicht da."],
      }),
    ).toBe(false);
  });
});
