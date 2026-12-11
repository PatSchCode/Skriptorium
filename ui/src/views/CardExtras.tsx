import {
  api,
  CATEGORIES,
  describeError,
  type Category,
  type CharacterCard,
  type World,
} from "../api";

/**
 * What a character card may add besides the figure (step 12.4, mockup 11.32): its lorebook as a
 * rule in a world, its greetings as new stories with the figure as a guest. Both change a world
 * and are therefore never chosen in advance.
 */
export interface ExtrasChoice {
  rule: boolean;
  ruleWorld: string;
  /** One entry with a section per lorebook entry, or one entry per lorebook entry. */
  merged: boolean;
  ruleName: string;
  category: Category;
  scenes: boolean[];
  titles: string[];
  storyWorld: string;
}

export function initialExtras(
  card: CharacterCard,
  world: string,
): ExtrasChoice {
  return {
    rule: false,
    ruleWorld: world,
    merged: true,
    ruleName:
      card.lore.length === 1
        ? (card.lore[0]?.name ?? "")
        : `${card.name}: Hintergrund`,
    category: "regel",
    scenes: card.scenes.map(() => false),
    titles: card.scenes.map((_, at) => `${card.name}: Szene ${String(at + 1)}`),
    storyWorld: world,
  };
}

/** The chosen world, unless it is gone or not offered: then the first offered one. */
export function pick(worlds: World[], id: string): World | undefined {
  return worlds.find((each) => each.id === id) ?? worlds[0];
}

function words(text: string): number {
  return text.split(/\s+/).filter((word) => word !== "").length;
}

function excerpt(text: string): string {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > 140 ? `${line.slice(0, 140)} …` : line;
}

