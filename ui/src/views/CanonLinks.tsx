import { useCallback, useState } from "react";
import { Link } from "react-router";
import {
  api,
  CATEGORIES,
  describeError,
  type Category,
  type EntryRef,
  type LinkCandidate,
  type LinkGroup,
  type LinkState,
  type LinkedEntry,
} from "../api";
import { linkPath } from "../paths";
import { useLoad } from "../useLoad";
import { ErrorText } from "./Common";

/**
 * Page "Kanon abgleichen" (steps 11.20 and 11.22, ADR-131, ADR-132): one list of the linked
 * entries that are not on the same state, each with the one step that helps; below, folded,
 * the same names in several worlds and all groups. Rows keep fixed columns, so names, worlds
 * and buttons stand under each other. Nothing here asks the AI.
 */
export function CanonLinks({ onAlign }: { onAlign: (group: string) => void }) {
  const load = useCallback(() => api.linkOverview(), []);
  const { data, error, reload } = useLoad(load);
  const [actionError, setActionError] = useState<string | null>(null);
  const differing = (data?.groups ?? []).filter((group) => group.differs);

  async function act(action: () => Promise<unknown>) {
    setActionError(null);
    try {
      await action();
      reload();
    } catch (reason: unknown) {
      setActionError(describeError(reason));
    }
  }

  return (
    <div className="stack canon-links">
      <section className="card">
        <h2>Kanon abgleichen</h2>
        <p className="note">
          Einträge, die in mehreren Welten geführt werden, bleiben verknüpft.
          Jede Welt behält ihren eigenen Eintrag und darf bewusst abweichen;
          Geschichten sehen weiterhin nur ihre eigene Welt.
        </p>
        <ErrorText message={error} />
        <ErrorText message={actionError} />
        {data !== undefined && (
          <>
            <h3>Nicht auf gleichem Stand ({differing.length})</h3>
            {differing.length === 0 && (
              <p className="note">Alle verknüpften Einträge sind gleich.</p>
            )}
            {differing.map((group) => {
              const source = newest(group);
              return (
                <div key={group.id} className="link-row diff">
                  <b className="link-span">{group.name}</b>
                  <span className="note">{summary(group)}</span>
                  <span className="row">
                    {source === null ? (
                      <button
                        type="button"
                        onClick={() => {
                          onAlign(group.id);
                        }}
                      >
                        Ansehen …
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          void act(() =>
                            api.takeOver(group.id, {
                              world: source.world,
                              entry: source.entry,
                            }),
                          )
                        }
                      >
                        Überall übernehmen
                      </button>
                    )}
                  </span>
                </div>
              );
            })}
            <details className="link-fold">
              <summary>
                Gleiche Namen in mehreren Welten ({data.candidates.length})
              </summary>
              {data.candidates.length === 0 && (
                <p className="note">Keine gefunden.</p>
              )}
              {data.candidates.map((candidate) => (
                <CandidateRows
                  key={candidate.entries
                    .map((entry) => `${entry.world}/${entry.entry}`)
                    .join(" ")}
                  candidate={candidate}
                  onLink={(entries) =>
                    void act(async () => {
                      const group = await api.linkEntries(entries);
                      onAlign(group.id);
                    })
                  }
                  onApart={(entries) => void act(() => api.markApart(entries))}
                />
              ))}
            </details>
            <details className="link-fold">
              <summary>
                Alle verknüpften Einträge ({data.groups.length})
              </summary>
              {data.groups.length === 0 && (
                <p className="note">Noch keine Einträge verknüpft.</p>
              )}
              {data.groups.map((group) => (
                <div key={group.id} className="link-row diff">
                  <Link className="link-span" to={linkPath(group.id)}>
                    {group.name}
                  </Link>
                  <span className="note">
                    {group.entries.map((entry) => entry.world_name).join(" · ")}
                  </span>
                  <span>
                    <GroupBadge group={group} />
                  </span>
                </div>
              ))}
            </details>
            <p className="note">
              Einen Eintrag kopierst du auf seiner Seite in andere Welten.
              „Verknüpfen …“ verbindet gleichnamige Einträge und zeigt ihre
              Fassungen; die KI hilft dort nur auf Klick.
            </p>
          </>
        )}
      </section>
    </div>
  );
}

