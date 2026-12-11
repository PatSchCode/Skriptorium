import {
  api,
  type CardPart,
  type CardPartKind,
  type CardTransferAnswer,
  type CharacterCard,
  type TransferOrder,
} from "../api";

/**
 * Carrying a character card over by AI (step 12.5, ADR-138): the parts the author uses go one
 * after the other to the model of the task "kartenuebertragung", which translates them into
 * German and/or removes the passages that depend on discarded traits. A refused part goes once
 * to the fallback model; one that is refused again stays as in the card. Nothing is stored here.
 */

/** Characters of one request at most; longer parts are cut at their blocks (server: 24,000). */
export const PART_CHARS = 20_000;
/** Failures after which the fallback model gets the same part once (as for chats). */
const REFUSALS: readonly string[] = ["abgelehnt", "ohne_ergebnis"];
const FIRST_WORDS = 5;
/** Why a part stayed as in the card, in a word or two. */
const FAILURES: Record<string, string> = {
  abgelehnt: "abgelehnt",
  ohne_ergebnis: "ohne Ergebnis",
  zu_viele_anfragen: "zu viele Anfragen",
};

/** What of the card goes into the import, by index into the card's lists. */
export interface CardUse {
  traits: boolean[];
  lore: boolean;
  dialogs: boolean;
  scenes: boolean[];
}

/** One request: a part of the card and the indices of its blocks in the card's list. */
export interface PartSlot {
  part: CardPart;
  indices: number[];
}

/** The card after the run: same lists, with what fell away by index. */
export interface TransferredCard {
  card: CharacterCard;
  dropped: {
    traits: number[];
    lore: number[];
    dialogs: number[];
    scenes: number[];
  };
  /** Sentences for the author: what fell away, what stayed as in the card. */
  notes: string[];
}

export interface TransferModels {
  model: string;
  fallback: string;
}

const PART_NAMES: Record<CardPartKind, string> = {
  eigenschaften: "Eigenschaften",
  lorebook: "Lorebook",
  dialoge: "Beispieldialoge",
  szene: "Szene",
};

const ENGLISH = new Set(
  "the and she he her his is was with you your of to that it for not are".split(
    " ",
  ),
);
const GERMAN = new Set(
  "der die das und sie er ihr sein ist war mit du dein von zu dass es für nicht sind".split(
    " ",
  ),
);

/** Whether the card's texts are mostly English: then the AI translation is preselected. */
export function looksEnglish(card: CharacterCard): boolean {
  const text = [
    ...card.traits.map((trait) => trait.text),
    ...card.lore.map((entry) => entry.text),
    ...card.dialogs,
    ...card.scenes.map((scene) => scene.text),
  ].join(" ");
  let english = 0;
  let german = 0;
  for (const word of text.toLowerCase().split(/[^a-zäöüß]+/)) {
    english += ENGLISH.has(word) ? 1 : 0;
    german += GERMAN.has(word) ? 1 : 0;
  }
  return english > german;
}

/** The discarded traits as they go to the model: label and text. */
export function removedTraits(card: CharacterCard, use: CardUse): string[] {
  return card.traits
    .filter((_, at) => !use.traits[at])
    .map((trait) =>
      trait.labelled ? `${trait.label}: ${trait.text}` : trait.text,
    );
}

/** The requests of a run: chosen traits, lorebook, dialogs, each chosen scene. */
export function cardParts(card: CharacterCard, use: CardUse): PartSlot[] {
  const traits = card.traits.flatMap((trait, at) =>
    use.traits[at]
      ? [
          {
            at,
            block: {
              label: trait.labelled ? trait.label : "",
              text: trait.text,
            },
          },
        ]
      : [],
  );
  const lore = use.lore
    ? card.lore.map((entry, at) => ({
        at,
        block: { label: entry.name, text: entry.text },
      }))
    : [];
  const dialogs = use.dialogs
    ? card.dialogs.map((text, at) => ({ at, block: { label: "", text } }))
    : [];
  const scenes = card.scenes.flatMap((scene, at) =>
    use.scenes[at]
      ? [
          {
            part: "szene" as const,
            blocks: [{ at, block: { label: "", text: scene.text } }],
          },
        ]
      : [],
  );
  return [
    ...cut("eigenschaften", traits),
    ...cut("lorebook", lore),
    ...cut("dialoge", dialogs),
    ...scenes.flatMap((scene) => cut(scene.part, scene.blocks)),
  ];
}

/** Blocks of one kind in requests of at most `PART_CHARS` characters (a longer block alone). */
function cut(
  kind: CardPartKind,
  blocks: { at: number; block: { label: string; text: string } }[],
): PartSlot[] {
  const slots: PartSlot[] = [];
  let current: PartSlot | null = null;
  let size = 0;
  for (const { at, block } of blocks) {
    const length = block.label.length + block.text.length;
    if (current === null || size + length > PART_CHARS) {
      current = { part: { part: kind, blocks: [] }, indices: [] };
      slots.push(current);
      size = 0;
    }
    current.part.blocks.push(block);
    current.indices.push(at);
    size += length;
  }
  return slots;
}

/** The key under which an answer is kept, so an unchanged part is not asked again. */
export function slotKey(slot: PartSlot, order: TransferOrder): string {
  return JSON.stringify([
    order.figure,
    order.translate,
    order.removed,
    order.model,
    order.user_word,
    slot.part,
  ]);
}

