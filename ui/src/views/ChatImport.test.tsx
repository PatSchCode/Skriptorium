import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChatAnswer, ChatList, ImportPreview } from "../api";
import { fail, fakeApi, modelList, ok } from "../../fake-api";
import { modelButton } from "../../model-picker";
import { ChatImport } from "./ChatImport";
import { anyRunning, forgetRuns, guardUnload } from "./chatRunner";
import { Import } from "./Import";

afterEach(() => {
  vi.unstubAllGlobals();
  forgetRuns();
});

const BASE = "/api/worlds/salzmark";

const LIST: ChatList = {
  chats: [
    {
      id: "K1",
      title: "Die Salzinseln",
      created: "2026-03-01T10:00:00.000Z",
      messages: 5,
      tokens: 41000,
      sections: ["**Autor:**\nA", "**KI:**\nB"],
      system_sections: [],
      system_tokens: 0,
    },
    {
      id: "K2",
      title: "Der Leuchtturm",
      created: "",
      messages: 2,
      tokens: 300,
      sections: ["**Autor:**\nC"],
      system_sections: [],
      system_tokens: 0,
    },
  ],
  not_taken_over: ["Denk-Inhalte der KI: 2"],
};

const ESTIMATE = {
  model: "x-ai/grok-4.7",
  estimate: {
    read_requests: 3,
    merge_requests: 4,
    low_usd: 0.012,
    high_usd: 0.02,
  },
};

function answer(
  proposals: string,
  changes: Partial<ChatAnswer> = {},
): ChatAnswer {
  return {
    proposals,
    requests: 1,
    input_tokens: 100,
    output_tokens: 10,
    cost_usd: 0.01,
    failure: null,
    ...changes,
  };
}

function file(name = "chats.json"): File {
  return new File(["{}"], name, { type: "application/json" });
}

/** Answers the reading requests in turn with `answers`. */
function reading(answers: ChatAnswer[]) {
  let index = 0;
  return () => {
    const next = answers[index] ?? answer("");
    index += 1;
    return ok(next)();
  };
}

/** The progress line of the run. */
function progress(): HTMLElement {
  const element = document.querySelector<HTMLElement>(".chat-progress");
  if (element === null) {
    throw new Error("kein Fortschritt");
  }
  return element;
}

