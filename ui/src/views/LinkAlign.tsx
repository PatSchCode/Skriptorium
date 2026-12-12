import { useCallback, useEffect, useState } from "react";
import {
  api,
  CATEGORIES,
  describeError,
  formatCost,
  type AlignedEntry,
  type CanonEntry,
  type Category,
  type EntryRef,
  type LinkConflict,
  type LinkGroup,
  type LinkRating,
} from "../api";
import { useLoad } from "../useLoad";
import { ErrorText, Field } from "./Common";
import { ConflictChoice, MarkedText, resetAll } from "./ConflictChoice";
import { initialState, type ConflictState } from "./conflicts";
import { StateBadge, categoryLabel } from "./CanonLinks";
import { ModelManager } from "./ModelManager";
import { ModelSelect } from "./ModelSelect";
import { useModelChoice } from "./useModelChoice";

type Way = "ki" | "fassung";

interface Preview extends AlignedEntry {
  contradictions: string[];
  /** The contradictions to decide, with what is chosen (step 11.30, ADR-135). */
  conflicts: LinkConflict[];
  states: (ConflictState | null)[];
  /** World names of the merged entries by index, and the index of the basis. */
  names: string[];
  basis: number;
}

interface Rated {
  /** The chosen entries the rating was for, as keys. */
  keys: string[];
  rating: LinkRating;
}

const key = (ref: EntryRef) => `${ref.world}/${ref.entry}`;

/**
 * The versions of one group of linked entries (steps 11.20 and 11.22, ADR-131, ADR-132): where
 * each stands, the sentences in which they differ, and one click to make a version count
 * everywhere, without the AI. Below, on request only: let the AI propose the better version,
 * merge with the AI or take a version over into a preview, check it and save it. Single entries
 * can be kept different on purpose or leave the group.
 */
