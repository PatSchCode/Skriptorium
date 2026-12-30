import { useState } from "react";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogModel, fail, fakeApi, modelList, ok } from "../../fake-api";
import { modelButton, openModels } from "../../model-picker";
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

describe("models and thinking beside the instruction (step 11.30)", () => {
  function composer(
    chosen: string,
    catalog: CatalogModel[] = CATALOG,
    handlers: {
      onChooseModel?: (model: string) => void;
      onManageModels?: () => void;
      onModelList?: (list: ModelList) => void;
    } = {},
  ) {
    render(
      <ComposerControls
        offered={list(catalog).favorites}
        modelList={list(catalog)}
        chosenModel={chosen}
        onChooseModel={handlers.onChooseModel ?? vi.fn()}
        onManageModels={handlers.onManageModels ?? vi.fn()}
        onModelList={handlers.onModelList ?? vi.fn()}
        length="mittel"
        onLength={vi.fn()}
        sceneOpen={false}
        onSceneOpen={vi.fn()}
        empty={true}
        phase="idle"
        seconds={0}
        busy={false}
        onStop={vi.fn()}
        onSend={vi.fn()}
      />,
    );
  }

  function thinkingButton(): HTMLElement {
    return screen.getByRole("button", { name: /Denken:/ });
  }

  it("opens the levels of the chosen model with wait and extra cost", async () => {
    const user = userEvent.setup();
    composer("x-ai/grok-4.6");
    expect(thinkingButton().textContent).toContain("niedrig");

    await user.click(thinkingButton());
    const panel = screen.getByRole("dialog", {
      name: "Vorab-Denken von Grok 4.6",
    });
    const levels = within(panel).getAllByRole("radio");
    expect(levels).toHaveLength(4);
    expect((levels[0] as HTMLInputElement).checked).toBe(true);
    const low = levels[0]?.closest("label");
    expect(low?.textContent).toContain("(Standard)");
    expect(low?.textContent).toContain("2–3 s");
    expect(low?.textContent).toContain("+0,0012 $");
    expect(
      within(panel)
        .getByRole("link", { name: "Einstellungen" })
        .getAttribute("href"),
    ).toBe("#/einstellungen");
  });

  it("saves a new level at once and hands the list on", async () => {
    const { calls } = fakeApi({
      "PUT /api/models/denken": ok(saved("x-ai/grok-4.6", "high")),
    });
    const onModelList = vi.fn();
    const user = userEvent.setup();
    composer("x-ai/grok-4.6", CATALOG, { onModelList });

    await user.click(thinkingButton());
    await user.click(screen.getByRole("radio", { name: /niedrig/ }));
    expect(calls).toEqual([]);
    await user.click(screen.getByRole("radio", { name: /^hoch/ }));

    await waitFor(() => {
      expect(onModelList).toHaveBeenCalledWith(saved("x-ai/grok-4.6", "high"));
    });
    expect(calls[0]?.body).toEqual({ model: "x-ai/grok-4.6", level: "high" });
  });

  it("reports a level that could not be saved", async () => {
    fakeApi({ "PUT /api/models/denken": fail(422, "Stufe passt nicht") });
    const user = userEvent.setup();
    composer("x-ai/grok-4.6");

    await user.click(thinkingButton());
    await user.click(screen.getByRole("radio", { name: /mittel/ }));

    expect(await screen.findByText(/Stufe passt nicht/)).toBeTruthy();
  });

  it("offers off and on for a model with a switch, dashes where nothing is known", async () => {
    const user = userEvent.setup();
    composer("deepseek/deepseek-v4.1-flash");

    await user.click(thinkingButton());
    const off = screen.getByRole("radio", { name: /aus/ }).closest("label");
    expect(off?.textContent).toBe("aus (Standard)––");
  });

  it("closes with the button, with Escape and with a click beside it", async () => {
    const user = userEvent.setup();
    composer("google/gemma-4-31b-it");
    const dialog = () => screen.queryByRole("dialog");

    await user.click(thinkingButton());
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    await user.click(thinkingButton());
    expect(dialog()).toBeNull();
    await user.click(thinkingButton());
    await user.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    await user.click(thinkingButton());
    await user.click(screen.getByRole("dialog"));
    expect(dialog()).not.toBeNull();
    await user.click(screen.getByLabelText("Länge"));
    expect(dialog()).toBeNull();
  });

  it("lists the favorites, searches the whole catalog and opens the management", async () => {
    const onChooseModel = vi.fn();
    const onManageModels = vi.fn();
    const user = userEvent.setup();
    composer("x-ai/grok-4.6", CATALOG, { onChooseModel, onManageModels });

    let panel = await openModels(user, "Grok 4.6");
    expect(within(panel).getByText("Favoriten")).toBeTruthy();
    await user.click(within(panel).getByTitle("x-ai/grok-4.6"));
    expect(onChooseModel).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();

    panel = await openModels(user);
    await user.type(within(panel).getByLabelText("Modell suchen"), "mistral");
    expect(within(panel).getByText("Treffer")).toBeTruthy();
    await user.click(within(panel).getByTitle("mistralai/mistral-large-2512"));
    expect(onChooseModel).toHaveBeenCalledWith("mistralai/mistral-large-2512");

    panel = await openModels(user);
    await user.type(
      within(panel).getByLabelText("Modell suchen"),
      "gibt es nicht",
    );
    expect(within(panel).getByText("Keine Treffer")).toBeTruthy();
    await user.click(await modelButton());
    expect(screen.queryByRole("dialog")).toBeNull();

    panel = await openModels(user);
    await user.click(
      within(panel).getByRole("button", { name: "Modelle verwalten …" }),
    );
    expect(onManageModels).toHaveBeenCalled();
  });

  it("names the first hits of a large catalog and searches the offered ones without catalog", async () => {
    const many = Array.from({ length: 40 }, (_, at) =>
      catalogModel(`viele/m-${String(at)}`, { name: `Viele: M ${String(at)}` }),
    );
    const user = userEvent.setup();
    composer("x-ai/grok-4.6", [GROK, ...many]);

    let panel = await openModels(user);
    await user.type(within(panel).getByLabelText("Modell suchen"), "viele");
    expect(within(panel).getByText("Treffer (erste 30)")).toBeTruthy();
    await user.keyboard("{Escape}");
    cleanup();

    composer("x-ai/grok-4.6", []);
    panel = await openModels(user, "x-ai/grok-4.6");
    await user.type(within(panel).getByLabelText("Modell suchen"), "gemma");
    expect(within(panel).getByTitle("google/gemma-4-31b-it")).toBeTruthy();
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
