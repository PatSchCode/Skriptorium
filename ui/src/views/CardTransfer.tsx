import { formatCost, type CardTransferEstimate } from "../api";
import { ModelManager } from "./ModelManager";
import { ModelSelect } from "./ModelSelect";
import { FallbackSelect } from "./FallbackSelect";
import type { useModelChoice } from "./useModelChoice";

/**
 * The choices of step 12.5 (ADR-138, mockup 11.32) on the page of a character card: the
 * language of the text with model, fallback model and estimate, and what happens to the
 * passages that depend on discarded traits. The run itself is in `cardTransfer`.
 */
export function LanguageChoice({
  translate,
  removing,
  onTranslate,
  choice,
  fallback,
  onFallback,
  estimate,
  busy,
}: {
  translate: boolean;
  /** Passages of discarded traits are to be removed: the AI runs even with English kept. */
  removing: boolean;
  onTranslate: (value: boolean) => void;
  choice: ReturnType<typeof useModelChoice>;
  fallback: string;
  onFallback: (value: string) => void;
  estimate: CardTransferEstimate | null;
  busy: boolean;
}) {
  const list = choice.modelList;
  return (
    <section className="card">
      <h2>Sprache</h2>
      <div className="choice" role="radiogroup" aria-label="Sprache">
        <label>
          <input
            type="radio"
            name="sprache"
            checked={!translate}
            onChange={() => {
              onTranslate(false);
            }}
          />
          <span>Englisch lassen</span>
          <small>
            Text bleibt wie in der Karte.{" "}
            {removing
              ? "Die abhängigen Stellen der abgewählten Eigenschaften sucht trotzdem die KI."
              : "Keine KI, keine Kosten."}
          </small>
        </label>
        <label>
          <input
            type="radio"
            name="sprache"
            checked={translate}
            onChange={() => {
              onTranslate(true);
            }}
          />
          <span>Ins Deutsche übertragen</span>
          <small>
            Die KI überträgt Figur, Lorebook, Beispieldialoge und die gewählten
            Szenen. Eigennamen bleiben, Maße werden metrisch (5&apos;2&quot; →
            1,57 m).
          </small>
        </label>
      </div>
      {(translate || removing) && (
        <div className="choice-detail">
          <div className="controls">
            <ModelSelect
              offered={choice.offered}
              modelList={list}
              chosenModel={choice.chosenModel}
              onChoose={choice.choose}
              onManage={() => {
                choice.setManaging(true);
              }}
              onModelList={choice.setSavedList}
            />
            {list !== undefined && (
              <FallbackSelect
                list={list}
                saved={fallback}
                disabled={busy}
                onChoose={onFallback}
              />
            )}
          </div>
          {estimate !== null && (
            <p className="note" aria-live="polite">
              {estimateText(estimate)}
            </p>
          )}
          {choice.managing && list !== undefined && (
            <ModelManager
              list={list}
              onChange={choice.setSavedList}
              onClose={() => {
                choice.setManaging(false);
              }}
            />
          )}
        </div>
      )}
    </section>
  );
}

/** Shown once a trait is discarded: remove its other passages by AI, or leave them. */
export function RemovalChoice({
  discarded,
  remove,
  onRemove,
}: {
  discarded: number;
  remove: boolean;
  onRemove: (value: boolean) => void;
}) {
  return (
    <div
      className="choice removal"
      role="radiogroup"
      aria-label="Abhängige Stellen"
    >
      <p className="note">
        {discarded === 1
          ? "1 Eigenschaft abgewählt. Sie kann"
          : `${String(discarded)} Eigenschaften abgewählt. Sie können`}{" "}
        an anderen Stellen der Karte vorkommen. Was soll damit geschehen?
      </p>
      <label>
        <input
          type="radio"
          name="stellen"
          checked={remove}
          onChange={() => {
            onRemove(true);
          }}
        />
        <span>Stellen mit entfernen</span>
        <small>
          Die KI streicht oder glättet die Stellen, der Rest bleibt.
          Lorebook-Einträge und Dialoge, die nur davon handeln, fallen weg.
          Szenen, die ohne die Eigenschaft keinen Sinn ergeben, werden
          abgewählt.
        </small>
      </label>
      <label>
        <input
          type="radio"
          name="stellen"
          checked={!remove}
          onChange={() => {
            onRemove(false);
          }}
        />
        <span>Stellen lassen</span>
        <small>
          Nur die Zeile selbst fällt weg; die übrigen Erwähnungen bleiben
          stehen.
        </small>
      </label>
    </div>
  );
}

function estimateText({ estimate }: CardTransferEstimate): string {
  const requests =
    estimate.requests === 1
      ? "1 Anfrage"
      : `${String(estimate.requests)} Anfragen`;
  if (estimate.low_usd === null || estimate.high_usd === null) {
    return `${requests}; Preis des Modells unbekannt.`;
  }
  return `${requests}; geschätzt ${formatCost(estimate.low_usd)} bis ${formatCost(estimate.high_usd)}.`;
}
