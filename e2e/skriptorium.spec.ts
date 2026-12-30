import { crc32, deflateSync } from "node:zlib";
import { expect, test, type Locator, type Page } from "@playwright/test";
import type {
  CardTransferAnswer,
  CardTransferEstimate,
  ModelList,
} from "../ui/src/api";
import { E2E_PASSWORD } from "./global-setup";

async function login(page: Page, password = E2E_PASSWORD) {
  await page.goto("/");
  await page.getByLabel("Passwort").fill(password);
  await page.getByRole("button", { name: "Anmelden" }).click();
}

/** A button in the bar of symbols on the left (step 5.11). */
function bar(page: Page, name: string) {
  return page
    .getByRole("navigation", { name: "Bereiche" })
    .getByRole("button", { name, exact: true });
}

/** An area of the open world: Geschichten, Kanon, Import, Welt. */
function area(page: Page, name: string) {
  return page
    .getByRole("navigation", { name: "Bereiche der Welt" })
    .getByRole("link", { name, exact: true });
}

/** A world, story or chapter in the list on the left. */
function inList(page: Page, name: string) {
  return page
    .getByRole("navigation", { name: "Geschichten" })
    .getByRole("link", { name, exact: true });
}

/** Add a chapter to the open novel in the list on the left. */
async function addChapter(page: Page, title: string) {
  await page.getByRole("button", { name: "+ Kapitel" }).click();
  await page.getByLabel("Titel des neuen Kapitels").fill(title);
  await page.getByRole("button", { name: "Kapitel anlegen" }).click();
  await expect(page.getByLabel("Kapiteltitel")).toHaveValue(title);
}

/** Open the settings of the story in the bar on the right. */
async function storySettings(page: Page) {
  await page.getByRole("button", { name: "Kanon & Geschichte" }).click();
  await page.getByRole("button", { name: "Geschichte", exact: true }).click();
}

