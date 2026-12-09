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
} from "../api";
import { ENTRY, fail, fakeApi, modelList, noContent, ok } from "../../fake-api";
import { CanonLinks } from "./CanonLinks";
import { LinkAlign, aliasesOf } from "./LinkAlign";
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
        state: "gleich",
        archived: false,
      },
      {
        world: "nebelland",
        world_name: "Nebelland",
        entry: "kael",
        name: "Kael",
        category: "figur",
        state: "geaendert",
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

describe("canon alignment overview (step 11.20, ADR-131)", () => {
  it("lists differences, doubles and groups and links a double", async () => {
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

    const differences = await screen.findByRole("region", {
      name: "Abweichungen",
    });
    expect(within(differences).getByText("geändert")).toBeTruthy();
    const doubles = screen.getByRole("region", {
      name: "Mögliche Doppelungen",
    });
    expect(within(doubles).getByText("(Alias „Tilde“)")).toBeTruthy();
    const groups = screen.getByRole("region", { name: "Verknüpfte Gruppen" });
    expect(
      within(groups).getByRole("link", { name: "Kael" }).getAttribute("href"),
    ).toBe("/abgleich/a1b2c3d4");

    await user.click(
      within(doubles).getByRole("button", {
        name: "Verknüpfen und angleichen …",
      }),
    );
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

    await user.click(
      within(doubles).getByRole("button", { name: "Nicht dasselbe" }),
    );
    await waitFor(() => {
      expect(calls.some((call) => call.path === "/api/canon-links/apart")).toBe(
        true,
      );
    });
  });

  it("keeps a difference of one world", async () => {
    const { calls } = fakeApi({
      "GET /api/canon-links": ok(OVERVIEW),
      "POST /api/canon-links/a1b2c3d4/accept": ok(group({ differs: false })),
    });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CanonLinks onAlign={vi.fn()} />
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("button", {
        name: "Abweichung behalten (Nebelland)",
      }),
    );
    await waitFor(() => {
      expect(calls).toContainEqual(
        expect.objectContaining({
          path: "/api/canon-links/a1b2c3d4/accept",
          body: { world: "nebelland", entry: "kael" },
        }),
      );
    });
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

  it("rates on opening and preselects the better version", async () => {
    const { calls } = routes();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);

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
      cost: COST,
    };
    const { calls } = routes({
      "POST /api/canon-links/a1b2c3d4/merge": ok(merged),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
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

  it("goes back when the last but one entry leaves the group", async () => {
    const onBack = vi.fn();
    routes({
      "POST /api/canon-links/a1b2c3d4/unlink": ok({ group: null }),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={onBack} />);
    await screen.findByText("Vorschlag der KI: Nebelland");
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
      "POST /api/canon-links/a1b2c3d4/accept": ok(group({ differs: false })),
      "POST /api/canon-links/a1b2c3d4/unlink": () => ({
        status: 200,
        body: { group: group() },
      }),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    await screen.findByText("Vorschlag der KI: Nebelland");

    await user.click(
      screen.getByRole("button", { name: "Abweichung behalten" }),
    );
    await waitFor(() => {
      expect(calls.at(-1)?.body).toEqual({ world: "nebelland", entry: "kael" });
    });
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
    await user.selectOptions(screen.getByLabelText("Modell"), "openai/gpt-5");
    expect(screen.getByLabelText("Modell")).toHaveProperty(
      "value",
      "openai/gpt-5",
    );
  });

  it("reports a group that cannot be loaded", async () => {
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      "GET /api/canon-links/weg": fail(404, "Gruppe nicht gefunden"),
    });
    render(<LinkAlign groupId="weg" onBack={vi.fn()} />);
    expect(await screen.findByText("Gruppe nicht gefunden")).toBeTruthy();
  });

  it("reports an entry that cannot be loaded and an accept that fails", async () => {
    routes({
      "GET /api/worlds/nebelland/entries/kael": fail(404, "Eintrag fehlt"),
      "POST /api/canon-links/a1b2c3d4/rate": ok(RATING),
      "POST /api/canon-links/a1b2c3d4/accept": fail(409, "Nicht in der Gruppe"),
    });
    const user = userEvent.setup();
    render(<LinkAlign groupId="a1b2c3d4" onBack={vi.fn()} />);
    expect(await screen.findByText("Eintrag fehlt")).toBeTruthy();
    await screen.findByText("Vorschlag der KI: Nebelland");
    await user.click(
      screen.getByRole("radio", { name: /Fassung der Grundlage/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Vorschau erstellen" }),
    );
    expect(await screen.findByText(/noch nicht geladen/)).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Abweichung behalten" }),
    );
    expect(await screen.findByText("Nicht in der Gruppe")).toBeTruthy();
  });
});

describe("box on the entry page", () => {
  it("shows the linked entries and their state", async () => {
    fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": ok({ group: group() }),
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    const box = await screen.findByRole("region", {
      name: "Verknüpfte Einträge",
    });
    expect(within(box).getByText("Nebelland")).toBeTruthy();
    expect(within(box).getByText("geändert")).toBeTruthy();
    await user.click(within(box).getByRole("button", { name: "Angleichen …" }));
    expect(window.location.hash).toBe("#/abgleich/a1b2c3d4");
  });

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
        name: "Mit Eintrag einer anderen Welt verknüpfen …",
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
      screen.getByRole("button", { name: "Verknüpfen und angleichen …" }),
    );
    await waitFor(() => {
      expect(window.location.hash).toBe("#/abgleich/a1b2c3d4");
    });
    expect(calls.at(-1)?.body).toEqual({ entries: REFS });
  });
});

describe("box on the entry page: actions", () => {
  it("keeps the own difference and leaves the group", async () => {
    let linked = true;
    const own = group({
      entries: group().entries.map((member) =>
        member.world === "salzmark"
          ? { ...member, state: "offen" as const }
          : member,
      ),
    });
    const { calls } = fakeApi({
      "GET /api/canon-links/entry/salzmark/kael": () => ({
        status: 200,
        body: { group: linked ? own : null },
      }),
      "POST /api/canon-links/a1b2c3d4/accept": ok(group()),
      "POST /api/canon-links/a1b2c3d4/unlink": () => {
        linked = false;
        return { status: 200, body: { group: null } };
      },
    });
    const user = userEvent.setup();
    render(<LinkBox entry={entry("salzmark")} />);
    expect(await screen.findByText("Dieser Eintrag:")).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: "Abweichung behalten" }),
    );
    await waitFor(() => {
      expect(calls.some((call) => call.path.endsWith("/accept"))).toBe(true);
    });
    await user.click(screen.getByRole("button", { name: "Aus Gruppe lösen" }));
    expect(
      await screen.findByRole("button", {
        name: "Mit Eintrag einer anderen Welt verknüpfen …",
      }),
    ).toBeTruthy();
  });

  it("reports errors and cancels the choice", async () => {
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
        name: "Mit Eintrag einer anderen Welt verknüpfen …",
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
      screen.getByRole("button", { name: "Verknüpfen und angleichen …" }),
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
      await screen.findByText("Alle verknüpften Einträge sind angeglichen."),
    ).toBeTruthy();
    expect(screen.getByText("Noch keine Einträge verknüpft.")).toBeTruthy();
    expect(screen.getByText(/passt zu einer verknüpften Gruppe/)).toBeTruthy();
    expect(
      screen.getByRole("button", {
        name: "Zur Gruppe hinzufügen und angleichen …",
      }),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Nur verknüpfen" }));
    expect(
      await screen.findByText("Schon in einer anderen Gruppe"),
    ).toBeTruthy();
    expect(calls.at(-1)?.body).toEqual({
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
