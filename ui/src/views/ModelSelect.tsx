import { useCallback, useRef, useState, type CSSProperties } from "react";
import type { CatalogModel, ModelList } from "../api";
import { formatCents, formatContext, optionLabel, shortName } from "../models";
import { ThinkingPicker } from "./ThinkingPicker";
import { placeAbove, useDismiss } from "./useDismiss";

/** Most hits of the search shown at once; more are found by typing on. */
const MAX_HITS = 30;

/**
 * Model of a request (step 11.30, before 5.12 a selection field): a button with the chosen model
 * opens a panel above it with the favorites, a search through the whole catalog and "Modelle
 * verwalten …". With `onModelList` the thinking of the chosen model follows right beside it.
 */
export function ModelSelect({
  offered,
  modelList,
  chosenModel,
  onChoose,
  onManage,
  onModelList,
}: {
  offered: readonly string[];
  modelList: ModelList | undefined;
  chosenModel: string;
  onChoose: (model: string) => void;
  onManage: () => void;
  onModelList?: (list: ModelList) => void;
}) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<CSSProperties | undefined>(undefined);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLSpanElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);
  useDismiss(open, close, box);

  const catalog = modelList?.catalog ?? [];
  const find = (id: string) => catalog.find((entry) => entry.id === id);
  const current = find(chosenModel);
  const favorites = modelList?.favorites ?? [];
  const needle = query.trim().toLowerCase();
  const hits =
    needle === ""
      ? offered
      : (catalog.length > 0 ? catalog.map((entry) => entry.id) : offered)
          .filter((id) => {
            const entry = find(id);
            return (
              id.toLowerCase().includes(needle) ||
              (entry?.name.toLowerCase().includes(needle) ?? false)
            );
          })
          .slice(0, MAX_HITS);

  function pick(id: string) {
    close();
    if (id !== chosenModel) {
      onChoose(id);
    }
  }

  return (
    <>
      <span className="model-picker" ref={box}>
        <button
          type="button"
          className="model-button"
          aria-label={`Modell: ${shortName(current, chosenModel)}`}
          aria-expanded={open}
          aria-haspopup="dialog"
          title="Anbieter: OpenRouter"
          onClick={(event) => {
            if (open) {
              close();
            } else {
              setPlace(placeAbove(event.currentTarget));
              setOpen(true);
            }
          }}
        >
          <ModelName
            model={current}
            id={chosenModel}
            favorite={favorites.includes(chosenModel)}
          />
          <span aria-hidden="true"> ▾</span>
        </button>
        <span className="sr-only">Anbieter: OpenRouter</span>
        {open && (
          <div
            className="model-popover"
            style={place}
            role="dialog"
            aria-label="Modell wählen"
          >
            <p className="popover-head model-current">
              <span>
                Modell · <b>{shortName(current, chosenModel)}</b>
              </span>
              <span className="popover-aside">
                {current === undefined
                  ? ""
                  : `${formatContext(current.context_length)} Kontext`}
              </span>
            </p>
            <input
              type="search"
              aria-label="Modell suchen"
              placeholder="Suchen, z. B. gemma"
              value={query}
              // The panel opens for a choice; the search is where that starts.
              autoFocus
              onChange={(event) => {
                setQuery(event.target.value);
              }}
            />
            <p className="popover-label">
              {needle === ""
                ? "Favoriten"
                : hits.length === 0
                  ? "Keine Treffer"
                  : `Treffer${hits.length === MAX_HITS ? ` (erste ${String(MAX_HITS)})` : ""}`}
            </p>
            <ul className="model-options">
              {hits.map((id) => (
                <li key={id}>
                  <ModelOption
                    model={find(id)}
                    id={id}
                    favorite={favorites.includes(id)}
                    chosen={id === chosenModel}
                    onPick={pick}
                  />
                </li>
              ))}
            </ul>
            {modelList !== undefined && (
              <button
                type="button"
                className="link model-manage"
                onClick={() => {
                  close();
                  onManage();
                }}
              >
                Modelle verwalten …
              </button>
            )}
          </div>
        )}
      </span>
      {onModelList !== undefined && (
        <ThinkingPicker model={current} onModelList={onModelList} />
      )}
    </>
  );
}

/** Star for a favorite, the short name and the cost of one proposal. */
function ModelName({
  model,
  id,
  favorite,
}: {
  model: CatalogModel | undefined;
  id: string;
  favorite: boolean;
}) {
  const cost = formatCents(model?.estimated_cost ?? null);
  return (
    <>
      {favorite ? "★ " : ""}
      {shortName(model, id)}
      {cost === null ? "" : <span className="note"> · {cost}</span>}
    </>
  );
}

/** One line of the panel: name, cost per proposal and context in fixed columns. */
function ModelOption({
  model,
  id,
  favorite,
  chosen,
  onPick,
}: {
  model: CatalogModel | undefined;
  id: string;
  favorite: boolean;
  chosen: boolean;
  onPick: (id: string) => void;
}) {
  return (
    <button
      type="button"
      className="model-option"
      aria-label={optionLabel(model, id, favorite)}
      title={id}
      aria-current={chosen}
      onClick={() => {
        onPick(id);
      }}
    >
      <span>
        {favorite ? "★ " : ""}
        {shortName(model, id)}
      </span>
      <span className="note">
        {formatCents(model?.estimated_cost ?? null) ?? ""}
      </span>
      <span className="note">
        {model === undefined ? "" : formatContext(model.context_length)}
      </span>
    </button>
  );
}
