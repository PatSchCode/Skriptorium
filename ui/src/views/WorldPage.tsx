import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router";
import { api, describeError, type World } from "../api";
import {
  canonEntryPath,
  storyPath,
  useNavigation,
  worldPath,
  type WorldArea,
} from "../paths";
import { Canon } from "./Canon";
import { ErrorText, Field } from "./Common";
import { Import } from "./Import";
import { Stories } from "./Stories";
import { WorldMaps } from "./WorldMaps";

const AREAS: readonly { id: WorldArea; label: string }[] = [
  { id: "geschichten", label: "Geschichten" },
  { id: "kanon", label: "Kanon" },
  { id: "karten", label: "Karten" },
  { id: "import", label: "Import" },
  { id: "beschreibung", label: "Welt" },
];

/**
 * A world with its areas, each under its own address: stories, canon (and each canon entry),
 * maps (step 7.10), import, description.
 */
export function WorldPage({
  world,
  area,
  entry = null,
  create = false,
}: {
  world: World;
  area: WorldArea;
  /** Canon entry from the address, if one is open. */
  entry?: string | null;
  /** Open the form for a new story. */
  create?: boolean;
}) {
  const navigate = useNavigate();
  const { refresh } = useNavigation();
  const [current, setCurrent] = useState(world);
  const [canonRound, setCanonRound] = useState(0);

  return (
    <div className="stack world-page" data-area={area}>
      <h1 className="page-title">{current.name}</h1>
      <nav className="tabs" aria-label="Bereiche der Welt">
        {AREAS.map(({ id, label }) => (
          <Link
            key={id}
            className="tab"
            to={worldPath(current.id, id)}
            aria-current={area === id ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      {area === "geschichten" && (
        <Stories
          world={current.id}
          create={create}
          onOpen={(story) => {
            refresh();
            void navigate(storyPath(current.id, story.id));
          }}
        />
      )}
      {area === "kanon" && (
        <Canon
          key={canonRound}
          world={current.id}
          selected={entry}
          onSelect={(chosen) => {
            void navigate(
              chosen === null
                ? worldPath(current.id, "kanon")
                : canonEntryPath(current.id, chosen),
            );
          }}
        />
      )}
      {area === "karten" && (
        <WorldMaps
          world={current}
          onChanged={setCurrent}
          onOpenEntry={(entry) => {
            void navigate(canonEntryPath(current.id, entry));
          }}
        />
      )}
      {area === "import" && (
        <Import
          world={current.id}
          onImported={() => {
            setCanonRound((round) => round + 1);
          }}
        />
      )}
      {area === "beschreibung" && (
        <WorldForm
          world={current}
          onSaved={(saved) => {
            setCurrent(saved);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function WorldForm({
  world,
  onSaved,
}: {
  world: World;
  onSaved: (world: World) => void;
}) {
  const [name, setName] = useState(world.name);
  const [description, setDescription] = useState(world.description);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(event: SyntheticEvent) {
    event.preventDefault();
    setError(null);
    try {
      onSaved(await api.updateWorld(world.id, { name, description }));
      setSaved(true);
    } catch (reason: unknown) {
      setError(describeError(reason));
    }
  }

  return (
    <form className="card" onSubmit={(event) => void save(event)}>
      <h2>Welt</h2>
      <Field label="Name">
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setSaved(false);
          }}
          required
        />
      </Field>
      <Field label="Beschreibung und Grundregeln">
        <textarea
          rows={12}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setSaved(false);
          }}
        />
      </Field>
      <ErrorText message={error} />
      {saved && <p className="ok">Gespeichert.</p>}
      <button type="submit" className="primary">
        Speichern
      </button>
    </form>
  );
}
