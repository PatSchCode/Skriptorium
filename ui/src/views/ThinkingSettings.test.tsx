import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogModel, fail, fakeApi, modelList, ok } from "../../fake-api";
import type { CatalogModel, ModelList, ThinkingLevel } from "../api";
import { thinkingEffect, thinkingLabel, thinkingSurcharge } from "../thinking";
import { ComposerControls } from "./ComposerControls";
import { ModelManager } from "./ModelManager";
import { ThinkingSettings } from "./ThinkingSettings";

const GROK = catalogModel("x-ai/grok-4.6", {
  name: "SpaceXAI: Grok 4.6",
  thinking_levels: ["low", "medium", "high", "xhigh"],
  thinking_level: "low",
  thinking_preset: "low",
});
const GEMMA = catalogModel("google/gemma-4-31b-it", {
  name: "Google: Gemma 4 31B",
  input_price: 0.2,
  output_price: 0.4,
  estimated_cost: 0.0062,
  thinking_levels: ["off", "on"],
  thinking_level: "off",
  thinking_preset: "off",
});
const DEEPSEEK = catalogModel("deepseek/deepseek-v4.1-flash", {
  name: "DeepSeek: V4.1 Flash",
  output_price: null,
  estimated_cost: null,
  thinking_levels: ["off", "low", "high", "max"],
  thinking_level: "off",
  thinking_preset: "off",
});
const ALWAYS = catalogModel("a/denkt-immer", {
  name: "Denkt immer",
  thinking_level: "on",
});
const MISTRAL = catalogModel("mistralai/mistral-large-2512", {
  name: "Mistral: Large 3",
});
const CATALOG = [GROK, GEMMA, DEEPSEEK, ALWAYS, MISTRAL];

afterEach(() => {
  vi.restoreAllMocks();
});

function list(catalog: CatalogModel[] = CATALOG): ModelList {
  return modelList(
    ["x-ai/grok-4.6", "google/gemma-4-31b-it", "a/denkt-immer", "gone/model"],
    catalog,
    { weltenbau: "mistralai/mistral-large-2512", abgleich: "x-ai/grok-4.6" },
  );
}

/** The list after the server saved `level` for `model`. */
function saved(model: string, level: ThinkingLevel): ModelList {
  return list(
    CATALOG.map((entry) =>
      entry.id === model ? { ...entry, thinking_level: level } : entry,
    ),
  );
}

function gemmaSwitch(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>("switch", {
    name: "Vorab-Denken von Gemma 4 31B",
  });
}

function rowOf(name: string): HTMLElement {
  const row = screen.getByText(name).closest(".thinking-row");
  if (!(row instanceof HTMLElement)) {
    throw new Error(`keine Zeile ${name}`);
  }
  return row;
}