/** Create a world on the start page and open it. */
async function createWorld(page: Page, name: string) {
  // With worlds to choose from the form waits behind the button (step 12.17).
  const button = page.getByRole("button", { name: "Neue Welt" });
  const field = page.getByLabel("Name");
  await expect(button.or(field)).toBeVisible();
  if (await button.isVisible()) {
    await button.click();
  }
  await field.fill(name);
  await page.getByRole("button", { name: "Welt anlegen" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

/** Add an entry in the open canon (category by its identifier, e.g. "ort"; default "figur"). */
async function addEntry(
  page: Page,
  entry: { name: string; text: string; category?: string },
) {
  await page.getByRole("button", { name: "Neuer Eintrag" }).click();
  if (entry.category !== undefined) {
    await page
      .getByRole("combobox", { name: /^Kategorie/ })
      .selectOption(entry.category);
  }
  await page.getByLabel("Name").fill(entry.name);
  await page.getByLabel("Text").fill(entry.text);
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("button", { name: entry.name })).toBeVisible();
}

/** A valid PNG of one colour, built with the standard library (no image package needed). */
function solidPng(
  width: number,
  height: number,
  [red, green, blue]: readonly [number, number, number],
): Buffer {
  const chunk = (type: string, data: Buffer): Buffer => {
    const name = Buffer.from(type, "ascii");
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const check = Buffer.alloc(4);
    check.writeUInt32BE(crc32(Buffer.concat([name, data])));
    return Buffer.concat([length, name, data, check]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.writeUInt8(8, 8); // bits per channel
  header.writeUInt8(2, 9); // truecolour
  const row = Buffer.from([
    0,
    ...Array<number[]>(width).fill([red, green, blue]).flat(),
  ]);
  const rows = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/**
 * Offer one model that reads images; the list of the models comes from OpenRouter, which a test
 * run must not depend on ("Von der KI beschreiben lassen" needs such a model). Typed, so the
 * stand-in follows the interface's type of the answer.
 */
async function withImageModel(page: Page) {
  await page.route("**/api/models", async (route) => {
    const json: ModelList = {
      models: ["x-ai/grok-4.6"],
      default: "x-ai/grok-4.6",
      favorites: ["x-ai/grok-4.6"],
      tasks: {
        schreiben: null,
        weltenbau: null,
        kurzfassung: null,
        gesamtzusammenfassung: null,
        bildbeschreibung: null,
        aussehen: null,
        figurenassistent: null,
        bilderzeugung: null,
        chatauslese: null,
        chatauslese_ausweich: null,
        abgleich: null,
        kartenuebertragung: null,
        kartenuebertragung_ausweich: null,
      },
      catalog: [
        {
          id: "x-ai/grok-4.6",
          name: "Grok 4.6",
          provider: "x-ai",
          input_price: 2,
          output_price: 6,
          estimated_cost: 0.063,
          context_length: 500_000,
          moderated: false,
          thinking: null,
          checked: true,
          reads_images: true,
          thinking_levels: ["low", "medium", "high", "xhigh"],
          thinking_level: "low",
          thinking_preset: "low",
        },
      ],
      catalog_available: true,
    };
    await route.fulfill({ json });
  });
}

/** An answer of the provider as the server streams it: start, the text in one piece, done. */
function answerStream(text: string): string {
  const event = (name: string, data: unknown) =>
    `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
  return [
    event("start", {
      model: "x-ai/grok-4.6",
      estimated_tokens: 300,
      web_search: false,
    }),
    event("text", { text }),
    event("done", {
      input_tokens: 300,
      output_tokens: 40,
      cost_usd: null,
      finish_reason: "stop",
    }),
  ].join("");
}

test("refuses a wrong password", async ({ page }) => {
  await login(page, "das ist falsch und lang");
  await expect(page.getByRole("alert")).toHaveText("Passwort falsch");
});

test("session cookie and content security policy", async ({
  page,
  context,
}) => {
  await login(page);
  await expect(page.getByRole("heading", { name: "Welten" })).toBeVisible();
  const [cookie] = await context.cookies();
  expect(cookie).toMatchObject({
    name: "__Host-sitzung",
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    path: "/",
  });
  // CSP script-src 'self': an injected inline script does not run and is reported.
  const probe = await page.evaluate(async () => {
    const violation = new Promise<string>((resolve) => {
      document.addEventListener("securitypolicyviolation", (event) => {
        resolve(event.effectiveDirective);
      });
    });
    const script = document.createElement("script");
    script.textContent = "document.body.dataset.probe = 'lief'";
    document.head.appendChild(script);
    return {
      ran: document.body.dataset.probe ?? "nicht",
      blocked: await violation,
    };
  });
  expect(probe).toEqual({ ran: "nicht", blocked: "script-src-elem" });
  expect(await page.evaluate(() => document.cookie)).not.toContain("sitzung");
});

test("world, canon, import, story and manuscript survive a reload", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Die Salzmark");
  await expect(
    page.getByRole("heading", { name: "Die Salzmark" }),
  ).toBeVisible();

  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Neuer Eintrag" }).click();
  await page.getByLabel("Name").fill("Kael");
  await page.getByLabel("Text").fill("Fährmann über den Salzsee.");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("button", { name: "Kael" })).toBeVisible();

  await area(page, "Import").click();
  await page
    .getByLabel("oder Text einfügen")
    .fill("# Orte\n\n## Salzsee\nWeit und weiß.\n");
  await page.getByRole("button", { name: "Vorschau" }).click();
  await page.getByRole("button", { name: "Übernehmen" }).click();
  await expect(page.getByText(/1 neu, 0 überschrieben/)).toBeVisible();

  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Die Überfahrt");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Aufbruch");
  const editor = page.getByLabel("Manuskript");
  await editor.click();
  await page.keyboard.type("Kael stieß das Boot ab. <script>alert(1)</script>");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Gespeichert.")).toBeVisible();

  // The address keeps the chapter open across a reload (step 5.11).
  await page.reload();
  await expect(page).toHaveURL(
    /#\/welt\/die-salzmark\/geschichte\/die-ueberfahrt\/kapitel\/1$/,
  );
  await expect(page.getByLabel("Manuskript")).toHaveText(
    "Kael stieß das Boot ab. <script>alert(1)</script>",
  );
  await page.goBack();
  await expect(inList(page, "Die Überfahrt")).toBeVisible();

  await bar(page, "Abmelden").click();
  await expect(page.getByRole("button", { name: "Anmelden" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Anmelden" })).toBeVisible();
});

test("password change form reaches the server", async ({ page }) => {
  await login(page);
  await bar(page, "Konto").click();
  await page
    .getByLabel("Bisheriges Passwort")
    .fill("nicht das richtige Passwort");
  await page
    .getByLabel("Neues Passwort", { exact: true })
    .fill("ein ganz neues Passwort 1");
  await page
    .getByLabel("Neues Passwort wiederholen")
    .fill("ein ganz neues Passwort 1");
  await page.getByRole("button", { name: "Passwort ändern" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Bisheriges Passwort falsch",
  );
  await expect(page.getByText("(diese Sitzung)")).toBeVisible();
});

test("@ menu names an entry; taken-over AI text is appended and saved", async ({
  page,
}) => {
  // The provider stream is replaced in the browser; the server stays real (saving, reload).
  let sent: unknown = null;
  await page.route("**/chapters/1/write", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: [
        'event: start\ndata: {"model": "x-ai/grok-4.6", "estimated_tokens": 300}\n\n',
        'event: text\ndata: {"text": "Nebel lag über dem Wasser."}\n\n',
        'event: done\ndata: {"input_tokens": 300, "output_tokens": 8, "cost_usd": null, "finish_reason": "stop"}\n\n',
      ].join(""),
    });
  });
  await login(page);
  await createWorld(page, "Die Nebelküste");
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Neuer Eintrag" }).click();
  await page.getByLabel("Name").fill("Mira");
  await page.getByLabel("Text").fill("Zöllnerin mit einer Narbe am Kinn.");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("button", { name: "Mira" })).toBeVisible();
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Am Ufer");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Ankunft");
  await page.getByLabel("Manuskript").click();
  await page.keyboard.type("Das Boot lief auf Grund.");

  await page.getByLabel(/Anweisung an die KI/).click();
  await page.keyboard.type("@Mi");
  await expect(page.getByRole("option", { name: /Mira/ })).toBeVisible();
  await waitForCompletionInteraction(page);
  await page.keyboard.press("Enter");
  // The space behind the name comes with the choice (step 5.17).
  await page.keyboard.type("kommt.");
  await expect(page.getByText("Herangezogen: Mira")).toBeVisible();
  // The recognised name stands out in the instruction field (step 5.18).
  await expect(page.locator(".editor.instruction .cm-mention")).toHaveText(
    "@Mira",
  );

  await page.getByRole("button", { name: "Weiterschreiben" }).click();
  await expect(page.getByLabel("Vorschlag der KI")).toHaveValue(
    "Nebel lag über dem Wasser.",
  );
  await page.getByRole("button", { name: "Übernehmen" }).click();
  await expect(page.getByLabel("Vorschlag der KI")).toBeHidden();
  expect(sent).toEqual({
    instruction: "@Mira kommt.",
    references: ["mira"],
    model: "x-ai/grok-4.6",
    length: "mittel",
    scene: null,
  });

  await page.reload();
  await expect(page.getByLabel("Manuskript")).toHaveText(
    "Das Boot lief auf Grund.Nebel lag über dem Wasser.",
  );
});

test("a guest from another world is bound in and named with @", async ({
  page,
}) => {
  // Step 3.7 (FR-017): the provider stream is replaced; binding and menu run for real.
  let sent: unknown = null;
  await page.route("**/chapters/1/write", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: 'event: text\ndata: {"text": "Reif lag auf dem Steg."}\n\n',
    });
  });
  await login(page);
  await createWorld(page, "Das Frostreich");
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Neuer Eintrag" }).click();
  await page.getByLabel("Name").fill("Eiskönigin");
  await page.getByLabel("Text").fill("Herrscht über den Frost, trägt Reif.");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("button", { name: "Eiskönigin" })).toBeVisible();

  await bar(page, "Welten").click();
  await createWorld(page, "Die Salzbucht");
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Gastspiel");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await storySettings(page);
  await page.getByText(/Gäste aus anderen Welten/).click();
  await page.getByLabel("Welt des Gastes").selectOption("das-frostreich");
  await page.getByLabel("Gast-Eintrag").selectOption("eiskoenigin");
  await page.getByRole("button", { name: "Als Gast einbinden" }).click();
  await expect(page.getByText("Eiskönigin aus Das Frostreich")).toBeVisible();
  await addChapter(page, "Ankunft");

  await page.getByLabel(/Anweisung an die KI/).click();
  await page.keyboard.type("@Eis");
  await expect(
    page.getByRole("option", { name: /Eiskönigin.*Gast/ }),
  ).toBeVisible();
  await waitForCompletionInteraction(page);
  await page.keyboard.press("Enter");
  await expect(page.getByText("Herangezogen: Eiskönigin (Gast)")).toBeVisible();
  await page.getByRole("button", { name: "Weiterschreiben" }).click();
  await expect(page.getByLabel("Vorschlag der KI")).toHaveValue(
    "Reif lag auf dem Steg.",
  );
  expect(sent).toMatchObject({ references: ["eiskoenigin"] });
});

test("a marked passage goes into the canon or into this story only", async ({
  page,
}) => {
  // Step 3.8 (FR-015, FR-024): mark, suggest, choose the target, save – all real.
  await login(page);
  await createWorld(page, "Das Aschenland");
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Neuer Eintrag" }).click();
  await page.getByLabel("Name").fill("Aschenfürst");
  await page.getByLabel("Text").fill("Herrscht über die Glut.");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("button", { name: "Aschenfürst" })).toBeVisible();

  await bar(page, "Welten").click();
  await createWorld(page, "Die Kreideküste");
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Neuer Eintrag" }).click();
  await page.getByLabel("Name").fill("Tamsin");
  await page.getByLabel("Text").fill("Lotsin an der Kreideküste.");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("button", { name: "Tamsin" })).toBeVisible();
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Kreidefelsen");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await storySettings(page);
  await page.getByText(/Gäste aus anderen Welten/).click();
  await page.getByLabel("Welt des Gastes").selectOption("das-aschenland");
  await page.getByLabel("Gast-Eintrag").selectOption("aschenfuerst");
  await page.getByRole("button", { name: "Als Gast einbinden" }).click();
  await expect(page.getByText("Aschenfürst aus Das Aschenland")).toBeVisible();
  await addChapter(page, "Brandung");
  await page.getByLabel("Manuskript").click();
  await page.keyboard.type("Tamsin fürchtet tiefes Wasser.");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Der Aschenfürst lacht nie.");

  // Into the canon of the world: mark the first line, two clicks.
  await page.keyboard.press("ControlOrMeta+Home");
  await page.keyboard.press("Shift+End");
  let started = Date.now();
  await page.getByRole("button", { name: "In den Kanon" }).click();
  await expect(
    page.getByRole("combobox", { name: "Eintrag", exact: true }),
  ).toHaveValue("tamsin");
  await page.getByRole("button", { name: "Eintragen" }).click();
  await expect(page.getByText("Kanon-Eintrag „Tamsin“ ergänzt.")).toBeVisible();
  expect(Date.now() - started).toBeLessThan(10_000);

  // A fact about the guest: the story only is preset.
  await page.getByLabel("Manuskript").click();
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.press("Shift+Home");
  started = Date.now();
  await page.getByRole("button", { name: "In den Kanon" }).click();
  await expect(page.getByLabel("Nur diese Geschichte")).toBeChecked();
  await page.getByRole("button", { name: "Eintragen" }).click();
  await expect(
    page.getByText("Fakt zu „Aschenfürst“ gilt nur in dieser Geschichte."),
  ).toBeVisible();
  expect(Date.now() - started).toBeLessThan(10_000);
  await page.getByText("Fakten dieser Geschichte (1)").click();
  await expect(
    page.getByText("Aschenfürst: Der Aschenfürst lacht nie."),
  ).toBeVisible();

  await page.reload();
  await inList(page, "Die Kreideküste").click();
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Tamsin" }).click();
  // The entry has its own address and stays open after a reload (step 5.11 part 3).
  await expect(page).toHaveURL(/#\/welt\/die-kreidekueste\/kanon\/tamsin$/);
  await page.reload();
  await expect(page.getByRole("article")).toContainText(
    "Tamsin fürchtet tiefes Wasser.",
  );
  await page.getByRole("button", { name: "Bearbeiten" }).click();
  await expect(page.getByLabel("Text")).toHaveValue(
    "Lotsin an der Kreideküste.\n\nTamsin fürchtet tiefes Wasser.",
  );
  await inList(page, "Das Aschenland").click();
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: "Aschenfürst" }).click();
  await expect(page.getByRole("article")).toContainText(
    "Herrscht über die Glut.",
  );
  await expect(page.getByRole("article")).not.toContainText("lacht nie");
});

test("the model of a story survives a reload; costs of the month are shown", async ({
  page,
}) => {
  // Step 3.9 (FR-018, ADR-023): no provider in this run, so the month has no requests.
  await login(page);
  await createWorld(page, "Die Moorlande");
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Nebelpfad");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Aufbruch");
  // With the catalog the button names the model by its short name, without one (no network)
  // by its identifier.
  const model = page.getByRole("button", { name: /^Modell: / });
  // Preset since step 5.7 (ADR-044); qwen3.8-max is the second start favorite (ADR-055).
  await expect(model).toHaveAccessibleName(
    /^Modell: (x-ai\/grok-4\.6|Grok 4\.6)$/,
  );
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith("/stories/nebelpfad"),
  );
  // Step 11.30: the model button opens the favorites in a panel above the line.
  await model.click();
  const panel = page.getByRole("dialog", { name: "Modell wählen" });
  await panel.getByTitle("qwen/qwen3.8-max-0902").click();
  expect((await saved).status()).toBe(200);

  await page.reload();
  await expect(model).toHaveAccessibleName(/qwen3\.8.max/i);

  // Step 5.12 (ADR-055): the catalog opens from the model panel, with or without network.
  await model.click();
  await panel.getByRole("button", { name: "Modelle verwalten …" }).click();
  const manager = page.getByRole("dialog", { name: "Modelle verwalten" });
  await expect(manager.getByText(/OpenRouter/).first()).toBeVisible();
  await manager.getByRole("button", { name: "Fertig" }).click();
  await expect(manager).toBeHidden();
  await expect(model).toHaveAccessibleName(/qwen3\.8.max/i);

  await bar(page, "Konto").click();
  await expect(page.getByText(/ für \d+ Anfrage/)).toBeVisible();
});

test("the thinking of the chosen model is set beside the instruction", async ({
  page,
}) => {
  // Step 11.30 (rework of 11.28, ADR-134): levels of the model in a panel above the line.
  await withImageModel(page);
  let sent: unknown = null;
  await page.route("**/api/models/denken", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 422, json: { detail: "nur geprobt" } });
  });
  await login(page);
  await createWorld(page, "Die Denkmark");
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Vorab");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Erstes");

  await page.getByRole("button", { name: /Denken:/ }).click();
  const panel = page.getByRole("dialog", { name: "Vorab-Denken von Grok 4.6" });
  await expect(panel.getByRole("radio")).toHaveCount(4);
  await expect(panel.getByRole("radio", { name: /niedrig/ })).toBeChecked();
  await panel.getByRole("radio", { name: /mittel/ }).click();
  await expect(panel.getByText("nur geprobt")).toBeVisible();
  expect(sent).toEqual({ model: "x-ai/grok-4.6", level: "medium" });
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("a default style is set for the story; a new chapter takes it over", async ({
  page,
}) => {
  // Step 5.6 (ADR-053): the default is copied into chapters created afterwards.
  await login(page);
  await createWorld(page, "Die Nachtmark");
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Schattenspiel");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Eins");
  await page.getByRole("button", { name: "Weitere Knöpfe" }).click();
  await expect(page.getByText("Schreibweise Kapitel 1:")).toBeVisible();
  await expect(page.getByText("keine", { exact: true })).toBeVisible();

  await storySettings(page);
  const story = page.getByRole("region", {
    name: "Genre und Schreibweise der Geschichte",
  });
  await story.getByRole("button", { name: "Thriller", exact: true }).click();
  await story.getByRole("button", { name: "düster", exact: true }).click();
  await story.getByRole("button", { name: "atemlos", exact: true }).click();
  await story.getByRole("button", { name: "Speichern" }).click();
  await expect(story.getByText("Gespeichert.")).toBeVisible();

  await addChapter(page, "Zwei");
  await page.getByRole("button", { name: "Weitere Knöpfe" }).click();
  await expect(page.getByText("Schreibweise Kapitel 2:")).toBeVisible();
  await expect(page.getByText("düster · atemlos")).toBeVisible();
  const chapter = page.getByRole("region", {
    name: "Schreibweise dieses Kapitels (Kapitel 2)",
  });
  // The bar stays open when a chapter is added; open it only if it was closed.
  if (!(await chapter.isVisible())) {
    await storySettings(page);
  }
  await expect(
    chapter.getByRole("button", { name: "düster", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await page.getByRole("button", { name: "Weitere Knöpfe" }).click();
  await expect(page.getByText("düster · atemlos")).toBeVisible();
});

/**
 * The `@` menu ignores Enter for 75 ms after it opens (`interactionDelay` of
 * @codemirror/autocomplete, against accidental choices); an Enter within that time
 * is a line break. Wait past it before choosing, as a person would.
 */
async function waitForCompletionInteraction(page: Page): Promise<void> {
  await page.waitForTimeout(150);
}

test("a long chapter opens at its end with the writing area close by", async ({
  page,
}) => {
  // Steps 5.9, 5.11 (FR-022): the chapter scrolls like a chat and opens at the end of the text.
  await login(page);
  await createWorld(page, "Die Lange Nacht");
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Endlos");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Lang");
  await expect(page.getByLabel("Manuskript")).toBeVisible();
  const text = Array.from(
    { length: 300 },
    (_, index) => `Absatz ${String(index + 1)}: Die Nacht wollte nicht enden.`,
  ).join("\n\n");
  const status = await page.evaluate(async (body) => {
    const response = await fetch(
      "/api/worlds/die-lange-nacht/stories/endlos/chapters/1",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Lang", text: body }),
      },
    );
    return response.status;
  }, text);
  expect(status).toBe(200);

  await page.reload();
  const last = page.getByText("Absatz 300: Die Nacht wollte nicht enden.");
  await expect(last).toBeInViewport();
  await expect(
    page.getByText("Absatz 1: Die Nacht", { exact: false }),
  ).not.toBeInViewport();
  await expect(
    page.getByRole("button", { name: "Weitere Knöpfe" }),
  ).toBeInViewport();
  await expect(page.getByLabel(/Anweisung an die KI/)).toBeInViewport();
});

test("without a connection the installed app shows a notice and keeps no texts", async ({
  page,
  context,
}) => {
  // Steps 5.21 (FR-032) and ADR-048: manifest, a service worker that keeps one static page.
  await login(page);
  // The login must be through before the reload below (scrypt takes a while on CI runners).
  await expect(page.getByRole("heading", { name: "Welten" })).toBeVisible();
  const manifest = await page.request.get("/manifest.webmanifest");
  expect(manifest.headers()["content-type"]).toContain(
    "application/manifest+json",
  );
  expect(await manifest.json()).toMatchObject({
    display: "standalone",
    start_url: "/",
  });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // After a reload the worker controls the page; pages still come from the network.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Welten" })).toBeVisible();
  expect(
    await page.evaluate(() => navigator.serviceWorker.controller !== null),
  ).toBe(true);

  // Open a chapter with text, so answers of the interface pass by the worker.
  await createWorld(page, `Funkstille ${String(Date.now())}`);
  await page.getByLabel("Titel").fill("Ohne Netz");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Stille");
  await page.getByLabel("Manuskript").click();
  await page.keyboard.type("Kein Wort davon gehört ins Gerät.");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Gespeichert.")).toBeVisible();

  await context.setOffline(true);
  const answer = await page.evaluate(async () => {
    try {
      const response = await fetch("/api/worlds");
      return `Antwort ${String(response.status)}`;
    } catch {
      return "kein Netz";
    }
  });
  expect(answer).toBe("kein Netz");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Keine Verbindung" }),
  ).toBeVisible();
  const stored = await page.evaluate(async () => {
    const urls: string[] = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        urls.push(new URL(request.url).pathname);
      }
    }
    return urls;
  });
  expect(stored).toEqual(["/offline.html"]);

  // Back online: the notice has no script and leads to the start; the text is on the server.
  await context.setOffline(false);
  await page.getByRole("link", { name: "Erneut versuchen" }).click();
  await expect(page.getByRole("heading", { name: "Welten" })).toBeVisible();
  await page.goBack();
  await page.reload();
  await expect(page.getByLabel("Manuskript")).toHaveText(
    "Kein Wort davon gehört ins Gerät.",
  );
});

test("the world builder keeps its conversation; proposals are taken over through the preview", async ({
  page,
}) => {
  // Step 8.8 (FR-029, ADR-064, ADR-087): the provider stream is replaced in the browser;
  // preview, import and saving run against the real server.
  const proposal = (text: string) =>
    `${text}\n\n\`\`\`kanon\n# Figuren\n\n## Brin Tolliver\nAliasse: Der Leuchtwart\n\n${text}\n\`\`\`\n`;
  const answers = [
    proposal("Wärter des Leuchtturms, wacht über die Hafeneinfahrt."),
    proposal("Greiser Wärter des Leuchtturms, trägt stets eine Laterne."),
  ];
  const sent: unknown[] = [];
  await page.route("**/worlds/*/worldbuilder", async (route) => {
    const answer = answers[sent.length];
    sent.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: answerStream(answer ?? ""),
    });
  });
  await login(page);
  await createWorld(page, "Der Mondhafen");
  await area(page, "Kanon").click();
  await page.getByRole("button", { name: /Weltenbauer/ }).click();
  const builder = page.getByRole("region", { name: "Weltenbauer" });
  const field = builder.getByLabel("Nachricht an den Weltenbauer");

  // First message: the answer carries a proposal that is taken over as a new entry.
  await field.click();
  await page.keyboard.type("Entwirf einen Leuchtturmwärter.");
  await builder.getByRole("button", { name: "Senden" }).click();
  await expect(builder.getByText("wacht über die Hafeneinfahrt")).toBeVisible();
  expect(sent[0]).toEqual({
    messages: [{ role: "user", content: "Entwirf einen Leuchtturmwärter." }],
    references: [],
    model: "x-ai/grok-4.6",
    web_search: false,
  });
  await builder.getByRole("button", { name: "Als Kanon übernehmen" }).click();
  const preview = page.getByRole("dialog", { name: "Als Kanon übernehmen" });
  await expect(preview.getByText("Vorschau: 1 Einträge")).toBeVisible();
  await expect(preview.getByLabel("Kategorie für Brin Tolliver")).toHaveValue(
    "figur",
  );
  await preview.getByRole("button", { name: "Übernehmen" }).click();
  await expect(
    preview.getByText("Übernommen: 1 neu, 0 überschrieben, 0 übersprungen."),
  ).toBeVisible();
  await preview.getByRole("button", { name: "Zurück zum Weltenbauer" }).click();
  await expect(preview).toBeHidden();

  // The conversation stays: also when an entry is opened and the world builder opened again.
  await expect(
    builder.getByText("Entwirf einen Leuchtturmwärter."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Brin Tolliver" }).click();
  await expect(builder).toBeHidden();
  await expect(page.getByRole("article")).toContainText(
    "wacht über die Hafeneinfahrt",
  );
  await page.getByRole("button", { name: /Weltenbauer/ }).click();
  await expect(
    builder.getByText("Entwirf einen Leuchtturmwärter."),
  ).toBeVisible();

  // Second message in the same conversation: the earlier turns go along; the revised entry
  // meets the existing one and replaces it only after the author agrees.
  await field.click();
  await page.keyboard.type("Mach ihn älter.");
  await builder.getByRole("button", { name: "Senden" }).click();
  await expect(builder.getByText("trägt stets eine Laterne")).toBeVisible();
  expect(sent[1]).toEqual({
    messages: [
      { role: "user", content: "Entwirf einen Leuchtturmwärter." },
      { role: "assistant", content: answers[0] },
      { role: "user", content: "Mach ihn älter." },
    ],
    references: [],
    model: "x-ai/grok-4.6",
    web_search: false,
  });
  await builder
    .getByRole("button", { name: "Als Kanon übernehmen" })
    .last()
    .click();
  await preview.getByLabel(/existiert schon – überschreiben/).check();
  await preview.getByRole("button", { name: "Übernehmen" }).click();
  await expect(
    preview.getByText("Übernommen: 0 neu, 1 überschrieben, 0 übersprungen."),
  ).toBeVisible();
  await preview.getByRole("button", { name: "Zurück zum Weltenbauer" }).click();

  // Both steps are on the server; the conversation itself is not (it is lost on a reload).
  await page.reload();
  await page.getByRole("button", { name: "Brin Tolliver" }).click();
  await expect(page.getByRole("article")).toContainText(
    "Greiser Wärter des Leuchtturms, trägt stets eine Laterne.",
  );
  await expect(page.getByRole("article")).not.toContainText(
    "wacht über die Hafeneinfahrt",
  );
  await expect(page.getByRole("article")).toContainText("Auch: Der Leuchtwart");
  expect(sent).toHaveLength(2);
});

test("an uploaded image is described by the AI; the looks replace the old section", async ({
  page,
}) => {
  // Steps 7.6, 7.13, 8.4 (ADR-072, ADR-074, ADR-083): upload, storing and showing the image run
  // for real; the description stream and the model list (OpenRouter) are replaced.
  let sent: unknown = null;
  await withImageModel(page);
  await page.route("**/entries/*/images/*/describe", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: answerStream("Schmal gebaut, rotes Haar, Sommersprossen."),
    });
  });
  await login(page);
  await createWorld(page, "Die Fährstadt");
  await area(page, "Kanon").click();
  await addEntry(page, {
    name: "Ysolde",
    text: "Ysolde führt die Fähre.\n\n## Aussehen\n\nAlt und grau.\n\n## Herkunft\n\nSie stammt vom Salzsee.",
  });
  await page.getByRole("button", { name: "Ysolde" }).click();

  // Upload: the browser shrinks the file, the server checks and stores it.
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page
      .getByRole("button", { name: "Bild hinzufügen" })
      .click()
      .then(() =>
        page.getByRole("menuitem", { name: "Bild hochladen" }).click(),
      ),
  ]);
  await chooser.setFiles({
    name: "ysolde.png",
    mimeType: "image/png",
    buffer: solidPng(48, 32, [180, 90, 40]),
  });
  const main = page.getByRole("img", { name: "Ysolde, Hauptbild" });
  await expect(
    page.getByText("1 Bild · Tipp auf ein Bild zeigt es groß"),
  ).toBeVisible();
  await expect
    .poll(() => main.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(48);

  // Describe the image; the proposal replaces the section that already has text.
  await main.click();
  const viewer = page.getByRole("dialog", { name: "Ysolde, Bild 1 von 1" });
  await viewer
    .getByRole("button", { name: "✨ Von der KI beschreiben lassen" })
    .click();
  await viewer
    .getByRole("button", { name: "Beschreiben lassen", exact: true })
    .click();
  await expect(viewer.getByLabel("Beschreibung")).toHaveValue(
    "Schmal gebaut, rotes Haar, Sommersprossen.",
  );
  expect(sent).toEqual({ model: "x-ai/grok-4.6" });
  await viewer
    .getByRole("button", { name: "Übernehmen als „Aussehen“" })
    .click();
  const ask = page.getByRole("dialog", { name: "„Aussehen“ hat schon Text" });
  await expect(ask.getByText("Alt und grau.")).toBeVisible();
  await ask.getByRole("button", { name: "Ersetzen" }).click();
  await expect(ask).toBeHidden();
  await expect(viewer.getByLabel("Beschreibung")).toBeHidden();
  await viewer.getByRole("button", { name: "Schließen" }).click();
  await expect(page.getByRole("article")).toContainText(
    "Schmal gebaut, rotes Haar",
  );
  await expect(page.getByRole("article")).not.toContainText("Alt und grau.");

  // After a reload: new text in the section, the rest of the entry untouched, image still there.
  await page.reload();
  await expect(page.getByRole("article")).toContainText(
    "Schmal gebaut, rotes Haar",
  );
  await expect(page.getByRole("article")).not.toContainText("Alt und grau.");
  await expect
    .poll(() =>
      page
        .getByRole("img", { name: "Ysolde, Hauptbild" })
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBe(48);
  await page.getByRole("button", { name: "Bearbeiten" }).click();
  await expect(page.getByLabel("Text")).toHaveValue(
    "Ysolde führt die Fähre.\n\n## Aussehen\n\nSchmal gebaut, rotes Haar, Sommersprossen.\n\n## Herkunft\n\nSie stammt vom Salzsee.",
  );
});

test("a map is uploaded and marked; the point leads to its canon entry", async ({
  page,
}) => {
  // Steps 7.10, 7.14 (ADR-073, ADR-079): upload, storing and markers run against the real server.
  await login(page);
  await createWorld(page, "Das Nordmeer");
  await area(page, "Kanon").click();
  await addEntry(page, {
    name: "Sturmhafen",
    text: "Hafenstadt am Rand der Welt.",
    category: "ort",
  });

  await area(page, "Karten").click();
  await page.getByRole("button", { name: "＋ Karte hinzufügen" }).click();
  await page.getByLabel("Datei").setInputFiles({
    name: "seekarte.png",
    mimeType: "image/png",
    buffer: solidPng(300, 200, [40, 90, 160]),
  });
  // The name is taken from the file's name until the author writes one.
  await expect(page.getByLabel("Name")).toHaveValue("seekarte");
  await page.getByLabel("Name").fill("Seekarte des Nordens");
  await page.getByRole("button", { name: "Speichern" }).click();
  await page.getByRole("button", { name: "Seekarte des Nordens" }).click();

  const viewer = page.getByRole("dialog", {
    name: "Karte Seekarte des Nordens",
  });
  const image = viewer.getByRole("img", { name: "Seekarte des Nordens" });
  await expect
    .poll(() =>
      image.evaluate((element: HTMLImageElement) => element.naturalWidth),
    )
    .toBe(300);
  // The box of the map takes the shape of the image once it has loaded; only then points sit right.
  const content = viewer.getByTestId("map-content");
  await expect
    .poll(async () => {
      const box = await content.boundingBox();
      return box === null
        ? 0
        : Math.round((box.width / box.height) * 100) / 100;
    })
    .toBe(1.5);

  // Mark: a tap at a quarter of the width and half of the height, then choose the entry.
  await viewer.getByRole("button", { name: "Markieren" }).click();
  const box = await content.boundingBox();
  if (box === null) {
    throw new Error("map without a box");
  }
  await content.click({
    position: { x: box.width * 0.25, y: box.height * 0.5 },
  });
  await viewer.getByLabel("Welcher Eintrag liegt hier?").fill("sturm");
  await viewer.getByRole("button", { name: /Sturmhafen/ }).click();
  await viewer.getByRole("button", { name: "Setzen" }).click();
  await expect(
    viewer.getByRole("button", { name: "Sturmhafen", exact: true }),
  ).toBeVisible();
  await viewer.getByRole("button", { name: "Fertig" }).click();
  await viewer.getByRole("button", { name: "Schließen" }).click();

  // The map and its point are on the server.
  await page.reload();
  const maps = await page.evaluate(async () => {
    const response = await fetch("/api/worlds");
    const worlds = (await response.json()) as {
      id: string;
      maps: {
        name: string;
        markers: { entry: string; x: number; y: number }[];
      }[];
    }[];
    return worlds.find((world) => world.id === "das-nordmeer")?.maps;
  });
  expect(maps).toHaveLength(1);
  expect(maps?.[0]?.name).toBe("Seekarte des Nordens");
  expect(maps?.[0]?.markers).toHaveLength(1);
  expect(maps?.[0]?.markers[0]?.entry).toBe("sturmhafen");
  expect(maps?.[0]?.markers[0]?.x).toBeCloseTo(0.25, 1);
  expect(maps?.[0]?.markers[0]?.y).toBeCloseTo(0.5, 1);

  // A tap on the point shows the name; a tap on the name opens the entry.
  await page.getByRole("button", { name: "Seekarte des Nordens" }).click();
  await viewer.getByRole("button", { name: "Sturmhafen", exact: true }).click();
  await viewer.getByRole("button", { name: /Sturmhafen ›/ }).click();
  await expect(page).toHaveURL(/#\/welt\/das-nordmeer\/kanon\/sturmhafen$/);
  await expect(page.getByRole("article")).toContainText(
    "Hafenstadt am Rand der Welt.",
  );
});

test("the AI describes a map; its text is added below the section the description already has", async ({
  page,
}) => {
  // Steps 7.13, 8.4 (ADR-074, ADR-083): "Abbrechen" changes nothing, "Darunter ergänzen" keeps
  // the old text and everything around it; the description stream and the model list are replaced.
  let sent: unknown = null;
  await withImageModel(page);
  await page.route("**/maps/*/describe", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: answerStream("Zwei Buchten im Süden."),
    });
  });
  await login(page);
  await createWorld(page, "Die Salzküste");
  await area(page, "Welt").click();
  const description = page.getByLabel("Beschreibung und Grundregeln");
  const before =
    "Ein Küstenland.\n\n## Geografie – Kartenblatt\n\nSteile Klippen im Norden.\n\n## Klima\n\nRau und windig.";
  await description.fill(before);
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Gespeichert.")).toBeVisible();

  await area(page, "Karten").click();
  await page.getByRole("button", { name: "＋ Karte hinzufügen" }).click();
  await page.getByLabel("Datei").setInputFiles({
    name: "kartenblatt.png",
    mimeType: "image/png",
    buffer: solidPng(300, 200, [120, 160, 90]),
  });
  await page.getByLabel("Name").fill("Kartenblatt");
  await page.getByRole("button", { name: "Speichern" }).click();
  await page.getByRole("button", { name: "Kartenblatt" }).click();
  const viewer = page.getByRole("dialog", { name: "Karte Kartenblatt" });
  await viewer
    .getByRole("button", { name: "✨ Von der KI beschreiben lassen" })
    .click();
  await viewer
    .getByRole("button", { name: "Beschreiben lassen", exact: true })
    .click();
  await expect(viewer.getByLabel("Beschreibung")).toHaveValue(
    "Zwei Buchten im Süden.",
  );
  expect(sent).toEqual({ model: "x-ai/grok-4.6" });

  // The section "Geografie – Kartenblatt" has text: the question comes up; cancelling leaves it.
  const take = viewer.getByRole("button", {
    name: "In die Weltbeschreibung übernehmen",
  });
  await take.click();
  const ask = page.getByRole("dialog", {
    name: "„Geografie – Kartenblatt“ hat schon Text",
  });
  await expect(ask.getByText("Steile Klippen im Norden.")).toBeVisible();
  await ask.getByRole("button", { name: "Abbrechen" }).click();
  await expect(ask).toBeHidden();
  await expect(viewer.getByLabel("Beschreibung")).toHaveValue(
    "Zwei Buchten im Süden.",
  );
  await take.click();
  await ask.getByRole("button", { name: "Darunter ergänzen" }).click();
  await expect(ask).toBeHidden();
  await expect(viewer.getByLabel("Beschreibung")).toBeHidden();
  await viewer.getByRole("button", { name: "Schließen" }).click();

  // On the server: the old text stays, the new one stands below it, the other sections are untouched.
  await page.reload();
  await area(page, "Welt").click();
  await expect(page.getByLabel("Beschreibung und Grundregeln")).toHaveValue(
    "Ein Küstenland.\n\n## Geografie – Kartenblatt\n\nSteile Klippen im Norden.\n\nZwei Buchten im Süden.\n\n## Klima\n\nRau und windig.",
  );
});