describe("ChatImport", () => {
  it("lists the chats of the files, all chosen, with notes and estimate", async () => {
    const { calls } = fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], {
          weltenbau: "qwen/qwen3.8",
        }),
      ),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());

    const boxes = await screen.findAllByRole("checkbox");
    expect(boxes.map((box) => (box as HTMLInputElement).checked)).toEqual([
      true,
      true,
    ]);
    expect(
      screen.getByText(
        /Die Salzinseln \(chats\.json\) · 2026-03-01 · 5 Nachrichten/,
      ),
    ).toBeDefined();
    expect(
      screen.getByText("chats.json: Denk-Inhalte der KI: 2"),
    ).toBeDefined();
    expect(
      await screen.findByText(
        "3 Anfragen zum Auslesen, dazu bis zu 4 zum Zusammenführen; geschätzt 0,012 $ bis 0,02 $.",
      ),
    ).toBeDefined();
    // Without a model of its own the task starts with that of the world builder.
    const estimate = calls.find((call) =>
      call.path.endsWith("/chats/estimate"),
    );
    expect(estimate?.body).toEqual({
      sections: ["**Autor:**\nA", "**KI:**\nB", "**Autor:**\nC"],
      model: "qwen/qwen3.8",
    });

    await user.click(boxes[1] as HTMLElement);
    await waitFor(() => {
      expect(
        calls.filter((call) => call.path.endsWith("/chats/estimate")),
      ).toHaveLength(2);
    });
  });

  it("reads all sections, merges and hands the Markdown on", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7"], [], { chatauslese: "x-ai/grok-4.7" }),
      ),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok({
        ...ESTIMATE,
        estimate: { ...ESTIMATE.estimate, low_usd: null, high_usd: null },
      }),
      [`POST ${BASE}/chats/read`]: reading([
        answer("# Figuren\n\n## Tilde Marr\n\nFährfrau."),
        answer(""),
        answer("# Figuren\n\n## Tilde Marr\n\nLeuchtturm.", { cost_usd: null }),
      ]),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "# Orte\n\n## Weißes Auge\n",
        groups: [
          {
            name: "Tilde Marr",
            category: "figur",
            existing: null,
            versions: [
              "## Tilde Marr\n\nFährfrau.",
              "## Tilde Marr\n\nLeuchtturm.",
            ],
          },
          {
            name: "Kael",
            category: "figur",
            existing: "kael",
            versions: ["## Kael\n\nFährmann.", "## Kael\n\nMantel."],
          },
        ],
      }),
      [`POST ${BASE}/chats/merge`]: reading([
        answer("# Figuren\n\n## Tilde Marr\n\nFährfrau im Leuchtturm."),
        answer("# Figuren\n\n## Kael\n\nFährmann im Mantel."),
      ]),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    expect(
      await screen.findByText(/Preis des Modells unbekannt/),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(onResult).toHaveBeenCalledWith(
      "# Orte\n\n## Weißes Auge\n\n# Figuren\n\n## Tilde Marr\n\nFährfrau im Leuchtturm.\n\n# Figuren\n\n## Kael\n\nFährmann im Mantel.",
      "Aus 2 Chats ausgelesen: 1 aus mehreren Abschnitten zusammengeführt, 1 mit einem vorhandenen Eintrag zusammengeführt. Kosten 0,04 $ (teils unbekannt).",
    );
    const reads = calls.filter((call) => call.path.endsWith("/chats/read"));
    expect(reads.map((call) => call.body)).toEqual([
      {
        section: "**Autor:**\nA",
        number: 1,
        total: 3,
        title: "Die Salzinseln",
        found: [],
        model: "x-ai/grok-4.7",
      },
      {
        section: "**KI:**\nB",
        number: 2,
        total: 3,
        title: "Die Salzinseln",
        found: ["Tilde Marr"],
        model: "x-ai/grok-4.7",
      },
      {
        section: "**Autor:**\nC",
        number: 3,
        total: 3,
        title: "Der Leuchtturm",
        found: ["Tilde Marr"],
        model: "x-ai/grok-4.7",
      },
    ]);
    const group = calls.find((call) => call.path.endsWith("/chats/group"));
    expect(group?.body).toEqual({
      proposals: [
        "# Figuren\n\n## Tilde Marr\n\nFährfrau.",
        "# Figuren\n\n## Tilde Marr\n\nLeuchtturm.",
      ],
    });
    const merges = calls.filter((call) => call.path.endsWith("/chats/merge"));
    expect(merges[1]?.body).toEqual({
      name: "Kael",
      category: "figur",
      existing: "kael",
      versions: ["## Kael\n\nFährmann.", "## Kael\n\nMantel."],
      model: "x-ai/grok-4.7",
    });
    expect(progress().textContent).toContain(
      "Ergebnis steht unten in der Vorschau3 Einträge · Kosten 0,04 $ (teils unbekannt) · Dauer 0:00",
    );
    await user.click(screen.getByRole("button", { name: "Neuer Lauf" }));
    expect(document.querySelector(".chat-progress")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Auslesen starten" }),
    ).toBeDefined();
  });

  it("keeps the findings of a failed run, goes on or merges them", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: reading([
        answer("# Orte\n\n## Weißes Auge\n"),
        answer("", { failure: "zu_viele_anfragen", cost_usd: null }),
        answer("# Orte\n\n## Riff\n"),
      ]),
      [`POST ${BASE}/chats/group`]: (body) =>
        ok({
          ready: (body as { proposals: string[] }).proposals
            .map((part) => part.trim())
            .join("\n\n"),
          groups: [],
        })(),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));

    expect(
      await screen.findByText(
        "Der Anbieter meldet zu viele Anfragen. Später weitermachen.",
      ),
    ).toBeDefined();
    const text = progress().textContent;
    expect(text).toContain("■Abschnitte auslesen – angehalten");
    expect(text).toContain(
      "Angehalten vor „Die Salzinseln“, Abschnitt 2 von 2. Der Fund bleibt.1 von 3",
    );
    expect(text).toContain("Bisher 0,01 $ (teils unbekannt) · 1 Fund");
    await user.click(
      screen.getByRole("button", { name: "Weiterlesen ab Abschnitt 2" }),
    );
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(onResult.mock.calls[0]?.[0]).toBe(
      "# Orte\n\n## Weißes Auge\n\n# Orte\n\n## Riff",
    );
    expect(
      calls.filter((call) => call.path.endsWith("/chats/read")),
    ).toHaveLength(4);
  });

  it("stops on request and merges what was found so far", async () => {
    const onResult = vi.fn();
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("# Orte\n\n## Riff\n")),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "# Orte\n\n## Riff\n",
        groups: [],
      }),
    });
    const fetchBefore = globalThis.fetch;
    const slow = vi.fn(async (input: string, init?: RequestInit) => {
      if (input.endsWith("/chats/read")) {
        await held;
      }
      return fetchBefore(input, init);
    });
    vi.stubGlobal("fetch", slow);
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    await user.click(await screen.findByRole("button", { name: "Abbrechen" }));
    expect(progress().textContent).toContain(
      "Liest gerade: „Die Salzinseln“, Abschnitt 1 von 2 · läuft seit 0:00",
    );
    expect(progress().textContent).toContain(
      "Danach: noch 1 Abschnitt in diesem Chat",
    );
    release();

    const merge = await screen.findByRole("button", {
      name: "Bisherige Funde zusammenführen",
    });
    expect(progress().textContent).toContain("1 von 3");
    await user.click(merge);
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(
        "# Orte\n\n## Riff",
        "Aus 2 Chats ausgelesen: 0 aus mehreren Abschnitten zusammengeführt, 0 mit einem vorhandenen Eintrag zusammengeführt. Kosten 0,01 $.",
      );
    });
  });

  it("stops merging on a failure and continues later", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok({
        ...LIST,
        chats: [LIST.chats[1]],
      }),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("# Figuren\n\n## Kael\n")),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "",
        groups: [
          {
            name: "Kael",
            category: null,
            existing: "kael",
            versions: ["## Kael", "## Kael"],
          },
        ],
      }),
      [`POST ${BASE}/chats/merge`]: reading([
        answer("", { failure: "abgelehnt" }),
        answer("# Figuren\n\n## Kael\n\nNeu."),
      ]),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    expect(
      await screen.findByText("Der Anbieter hat die Anfrage abgelehnt."),
    ).toBeDefined();
    expect(progress().textContent).toContain(
      "■Einträge zusammenführenAngehalten vor „Kael“.0 von 1",
    );
    await user.click(
      screen.getByRole("button", { name: "Zusammenführen fortsetzen" }),
    );
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(
      calls.filter((call) => call.path.endsWith("/chats/group")),
    ).toHaveLength(1);
  });

  it("names an unknown failure, a broken file and a refused request", async () => {
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: fail(
        422,
        "Kein Chat-Export aus TypingMind",
      ),
      [`POST ${BASE}/chats/estimate`]: fail(422, "Unbekanntes Modell"),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(
      screen.getByLabelText("TypingMind-Datei"),
      file("liste.json"),
    );
    expect(
      await screen.findByText("liste.json: Kein Chat-Export aus TypingMind"),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Auslesen starten" }),
    ).toHaveProperty("disabled", true);
  });

  it("shows other failures and errors of the requests", async () => {
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: fail(422, "Abschnitt zu groß"),
      [`POST ${BASE}/chats/read`]: reading([
        answer("", { failure: "zeitueberschreitung" }),
        answer("# Orte\n\n## Riff\n"),
      ]),
      [`POST ${BASE}/chats/group`]: fail(404, "Welt fehlt"),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    expect(await screen.findByText("Abschnitt zu groß")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    expect(
      await screen.findByText(
        "Eine Anfrage ist gescheitert (zeitueberschreitung). Die bisherigen Funde bleiben.",
      ),
    ).toBeDefined();
    await user.click(
      screen.getByRole("button", { name: "Bisherige Funde zusammenführen" }),
    );
    expect(await screen.findByText("Welt fehlt")).toBeDefined();
  });
});

