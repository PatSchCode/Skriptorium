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
} from "../api";
import { linkPath } from "../paths";
import { useLoad } from "../useLoad";
import { ErrorText } from "./Common";

/**
 * Page "Kanon abgleichen" (step 11.20, ADR-131): groups of linked entries whose entries differ,
 * possible doubles across the worlds (same name or alias), and all groups. Rows keep fixed
 * columns, so worlds, check boxes and states stand under each other.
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
          Einträge, die in mehreren Welten getrennt geführt werden, lassen sich
          verknüpfen und angleichen. Jede Welt behält ihren eigenen Eintrag und
          darf bewusst abweichen; Geschichten sehen weiterhin nur ihre eigene
          Welt.
        </p>
        <ErrorText message={error} />
        <ErrorText message={actionError} />
      </section>
      {data !== undefined && (
        <>
          <section className="card" aria-label="Abweichungen">
            <h3>Abweichungen ({differing.length})</h3>
            {differing.length === 0 && (
              <p className="note">
                Alle verknüpften Einträge sind angeglichen.
              </p>
            )}
            {differing.map((group) => (
              <div key={group.id} className="link-group">
                <GroupHeading group={group} />
                {group.entries.map((entry) => (
                  <div key={entry.world} className="link-row plain">
                    <span className="link-world">{entry.world_name}</span>
                    <StateBadge state={entry.state} />
                    <span />
                  </div>
                ))}
                <div className="row">
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      onAlign(group.id);
                    }}
                  >
                    Angleichen …
                  </button>
                  {group.entries
                    .filter((entry) => entry.state === "geaendert")
                    .map((entry) => (
                      <button
                        key={entry.world}
                        type="button"
                        onClick={() =>
                          void act(() =>
                            api.acceptEntry(group.id, {
                              world: entry.world,
                              entry: entry.entry,
                            }),
                          )
                        }
                      >
                        Abweichung behalten ({entry.world_name})
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </section>
          <section className="card" aria-label="Mögliche Doppelungen">
            <h3>Mögliche Doppelungen ({data.candidates.length})</h3>
            <p className="note">
              Gleicher Name oder Alias in verschiedenen Welten.
            </p>
            {data.candidates.map((candidate) => (
              <CandidateRows
                key={candidate.entries
                  .map((entry) => `${entry.world}/${entry.entry}`)
                  .join(" ")}
                candidate={candidate}
                onLink={(entries, align) =>
                  void act(async () => {
                    const group = await api.linkEntries(entries);
                    if (align) {
                      onAlign(group.id);
                    }
                  })
                }
                onApart={(entries) => void act(() => api.markApart(entries))}
              />
            ))}
          </section>
          <section className="card" aria-label="Verknüpfte Gruppen">
            <h3>Verknüpfte Gruppen ({data.groups.length})</h3>
            {data.groups.length === 0 && (
              <p className="note">Noch keine Einträge verknüpft.</p>
            )}
            {data.groups.map((group) => (
              <div key={group.id} className="link-row wide">
                <Link to={linkPath(group.id)}>{group.name}</Link>
                <span className="note">
                  {group.entries.map((entry) => entry.world_name).join(" · ")}
                </span>
                <span>
                  <GroupBadge group={group} />
                </span>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

function CandidateRows({
  candidate,
  onLink,
  onApart,
}: {
  candidate: LinkCandidate;
  onLink: (entries: EntryRef[], align: boolean) => void;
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
          className="primary"
          disabled={!ready}
          onClick={() => {
            onLink(refs, true);
          }}
        >
          {candidate.group === null
            ? "Verknüpfen und angleichen …"
            : "Zur Gruppe hinzufügen und angleichen …"}
        </button>
        {candidate.group === null && (
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              onLink(refs, false);
            }}
          >
            Nur verknüpfen
          </button>
        )}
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

function GroupHeading({ group }: { group: LinkGroup }) {
  return (
    <p className="link-heading">
      <b>{group.name}</b>{" "}
      <span className="note">
        {group.category === null ? "" : `${categoryLabel(group.category)} · `}
        {group.entries.length} Welten
      </span>
    </p>
  );
}

const STATES: Record<LinkState, string> = {
  gleich: "gleich",
  geaendert: "geändert",
  offen: "noch nicht angeglichen",
  fehlt: "fehlt",
};

/** The state of one linked entry as a small badge. */
export function StateBadge({ state }: { state: LinkState }) {
  return <span className={`link-state ${state}`}>{STATES[state]}</span>;
}

function GroupBadge({ group }: { group: LinkGroup }) {
  if (!group.differs) {
    return <span className="link-state gleich">alle gleich</span>;
  }
  const open = group.entries.filter((entry) => entry.state !== "gleich").length;
  return (
    <span className="link-state geaendert">
      {open === 1 ? "1 abweichend" : `${String(open)} abweichend`}
    </span>
  );
}

export function categoryLabel(category: Category): string {
  return CATEGORIES.find((item) => item.id === category)?.label ?? category;
}
