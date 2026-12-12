import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  CanonEntry,
  LinkCandidate,
  LinkGroup,
  LinkOverview,
  LinkRating,
  LinkMerged,
  LinkState,
  LinkedEntry,
} from "../api";
import { ENTRY, fail, fakeApi, modelList, noContent, ok } from "../../fake-api";
import { chooseModel, modelButton } from "../../model-picker";
import { CanonLinks } from "./CanonLinks";
import { LinkAlign, aliasesOf, sentences } from "./LinkAlign";
import { LinkBox } from "./LinkBox";

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = "";
});

const COST = {
  requests: 1,
  input_tokens: 100,
  output_tokens: 20,
  cost_usd: 0.004,
  failure: null,
};

function group(changes: Partial<LinkGroup> = {}): LinkGroup {
  return {
    id: "a1b2c3d4",
    name: "Kael",
    category: "figur",
    entries: [
      {
        world: "salzmark",
        world_name: "Die Salzmark",
        entry: "kael",
        name: "Kael",
        category: "figur",
        state: "alt",
        archived: false,
      },
      {
        world: "nebelland",
        world_name: "Nebelland",
        entry: "kael",
        name: "Kael",
        category: "figur",
        state: "neu",
        archived: false,
      },
    ],
    differs: true,
    ...changes,
  };
}

function entry(world: string, changes: Partial<CanonEntry> = {}): CanonEntry {
  return { ...ENTRY, world, ...changes };
}

/** The group with the states given per world, in the order salzmark, nebelland. */
function states(own: LinkState, other: LinkState): LinkGroup {
  const [first, second] = group().entries;
  return group({
    entries: [
      { ...(first as LinkedEntry), state: own },
      { ...(second as LinkedEntry), state: other },
    ],
  });
}

const TILDE: LinkCandidate = {
  name: "Tilde",
  category: "figur",
  group: null,
  entries: [
    {
      world: "salzmark",
      world_name: "Die Salzmark",
      entry: "tilde",
      name: "Tilde",
      aliases: [],
      category: "figur",
    },
    {
      world: "nebelland",
      world_name: "Nebelland",
      entry: "tilde-marr",
      name: "Tilde Marr",
      aliases: ["Tilde"],
      category: "figur",
    },
  ],
};

const OVERVIEW: LinkOverview = {
  groups: [group()],
  candidates: [TILDE],
  differing: 1,
};

const RATING: LinkRating = {
  basis: 1,
  reason: "ausführlicher und widerspruchsfrei",
  notes: ["knapp", "mit Herkunft"],
  cost: COST,
};

const REFS = [
  { world: "salzmark", entry: "kael" },
  { world: "nebelland", entry: "kael" },
];