describe("Import with chats", () => {
  it("puts the result into the import field and the preview", async () => {
    const preview: ImportPreview = {
      world: "salzmark",
      introduction: "",
      items: [
        {
          id: "riff",
          name: "Riff",
          category: "ort",
          aliases: [],
          body: "",
          conflict: null,
        },
      ],
      not_taken_over: [],
    };
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok({ ...LIST, not_taken_over: [] }),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("# Orte\n\n## Riff\n")),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "# Orte\n\n## Riff\n",
        groups: [],
      }),
      [`POST ${BASE}/import/preview`]: ok(preview),
    });
    const user = userEvent.setup();
    render(<Import world="salzmark" onImported={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));

    expect(await screen.findByText("Vorschau: 1 Einträge")).toBeDefined();
    expect(screen.getByLabelText("oder Text einfügen")).toHaveProperty(
      "value",
      "# Orte\n\n## Riff",
    );
    const note = screen
      .getAllByRole("status")
      .find((element) => element.textContent.startsWith("Aus 2 Chats"));
    expect(note).toBeDefined();
    expect(
      within(note as HTMLElement).getByText(/Kosten 0,03 \$/),
    ).toBeDefined();
  });
});

describe("ChatImport with system messages", () => {
  it("reads the system messages along when chosen, first in their chat", async () => {
    const onResult = vi.fn();
    const withSystem: ChatList = {
      chats: [
        {
          ...LIST.chats[1],
          system_sections: ["**Systemanweisung:**\nDie Welt heißt Salzmark."],
          system_tokens: 9,
        } as ChatList["chats"][number],
      ],
      not_taken_over: [],
    };
    const { calls } = fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok(withSystem),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("")),
      [`POST ${BASE}/chats/group`]: ok({ ready: "", groups: [] }),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    const box = await screen.findByLabelText(/Systemanweisungen mit auslesen/);
    expect((box as HTMLInputElement).checked).toBe(false);
    await user.click(box);
    await waitFor(() => {
      expect(
        calls.filter((call) => call.path.endsWith("/chats/estimate")).at(-1)
          ?.body,
      ).toEqual({
        sections: [
          "**Systemanweisung:**\nDie Welt heißt Salzmark.",
          "**Autor:**\nC",
        ],
        model: "x-ai/grok-4.7",
      });
    });
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(
      calls
        .filter((call) => call.path.endsWith("/chats/read"))
        .map(
          (call) => (call.body as { section: string; total: number }).section,
        ),
    ).toEqual([
      "**Systemanweisung:**\nDie Welt heißt Salzmark.",
      "**Autor:**\nC",
    ]);
  });

  it("offers no choice for chats without system messages", async () => {
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    expect(
      screen.queryByLabelText(/Systemanweisungen mit auslesen/),
    ).toBeNull();
  });
});