test("a picture from the canon goes into a chapter on a narrow screen and into the e-book (10.6)", async ({
  page,
}) => {
  // The tools stand behind "＋"; "＋ Bild" must keep them open for its menu.
  await login(page);
  await createWorld(page, "Die Bildstadt");
  await area(page, "Kanon").click();
  await addEntry(page, { name: "Ysolde", text: "Ysolde führt die Fähre." });
  await page.getByRole("button", { name: "Ysolde" }).click();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page
      .getByRole("button", { name: "Bild hinzufügen" })
      .click()
      .then(() =>
        page.getByRole("menuitem", { name: "Bild hochladen" }).click(),
      ),
  ]);
  await chooser.setFiles({
    name: "ysolde.png",
    mimeType: "image/png",
    buffer: solidPng(48, 32, [180, 90, 40]),
  });
  await expect(
    page.getByText("1 Bild · Tipp auf ein Bild zeigt es groß"),
  ).toBeVisible();
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Die Fahrt");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Eins");
  await page.getByLabel("Manuskript").click();
  await page.keyboard.type("Erster Absatz.");

  await page.setViewportSize({ width: 820, height: 900 });
  await page.getByRole("button", { name: "Weitere Knöpfe" }).click();
  await page.getByRole("button", { name: "＋ Bild" }).click();
  await page.getByRole("menuitem", { name: "Aus dem Kanon …" }).click();
  await page.getByRole("button", { name: "Einfügen" }).click();

  await expect(page.getByLabel("Manuskript")).toContainText(
    /!\[Ysolde\]\(bild:bild-[0-9a-f]{12}\.jpg\)/,
  );
  const preview = page.locator("img.manuscript-picture");
  await expect
    .poll(() =>
      preview.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBe(48);
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Gespeichert.")).toBeVisible();

  const book = await page.request.post(
    "/api/worlds/die-bildstadt/stories/die-fahrt/export/epub",
    { data: {}, headers: { Origin: new URL(page.url()).origin } },
  );
  expect(book.status()).toBe(200);
  expect((await book.body()).toString("latin1")).toMatch(
    /OEBPS\/bilder\/bild-[0-9a-f]{12}\.jpg/,
  );
});