describe("canon alignment overview (steps 11.20 and 11.22)", () => {
  it("lists what is not the same and takes a change over everywhere", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links": ok(OVERVIEW),
      "POST /api/canon-links/a1b2c3d4/take-over": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CanonLinks onAlign={vi.fn()} />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("Nicht auf gleichem Stand (1)"),
    ).toBeTruthy();
    expect(
      screen.getByText("neu in Nebelland · alt in Die Salzmark"),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Überall übernehmen" }),
    );
    await waitFor(() => {
      expect(calls).toContainEqual(
        expect.objectContaining({
          path: "/api/canon-links/a1b2c3d4/take-over",
          body: { source: { world: "nebelland", entry: "kael" } },
        }),
      );
    });
    await user.click(screen.getByText(/Alle verknüpften Einträge \(1\)/));
    expect(
      screen.getByRole("link", { name: "Kael" }).getAttribute("href"),
    ).toBe("/abgleich/a1b2c3d4");
    expect(screen.getByText("nicht gleich")).toBeTruthy();
  });

  it("links a double and marks one as not the same", async () => {
    const onAlign = vi.fn();
    const { calls } = fakeApi({
      "GET /api/canon-links": ok(OVERVIEW),
      "POST /api/canon-links": ok(group({ id: "neu12345" })),
      "POST /api/canon-links/apart": noContent(),
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CanonLinks onAlign={onAlign} />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByText("Gleiche Namen in mehreren Welten (1)"),
    );
    expect(screen.getByText("(Alias „Tilde“)")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Verknüpfen …" }));
    await waitFor(() => {
      expect(onAlign).toHaveBeenCalledWith("neu12345");
    });
    expect(calls).toContainEqual(
      expect.objectContaining({
        method: "POST",
        path: "/api/canon-links",
        body: {
          entries: [
            { world: "salzmark", entry: "tilde" },
            { world: "nebelland", entry: "tilde-marr" },
          ],
        },
      }),
    );
    await user.click(screen.getByRole("button", { name: "Nicht dasselbe" }));
    await waitFor(() => {
      expect(calls.some((call) => call.path === "/api/canon-links/apart")).toBe(
        true,
      );
    });
  });

  it("opens the versions where no single change can be taken over", async () => {
    const onAlign = vi.fn();
    const different = states("verschieden", "verschieden");
    const open = {
      ...states("offen", "fehlt"),
      id: "b2c3d4e5",
      name: "Mira",
    };
    fakeApi({
      "GET /api/canon-links": ok({
        groups: [different, open],
        candidates: [],
        differing: 2,
      }),
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CanonLinks onAlign={onAlign} />
      </MemoryRouter>,
    );
    expect(
      await screen.findByText(
        "verschieden geändert in Die Salzmark und Nebelland",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "noch nicht angeglichen in Die Salzmark · fehlt in Nebelland",
      ),
    ).toBeTruthy();
    expect(screen.getByText("Keine gefunden.")).toBeTruthy();
    await user.click(
      screen.getAllByRole("button", { name: "Ansehen …" })[1] as HTMLElement,
    );
    expect(onAlign).toHaveBeenCalledWith("b2c3d4e5");
  });
});

describe("aligning a group", () => {
  function routes(extra: Record<string, () => { status: number }> = {}) {
    return fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      "GET /api/canon-links/a1b2c3d4": ok(group()),
      "GET /api/worlds/salzmark/entries/kael": ok(
        entry("salzmark", { body: "Kurz." }),
      ),
      "GET /api/worlds/nebelland/entries/kael": ok(
        entry("nebelland", {
          body: "Fährmann aus dem Nebel.",
          aliases: ["der Graue"],
        }),
      ),
      "POST /api/canon-links/a1b2c3d4/rate": ok(RATING),
      "POST /api/canon-links/a1b2c3d4/estimate": ok({
        model: "x-ai/grok-4.7",
        estimate: { input_tokens: 900, usd: 0.012 },
      }),
      ...extra,
    });
  }

  it("rates only on request and preselects the better version", async () => {
    const { calls } = routes();
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);

    await screen.findByText("23 Zeichen");
    expect(calls.some((call) => call.path.endsWith("/rate"))).toBe(false);
    await rateNow(user);
    expect(await screen.findByText("Vorschlag der KI: Nebelland")).toBeTruthy();
    expect(screen.getByText(/ausführlicher und widerspruchsfrei/)).toBeTruthy();
    expect(screen.getByText("mit Herkunft")).toBeTruthy();
    expect(
      screen
        .getByRole("radio", { name: "Nebelland ★" })
        .getAttribute("aria-checked"),
    ).toBe("true");
    const rate = calls.find((call) => call.path.endsWith("/rate"));
    expect(rate?.body).toEqual({ entries: REFS, model: "x-ai/grok-4.7" });
    expect(await screen.findByText(/ca\./)).toBeTruthy();
  });

  it("asks for a new rating when the choice changes", async () => {
    const { calls } = routes();
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");

    await user.click(screen.getByRole("checkbox", { name: "Die Salzmark" }));
    expect(screen.getByText(/Mindestens zwei Einträge/)).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Die Salzmark" }));
    // The same entries again: the earlier rating still holds.
    expect(screen.getByText("Vorschlag der KI: Nebelland")).toBeTruthy();
    expect(calls.filter((call) => call.path.endsWith("/rate"))).toHaveLength(1);
  });

  it("takes the basis over without a request and saves", async () => {
    const { calls } = routes({
      "PUT /api/canon-links/a1b2c3d4": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");
    await screen.findByText("23 Zeichen");

    await user.click(
      screen.getByRole("radio", { name: /Fassung der Grundlage übernehmen/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Vorschau erstellen" }),
    );
    const preview = screen.getByRole("region", { name: "Vorschau" });
    expect(
      within(preview).getByLabelText<HTMLTextAreaElement>("Text").value,
    ).toBe("Fährmann aus dem Nebel.");
    expect(
      within(preview).getByLabelText<HTMLInputElement>(/Aliasse/).value,
    ).toBe("der Graue, der Fährmann");
    await user.click(
      within(preview).getByRole("button", { name: "Speichern" }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Gespeichert in: Die Salzmark, Nebelland/),
      ).toBeTruthy();
    });
    const put = calls.find((call) => call.method === "PUT");
    expect(put?.body).toEqual({
      entries: REFS,
      name: "Kael",
      aliases: ["der Graue", "der Fährmann"],
      category: "figur",
      body: "Fährmann aus dem Nebel.",
    });
    expect(calls.some((call) => call.path.endsWith("/merge"))).toBe(false);
  });

  it("merges with the AI and shows contradictions", async () => {
    const merged: LinkMerged = {
      name: "Kael",
      aliases: ["der Graue"],
      category: "figur",
      body: "Fährmann aus dem Nebel, wortkarg.",
      contradictions: ["Herkunft: Salzmark sagt Küste, Nebelland sagt Moor"],
      conflicts: [],
      cost: COST,
    };
    const { calls } = routes({
      "POST /api/canon-links/a1b2c3d4/merge": ok(merged),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");

    await user.click(
      screen.getByRole("button", { name: "Vorschau erstellen" }),
    );
    const preview = await screen.findByRole("region", { name: "Vorschau" });
    expect(within(preview).getByText(/Herkunft: Salzmark/)).toBeTruthy();
    const merge = calls.find((call) => call.path.endsWith("/merge"));
    expect(merge?.body).toEqual({
      entries: REFS,
      basis: 1,
      model: "x-ai/grok-4.7",
    });
    await user.click(
      within(preview).getByRole("button", { name: "Verwerfen" }),
    );
    expect(screen.queryByRole("region", { name: "Vorschau" })).toBeNull();
  });

  it("lets the author choose per contradiction before saving (step 11.30)", async () => {
    const merged: LinkMerged = {
      name: "Kael",
      aliases: [],
      category: "figur",
      body: "Fährmann aus dem Nebel. Er kommt aus dem Moor. Er schweigt.",
      contradictions: [],
      conflicts: [
        {
          topic: "Herkunft",
          taken: "Er kommt aus dem Moor.",
          versions: [
            { index: 0, text: "Er kommt von der Küste." },
            { index: 1, text: "Er kommt aus dem Moor." },
          ],
        },
      ],
      cost: COST,
    };
    const { calls } = routes({
      "POST /api/canon-links/a1b2c3d4/merge": ok(merged),
      "PUT /api/canon-links/a1b2c3d4": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");
    await user.click(
      screen.getByRole("button", { name: "Vorschau erstellen" }),
    );
    const preview = await screen.findByRole("region", { name: "Vorschau" });
    const choices = within(preview).getByRole("group", { name: /Herkunft/ });
    expect(within(choices).getByText("Vorschlag der KI")).toBeTruthy();
    expect(
      within(choices).getByRole<HTMLInputElement>("radio", {
        name: /Nebelland/,
      }).checked,
    ).toBe(true);
    expect(
      within(preview).getByText("1 Widerspruch · 0 von dir entschieden"),
    ).toBeTruthy();

    await user.click(
      within(choices).getByRole("radio", { name: /Die Salzmark/ }),
    );
    const text = within(preview).getByLabelText<HTMLTextAreaElement>("Text");
    expect(text.value).toBe(
      "Fährmann aus dem Nebel. Er kommt von der Küste. Er schweigt.",
    );
    expect(within(choices).getByText("deine Wahl")).toBeTruthy();

    await user.click(within(choices).getByRole("radio", { name: /Weglassen/ }));
    expect(text.value).toBe("Fährmann aus dem Nebel. Er schweigt.");
    await user.type(
      within(choices).getByRole("textbox", {
        name: "Eigener Text zu Herkunft",
      }),
      "Niemand weiß es.",
    );
    expect(text.value).toBe(
      "Fährmann aus dem Nebel. Niemand weiß es. Er schweigt.",
    );

    await user.click(
      within(preview).getByRole("button", {
        name: "Alle auf Vorschlag der KI zurück",
      }),
    );
    expect(text.value).toBe(merged.body);
    await user.click(
      within(choices).getByRole("radio", { name: /Die Salzmark/ }),
    );
    await user.click(
      within(preview).getByRole("button", { name: "Speichern" }),
    );
    await waitFor(() => {
      expect(calls.some((call) => call.method === "PUT")).toBe(true);
    });
    const put = calls.find((call) => call.method === "PUT");
    expect((put?.body as { body: string }).body).toBe(
      "Fährmann aus dem Nebel. Er kommt von der Küste. Er schweigt.",
    );
  });

  it("goes back when the last but one entry leaves the group", async () => {
    const onBack = vi.fn();
    routes({
      "POST /api/canon-links/a1b2c3d4/unlink": ok({ group: null }),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={onBack} />);
    await screen.findByText("23 Zeichen");
    await user.click(
      screen.getAllByRole("button", {
        name: "Aus Gruppe lösen",
      })[0] as HTMLElement,
    );
    await waitFor(() => {
      expect(onBack).toHaveBeenCalled();
    });
  });
});

describe("versions of a group (step 11.22)", () => {
  it("shows the differing sentences and makes one version count everywhere", async () => {
    const { calls } = fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      "GET /api/canon-links/a1b2c3d4": ok(group()),
      "GET /api/worlds/salzmark/entries/kael": ok(
        entry("salzmark", { body: "Fährmann. Kommt von der Küste." }),
      ),
      "GET /api/worlds/nebelland/entries/kael": ok(
        entry("nebelland", { body: "Fährmann. Kommt aus dem Moor." }),
      ),
      "POST /api/canon-links/a1b2c3d4/estimate": fail(503, "kein Anbieter"),
      "POST /api/canon-links/a1b2c3d4/take-over": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);

    const diff = await screen.findByLabelText("Unterschied");
    expect(within(diff).getByText("Kommt von der Küste.")).toBeTruthy();
    expect(within(diff).getByText("Kommt aus dem Moor.")).toBeTruthy();
    expect(within(diff).queryByText("Fährmann.")).toBeNull();

    await user.click(
      screen.getAllByRole("button", { name: "Überall" })[1] as HTMLElement,
    );
    expect(
      await screen.findByText("Die Fassung aus Nebelland gilt jetzt überall."),
    ).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      source: { world: "nebelland", entry: "kael" },
    });
    expect(screen.queryByRole("button", { name: "Überall" })).toBeNull();
  });

  it("shows no difference when one version holds nothing of its own", async () => {
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      "GET /api/canon-links/a1b2c3d4": ok(group()),
      "GET /api/worlds/salzmark/entries/kael": ok(
        entry("salzmark", { body: "Fährmann." }),
      ),
      "GET /api/worlds/nebelland/entries/kael": ok(
        entry("nebelland", { body: "Fährmann.\n\nWortkarg!" }),
      ),
      "POST /api/canon-links/a1b2c3d4/estimate": fail(503, "kein Anbieter"),
    });
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    const diff = await screen.findByLabelText("Unterschied");
    expect(within(diff).getByText("nichts Eigenes")).toBeTruthy();
    expect(within(diff).getByText("Wortkarg!")).toBeTruthy();
  });

  it("splits sentences at end marks and blank lines", () => {
    expect(sentences("Eins. Zwei? Drei!\n\nVier … Fünf")).toEqual([
      "Eins.",
      "Zwei?",
      "Drei!",
      "Vier …",
      "Fünf",
    ]);
  });
});

