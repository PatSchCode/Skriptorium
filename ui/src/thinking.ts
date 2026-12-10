/**
 * Thinking before writing (step 11.28, ADR-134): names of the levels, the expected wait and the
 * extra cost of one proposal. Thinking tokens are billed as output.
 */
import { formatCost, type CatalogModel, type ThinkingLevel } from "./api";

export const THINKING_LABELS: Record<ThinkingLevel, string> = {
  off: "aus",
  on: "an",
  minimal: "minimal",
  low: "niedrig",
  medium: "mittel",
  high: "hoch",
  xhigh: "sehr hoch",
  max: "maximal",
};

/**
 * Thinking tokens of one proposal per level, an upper guess: measured 2026-12-10 with grok-4.6
 * (low up to 193, medium up to 791, high up to 1,082, xhigh up to 1,518) and Gemma 4 31B (on
 * about 700); minimal and max are set below and above.
 */
const THINKING_TOKENS: Record<ThinkingLevel, number> = {
  off: 0,
  on: 700,
  minimal: 150,
  low: 200,
  medium: 800,
  high: 1100,
  xhigh: 1500,
  max: 2000,
};

/** Seconds until the first text, measured 2026-12-10 (two short scenes per level). */
const MEASURED_WAIT: Readonly<
  Record<string, Partial<Record<ThinkingLevel, string>>>
> = {
  "x-ai/grok-4.6": {
    low: "2–3 s",
    medium: "5–15 s",
    high: "5–24 s",
    xhigh: "3–33 s",
  },
  "google/gemma-4-31b-it": { off: "0,5 s", on: "12–24 s" },
};

/** The short name of `level`, "denkt nicht" for `null`. */
export function thinkingLabel(level: ThinkingLevel | null): string {
  return level === null ? "denkt nicht" : THINKING_LABELS[level];
}

/** Estimated extra cost of one proposal at `level` in dollars; `null` if the price is unknown. */
export function thinkingSurcharge(
  model: CatalogModel,
  level: ThinkingLevel,
): number | null {
  if (model.output_price === null) {
    return null;
  }
  return (THINKING_TOKENS[level] * model.output_price) / 1_000_000;
}

/** Measured seconds until the first text of `model` at `level`, e.g. "2–3 s"; `null` if unmeasured. */
export function thinkingWait(
  model: CatalogModel,
  level: ThinkingLevel,
): string | null {
  return MEASURED_WAIT[model.id]?.[level] ?? null;
}

/** Short extra cost of one proposal at `level`, e.g. "+0,0003 $"; `null` for "aus" or no price. */
export function thinkingExtra(
  model: CatalogModel,
  level: ThinkingLevel,
): string | null {
  const extra = level === "off" ? null : thinkingSurcharge(model, level);
  return extra === null ? null : `+${formatCost(round(extra))}`;
}

/** One line on what `level` means for `model`: wait until the text and cost of a proposal. */
export function thinkingEffect(
  model: CatalogModel,
  level: ThinkingLevel,
): string {
  const measured = MEASURED_WAIT[model.id]?.[level];
  const wait =
    measured === undefined
      ? "Wartezeit nicht gemessen"
      : `Text nach ca. ${measured} (gemessen)`;
  const base =
    model.estimated_cost === null
      ? null
      : `ca. ${formatCost(round(model.estimated_cost))} je Vorschlag`;
  if (level === "off") {
    return [wait, base].filter((part) => part !== null).join(" · ");
  }
  const extra = thinkingSurcharge(model, level);
  const total =
    model.estimated_cost === null || extra === null
      ? `bis ca. ${THINKING_TOKENS[level].toLocaleString("de-DE")} Denk-Token`
      : `ca. ${formatCost(round(model.estimated_cost + extra))} je Vorschlag, davon bis ca. ${formatCost(round(extra))} fürs Denken`;
  return `${wait} · ${total}`;
}

/** Two significant digits, so small sums stay readable ("0,0065 $" instead of "0,00648 $"). */
function round(dollars: number): number {
  return Number(dollars.toPrecision(2));
}