test("the picture dialog comes into view below a long chapter on a wide screen (10.6)", async ({
  page,
}) => {
  // The dialog opens above the text; in a long chapter the marked passage is far below it.
  await login(page);
  await createWorld(page, "Die Langstadt");
  await area(page, "Kanon").click();
  await addEntry(page, { name: "Ysolde", text: "Ysolde führt die Fähre." });
  await page.getByRole("button", { name: "Ysolde" }).click();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page
      .getByRole("button", { name: "Bild hinzufügen" })
      .click()
      .then(() =>
        page.getByRole("menuitem", { name: "Bild hochladen" }).click(),
      ),
  ]);
  await chooser.setFiles({
    name: "ysolde.png",
    mimeType: "image/png",
    buffer: solidPng(48, 32, [180, 90, 40]),
  });
  await expect(
    page.getByText("1 Bild · Tipp auf ein Bild zeigt es groß"),
  ).toBeVisible();
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Die lange Fahrt");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Eins");
  await page.getByLabel("Manuskript").click();
  await page.keyboard.insertText(
    Array.from(
      { length: 80 },
      (_, at) => `Absatz ${String(at + 1)} über die Fähre und den Nebel.`,
    ).join("\n\n"),
  );

  await page.getByRole("button", { name: "Weitere Knöpfe" }).click();
  await page.getByRole("button", { name: "＋ Bild" }).click();
  await page.getByRole("menuitem", { name: "Aus dem Kanon …" }).click();
  const dialog = page.getByRole("group", { name: "Bild aus dem Kanon" });
  await expect(dialog).toBeInViewport();
  await dialog.getByRole("button", { name: "Einfügen" }).click();
  await expect(page.getByLabel("Manuskript")).toContainText(
    /Absatz 80 über die Fähre und den Nebel\.\s*!\[Ysolde\]\(bild:bild-[0-9a-f]{12}\.jpg\)/,
  );
  await expect(page.locator("img.manuscript-picture")).toBeInViewport();
});