describe("ChatImport fallback model", () => {
  const TASKS = {
    chatauslese: "x-ai/grok-4.7",
    chatauslese_ausweich: "qwen/qwen3.8",
  };

  function identityGroup() {
    return (body: unknown) =>
      ok({
        ready: (body as { proposals: string[] }).proposals
          .map((part) => part.trim())
          .join("\n\n"),
        groups: [],
      })();
  }

  it("retries only a refused section with the fallback model", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], TASKS),
      ),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: reading([
        answer("# Orte\n\n## Riff\n"),
        answer("", { failure: "ohne_ergebnis" }),
        answer("# Orte\n\n## Weißes Auge\n"),
        answer("# Orte\n\n## Leuchtturm\n"),
      ]),
      [`POST ${BASE}/chats/group`]: identityGroup(),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    const models = calls
      .filter((call) => call.path.endsWith("/chats/read"))
      .map((call) => (call.body as { model: string }).model);
    expect(models).toEqual([
      "x-ai/grok-4.7",
      "x-ai/grok-4.7",
      "qwen/qwen3.8",
      "x-ai/grok-4.7",
    ]);
    expect(onResult.mock.calls[0]?.[0]).toBe(
      "# Orte\n\n## Riff\n\n# Orte\n\n## Weißes Auge\n\n# Orte\n\n## Leuchtturm",
    );
    expect(onResult.mock.calls[0]?.[1]).toContain(" 1 mit dem Ausweichmodell.");
  });

  it("stops when the fallback model refuses as well", async () => {
    fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], TASKS),
      ),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("", { failure: "abgelehnt" })),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    expect(
      await screen.findByText(
        "Der Anbieter hat die Anfrage abgelehnt. Auch das Ausweichmodell hat nicht geliefert.",
      ),
    ).toBeDefined();
  });

  it("merges a refused entry with the fallback model", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], TASKS),
      ),
      [`POST ${BASE}/import/typingmind`]: ok({
        ...LIST,
        chats: [LIST.chats[1]],
      }),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("# Figuren\n\n## Kael\n")),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "",
        groups: [
          {
            name: "Kael",
            category: null,
            existing: "kael",
            versions: ["## Kael", "## Kael"],
          },
        ],
      }),
      [`POST ${BASE}/chats/merge`]: reading([
        answer("", { failure: "abgelehnt" }),
        answer("# Figuren\n\n## Kael\n\nNeu."),
      ]),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(
      calls
        .filter((call) => call.path.endsWith("/chats/merge"))
        .map((call) => (call.body as { model: string }).model),
    ).toEqual(["x-ai/grok-4.7", "qwen/qwen3.8"]);
    expect(onResult.mock.calls[0]?.[0]).toBe("# Figuren\n\n## Kael\n\nNeu.");
  });

  it("saves the chosen fallback model as the preset of its task", async () => {
    const { calls } = fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], {
          chatauslese: "x-ai/grok-4.7",
        }),
      ),
      "PUT /api/models/aufgaben": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], TASKS),
      ),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    const select = await screen.findByLabelText("Ausweichmodell bei Ablehnung");
    await user.selectOptions(select, "qwen/qwen3.8");
    await waitFor(() => {
      const put = calls.find((call) => call.path === "/api/models/aufgaben");
      expect(
        (put?.body as { tasks: Record<string, unknown> } | undefined)?.tasks
          .chatauslese_ausweich,
      ).toBe("qwen/qwen3.8");
    });
  });
});

