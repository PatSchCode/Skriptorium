import type { ReactNode } from "react";
import { formatCost, type ImagePrice } from "../api";
import {
  BasisPreview,
  FormatChoice,
  LevelChoice,
  ModelOptions,
} from "./ImageChoices";
import {
  QUALITIES,
  describeBasisPrice,
  describePrice,
} from "./imageGenerateText";
import type { Basis } from "./ImageOriginPanel";
import { SeedField, type useSeedChoice } from "./SeedChoice";
import type { useImageLevels } from "./useImageLevels";
import type { useImageModels } from "./useImageModels";
import type { useImageRequest } from "./useImageRequest";

type Choice = ReturnType<typeof useImageModels>;
type Levels = ReturnType<typeof useImageLevels>;
type PriceOf = (resolution: string | null) => ImagePrice | null;

/**
 * What the author fills in before generating: hint and extra choices of the caller, the basis,
 * the description, format, model, levels and the price beforehand.
 */
export function ImageGenerateForm({
  hint,
  extra,
  basis,
  request,
  choice,
  initialModel,
  levels,
  priceOf,
  seed,
  busy,
  failed,
}: {
  hint: ReactNode;
  extra: ReactNode;
  basis: Basis | null;
  request: ReturnType<typeof useImageRequest>;
  choice: Choice;
  initialModel: string | null;
  levels: Levels;
  priceOf: PriceOf;
  /** The start value; shown only for a model that takes one (step 11.4, ADR-121). */
  seed: ReturnType<typeof useSeedChoice>;
  busy: boolean;
  /** An error is shown already; then no note about missing models. */
  failed: boolean;
}) {
  return (
    <>
      {hint !== null && <div className="image-generate-hint">{hint}</div>}
      {extra}
      {basis !== null && (
        <BasisPreview basis={basis} onProportions={request.followBasis} />
      )}
      <PromptField request={request} basis={basis} busy={busy} />
      <FormatChoice
        format={request.format}
        busy={busy}
        onPick={request.pickFormat}
      />
      <ModelField
        choice={choice}
        initialModel={initialModel}
        withBasis={basis !== null}
        busy={busy}
        failed={failed}
      />
      {choice.chosen?.seed === true && <SeedField choice={seed} busy={busy} />}
      <LevelFields levels={levels} priceOf={priceOf} busy={busy} />
      <p className="note">
        <PriceNote
          price={priceOf(levels.resolution)}
          resolution={levels.resolution}
          withBasis={basis !== null}
        />
      </p>
    </>
  );
}

/** The description to change, or with a basis what should change. */
function PromptField({
  request,
  basis,
  busy,
}: {
  request: ReturnType<typeof useImageRequest>;
  basis: Basis | null;
  busy: boolean;
}) {
  return (
    <label className="image-generate-field">
      {basis === null ? "Bildbeschreibung (änderbar)" : "Was soll sich ändern?"}
      <textarea
        rows={5}
        maxLength={4000}
        value={request.prompt}
        placeholder={
          basis === null
            ? undefined
            : "z. B. derselbe Mann im Winter, mit schwerem Wollmantel"
        }
        disabled={busy}
        onChange={(event) => {
          request.setPrompt(event.target.value);
        }}
      />
    </label>
  );
}

/** The model to pick, with a note where it comes from or that none is offered. */
function ModelField({
  choice,
  initialModel,
  withBasis,
  busy,
  failed,
}: {
  choice: Choice;
  initialModel: string | null;
  withBasis: boolean;
  busy: boolean;
  failed: boolean;
}) {
  const { models } = choice;
  if (models === null) {
    return null;
  }
  if (models.length === 0) {
    return failed ? null : (
      <p className="note">
        {withBasis
          ? "Gerade nimmt kein Bildmodell ein Ausgangsbild an."
          : "Gerade sind keine Bildmodelle verfügbar."}
      </p>
    );
  }
  return (
    <>
      <label className="image-generate-field">
        Modell
        <select
          value={choice.model}
          disabled={busy}
          onChange={(event) => {
            choice.setModel(event.target.value);
          }}
        >
          <ModelOptions models={models} />
        </select>
      </label>
      {initialModel === null && (
        <p className="note">
          Aus den Einstellungen. Eine andere Wahl gilt nur für dieses Bild.
        </p>
      )}
    </>
  );
}

/** Resolution and quality, where the model offers them (step 10.5, ADR-109). */
function LevelFields({
  levels,
  priceOf,
  busy,
}: {
  levels: Levels;
  priceOf: PriceOf;
  busy: boolean;
}) {
  return (
    <>
      {levels.resolutions.length > 0 && (
        <LevelChoice
          label="Auflösung"
          values={levels.resolutions}
          chosen={levels.resolution}
          busy={busy}
          onPick={levels.pickResolution}
          describe={(resolution) => {
            const known = priceOf(resolution);
            return known?.unit === "image" && known.cost_usd !== null
              ? `${resolution} ${formatCost(known.cost_usd)}`
              : resolution;
          }}
        />
      )}
      {levels.qualities.length > 0 && (
        <LevelChoice
          label="Qualität"
          values={levels.qualities}
          chosen={levels.quality}
          busy={busy}
          onPick={levels.pickQuality}
          describe={(quality) => QUALITIES[quality] ?? quality}
        />
      )}
    </>
  );
}

/** The price beforehand. */
function PriceNote({
  price,
  resolution,
  withBasis,
}: {
  price: ImagePrice | null;
  resolution: string | null;
  withBasis: boolean;
}) {
  return (
    <>
      {describePrice(price, resolution)}
      {withBasis && price !== null && ` · ${describeBasisPrice(price)}`}
    </>
  );
}