/** A PNG character card: a one-colour image with the card as base64 in a tEXt chunk "chara". */
function cardPng(card: unknown): Buffer {
  const image = solidPng(40, 60, [120, 90, 160]);
  const name = Buffer.from("tEXt", "ascii");
  const data = Buffer.concat([
    Buffer.from("chara\0", "latin1"),
    Buffer.from(
      Buffer.from(JSON.stringify(card), "utf8").toString("base64"),
      "latin1",
    ),
  ]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const check = Buffer.alloc(4);
  check.writeUInt32BE(crc32(Buffer.concat([name, data])));
  // Before the closing IEND chunk (12 bytes).
  const end = image.length - 12;
  return Buffer.concat([
    image.subarray(0, end),
    length,
    name,
    data,
    check,
    image.subarray(end),
  ]);
}

test("a PNG character card becomes a guest figure with its portrait (12.3)", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Gegenwart");
  await area(page, "Import").click();
  await page.getByLabel("Datei", { exact: true }).setInputFiles({
    name: "Ilka.png",
    mimeType: "image/png",
    buffer: cardPng({
      spec: "chara_card_v2",
      spec_version: "2.0",
      data: {
        name: "Ilka",
        description:
          "Age: 31\nAppearance: groß, kurze graue Haare.\nLikes: Kaffee, Regen.",
        personality: "ruhig, genau",
        scenario: "",
        first_mes: "*Ilka sieht von ihrer Karte auf.*",
        mes_example: "<START>\n{{user}}: Wohin?\n{{char}}: Nach Norden.",
        alternate_greetings: [],
        creator: "",
        tags: [],
      },
    }),
  });
  await expect(
    page.getByRole("heading", { name: "Figurenkarte erkannt: Ilka" }),
  ).toBeVisible();
  await page.getByRole("checkbox", { name: "Likes" }).uncheck();
  await page.getByRole("radio", { name: /Stellen lassen/ }).check();
  await page.getByRole("button", { name: "Weiter zur Vorschau" }).click();
  await expect(page.getByText("Vorschau: 1 Einträge")).toBeVisible();
  await page.getByRole("button", { name: "Übernehmen" }).click();
  await expect(
    page.getByText(
      /Ilka ist jetzt in „Fremde Figuren“.*Das Porträt ist dabei\./,
    ),
  ).toBeVisible();

  const worlds = (await (await page.request.get("/api/worlds")).json()) as {
    id: string;
    name: string;
  }[];
  const guests = worlds.find((world) => world.name === "Fremde Figuren");
  expect(guests).toBeDefined();
  const entries = (await (
    await page.request.get(`/api/worlds/${guests?.id ?? ""}/entries`)
  ).json()) as { name: string; body: string; images: string[] }[];
  const ilka = entries.find((entry) => entry.name === "Ilka");
  expect(ilka?.images).toHaveLength(1);
  expect(ilka?.body).toContain("Age: 31");
  expect(ilka?.body).not.toContain("Kaffee");
  expect(ilka?.body).toContain("du: Wohin?");
});