export function LinkAlign({
  groupId,
  onBack,
}: {
  groupId: string;
  onBack: () => void;
}) {
  const loadGroup = useCallback(() => api.linkGroup(groupId), [groupId]);
  const group = useLoad(loadGroup);
  const [current, setCurrent] = useState<LinkGroup | null>(null);
  const shown = current ?? group.data;
  const members = (shown?.entries ?? []).filter(
    (entry) => entry.state !== "fehlt",
  );
  const [texts, setTexts] = useState<Record<string, CanonEntry>>({});
  const [chosen, setChosen] = useState<string[] | null>(null);
  const chosenKeys = chosen ?? members.map((entry) => key(entry));
  const refs: EntryRef[] = members
    .filter((entry) => chosenKeys.includes(key(entry)))
    .map((entry) => ({ world: entry.world, entry: entry.entry }));
  const choice = useModelChoice(null, "abgleich", undefined, "weltenbau");
  const model = choice.chosenModel;
  const [rated, setRated] = useState<Rated | null>(null);
  const [rating, setRating] = useState(false);
  const [basis, setBasis] = useState<string | null>(null);
  const [way, setWay] = useState<Way>("ki");
  const [estimate, setEstimate] = useState<{
    key: string;
    usd: number | null;
  } | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [working, setWorking] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refKeys = refs.map(key).join(" ");

  useEffect(() => {
    let active = true;
    for (const entry of members) {
      if (texts[key(entry)] !== undefined) {
        continue;
      }
      api.entry(entry.world, entry.entry).then(
        (loaded) => {
          if (active) {
            setTexts((all) => ({ ...all, [key(entry)]: loaded }));
          }
        },
        (reason: unknown) => {
          if (active) {
            setError(describeError(reason));
          }
        },
      );
    }
    return () => {
      active = false;
    };
    // The members change only with the group.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- texts would refetch in a loop
  }, [shown]);

  async function rate(wanted: EntryRef[]) {
    setRating(true);
    setError(null);
    try {
      const answer = await api.rateLinked(groupId, wanted, model);
      setRated({ keys: wanted.map(key), rating: answer });
      const proposed = answer.basis === null ? undefined : wanted[answer.basis];
      if (answer.cost.failure !== null) {
        setError(`Bewertung fehlgeschlagen (${answer.cost.failure}).`);
      } else if (proposed !== undefined) {
        setBasis(key(proposed));
      }
    } catch (reason: unknown) {
      setError(describeError(reason));
    } finally {
      setRating(false);
    }
  }

  const estimateKey = `${model} ${refKeys}`;
  useEffect(() => {
    if (model === "" || refs.length < 2 || way !== "ki") {
      return;
    }
    let active = true;
    api.estimateLinked(groupId, refs, model).then(
      (answer) => {
        if (active) {
          setEstimate({ key: estimateKey, usd: answer.estimate.usd });
        }
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs as their keys
  }, [groupId, estimateKey, way]);
  const estimateUsd =
    estimate !== null && estimate.key === estimateKey ? estimate.usd : null;

  const basisKey =
    basis !== null && refs.some((ref) => key(ref) === basis)
      ? basis
      : refs[0] === undefined
        ? null
        : key(refs[0]);
  const ratingCurrent =
    rated !== null && rated.keys.join(" ") === refKeys ? rated.rating : null;
  const proposal =
    ratingCurrent === null || ratingCurrent.cost.failure !== null
      ? null
      : ratingCurrent.basis;

  async function makePreview() {
    if (basisKey === null) {
      return;
    }
    setError(null);
    setSaved(null);
    const basisEntry = texts[basisKey];
    if (way === "fassung") {
      if (basisEntry === undefined) {
        setError("Der Eintrag der Grundlage ist noch nicht geladen.");
        return;
      }
      setPreview({
        name: basisEntry.name,
        aliases: aliasesOf(basisEntry.name, [
          basisEntry,
          ...refs.map((ref) => texts[key(ref)]),
        ]),
        category: basisEntry.category,
        body: basisEntry.body,
        contradictions: [],
        conflicts: [],
        states: [],
        names: [],
        basis: 0,
      });
      return;
    }
    setWorking(true);
    try {
      const index = refs.findIndex((ref) => key(ref) === basisKey);
      const merged = await api.mergeLinked(groupId, refs, index, model);
      if (merged.cost.failure !== null) {
        setError(`Zusammenführen fehlgeschlagen (${merged.cost.failure}).`);
      } else if (merged.name === "") {
        setError(
          "Die KI hat keinen Eintrag geliefert. Bitte erneut versuchen oder ein anderes Modell wählen.",
        );
      } else {
        setPreview({
          name: merged.name,
          aliases: merged.aliases,
          category: merged.category ?? basisEntry?.category ?? "figur",
          body: merged.body,
          contradictions: merged.contradictions,
          conflicts: merged.conflicts,
          states: merged.conflicts.map((conflict) =>
            initialState(merged.body, conflict),
          ),
          names: refs.map(
            (ref) =>
              members.find((member) => key(member) === key(ref))?.world_name ??
              ref.world,
          ),
          basis: index,
        });
      }
    } catch (reason: unknown) {
      setError(describeError(reason));
    } finally {
      setWorking(false);
    }
  }

  async function save(preview: Preview) {
    setWorking(true);
    setError(null);
    try {
      const updated = await api.alignLinked(groupId, refs, {
        name: preview.name,
        aliases: preview.aliases,
        category: preview.category,
        body: preview.body,
      });
      setCurrent(updated);
      setTexts({});
      setPreview(null);
      setSaved(
        `Gespeichert in: ${members
          .filter((member) => chosenKeys.includes(key(member)))
          .map((member) => member.world_name)
          .join(", ")}.`,
      );
    } catch (reason: unknown) {
      setError(describeError(reason));
    } finally {
      setWorking(false);
    }
  }

  async function act(
    action: () => Promise<LinkGroup | { group: LinkGroup | null }>,
    message: string | null = null,
  ) {
    setError(null);
    setSaved(null);
    try {
      const result = await action();
      setSaved(message);
      if ("id" in result) {
        setCurrent(result);
        setTexts({});
        setPreview(null);
      } else if (result.group === null) {
        onBack();
      } else {
        setCurrent(result.group);
      }
    } catch (reason: unknown) {
      setError(describeError(reason));
    }
  }

  if (shown === undefined) {
    return (
      <section className="card">
        <ErrorText message={group.error} />
        {group.error === null && <p>Lädt …</p>}
      </section>
    );
  }

  return (
    <div className="stack canon-links">
      <section className="card">
        <div className="row">
          <button type="button" className="link" onClick={onBack}>
            ← Kanon abgleichen
          </button>
        </div>
        <h2>{shown.name} – Fassungen</h2>
        <p className="note">
          „Überall“ schreibt diese Fassung in alle anderen Welten der Gruppe,
          außer in die bewusst anders gelassenen. Keine KI, keine Kosten.
        </p>
        {shown.entries.map((entry) => {
          const entryKey = key(entry);
          const text = texts[entryKey];
          return (
            <div key={entryKey} className="link-row align">
              <input
                type="checkbox"
                aria-label={entry.world_name}
                disabled={entry.state === "fehlt"}
                checked={chosenKeys.includes(entryKey)}
                onChange={(event) => {
                  const next = event.target.checked
                    ? [...chosenKeys, entryKey]
                    : chosenKeys.filter((item) => item !== entryKey);
                  setChosen(next);
                  setPreview(null);
                }}
              />
              <span className="link-world">{entry.world_name}</span>
              <span className="note">
                {text === undefined
                  ? ""
                  : `${text.body.length.toLocaleString("de-DE")} Zeichen`}
              </span>
              <span>
                <StateBadge state={entry.state} />
              </span>
              <span className="row">
                {entry.state !== "fehlt" && shown.differs && (
                  <button
                    type="button"
                    onClick={() =>
                      void act(
                        () =>
                          api.takeOver(groupId, {
                            world: entry.world,
                            entry: entry.entry,
                          }),
                        `Die Fassung aus ${entry.world_name} gilt jetzt überall.`,
                      )
                    }
                  >
                    Überall
                  </button>
                )}
                {entry.state !== "gleich" &&
                  entry.state !== "eigen" &&
                  entry.state !== "fehlt" && (
                    <button
                      type="button"
                      className="link"
                      onClick={() =>
                        void act(
                          () =>
                            api.keepOwn(groupId, {
                              world: entry.world,
                              entry: entry.entry,
                            }),
                          `${entry.world_name} bleibt bewusst anders.`,
                        )
                      }
                    >
                      Bewusst anders lassen
                    </button>
                  )}
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    void act(() =>
                      api.unlinkEntry(groupId, {
                        world: entry.world,
                        entry: entry.entry,
                      }),
                    )
                  }
                >
                  Aus Gruppe lösen
                </button>
              </span>
            </div>
          );
        })}
        <Differences
          versions={members
            .filter((entry) => texts[key(entry)] !== undefined)
            .map((entry) => ({
              world: entry.world_name,
              body: texts[key(entry)]?.body ?? "",
            }))}
        />
        <h3>Zusammenführen</h3>
        <p className="note">
          Die Häkchen oben wählen, welche Fassungen zusammengeführt und wohin
          gespeichert wird.
        </p>
        <h4>Grundlage (gilt bei Widersprüchen)</h4>
        <RatingNote
          rating={ratingCurrent}
          rating_running={rating}
          names={refs.map(
            (ref) =>
              members.find((member) => key(member) === key(ref))?.world_name ??
              ref.world,
          )}
          stale={rated !== null && ratingCurrent === null}
          canRate={refs.length >= 2 && model !== ""}
          onRate={() => void rate(refs)}
        />
        <div className="row" role="radiogroup" aria-label="Grundlage">
          {refs.map((ref, index) => {
            const name =
              members.find((member) => key(member) === key(ref))?.world_name ??
              ref.world;
            const proposed = proposal === index;
            return (
              <button
                key={key(ref)}
                type="button"
                role="radio"
                aria-checked={basisKey === key(ref)}
                aria-current={basisKey === key(ref)}
                onClick={() => {
                  setBasis(key(ref));
                  setPreview(null);
                }}
              >
                {proposed ? `${name} ★` : name}
              </button>
            );
          })}
          {proposal !== null && (
            <span className="note">vorbelegt, änderbar</span>
          )}
        </div>
        <h4>Weg</h4>
        <label className="link-row choice">
          <input
            type="radio"
            name="weg"
            checked={way === "ki"}
            onChange={() => {
              setWay("ki");
              setPreview(null);
            }}
          />
          <span className="link-span">
            Die KI führt die Fassungen zu einem Text zusammen
          </span>
        </label>
        {way === "ki" && (
          <div className="row link-indent">
            <ModelSelect
              offered={choice.offered}
              modelList={choice.modelList}
              chosenModel={model}
              onChoose={choice.choose}
              onManage={() => {
                choice.setManaging(true);
              }}
              onModelList={choice.setSavedList}
            />
            <span className="note">
              1 Anfrage
              {estimateUsd === null ? "" : ` · ca. ${formatCost(estimateUsd)}`}
            </span>
          </div>
        )}
        <label className="link-row choice">
          <input
            type="radio"
            name="weg"
            checked={way === "fassung"}
            onChange={() => {
              setWay("fassung");
              setPreview(null);
            }}
          />
          <span className="link-span">
            Fassung der Grundlage übernehmen (ohne weitere Anfrage)
          </span>
        </label>
        <ErrorText message={choice.loadError ?? choice.modelError} />
        <ErrorText message={error} />
        {saved !== null && <p className="ok">{saved}</p>}
        <div className="row">
          <button
            type="button"
            className="primary"
            disabled={refs.length < 2 || basisKey === null || working}
            onClick={() => void makePreview()}
          >
            {working && preview === null
              ? "Wird erstellt …"
              : "Vorschau erstellen"}
          </button>
          {refs.length < 2 && (
            <span className="note">Mindestens zwei Einträge wählen.</span>
          )}
        </div>
      </section>
      {choice.managing && choice.modelList !== undefined && (
        <ModelManager
          list={choice.modelList}
          onChange={choice.setSavedList}
          onClose={() => {
            choice.setManaging(false);
          }}
        />
      )}
      {preview !== null && (
        <PreviewForm
          preview={preview}
          worlds={members
            .filter((member) => chosenKeys.includes(key(member)))
            .map((member) => member.world_name)}
          working={working}
          onChange={setPreview}
          onSave={() => void save(preview)}
          onDiscard={() => {
            setPreview(null);
          }}
        />
      )}
    </div>
  );
}

/** Split a text into sentences, keeping their end marks; blank lines also end one. */
export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n\s*\n/u)
    .map((part) => part.trim())
    .filter((part) => part !== "");
}