describe("thinking per model in the settings (step 11.28, ADR-134)", () => {
  it("shows favorites and task models with levels, a switch or a note", () => {
    render(<ThinkingSettings list={list()} onChange={vi.fn()} />);

    const names = screen
      .getAllByText(/./, { selector: ".thinking-row b" })
      .map((element) => element.textContent);
    expect(names).toEqual([
      "Grok 4.6",
      "Gemma 4 31B",
      "Denkt immer",
      "Large 3",
    ]);
    const grok = within(rowOf("Grok 4.6"));
    expect(
      grok.getAllByRole("button").map((button) => button.textContent),
    ).toEqual(["niedrig", "mittel", "hoch", "sehr hoch"]);
    expect(
      grok
        .getByRole("button", { name: "niedrig" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(grok.getByText(/denkt immer$/)).toBeTruthy();
    expect(
      grok.getByText(/Text nach ca\. 2–3 s \(gemessen\)/).textContent,
    ).toContain("(Voreinstellung)");
    expect(gemmaSwitch().checked).toBe(false);
    expect(
      within(rowOf("Denkt immer")).getByText("denkt immer – keine Einstellung"),
    ).toBeTruthy();
    expect(
      within(rowOf("Large 3")).getByText("denkt nicht – keine Einstellung"),
    ).toBeTruthy();
  });

  it("saves a level at once and shows a hint with wait and cost", async () => {
    const { calls } = fakeApi({
      "PUT /api/models/denken": ok(saved("google/gemma-4-31b-it", "on")),
    });
    const user = userEvent.setup();
    const Harness = () => {
      const [current, setCurrent] = useState(list());
      return <ThinkingSettings list={current} onChange={setCurrent} />;
    };
    render(<Harness />);

    await user.click(gemmaSwitch());

    await waitFor(() => {
      expect(gemmaSwitch().checked).toBe(true);
    });
    expect(calls.at(-1)).toMatchObject({
      method: "PUT",
      path: "/api/models/denken",
      body: { model: "google/gemma-4-31b-it", level: "on" },
    });
    const hint = within(rowOf("Gemma 4 31B")).getByText(/12–24 s/);
    expect(hint.classList.contains("thinking-hint")).toBe(true);
    expect(hint.textContent).toBe(
      "Text nach ca. 12–24 s (gemessen) · ca. 0,0065 $ je Vorschlag, davon bis ca. 0,0003 $ fürs Denken",
    );
  });

  it("does not save the level already in force and reports errors", async () => {
    const { calls } = fakeApi({
      "PUT /api/models/denken": fail(422, "Stufe passt nicht"),
    });
    const user = userEvent.setup();
    render(<ThinkingSettings list={list()} onChange={vi.fn()} />);
    const grok = within(rowOf("Grok 4.6"));

    await user.click(grok.getByRole("button", { name: "niedrig" }));
    expect(calls).toEqual([]);
    await user.click(grok.getByRole("button", { name: "hoch" }));

    expect(await screen.findByText(/Stufe passt nicht/)).toBeTruthy();
  });

  it("says when the catalog is not loaded", () => {
    render(<ThinkingSettings list={list([])} onChange={vi.fn()} />);

    expect(
      screen.getByText(/OpenRouter ist gerade nicht erreichbar/),
    ).toBeTruthy();
  });
});

describe("thinking level beside the model and in the model management", () => {
  function composer(chosen: string, catalog: CatalogModel[] = CATALOG) {
    render(
      <ComposerControls
        offered={[chosen]}
        modelList={list(catalog)}
        chosenModel={chosen}
        onChooseModel={vi.fn()}
        onManageModels={vi.fn()}
        length="mittel"
        onLength={vi.fn()}
        sceneOpen={false}
        onSceneOpen={vi.fn()}
        phase="idle"
        seconds={0}
        busy={false}
        onStop={vi.fn()}
        onSend={vi.fn()}
      />,
    );
  }

  it("names the level with a link to the settings", () => {
    composer("x-ai/grok-4.6");

    expect(screen.getByText(/denkt: niedrig/)).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "ändern" }).getAttribute("href"),
    ).toBe("#/einstellungen");
  });

  it("says when a model always or never thinks, nothing for unknown ones", () => {
    composer("a/denkt-immer");
    expect(screen.getByText("denkt immer")).toBeTruthy();
  });

  it("says when a model does not think", () => {
    composer("mistralai/mistral-large-2512");
    expect(screen.getByText("denkt nicht")).toBeTruthy();
  });

  it("shows nothing for a model the catalog does not know", () => {
    composer("gone/model", []);
    expect(screen.queryByText(/denkt/)).toBeNull();
  });

  it("marks the level in the model management", () => {
    render(<ModelManager list={list()} onChange={vi.fn()} onClose={vi.fn()} />);

    expect(screen.getByText("denkt: niedrig")).toBeTruthy();
    expect(screen.getAllByText("denkt: aus")).toHaveLength(2);
    expect(screen.getByText("denkt immer")).toBeTruthy();
    expect(screen.getByText("denkt nicht")).toBeTruthy();
  });
});

describe("wait and cost of thinking", () => {
  it("estimates from the output price and names missing measurements", () => {
    expect(thinkingSurcharge(GROK, "high")).toBeCloseTo(0.0066);
    expect(thinkingSurcharge(DEEPSEEK, "high")).toBeNull();
    expect(thinkingEffect(DEEPSEEK, "high")).toBe(
      "Wartezeit nicht gemessen · bis ca. 1.100 Denk-Token",
    );
    expect(thinkingEffect(GEMMA, "off")).toBe(
      "Text nach ca. 0,5 s (gemessen) · ca. 0,0062 $ je Vorschlag",
    );
    expect(thinkingEffect(DEEPSEEK, "off")).toBe("Wartezeit nicht gemessen");
    expect(thinkingLabel(null)).toBe("denkt nicht");
  });
});