test("pictures of a card are fetched by the server, refused ones with a reason (12.6)", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Torland");
  await area(page, "Import").click();
  // One address the real server cannot reach in a test; it is answered here with a picture.
  // The other two go to the server and are refused by its rules (ADR-139).
  const picture = solidPng(30, 40, [40, 120, 90]);
  await page.route("**/api/import/image", async (route) => {
    const body = route.request().postDataJSON() as { url: string };
    if (body.url === "https://bilder.example/szene.png") {
      await route.fulfill({
        json: { content: picture.toString("base64"), media_type: "image/png" },
      });
    } else {
      await route.continue();
    }
  });
  await page.getByLabel("Datei", { exact: true }).setInputFiles({
    name: "Wenna.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        spec: "chara_card_v2",
        spec_version: "2.0",
        data: {
          name: "Wenna",
          description: "Age: 40\nAppearance: Narbe am Kinn.",
          personality: "",
          scenario: "",
          first_mes:
            "*Wenna wartet am Tor.* ![](https://bilder.example/szene.png)",
          mes_example: "",
          alternate_greetings: [],
          creator_notes:
            "![](https://127.0.0.1/intern.png) ![](https://localhost/auch.png)",
          creator: "",
          tags: [],
        },
      }),
    ),
  });
  await expect(
    page.getByRole("heading", { name: "Figurenkarte erkannt: Wenna" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /^Vorschau laden \(3 Bilder von / })
    .click();
  await expect(
    page.getByText(
      "2 Bilder wurden nicht geholt, der Grund steht jeweils dabei.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Zeigt auf eine Adresse im eigenen Netz, aus Sicherheitsgründen gesperrt.",
    ),
  ).toHaveCount(2);
  await page.getByRole("checkbox", { name: "Szene 1", exact: true }).check();
  await page.getByRole("button", { name: "Weiter zur Vorschau" }).click();
  await expect(page.getByText("Vorschau: 1 Einträge")).toBeVisible();
  await page.getByRole("button", { name: "Übernehmen" }).click();
  await expect(page.getByText(/1 Bild der Karte ist dabei\./)).toBeVisible();

  const worlds = (await (await page.request.get("/api/worlds")).json()) as {
    id: string;
    name: string;
  }[];
  const guests = worlds.find((world) => world.name === "Fremde Figuren");
  const entries = (await (
    await page.request.get(`/api/worlds/${guests?.id ?? ""}/entries`)
  ).json()) as { name: string; images: string[] }[];
  expect(entries.find((entry) => entry.name === "Wenna")?.images).toHaveLength(
    1,
  );
});