/** The entry whose change the others can take over, if there is exactly one such change. */
function newest(group: LinkGroup): LinkedEntry | null {
  const states = group.entries.map((entry) => entry.state);
  if (states.includes("verschieden") || states.includes("offen")) {
    return null;
  }
  return group.entries.find((entry) => entry.state === "neu") ?? null;
}

/** One line on where the entries stand, such as "neu in A · alt in B, C". */
function summary(group: LinkGroup): string {
  const worlds = (state: LinkState) =>
    group.entries
      .filter((entry) => entry.state === state)
      .map((entry) => entry.world_name);
  const parts: string[] = [];
  const different = worlds("verschieden");
  if (different.length > 0) {
    parts.push(`verschieden geändert in ${joined(different)}`);
  }
  for (const [state, label] of [
    ["neu", "neu in"],
    ["alt", "alt in"],
    ["offen", "noch nicht angeglichen in"],
    ["fehlt", "fehlt in"],
  ] as const) {
    const names = worlds(state);
    if (names.length > 0) {
      parts.push(`${label} ${names.join(", ")}`);
    }
  }
  return parts.join(" · ");
}

function joined(names: string[]): string {
  return names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} und ${names[names.length - 1] ?? ""}`;
}

function CandidateRows({
  candidate,
  onLink,
  onApart,
}: {
  candidate: LinkCandidate;
  onLink: (entries: EntryRef[]) => void;
  onApart: (entries: EntryRef[]) => void;
}) {
  // One entry per world: the first of each world is chosen at the start.
  const [chosen, setChosen] = useState<string[]>(() => {
    const seen = new Set<string>();
    return candidate.entries
      .filter((entry) => {
        const first = !seen.has(entry.world);
        seen.add(entry.world);
        return first;
      })
      .map((entry) => `${entry.world}/${entry.entry}`);
  });
  const refs = candidate.entries
    .filter((entry) => chosen.includes(`${entry.world}/${entry.entry}`))
    .map((entry) => ({ world: entry.world, entry: entry.entry }));
  const worlds = new Set(refs.map((ref) => ref.world));
  const ready = refs.length >= 2 && worlds.size === refs.length;

  return (
    <div className="link-group">
      <p className="link-heading">
        <b>{candidate.name}</b>{" "}
        <span className="note">
          {categoryLabel(candidate.category)}
          {candidate.group !== null && " · passt zu einer verknüpften Gruppe"}
        </span>
      </p>
      {candidate.entries.map((entry) => {
        const key = `${entry.world}/${entry.entry}`;
        const alias = entry.aliases.find(
          (text) => text.toLowerCase() === candidate.name.toLowerCase(),
        );
        return (
          <label key={key} className="link-row">
            <input
              type="checkbox"
              checked={chosen.includes(key)}
              onChange={(event) => {
                setChosen((current) =>
                  event.target.checked
                    ? [...current, key]
                    : current.filter((item) => item !== key),
                );
              }}
            />
            <span className="link-world">{entry.world_name}</span>
            <span>{entry.name}</span>
            <span className="note">
              {alias !== undefined && entry.name !== alias
                ? `(Alias „${alias}“)`
                : ""}
            </span>
          </label>
        );
      })}
      {!ready && refs.length >= 2 && (
        <p className="note">Je Welt kann nur ein Eintrag gewählt werden.</p>
      )}
      <div className="row">
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            onLink(refs);
          }}
        >
          {candidate.group === null
            ? "Verknüpfen …"
            : "Zur Gruppe hinzufügen …"}
        </button>
        <button
          type="button"
          disabled={refs.length < 2}
          onClick={() => {
            onApart(refs);
          }}
        >
          Nicht dasselbe
        </button>
      </div>
    </div>
  );
}

const STATES: Record<LinkState, string> = {
  gleich: "gleich",
  neu: "neuer Stand",
  alt: "alter Stand",
  verschieden: "verschieden geändert",
  offen: "noch nicht angeglichen",
  eigen: "bewusst anders",
  fehlt: "fehlt",
};

/** The state of one linked entry as a small badge. */
export function StateBadge({ state }: { state: LinkState }) {
  return <span className={`link-state ${state}`}>{STATES[state]}</span>;
}

function GroupBadge({ group }: { group: LinkGroup }) {
  if (!group.differs) {
    return <span className="link-state gleich">auf gleichem Stand</span>;
  }
  return <span className="link-state alt">nicht gleich</span>;
}

export function categoryLabel(category: Category): string {
  return CATEGORIES.find((item) => item.id === category)?.label ?? category;
}