/**
 * The sentences that not every version has, side by side in fixed columns (ADR-132). Computed
 * here, without the AI.
 */
function Differences({
  versions,
}: {
  versions: { world: string; body: string }[];
}) {
  if (versions.length < 2) {
    return null;
  }
  const split = versions.map((version) => sentences(version.body));
  const common = new Set(
    split.reduce<string[]>(
      (shared, parts) => shared.filter((part) => parts.includes(part)),
      split[0] ?? [],
    ),
  );
  if (split.every((parts) => parts.every((part) => common.has(part)))) {
    return null;
  }
  return (
    <div aria-label="Unterschied">
      <h3>Unterschied</h3>
      {versions.map((version, index) => {
        const own = (split[index] ?? []).filter((part) => !common.has(part));
        return (
          <div key={version.world} className="link-row versions">
            <span className="link-world">{version.world}</span>
            <span className="link-span link-diff">
              {own.length === 0 ? (
                <span className="note">nichts Eigenes</span>
              ) : (
                own.map((part) => <mark key={part}>{part} </mark>)
              )}
            </span>
          </div>
        );
      })}
      <p className="note">
        Nur die Sätze, die nicht in allen Fassungen gleich stehen.
      </p>
    </div>
  );
}

function RatingNote({
  rating,
  rating_running,
  names,
  stale,
  canRate,
  onRate,
}: {
  rating: LinkRating | null;
  rating_running: boolean;
  names: string[];
  stale: boolean;
  canRate: boolean;
  onRate: () => void;
}) {
  if (rating_running) {
    return (
      <p className="link-rating" role="status">
        Die KI bewertet die Fassungen …
      </p>
    );
  }
  if (rating === null || rating.cost.failure !== null) {
    return (
      <div className="row">
        {stale && (
          <span className="note">
            Die Auswahl hat sich seit der Bewertung geändert.
          </span>
        )}
        <button type="button" disabled={!canRate} onClick={onRate}>
          {stale ? "Neu bewerten" : "Bessere Fassung vorschlagen lassen"}
        </button>
      </div>
    );
  }
  const cost =
    rating.cost.cost_usd === null
      ? ""
      : ` · ${formatCost(rating.cost.cost_usd)}`;
  return (
    <div className="link-rating" role="status">
      <p>
        <b>
          Vorschlag der KI:{" "}
          {rating.basis === null ? "keiner" : names[rating.basis]}
        </b>
        {rating.reason === "" ? "" : ` – ${rating.reason}`}
      </p>
      {rating.notes.map((note, index) =>
        note === "" ? null : (
          <p key={names[index]} className="link-row plain">
            <span className="link-world">{names[index]}</span>
            <span className="link-span">{note}</span>
          </p>
        ),
      )}
      <p className="note">Auf Wunsch bewertet · 1 Anfrage{cost}</p>
    </div>
  );
}