test("a card's lorebook becomes a rule and its greeting a story with the guest (12.4)", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Nordmark");
  await area(page, "Import").click();
  await page.getByLabel("Datei", { exact: true }).setInputFiles({
    name: "jorin.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        spec: "chara_card_v2",
        spec_version: "2.0",
        data: {
          name: "Jorin",
          description: "Age: 40",
          personality: "",
          scenario: "",
          first_mes: "*{{char}} hebt die Laterne für {{user}}.*",
          mes_example: "",
          alternate_greetings: ["*{{char}} schläft.*"],
          creator: "",
          tags: [],
          character_book: {
            entries: [
              {
                keys: ["eis"],
                content: "Das Eis trägt im Winter.",
                name: "Eis",
                enabled: true,
              },
              {
                keys: ["wolf"],
                content: "Wölfe meiden Feuer.",
                name: "Wölfe",
                enabled: true,
              },
            ],
          },
        },
      }),
      "utf8",
    ),
  });
  await expect(
    page.getByRole("heading", { name: "Figurenkarte erkannt: Jorin" }),
  ).toBeVisible();
  await page
    .getByRole("checkbox", { name: /Zusätzlich als Weltregel/ })
    .check();
  await page.getByLabel("Name des Eintrags").fill("Nordmark-Regeln");
  await page.getByRole("checkbox", { name: "Szene 1 übernehmen" }).check();
  await page.getByLabel("Titel der Szene 1").fill("Die Laterne");
  await page.getByRole("button", { name: "Weiter zur Vorschau" }).click();
  await page.getByRole("button", { name: "Übernehmen" }).click();
  await expect(
    page.getByText(/In „Nordmark“ neu: „Nordmark-Regeln“\./),
  ).toBeVisible();
  await expect(
    page.getByText(/Geschichten in „Nordmark“ mit Jorin: „Die Laterne“\./),
  ).toBeVisible();

  const worlds = (await (await page.request.get("/api/worlds")).json()) as {
    id: string;
    name: string;
  }[];
  const nordmark = worlds.find((world) => world.name === "Nordmark")?.id ?? "";
  const guests = worlds.find((world) => world.name === "Fremde Figuren")?.id;
  const entries = (await (
    await page.request.get(`/api/worlds/${nordmark}/entries`)
  ).json()) as { name: string; category: string; body: string }[];
  const rule = entries.find((entry) => entry.name === "Nordmark-Regeln");
  expect(rule?.category).toBe("regel");
  expect(rule?.body).toContain("Wölfe meiden Feuer.");
  expect(entries.some((entry) => entry.name === "Jorin")).toBe(false);
  const stories = (await (
    await page.request.get(`/api/worlds/${nordmark}/stories`)
  ).json()) as {
    id: string;
    title: string;
    guest_links: { world: string; entry: string }[];
  }[];
  const laterne = stories.find((story) => story.title === "Die Laterne");
  expect(laterne?.guest_links).toEqual([
    expect.objectContaining({ world: guests, entry: "jorin" }),
  ]);
  const chapters = (await (
    await page.request.get(
      `/api/worlds/${nordmark}/stories/${laterne?.id ?? ""}/chapters`,
    )
  ).json()) as { text: string }[];
  expect(chapters[0]?.text).toBe("*Jorin hebt die Laterne für du.*");
});

