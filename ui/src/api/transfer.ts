/** Import and export of a world: Markdown import and SillyTavern files. */

import { request } from "./core";
import { worldPath, enc } from "./paths";
import type { Category } from "./canon";

export interface ImportItem {
  id: string;
  name: string;
  category: Category | null;
  aliases: string[];
  body: string;
  conflict: string | null;
}

/** Import Markdown translated from a SillyTavern file (step 6.8, ADR-065). */
export interface TranslatedMaterial {
  markdown: string;
  not_taken_over: string[];
  /** The parts of a character card, when the file is one (step 12.3, ADR-137). */
  card?: CharacterCard | null;
}

/** Where a property of a card goes in the figure entry. */
export type TraitSection =
  | "Aliasse"
  | "Aussehen"
  | "Wesen"
  | "Fähigkeiten"
  | "Geschichte"
  | "Beziehungen"
  | "Weiteres";

export const TRAIT_SECTIONS: TraitSection[] = [
  "Aliasse",
  "Aussehen",
  "Wesen",
  "Fähigkeiten",
  "Geschichte",
  "Beziehungen",
  "Weiteres",
];

export interface CardTrait {
  label: string;
  text: string;
  section: TraitSection;
  /** False for a paragraph without its own label in the card. */
  labelled: boolean;
}

export interface CardLore {
  name: string;
  keys: string[];
  text: string;
}

export interface CharacterCard {
  name: string;
  aliases: string[];
  creator: string;
  traits: CardTrait[];
  lore: CardLore[];
  scenes: { text: string; image: string | null }[];
  dialogs: string[];
  images: { url: string; kind: "portrait" | "scene" | "notes" }[];
}

/** The chosen parts of a card, built into one figure entry by the server. */
export interface FigureChoice {
  name: string;
  aliases: string[];
  traits: CardTrait[];
  lore: { name: string; text: string }[];
  dialogs: string[];
  user_word: string;
}

export interface ImportPreview {
  world: string;
  introduction: string;
  items: ImportItem[];
  not_taken_over: string[];
}

export interface ImportResult {
  created: string[];
  overwritten: string[];
  skipped: string[];
}

export const transferApi = {
  /** Download address of the world as a SillyTavern lorebook (step 6.9). */
  lorebookPath: (world: string) => `${worldPath(world)}/export/sillytavern`,
  /** Download address of a figure as a SillyTavern character card (step 6.9). */
  cardPath: (world: string, entry: string) =>
    `${worldPath(world)}/entries/${enc(entry)}/export/sillytavern`,
  translateSillyTavern: (world: string, content: string) =>
    request("POST", `${worldPath(world)}/import/sillytavern`, {
      content,
    }) as Promise<TranslatedMaterial>,
  buildCardFigure: (world: string, figure: FigureChoice) =>
    request(
      "POST",
      `${worldPath(world)}/import/sillytavern/figure`,
      figure,
    ) as Promise<{ markdown: string }>,
  previewImport: (world: string, markdown: string) =>
    request("POST", `${worldPath(world)}/import/preview`, {
      markdown,
    }) as Promise<ImportPreview>,
  applyImport: (
    world: string,
    markdown: string,
    categories: Record<string, Category>,
    overwrite: string[],
  ) =>
    request("POST", `${worldPath(world)}/import`, {
      markdown,
      categories,
      overwrite,
    }) as Promise<ImportResult>,
};