/**
 * Ask for each part in turn, a refused one once more with the fallback model. Answers already
 * in `kept` (by `slotKey`) are not asked again; new successful ones are added to it.
 */
export async function transferCard(
  world: string,
  card: CharacterCard,
  slots: PartSlot[],
  order: Omit<TransferOrder, "model">,
  models: TransferModels,
  kept: Map<string, CardTransferAnswer>,
  onStep: (done: number, total: number) => void,
): Promise<TransferredCard> {
  const result: TransferredCard = {
    card: {
      ...card,
      traits: [...card.traits],
      lore: [...card.lore],
      dialogs: [...card.dialogs],
      scenes: [...card.scenes],
    },
    dropped: { traits: [], lore: [], dialogs: [], scenes: [] },
    notes: [],
  };
  const unchanged: string[] = [];
  for (const [number, slot] of slots.entries()) {
    onStep(number, slots.length);
    const answer = await ask(world, slot, order, models, kept);
    if (answer.failure !== null) {
      unchanged.push(
        `${slotName(slot)} (${FAILURES[answer.failure] ?? "Anbieter nicht erreichbar"})`,
      );
      continue;
    }
    apply(result, slot, answer);
  }
  onStep(slots.length, slots.length);
  result.notes = notes(card, result.dropped, unchanged);
  return result;
}

async function ask(
  world: string,
  slot: PartSlot,
  order: Omit<TransferOrder, "model">,
  models: TransferModels,
  kept: Map<string, CardTransferAnswer>,
): Promise<CardTransferAnswer> {
  const send = async (model: string) => {
    const full = { ...order, model };
    const key = slotKey(slot, full);
    const known = kept.get(key);
    if (known !== undefined) {
      return known;
    }
    const answer = await api.transferCardPart(world, slot.part, full);
    if (answer.failure === null) {
      kept.set(key, answer);
    }
    return answer;
  };
  const answer = await send(models.model);
  const refused = answer.failure !== null && REFUSALS.includes(answer.failure);
  if (!refused || models.fallback === "" || models.fallback === models.model) {
    return answer;
  }
  return send(models.fallback);
}

function apply(
  result: TransferredCard,
  slot: PartSlot,
  answer: CardTransferAnswer,
): void {
  const answered = new Map(
    slot.indices.map((at, position) => [at, answer.blocks[position]]),
  );
  const { card, dropped } = result;
  /** Each item of `list` with its answer; a dropped one is noted and stays as it was. */
  function take<T>(
    list: T[],
    kind: keyof TransferredCard["dropped"],
    change: (item: T, block: { label: string; text: string }) => T,
  ): T[] {
    return list.map((item, at) => {
      const block = answered.get(at);
      if (block === undefined) {
        return item;
      }
      if (block.dropped) {
        dropped[kind].push(at);
        return item;
      }
      return change(item, block);
    });
  }
  switch (slot.part.part) {
    case "eigenschaften":
      card.traits = take(card.traits, "traits", (trait, block) => ({
        ...trait,
        label: trait.labelled
          ? block.label || trait.label
          : firstWords(block.text),
        text: block.text,
      }));
      return;
    case "lorebook":
      card.lore = take(card.lore, "lore", (entry, block) => ({
        ...entry,
        name: block.label || entry.name,
        text: block.text,
      }));
      return;
    case "dialoge":
      card.dialogs = take(card.dialogs, "dialogs", (_, block) => block.text);
      return;
    case "szene":
      card.scenes = take(card.scenes, "scenes", (scene, block) => ({
        ...scene,
        text: block.text,
      }));
  }
}

/** The label of a paragraph without its own label: its first words, as the server makes it. */
function firstWords(text: string): string {
  const words = text
    .trim()
    .replace(/^[*_]+|[*_]+$/g, "")
    .split(/\s+/);
  const head = words.slice(0, FIRST_WORDS).join(" ");
  return words.length > FIRST_WORDS ? `„${head} …“` : `„${head}“`;
}

function slotName(slot: PartSlot): string {
  return slot.part.part === "szene"
    ? `Szene ${slot.indices.map((at) => String(at + 1)).join("")}`
    : PART_NAMES[slot.part.part];
}

function notes(
  card: CharacterCard,
  dropped: TransferredCard["dropped"],
  unchanged: string[],
): string[] {
  const lines: string[] = [];
  const named = (label: string, list: string[]) => {
    if (list.length > 0) {
      lines.push(`${label}: ${list.join(", ")}.`);
    }
  };
  named(
    "Entfallen in der Figur",
    card.traits
      .filter((_, at) => dropped.traits.includes(at))
      .map((trait) => trait.label),
  );
  named(
    "Entfallen im Lorebook",
    card.lore
      .filter((_, at) => dropped.lore.includes(at))
      .map((entry) => entry.name),
  );
  named(
    "Entfallen bei den Beispieldialogen",
    dropped.dialogs.map((at) => `Dialog ${String(at + 1)}`),
  );
  named(
    "Abgewählt, weil sie ohne die verworfenen Eigenschaften keinen Sinn ergeben",
    dropped.scenes.map((at) => `Szene ${String(at + 1)}`),
  );
  named("Wie in der Karte geblieben", unchanged);
  return lines;
}