test("an English card is carried over into German by the AI (12.5)", async ({
  page,
}) => {
  await withImageModel(page);
  await page.route("**/import/sillytavern/transfer/estimate", async (route) => {
    const json: CardTransferEstimate = {
      model: "x-ai/grok-4.6",
      estimate: { requests: 2, low_usd: 0.004, high_usd: 0.009 },
    };
    await route.fulfill({ json });
  });
  await page.route("**/import/sillytavern/transfer", async (route) => {
    const order = route.request().postDataJSON() as {
      part: { part: string };
      removed: string[];
    };
    const blocks: CardTransferAnswer["blocks"] =
      order.part.part === "eigenschaften"
        ? [
            { label: "Alter", text: "40", dropped: false },
            { label: "Mag", text: "Tee am Feuer.", dropped: false },
          ]
        : [{ label: "", text: "", dropped: true }];
    const json: CardTransferAnswer = {
      blocks,
      missing: 0,
      input_tokens: 300,
      output_tokens: 60,
      cost_usd: 0.002,
      failure: order.removed.length === 1 ? null : "ungueltig",
    };
    await route.fulfill({ json });
  });
  await login(page);
  await createWorld(page, "Westmark");
  await area(page, "Import").click();
  await page.getByLabel("Datei", { exact: true }).setInputFiles({
    name: "rhea.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        spec: "chara_card_v2",
        spec_version: "2.0",
        data: {
          name: "Rhea",
          description:
            "Age: 40\nLikes: Tea by the fire, and she is fond of the sea.\nSecret: She is a ghost.",
          personality: "",
          scenario: "",
          first_mes: "",
          mes_example: "<START>\n{{user}}: Are you a ghost?\n{{char}}: Yes.",
          alternate_greetings: [],
          creator: "",
          tags: [],
        },
      }),
      "utf8",
    ),
  });
  await expect(
    page.getByRole("radio", { name: /Ins Deutsche übertragen/ }),
  ).toBeChecked();
  await expect(
    page.getByText("2 Anfragen; geschätzt 0,004 $ bis 0,009 $."),
  ).toBeVisible();
  await page.getByRole("checkbox", { name: "Secret" }).uncheck();
  await expect(
    page.getByRole("radio", { name: /Stellen mit entfernen/ }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Weiter zur Vorschau" }).click();
  await expect(page.getByText("Vorschau: 1 Einträge")).toBeVisible();
  await expect(
    page.getByText("Entfallen bei den Beispieldialogen: Dialog 1."),
  ).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Alter" })).toBeVisible();
  await page.getByRole("button", { name: "Übernehmen" }).click();
  await expect(
    page.getByText(/Rhea ist jetzt in „Fremde Figuren“/),
  ).toBeVisible();

  const worlds = (await (await page.request.get("/api/worlds")).json()) as {
    id: string;
    name: string;
  }[];
  const guests = worlds.find((world) => world.name === "Fremde Figuren")?.id;
  const entries = (await (
    await page.request.get(`/api/worlds/${guests ?? ""}/entries`)
  ).json()) as { name: string; body: string }[];
  const rhea = entries.find((entry) => entry.name === "Rhea");
  expect(rhea?.body).toContain("Alter: 40");
  expect(rhea?.body).toContain("Mag: Tee am Feuer.");
  expect(rhea?.body).not.toContain("ghost");
});

test("a word suggestion replaces the started word in quick edits (D.38)", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Tastatur");
  const description = page.locator("textarea").first();
  await area(page, "Welt").click();
  await expect(description).toBeVisible();

  /**
   * As a keyboard like Gboard on the iPhone does it: delete the started word letter by letter,
   * then insert the suggestion, each as its own task without a pause. The empty browser task
   * between two edits is where React may render an older state.
   */
  const suggest = (field: Locator) =>
    field.evaluate(async (element: HTMLElement) => {
      const next = () =>
        new Promise<void>((resolve) => {
          const channel = new MessageChannel();
          channel.port1.onmessage = () => {
            resolve();
          };
          channel.port2.postMessage(null);
        });
      const edit = (command: string, text?: string) =>
        // The only way to send an edit like a keyboard on the screen, without key presses (D.38).
        // eslint-disable-next-line @typescript-eslint/no-deprecated
        document.execCommand(command, false, text);
      element.focus();
      for (const letter of "Der Hafenm") {
        edit("insertText", letter);
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      for (let i = 0; i < "Hafenm".length; i += 1) {
        edit("delete");
        await next();
      }
      edit("insertText", "Hafenmeister");
      await new Promise((resolve) => setTimeout(resolve, 200));
    });

  await suggest(description);
  await expect(description).toHaveValue("Der Hafenmeister");

  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Vorschlag");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Eins");
  const title = page.getByLabel("Kapiteltitel");
  await title.fill("");
  await suggest(title);
  await expect(title).toHaveValue("Der Hafenmeister");
  for (const field of [
    page.locator(".manuscript .cm-content"),
    page.locator(".instruction .cm-content"),
  ]) {
    await suggest(field);
    await expect(field).toHaveText("Der Hafenmeister");
  }
});

test("on a phone the instruction stays one line high and grows only with its text (12.16)", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Die Schmalmark");
  await area(page, "Geschichten").click();
  await page.getByLabel("Titel").fill("Enge");
  await page.getByRole("button", { name: "Geschichte anlegen" }).click();
  await addChapter(page, "Eins");
  await page.getByLabel("Manuskript").click();
  await page.keyboard.type("Der Wind stand.");
  await page.setViewportSize({ width: 390, height: 844 });

  const field = page.locator(".composer-field");
  const height = async () => (await field.boundingBox())?.height ?? 0;
  await expect.poll(height).toBeLessThan(70);
  await page.getByLabel(/Anweisung an die KI/).click();
  await page.keyboard.type("Der Nebel steigt über die Klippe. ".repeat(20));
  await expect.poll(height).toBeGreaterThan(120);
  expect(await height()).toBeLessThan(844 * 0.3);

  // Everything else waits in the sheet behind "＋"; a tap beside it closes it again.
  await expect(page.getByLabel("Länge")).toBeHidden();
  await page.getByRole("button", { name: "Weitere Knöpfe" }).click();
  await expect(page.getByLabel("Länge")).toBeInViewport();
  await expect(
    page.getByRole("button", { name: "Kapitel löschen …" }),
  ).toBeInViewport();
  await page.mouse.click(195, 40);
  await expect(page.getByLabel("Länge")).toBeHidden();
});

test("on a phone every page fits the width and offers targets of at least 44 px (12.17)", async ({
  page,
}) => {
  await login(page);
  await createWorld(page, "Die Weitmark");
  await area(page, "Kanon").click();
  await addEntry(page, { name: "Runa", text: "Händlerin aus dem Watt." });
  await page.setViewportSize({ width: 390, height: 844 });

  // The rarer actions wait behind "⋯"; a tap beside them closes the panel.
  const lorebook = page.getByRole("link", { name: /Lorebook/ });
  await page.getByRole("button", { name: "← Liste" }).click();
  await expect(lorebook).toBeHidden();
  await page.getByLabel("Weitere Aktionen für Kanon").click();
  await expect(lorebook).toBeInViewport();
  await page.mouse.click(195, 700);
  await expect(lorebook).toBeHidden();

  const world = page
    .url()
    .replace(/^.*#/, "")
    .replace(/\/kanon.*$/, "");
  for (const address of [
    "/",
    `${world}/geschichten`,
    `${world}/kanon`,
    `${world}/karten`,
    `${world}/import`,
    `${world}/beschreibung`,
    "/abgleich",
    "/einstellungen",
    "/verbrauch",
    "/konto",
  ]) {
    await page.goto(`/#${address}`);
    await expect(page.locator("main :is(h1, h2)").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    // Fonts differ in width between devices, so the page has to bear a wider one too.
    await page.addStyleTag({ content: "body { letter-spacing: 0.06em; }" });
    const found = await page.evaluate(() => {
      const main = document.querySelector("main");
      return {
        beside: main === null ? -1 : main.scrollWidth - main.clientWidth,
        small: [
          ...document.querySelectorAll(
            "main button:not(.link), main a.button, main a.tab, main select",
          ),
        ]
          .filter((item) => item.checkVisibility())
          .filter((item) => item.getBoundingClientRect().height < 43.5)
          .map((item) => item.textContent),
      };
    });
    expect(found, address).toEqual({ beside: 0, small: [] });
  }
});