function PreviewForm({
  preview,
  worlds,
  working,
  onChange,
  onSave,
  onDiscard,
}: {
  preview: Preview;
  worlds: string[];
  working: boolean;
  onChange: (preview: Preview) => void;
  onSave: () => void;
  onDiscard: () => void;
}) {
  return (
    <section className="card" aria-label="Vorschau">
      <h3>Vorschau</h3>
      <Field label="Name">
        <input
          value={preview.name}
          onChange={(event) => {
            onChange({ ...preview, name: event.target.value });
          }}
        />
      </Field>
      <Field label="Aliasse (durch Komma getrennt)">
        <input
          value={preview.aliases.join(", ")}
          onChange={(event) => {
            onChange({
              ...preview,
              aliases: event.target.value
                .split(",")
                .map((alias) => alias.trim())
                .filter((alias) => alias !== ""),
            });
          }}
        />
      </Field>
      <Field label="Kategorie">
        <select
          value={preview.category}
          onChange={(event) => {
            onChange({ ...preview, category: event.target.value as Category });
          }}
        >
          {CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>
              {categoryLabel(category.id)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Text">
        {preview.conflicts.length === 0 ? (
          <textarea
            rows={14}
            value={preview.body}
            onChange={(event) => {
              onChange({ ...preview, body: event.target.value });
            }}
          />
        ) : (
          <MarkedText
            decisions={preview}
            onChange={(body) => {
              onChange({ ...preview, body });
            }}
          />
        )}
      </Field>
      {preview.conflicts.length > 0 && (
        <p className="note">
          Markiert: die Stellen, an denen sich die Fassungen widersprechen.
        </p>
      )}
      <ConflictChoice
        decisions={preview}
        names={preview.names}
        basis={preview.basis}
        onChange={(decided) => {
          onChange({ ...preview, ...decided });
        }}
      />
      {preview.contradictions.length > 0 && (
        <div className="link-rating">
          <p>
            <b>
              {preview.conflicts.length > 0
                ? "Weitere Hinweise der KI (werden nicht gespeichert):"
                : "Widersprüche (werden nicht gespeichert):"}
            </b>
          </p>
          <ul>
            {preview.contradictions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="note">
        Wird gespeichert in: {worlds.join(", ")}. Kennungen, Bilder und
        Kartenpunkte bleiben je Welt erhalten.
      </p>
      <div className="row">
        <button
          type="button"
          className="primary"
          disabled={working || preview.name.trim() === ""}
          onClick={onSave}
        >
          Speichern
        </button>
        <button type="button" onClick={onDiscard}>
          Verwerfen
        </button>
        {preview.states.some(
          (state) => state !== null && state.choice !== state.proposed,
        ) && (
          <button
            type="button"
            className="link"
            onClick={() => {
              onChange({ ...preview, ...resetAll(preview) });
            }}
          >
            Alle auf Vorschlag der KI zurück
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * Names and aliases of all versions except the basis name, without doubles; the basis comes
 * first, so its own aliases lead.
 */
export function aliasesOf(
  name: string,
  entries: readonly (CanonEntry | undefined)[],
): string[] {
  const seen = new Set([name.trim().toLowerCase()]);
  const result: string[] = [];
  for (const entry of entries) {
    if (entry === undefined) {
      continue;
    }
    for (const text of [entry.name, ...entry.aliases]) {
      const label = text.trim().toLowerCase();
      if (label !== "" && !seen.has(label)) {
        seen.add(label);
        result.push(text.trim());
      }
    }
  }
  return result;
}