describe("aligning a group: other ways and failures", () => {
  function routes(extra: Record<string, () => { status: number }> = {}) {
    return fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7", "openai/gpt-5"])),
      "GET /api/canon-links/a1b2c3d4": ok(
        group({
          entries: [
            ...group().entries,
            {
              world: "kuestenreich",
              world_name: "Küstenreich",
              entry: "kael",
              name: "Kael",
              category: "figur",
              state: "fehlt",
              archived: false,
            },
          ],
        }),
      ),
      "GET /api/worlds/*/entries/kael": ok(entry("salzmark")),
      "POST /api/canon-links/a1b2c3d4/estimate": fail(503, "kein Anbieter"),
      ...extra,
    });
  }

  it("reports a failed rating and lets the author rate again", async () => {
    let round = 0;
    const { calls } = routes({
      "POST /api/canon-links/a1b2c3d4/rate": () => {
        round += 1;
        return round === 1
          ? {
              status: 200,
              body: { ...RATING, cost: { ...COST, failure: "abgelehnt" } },
            }
          : round === 2
            ? { status: 502, body: { detail: "Anbieter nicht erreichbar" } }
            : {
                status: 200,
                body: {
                  basis: null,
                  reason: "",
                  notes: ["", ""],
                  cost: { ...COST, cost_usd: null },
                },
              };
      },
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);

    expect(
      await screen.findByText(/Bewertung fehlgeschlagen \(abgelehnt\)/),
    ).toBeTruthy();
    expect(
      screen.getByRole("checkbox", {
        name: "Küstenreich",
      }),
    ).toHaveProperty("disabled", true);
    expect(screen.getByText("fehlt")).toBeTruthy();
    await user.click(
      screen.getByRole("button", {
        name: "Bessere Fassung vorschlagen lassen",
      }),
    );
    expect(await screen.findByText("Anbieter nicht erreichbar")).toBeTruthy();

    // Another basis by hand, then a rating that proposes none.
    await user.click(screen.getByRole("radio", { name: "Nebelland" }));
    expect(
      screen
        .getByRole("radio", { name: "Nebelland" })
        .getAttribute("aria-checked"),
    ).toBe("true");
    await user.click(
      screen.getByRole("button", {
        name: "Bessere Fassung vorschlagen lassen",
      }),
    );
    expect(await screen.findByText("Vorschlag der KI: keiner")).toBeTruthy();
    expect(
      screen
        .getByRole("radio", { name: "Nebelland" })
        .getAttribute("aria-checked"),
    ).toBe("true");
    expect(calls.filter((call) => call.path.endsWith("/rate"))).toHaveLength(3);
  });

  it("rates the new choice after the choice changed", async () => {
    routes({
      "POST /api/canon-links/a1b2c3d4/rate": ok(RATING),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");
    await user.click(screen.getByRole("checkbox", { name: "Die Salzmark" }));
    expect(
      screen.getByText(/Auswahl hat sich seit der Bewertung/),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", {
        name: "Neu bewerten",
      }),
    ).toHaveProperty("disabled", true);
  });

  it("reports failed and empty merges and a failed save", async () => {
    let round = 0;
    routes({
      "POST /api/canon-links/a1b2c3d4/rate": ok(RATING),
      "POST /api/canon-links/a1b2c3d4/merge": () => {
        round += 1;
        const merged = {
          name: "Kael",
          aliases: [],
          category: null,
          body: "Neu.",
          contradictions: [],
          conflicts: [],
          cost: COST,
        };
        if (round === 1) {
          return {
            status: 200,
            body: {
              ...merged,
              cost: { ...COST, failure: "zu_viele_anfragen" },
            },
          };
        }
        if (round === 2) {
          return { status: 200, body: { ...merged, name: "" } };
        }
        if (round === 3) {
          return {
            status: 413,
            body: { detail: "Die Fassungen passen nicht in eine Anfrage" },
          };
        }
        return { status: 200, body: merged };
      },
      "PUT /api/canon-links/a1b2c3d4": fail(
        409,
        "Eintrag wurde inzwischen geändert",
      ),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");
    const create = () =>
      screen.getByRole("button", { name: "Vorschau erstellen" });

    await user.click(create());
    expect(
      await screen.findByText(/Zusammenführen fehlgeschlagen/),
    ).toBeTruthy();
    await user.click(create());
    expect(await screen.findByText(/keinen Eintrag geliefert/)).toBeTruthy();
    await user.click(create());
    expect(
      await screen.findByText(/passen nicht in eine Anfrage/),
    ).toBeTruthy();
    await user.click(create());
    const preview = await screen.findByRole("region", { name: "Vorschau" });
    await user.clear(within(preview).getByLabelText("Name"));
    await user.type(within(preview).getByLabelText("Name"), "Kael der Graue");
    await user.type(within(preview).getByLabelText(/Aliasse/), "Fährmann, ");
    await user.selectOptions(
      within(preview).getByLabelText("Kategorie"),
      "ort",
    );
    await user.type(within(preview).getByLabelText("Text"), " Mehr.");
    await user.click(
      within(preview).getByRole("button", { name: "Speichern" }),
    );
    expect(
      await screen.findByText("Eintrag wurde inzwischen geändert"),
    ).toBeTruthy();
  });

  it("keeps a difference, leaves the group and manages models", async () => {
    const { calls } = routes({
      "POST /api/canon-links/a1b2c3d4/rate": ok(RATING),
      "POST /api/canon-links/a1b2c3d4/keep": ok(group({ differs: false })),
      "POST /api/canon-links/a1b2c3d4/unlink": () => ({
        status: 200,
        body: { group: group() },
      }),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");

    await user.click(
      screen.getAllByRole("button", {
        name: "Bewusst anders lassen",
      })[1] as HTMLElement,
    );
    await waitFor(() => {
      expect(lastChange(calls)?.body).toEqual({
        world: "nebelland",
        entry: "kael",
      });
    });
    expect(
      await screen.findByText("Nebelland bleibt bewusst anders."),
    ).toBeTruthy();
    await user.click(
      screen.getAllByRole("button", {
        name: "Aus Gruppe lösen",
      })[2] as HTMLElement,
    );
    await waitFor(() => {
      expect(screen.queryByText("Küstenreich")).toBeNull();
    });

    await user.click(
      screen.getByRole("radio", { name: /Fassung der Grundlage/ }),
    );
    expect(screen.queryByText(/ca\./)).toBeNull();
    await user.click(screen.getByRole("radio", { name: /Die KI führt/ }));
    await chooseModel(user, "openai/gpt-5");
    await modelButton("openai/gpt-5");
  });

  it("reports a group that cannot be loaded", async () => {
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      "GET /api/canon-links/weg": fail(404, "Gruppe nicht gefunden"),
    });
    render(<LinkAlign groupId="weg" onBack={vi.fn()} />);
    expect(await screen.findByText("Gruppe nicht gefunden")).toBeTruthy();
  });

  it("reports an entry that cannot be loaded and a keep that fails", async () => {
    routes({
      "GET /api/worlds/nebelland/entries/kael": fail(404, "Eintrag fehlt"),
      "POST /api/canon-links/a1b2c3d4/rate": ok(RATING),
      "POST /api/canon-links/a1b2c3d4/keep": fail(409, "Nicht in der Gruppe"),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    expect(await screen.findByText("Eintrag fehlt")).toBeTruthy();
    await rateNow(user);
    await screen.findByText("Vorschlag der KI: Nebelland");
    await user.click(
      screen.getByRole("radio", { name: /Fassung der Grundlage/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Vorschau erstellen" }),
    );
    expect(await screen.findByText(/noch nicht geladen/)).toBeTruthy();
    await user.click(
      screen.getAllByRole("button", {
        name: "Bewusst anders lassen",
      })[0] as HTMLElement,
    );
    expect(await screen.findByText("Nicht in der Gruppe")).toBeTruthy();
  });
});

describe("box on the entry page (step 11.22)", () => {
  it("takes a newer state over from another world", async () => {
    const onChanged = vi.fn();
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: group() }),
      "POST /api/canon-links/a1b2c3d4/take-over": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} onChanged={onChanged} />);
    const box = await screen.findByRole("region", {
      name: "In anderen Welten",
    });
    expect(within(box).getByText("Nebelland")).toBeTruthy();
    expect(within(box).getByText("neuer Stand")).toBeTruthy();
    await user.click(
      within(box).getByRole("button", { name: "Von dort übernehmen" }),
    );
    expect(await screen.findByText("Von Nebelland übernommen.")).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      source: { world: "nebelland", entry: "kael" },
      targets: [{ world: "salzmark", entry: "kael" }],
    });
    expect(onChanged).toHaveBeenCalled();
  });

  it("keeps this entry different on purpose", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: group() }),
      "POST /api/canon-links/a1b2c3d4/keep": ok(states("eigen", "neu")),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    await user.click(
      await screen.findByRole("button", { name: "Hier bewusst anders lassen" }),
    );
    expect(await screen.findByText("Bleibt hier bewusst anders.")).toBeTruthy();
    expect(lastChange(calls)?.path).toBe("/api/canon-links/a1b2c3d4/keep");
  });

  it("passes a change of this entry on, one world or all", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({
        group: states("neu", "alt"),
      }),
      "POST /api/canon-links/a1b2c3d4/take-over": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    expect(await screen.findByText("alter Stand")).toBeTruthy();
    expect(screen.getByText(/Keine KI,\s+keine Kosten/)).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Änderung übernehmen" }),
    );
    expect(await screen.findByText("Übernommen in Nebelland.")).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      source: { world: "salzmark", entry: "kael" },
      targets: [{ world: "nebelland", entry: "kael" }],
    });
    await user.click(
      screen.getByRole("button", { name: "In alle übernehmen" }),
    );
    expect(await screen.findByText("In alle übernommen.")).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      source: { world: "salzmark", entry: "kael" },
    });
  });

  it("offers the difference and this version everywhere when both changed", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({
        group: states("verschieden", "verschieden"),
      }),
      "POST /api/canon-links/a1b2c3d4/take-over": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    expect(await screen.findByText(/Auch hier wurde/)).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Diese Fassung überall" }),
    );
    expect(
      await screen.findByText("Diese Fassung gilt jetzt überall."),
    ).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      source: { world: "salzmark", entry: "kael" },
    });
    await user.click(
      screen.getByRole("button", { name: "Unterschied ansehen" }),
    );
    expect(window.location.hash).toBe("#/abgleich/a1b2c3d4");
  });

  it("shows an open group and one kept different elsewhere", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({
        group: states("offen", "eigen"),
      }),
      "POST /api/canon-links/a1b2c3d4/take-over": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    expect(await screen.findByText("bewusst anders")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Diesen Stand übernehmen" }),
    );
    expect(
      await screen.findByText("Nebelland wieder angeglichen."),
    ).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      source: { world: "salzmark", entry: "kael" },
      targets: [{ world: "nebelland", entry: "kael" }],
    });
  });

  it("notes versions that were never brought in line", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({
        group: states("offen", "offen"),
      }),
    });
    render(<LinkBox entry={entry("salzmark")} />);
    expect(
      await screen.findByText("Die Fassungen unterscheiden sich."),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Unterschied ansehen" }),
    ).toBeTruthy();
  });

  it("notes an entry kept different here", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({
        group: states("eigen", "verschieden"),
      }),
    });
    render(<LinkBox entry={entry("salzmark")} />);
    expect(
      await screen.findByText(/Dieser Eintrag bleibt hier bewusst anders/),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Hier bewusst anders lassen" }),
    ).toBeNull();
  });
});