describe("ChatImport after a refusal of every model", () => {
  it("skips the refused entry, keeps its versions and offers the model next to the buttons", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(
        modelList(["x-ai/grok-4.7", "qwen/qwen3.8"], [], {
          chatauslese: "x-ai/grok-4.7",
        }),
      ),
      [`POST ${BASE}/import/typingmind`]: ok({
        ...LIST,
        chats: [LIST.chats[1]],
      }),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("# Figuren\n\n## Kael\n")),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "",
        groups: [
          {
            name: "Kael",
            category: "figur",
            existing: "kael",
            versions: ["## Kael\n\nGespeichert.", "## Kael\n\nNeu."],
          },
          {
            name: "Tilde",
            category: null,
            existing: null,
            versions: ["## Tilde\n\nA.", "## Tilde\n\nB."],
          },
        ],
      }),
      [`POST ${BASE}/chats/merge`]: reading([
        answer("", { failure: "abgelehnt" }),
        answer("# Figuren\n\n## Tilde\n\nAB."),
      ]),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    const skip = await screen.findByRole("button", {
      name: "Diesen Eintrag überspringen",
    });
    // The model choice now follows the progress, next to the buttons.
    expect(
      progress().compareDocumentPosition(await modelButton()) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    await user.click(skip);

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(onResult.mock.calls[0]?.[0]).toBe(
      "# Figuren\n\n## Kael\n\nNeu.\n\n# Figuren\n\n## Tilde\n\nAB.",
    );
    expect(onResult.mock.calls[0]?.[1]).toBe(
      "Aus 1 Chat ausgelesen: 1 aus mehreren Abschnitten zusammengeführt, 0 mit einem vorhandenen Eintrag zusammengeführt. Kosten 0,03 $. 1 übersprungen.",
    );
    expect(
      calls.filter((call) => call.path.endsWith("/chats/merge")),
    ).toHaveLength(2);
    expect(progress().textContent).toContain("Übersprungen: Kael");
  });

  it("skips a refused section and reads on", async () => {
    const onResult = vi.fn();
    const { calls } = fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok(LIST),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: reading([
        answer("", { failure: "abgelehnt" }),
        answer("# Orte\n\n## Riff\n"),
        answer(""),
      ]),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "# Orte\n\n## Riff\n",
        groups: [],
      }),
    });
    const user = userEvent.setup();
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    await user.click(
      await screen.findByRole("button", {
        name: "Diesen Abschnitt überspringen",
      }),
    );
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1);
    });
    expect(
      calls
        .filter((call) => call.path.endsWith("/chats/read"))
        .map((call) => (call.body as { number: number }).number),
    ).toEqual([1, 2, 3]);
    expect(progress().textContent).toContain(
      "Übersprungen: „Die Salzinseln“, Abschnitt 1 von 2",
    );
  });
});