function WorldSelect({
  label,
  worlds,
  value,
  onChange,
}: {
  label: string;
  worlds: World[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select
        value={pick(worlds, value)?.id ?? ""}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {worlds.map((each) => (
          <option key={each.id} value={each.id}>
            {each.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** The lorebook additionally as a rule in a world; a choice of its own, never preset. */
export function RuleChoice({
  card,
  worlds,
  choice,
  onChange,
}: {
  card: CharacterCard;
  worlds: World[];
  choice: ExtrasChoice;
  onChange: (choice: ExtrasChoice) => void;
}) {
  return (
    <>
      <div className="choice">
        <label>
          <input
            type="checkbox"
            checked={choice.rule}
            onChange={(event) => {
              onChange({ ...choice, rule: event.target.checked });
            }}
          />
          <span>
            Zusätzlich als Weltregel{" "}
            <span className="badge">verändert die Welt</span>
          </span>
          <small>
            Es entsteht ein Eintrag in einer Welt. Er gilt dort für alle
            Geschichten und Figuren, auch ohne diese Figur.
          </small>
        </label>
      </div>
      {choice.rule && (
        <div className="choice-detail">
          <WorldSelect
            label="Welt der Regel"
            worlds={worlds}
            value={choice.ruleWorld}
            onChange={(ruleWorld) => {
              onChange({ ...choice, ruleWorld });
            }}
          />
          {card.lore.length > 1 && (
            <div
              className="choice"
              role="radiogroup"
              aria-label="Form der Regel"
            >
              <label>
                <input
                  type="radio"
                  name="regel-form"
                  checked={choice.merged}
                  onChange={() => {
                    onChange({ ...choice, merged: true });
                  }}
                />
                <span>Zu einem Eintrag zusammenfassen</span>
                <small>
                  Ein Eintrag mit einem Abschnitt je Lorebook-Eintrag.
                </small>
              </label>
              <label>
                <input
                  type="radio"
                  name="regel-form"
                  checked={!choice.merged}
                  onChange={() => {
                    onChange({ ...choice, merged: false });
                  }}
                />
                <span>Einzeln übernehmen</span>
                <small>{card.lore.length} Einträge wie in der Karte.</small>
              </label>
            </div>
          )}
          {(choice.merged || card.lore.length === 1) && (
            <label className="field">
              <span>Name des Eintrags</span>
              <input
                value={choice.ruleName}
                onChange={(event) => {
                  onChange({ ...choice, ruleName: event.target.value });
                }}
              />
            </label>
          )}
          <label className="field">
            <span>Kategorie</span>
            <select
              value={choice.category}
              onChange={(event) => {
                onChange({
                  ...choice,
                  category: event.target.value as Category,
                });
              }}
            >
              {CATEGORIES.map(({ id, label }) => (
                <option key={id} value={id}>
                  {id === "regel" ? `${label} (vorgeschlagen)` : label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </>
  );
}

/** The greetings of the card; each chosen one becomes a new story. None is preset. */
export function SceneChoice({
  card,
  worlds,
  choice,
  onChange,
}: {
  card: CharacterCard;
  worlds: World[];
  choice: ExtrasChoice;
  onChange: (choice: ExtrasChoice) => void;
}) {
  return (
    <section className="card">
      <h2>Einstiegsszenen ({card.scenes.length})</h2>
      <p className="note">
        Vorgewählt ist keine. Jede Szene, die du ankreuzt, wird eine neue
        Geschichte in der gewählten Welt, mit der Figur als Gast und der Szene
        als erstem Kapitel. Sonst entstehen keine Geschichten.
      </p>
      <WorldSelect
        label="Welt der Geschichten"
        worlds={worlds}
        value={choice.storyWorld}
        onChange={(storyWorld) => {
          onChange({ ...choice, storyWorld });
        }}
      />
      <div className="trait-rows">
        <div className="trait-row head" aria-hidden="true">
          <span />
          <span>Szene (Titel änderbar)</span>
          <span>Länge</span>
        </div>
        {card.scenes.map((scene, at) => (
          <div
            key={String(at)}
            className={choice.scenes[at] ? "trait-row" : "trait-row unchosen"}
          >
            <input
              type="checkbox"
              aria-label={`Szene ${String(at + 1)} übernehmen`}
              checked={choice.scenes[at]}
              onChange={(event) => {
                onChange({
                  ...choice,
                  scenes: choice.scenes.map((value, index) =>
                    index === at ? event.target.checked : value,
                  ),
                });
              }}
            />
            <input
              aria-label={`Titel der Szene ${String(at + 1)}`}
              value={choice.titles[at]}
              onChange={(event) => {
                onChange({
                  ...choice,
                  titles: choice.titles.map((value, index) =>
                    index === at ? event.target.value : value,
                  ),
                });
              }}
            />
            <span className="note">ca. {words(scene.text)} Wörter</span>
            <span className="sub">{excerpt(scene.text)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Where the figure ended up, for the guest links of the new stories. */
export interface PlacedFigure {
  world: string;
  id: string;
  name: string;
}

/**
 * Carry out the chosen extras after the figure is taken over; one failure does not stop the
 * others. Returns one sentence per result for the message under the import.
 */
export async function applyExtras(
  card: CharacterCard,
  choice: ExtrasChoice,
  worlds: World[],
  figure: PlacedFigure,
  userWord: string,
): Promise<string[]> {
  const said: string[] = [];
  const ruleWorld = pick(worlds, choice.ruleWorld);
  if (choice.rule && ruleWorld !== undefined && card.lore.length > 0) {
    const entries =
      choice.merged || card.lore.length === 1
        ? [
            {
              name: choice.ruleName.trim(),
              body:
                card.lore.length === 1
                  ? (card.lore[0]?.text ?? "")
                  : card.lore
                      .map((entry) => `### ${entry.name}\n${entry.text}`)
                      .join("\n\n"),
            },
          ]
        : card.lore.map((entry) => ({ name: entry.name, body: entry.text }));
    const made: string[] = [];
    for (const entry of entries) {
      try {
        await api.createEntry(ruleWorld.id, {
          name: entry.name,
          category: choice.category,
          aliases: [],
          status: null,
          body: replaceUser(entry.body, userWord),
        });
        made.push(`„${entry.name}“`);
      } catch (reason: unknown) {
        said.push(`„${entry.name}“ fehlt: ${describeError(reason)}`);
      }
    }
    if (made.length > 0) {
      said.unshift(`In „${ruleWorld.name}“ neu: ${made.join(", ")}.`);
    }
  }
  const storyWorld = pick(worlds, choice.storyWorld);
  const scenes = card.scenes
    .map((scene, at) => ({ scene, title: choice.titles[at]?.trim() ?? "" }))
    .filter((_, at) => choice.scenes[at]);
  if (storyWorld !== undefined && scenes.length > 0) {
    const made: string[] = [];
    for (const { scene, title } of scenes) {
      try {
        const story = await api.createStory(
          storyWorld.id,
          title,
          "roman",
          null,
        );
        await api.saveChapter(storyWorld.id, story.id, 1, {
          title,
          text: replaceUser(scene.text, userWord),
        });
        if (figure.world !== storyWorld.id) {
          await api.addGuest(storyWorld.id, story.id, {
            world: figure.world,
            entry: figure.id,
          });
        }
        made.push(`„${title}“`);
      } catch (reason: unknown) {
        said.push(`Geschichte „${title}“: ${describeError(reason)}`);
      }
    }
    if (made.length > 0) {
      said.push(
        `Geschichten in „${storyWorld.name}“ mit ${figure.name}: ${made.join(", ")}.`,
      );
    }
  }
  return said;
}

/**
 * `{{user}}` as the author chose it; left as it is when no word was given. The possessive
 * `{{user}}'s` becomes "dein" for "du", otherwise the word with "s" (as on the server).
 */
function replaceUser(text: string, word: string): string {
  if (word === "") {
    return text;
  }
  const owner = word.toLowerCase() === "du" ? "dein" : `${word}s`;
  return text
    .replace(/\{\{\s*user\s*\}\}['\u2019]s\b/gi, owner)
    .replace(/\{\{\s*user\s*\}\}/gi, word);
}