describe("copying into other worlds (step 11.22, ADR-132)", () => {
  const TARGETS = [
    {
      world: "glimmergrund",
      world_name: "Glimmergrund",
      state: "ersetzt",
      entry: "oren",
      name: "Oren",
    },
    {
      world: "kuestenreich",
      world_name: "Küstenreich",
      state: "neu",
      entry: null,
      name: null,
    },
    {
      world: "moor",
      world_name: "Moor",
      state: "andere_gruppe",
      entry: "kael",
      name: "Kael",
    },
    {
      world: "nebelland",
      world_name: "Nebelland",
      state: "verknuepft",
      entry: "kael",
      name: "Kael",
    },
  ];

  it("copies into the chosen worlds with the images", async () => {
    let copied = false;
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": () => ({
        status: 200,
        body: { group: copied ? states("gleich", "gleich") : null },
      }),
      "GET /api/canon-links/copy/salzmark/kael": ok({ targets: TARGETS }),
      "POST /api/canon-links/copy": () => {
        copied = true;
        return { status: 200, body: group() };
      },
    });
    const user = userEvent.setup();
    render(
      <LinkBox
        entry={entry("salzmark", { images: ["bild-1.png", "bild-2.png"] })}
      />,
    );
    expect(
      await screen.findByText("Noch in keiner anderen Welt."),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "In andere Welten kopieren …" }),
    );
    const dialog = await screen.findByRole("group", {
      name: "In andere Welten kopieren",
    });
    expect(
      await within(dialog).findByText(/dort gibt es schon „Oren“/),
    ).toBeTruthy();
    expect(
      within(dialog).getByText(/noch nicht – wird neu angelegt/),
    ).toBeTruthy();
    expect(within(dialog).getByText(/schon verknüpft/)).toBeTruthy();
    expect(
      within(dialog).getByRole("checkbox", { name: /Moor/ }),
    ).toHaveProperty("disabled", true);
    const copy = () =>
      within(dialog).getByRole("button", { name: /Welt(en)? kopieren$/ });
    expect(copy()).toHaveProperty("disabled", true);
    await user.click(
      within(dialog).getByRole("checkbox", { name: /Glimmergrund/ }),
    );
    expect(copy().textContent).toBe("In 1 Welt kopieren");
    await user.click(
      within(dialog).getByRole("checkbox", { name: /Küstenreich/ }),
    );
    await user.click(
      within(dialog).getByRole("checkbox", { name: /Küstenreich/ }),
    );
    await user.click(
      within(dialog).getByRole("checkbox", { name: /Küstenreich/ }),
    );
    expect(within(dialog).getByText(/2 Bilder/)).toBeTruthy();
    await user.click(copy());

    expect(
      await screen.findByText("Kopiert nach Glimmergrund, Küstenreich."),
    ).toBeTruthy();
    expect(
      calls.find((call) => call.path === "/api/canon-links/copy")?.body,
    ).toEqual({
      world: "salzmark",
      entry: "kael",
      worlds: ["glimmergrund", "kuestenreich"],
      images: true,
    });
    expect(
      await screen.findByRole("button", {
        name: "In weitere Welten kopieren …",
      }),
    ).toBeTruthy();
  });

  it("copies without images, reports a failure and cancels", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: null }),
      "GET /api/canon-links/copy/salzmark/kael": ok({ targets: TARGETS }),
      "POST /api/canon-links/copy": fail(422, "Schon in einer anderen Gruppe"),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark", { images: ["bild-1.png"] })} />);
    await user.click(
      await screen.findByRole("button", {
        name: "In andere Welten kopieren …",
      }),
    );
    expect(await screen.findByText(/1 Bild,/)).toBeTruthy();
    await user.click(
      screen.getByRole("checkbox", { name: /Bilder mitkopieren/ }),
    );
    await user.click(screen.getByRole("checkbox", { name: /Glimmergrund/ }));
    await user.click(
      screen.getByRole("button", { name: "In 1 Welt kopieren" }),
    );
    expect(
      await screen.findByText("Schon in einer anderen Gruppe"),
    ).toBeTruthy();
    expect(lastChange(calls)?.body).toHaveProperty("images", false);
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("says when there is no other world", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: null }),
      "GET /api/canon-links/copy/salzmark/kael": ok({ targets: [] }),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    await user.click(
      await screen.findByRole("button", {
        name: "In andere Welten kopieren …",
      }),
    );
    expect(
      await screen.findByText("Es gibt keine andere offene Welt."),
    ).toBeTruthy();
    expect(screen.queryByText(/Bilder mitkopieren/)).toBeNull();
  });
});