describe("ChatImport run outside the page", () => {
  it("goes on after leaving the page and delivers the result on return", async () => {
    const onResult = vi.fn();
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    fakeApi({
      "GET /api/models": ok(modelList(["x-ai/grok-4.7"])),
      [`POST ${BASE}/import/typingmind`]: ok({
        ...LIST,
        chats: [LIST.chats[1]],
      }),
      [`POST ${BASE}/chats/estimate`]: ok(ESTIMATE),
      [`POST ${BASE}/chats/read`]: ok(answer("# Orte\n\n## Riff\n")),
      [`POST ${BASE}/chats/group`]: ok({
        ready: "# Orte\n\n## Riff\n",
        groups: [],
      }),
    });
    const fetchBefore = globalThis.fetch;
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      if (input.endsWith("/chats/read")) {
        await held;
      }
      return fetchBefore(input, init);
    });
    const user = userEvent.setup();
    const first = render(<ChatImport world="salzmark" onResult={vi.fn()} />);
    await user.upload(screen.getByLabelText("TypingMind-Datei"), file());
    await screen.findByText(/geschätzt/);
    await user.click(screen.getByRole("button", { name: "Auslesen starten" }));
    await screen.findByRole("button", { name: "Abbrechen" });
    first.unmount();

    expect(anyRunning()).toBe(true);
    const event = new Event("beforeunload", { cancelable: true });
    guardUnload(event);
    expect(event.defaultPrevented).toBe(true);

    release();
    await waitFor(() => {
      expect(anyRunning()).toBe(false);
    });
    render(<ChatImport world="salzmark" onResult={onResult} />);
    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(
        "# Orte\n\n## Riff",
        expect.stringContaining("Aus 1 Chat ausgelesen"),
      );
    });
    const quiet = new Event("beforeunload", { cancelable: true });
    guardUnload(quiet);
    expect(quiet.defaultPrevented).toBe(false);
  });
});