describe("box on the entry page: linking and leaving", () => {
  it("links with an entry of another world", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: null }),
      "GET /api/worlds": ok([
        { id: "salzmark", name: "Die Salzmark", archived: false },
        { id: "nebelland", name: "Nebelland", archived: false },
      ]),
      "GET /api/worlds/nebelland/entries": ok([entry("nebelland")]),
      "POST /api/canon-links": ok(group()),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    await user.click(
      await screen.findByRole("button", {
        name: "Mit vorhandenem Eintrag verknüpfen …",
      }),
    );
    await user.selectOptions(
      await screen.findByLabelText("Welt"),
      await screen.findByRole("option", { name: "Nebelland" }),
    );
    await user.selectOptions(
      screen.getByLabelText("Eintrag"),
      await screen.findByRole("option", { name: "Kael" }),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Verknüpfen und Fassungen ansehen …",
      }),
    );
    await waitFor(() => {
      expect(window.location.hash).toBe("#/abgleich/a1b2c3d4");
    });
    expect(lastChange(calls)?.body).toEqual({ entries: REFS });
  });

  it("leaves the group", async () => {
    let linked = true;
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": () => ({
        status: 200,
        body: { group: linked ? group() : null },
      }),
      "POST /api/canon-links/a1b2c3d4/unlink": () => {
        linked = false;
        return { status: 200, body: { group: null } };
      },
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    await user.click(
      await screen.findByRole("button", { name: "Aus Gruppe lösen" }),
    );
    expect(
      await screen.findByRole("button", {
        name: "Mit vorhandenem Eintrag verknüpfen …",
      }),
    ).toBeTruthy();
    expect(screen.getByText("Aus der Gruppe gelöst.")).toBeTruthy();
  });

  it("reports errors", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: group() }),
      "POST /api/canon-links/a1b2c3d4/unlink": fail(409, "Nicht in der Gruppe"),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    await user.click(
      await screen.findByRole("button", { name: "Aus Gruppe lösen" }),
    );
    expect(await screen.findByText("Nicht in der Gruppe")).toBeTruthy();
  });

  it("reports a failed link and cancels", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: null }),
      "GET /api/worlds": ok([
        { id: "nebelland", name: "Nebelland", archived: false },
      ]),
      "GET /api/worlds/nebelland/entries": ok([entry("nebelland")]),
      "POST /api/canon-links": fail(422, "Schon in einer anderen Gruppe"),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    await user.click(
      await screen.findByRole("button", {
        name: "Mit vorhandenem Eintrag verknüpfen …",
      }),
    );
    await user.selectOptions(
      screen.getByLabelText("Welt"),
      await screen.findByRole("option", { name: "Nebelland" }),
    );
    await user.selectOptions(
      screen.getByLabelText("Eintrag"),
      await screen.findByRole("option", { name: "Kael" }),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Verknüpfen und Fassungen ansehen …",
      }),
    );
    expect(
      await screen.findByText("Schon in einer anderen Gruppe"),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(screen.queryByLabelText("Welt")).toBeNull();
  });

  it("shows nothing but an error when the group cannot be loaded", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": fail(500, "Speicher defekt"),
    });
    render(<LinkBox entry={entry("salzmark")} />);
    expect(await screen.findByText("Speicher defekt")).toBeTruthy();
  });
});

describe("canon alignment overview: more", () => {
  it("joins a group, links only and reports errors", async () => {
    const joining: LinkOverview = {
      groups: [],
      differing: 0,
      candidates: [
        { ...TILDE, group: "a1b2c3d4" },
        {
          ...TILDE,
          name: "Mira",
          entries: TILDE.entries.map((item) => ({
            ...item,
            entry: `mira-${item.world}`,
          })),
        },
      ],
    };
    const { calls } = fakeApi({
      "GET /api/canon-links": ok(joining),
      "POST /api/canon-links": fail(422, "Schon in einer anderen Gruppe"),
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CanonLinks onAlign={vi.fn()} />
      </MemoryRouter>,
    );
    expect(
      await screen.findByText("Alle verknüpften Einträge sind gleich."),
    ).toBeTruthy();
    expect(screen.getByText("Noch keine Einträge verknüpft.")).toBeTruthy();
    expect(screen.getByText(/passt zu einer verknüpften Gruppe/)).toBeTruthy();
    expect(
      screen.getByRole("button", {
        name: "Zur Gruppe hinzufügen …",
      }),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Verknüpfen …" }));
    expect(
      await screen.findByText("Schon in einer anderen Gruppe"),
    ).toBeTruthy();
    expect(lastChange(calls)?.body).toEqual({
      entries: [
        { world: "salzmark", entry: "mira-salzmark" },
        { world: "nebelland", entry: "mira-nebelland" },
      ],
    });
    const boxes = screen.getAllByRole("checkbox");
    await user.click(boxes[0] as HTMLElement);
    expect(
      screen.getAllByRole("button", {
        name: "Nicht dasselbe",
      })[0],
    ).toHaveProperty("disabled", true);
  });

  it("reports an overview that cannot be loaded", async () => {
    fakeApi({ "GET /api/canon-links": fail(500, "Speicher defekt") });
    render(
      <MemoryRouter>
        <CanonLinks onAlign={vi.fn()} />
      </MemoryRouter>,
    );
    expect(await screen.findByText("Speicher defekt")).toBeTruthy();
  });
});

describe("aliasesOf", () => {
  it("joins names and aliases without the basis name and doubles", () => {
    expect(
      aliasesOf("Kael", [
        entry("a", { name: "Kael", aliases: ["der Graue"] }),
        undefined,
        entry("b", { name: "kael ", aliases: ["Der Graue", "Fährmann"] }),
      ]),
    ).toEqual(["der Graue", "Fährmann"]);
  });
});

async function rateNow(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    await screen.findByRole("button", {
      name: "Bessere Fassung vorschlagen lassen",
    }),
  );
}

/** The last call that changes something; reloads after it do not count. */
function lastChange<T extends { method: string }>(calls: T[]): T | undefined {
  return calls.filter((call) => call.method !== "GET").at(-1);
}
