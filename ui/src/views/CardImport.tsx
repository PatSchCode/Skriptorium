import { useEffect, useRef, useState } from "react";
import {
  api,
  describeError,
  TRAIT_SECTIONS,
  type CardTransferAnswer,
  type CardTransferEstimate,
  type CharacterCard,
  type ImportPreview,
  type ImportResult,
  type TraitSection,
  type World,
} from "../api";
import { base64, shrinkImage } from "../files";
import { taskModel } from "../models";
import {
  applyExtras,
  initialExtras,
  RuleChoice,
  SceneChoice,
} from "./CardExtras";
import {
  cardParts,
  looksEnglish,
  removedTraits,
  transferCard,
  type TransferredCard,
} from "./cardTransfer";
import { LanguageChoice, RemovalChoice } from "./CardTransfer";
import {
  addPictures,
  cardPictures,
  loadPictures,
  PictureChoice,
} from "./CardPictures";
import { ErrorText } from "./Common";
import { ImportReview } from "./ImportReview";
import { useModelChoice } from "./useModelChoice";

/** The collection that holds figures from outside, used as guests in other worlds (ADR-137). */
export const GUEST_WORLD = "Fremde Figuren";
const GUEST_DESCRIPTION =
  "Figuren aus fremden Quellen. Sie wirken nur in Geschichten, in die sie als Gast eingebunden sind.";

/** How long the excerpt of a property is in its row. */
const EXCERPT = 140;

function excerpt(text: string): string {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > EXCERPT ? `${line.slice(0, EXCERPT)} …` : line;
}

function count(number: number, one: string, many: string): string {
  return `${String(number)} ${number === 1 ? one : many}`;
}

/** The figure's aliases as typed: separated by commas, without empty ones. */
function aliasList(text: string): string[] {
  return text
    .split(",")
    .map((alias) => alias.trim())
    .filter((alias) => alias !== "");
}

/**
 * A character card taken over as a figure (step 12.3, ADR-137, mockup 11.32). Without a choice
 * of one's own only the figure comes into being, as a guest in the collection "Fremde Figuren",
 * and no world is changed. Each property of the card can be left out or moved to another section;
 * the lorebook goes into the figure as background. A PNG card can bring its portrait along.
 * Before the preview the AI can translate the card into German and remove the passages that
 * depend on discarded traits (step 12.5, ADR-138); the run is in `cardTransfer`.
 */
export function CardImport({
  world,
  card,
  fileName,
  portrait,
  onApplied,
  onAsMaterial,
}: {
  world: string;
  card: CharacterCard;
  fileName: string;
  /** The PNG card itself, base64-encoded; it is the portrait of the figure. */
  portrait: { content: string; file: Blob } | null;
  onApplied: (message: string) => void;
  /** Takes the card over as world material instead, the way of ADR-065. */
  onAsMaterial: () => void;
}) {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [asGuest, setAsGuest] = useState(true);
  const [target, setTarget] = useState(world);
  const [name, setName] = useState(card.name);
  const [aliases, setAliases] = useState(card.aliases.join(", "));
  const [userWord, setUserWord] = useState("du");
  const [chosen, setChosen] = useState(() => card.traits.map(() => true));
  const [sections, setSections] = useState(() =>
    card.traits.map((trait) => trait.section),
  );
  const [withLore, setWithLore] = useState(true);
  const [withDialogs, setWithDialogs] = useState(true);
  const [withPortrait, setWithPortrait] = useState(portrait !== null);
  const [pictures, setPictures] = useState(() => cardPictures(card));
  const [loadingPictures, setLoadingPictures] = useState(false);
  const [extras, setExtras] = useState(() => initialExtras(card, world));
  // Preselected for an English card (mockup 11.32); a German one stays as it is.
  const [translate, setTranslate] = useState(() => looksEnglish(card));
  const [removeDependent, setRemoveDependent] = useState(true);
  // The card as the last run left it; the rows show its texts.
  const [transferred, setTransferred] = useState<TransferredCard | null>(null);
  const [step, setStep] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [estimated, setEstimated] = useState<{
    key: string;
    value: CardTransferEstimate;
  } | null>(null);
  // Answers already paid for, so an unchanged part is not asked again.
  const kept = useRef(new Map<string, CardTransferAnswer>());
  const choice = useModelChoice(
    null,
    "kartenuebertragung",
    undefined,
    "weltenbau",
  );
  const fallback =
    choice.modelList === undefined
      ? ""
      : (taskModel(choice.modelList, "kartenuebertragung_ausweich") ?? "");
  const [review, setReview] = useState<{
    world: string;
    markdown: string;
    preview: ImportPreview;
  } | null>(null);
  const [round, setRound] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.worlds().then(setWorlds, (reason: unknown) => {
      setError(describeError(reason));
    });
  }, []);

  const use = {
    traits: chosen,
    lore: withLore || extras.rule,
    dialogs: withDialogs,
    scenes: extras.scenes,
  };
  const removed = removeDependent ? removedTraits(card, use) : [];
  const needsAi = translate || removed.length > 0;
  const slots = cardParts(card, use);
  const order = {
    figure: card.name,
    translate,
    removed,
    user_word: userWord.trim(),
  };
  const estimateKey = JSON.stringify([
    choice.chosenModel,
    order,
    slots.map((slot) => slot.part),
  ]);
  const estimate =
    needsAi && estimated?.key === estimateKey ? estimated.value : null;
  // The texts shown in the rows: those of the last run while the AI is chosen.
  const shown = needsAi && transferred !== null ? transferred.card : card;
  const discarded = chosen.filter((value) => !value).length;

  useEffect(() => {
    const [model, wanted, parts] = JSON.parse(estimateKey) as [
      string,
      typeof order,
      (typeof slots)[number]["part"][],
    ];
    if (model === "" || !(wanted.translate || wanted.removed.length > 0)) {
      return;
    }
    let current = true;
    api.estimateCardTransfer(world, parts, { ...wanted, model }).then(
      (value) => {
        if (current) {
          setEstimated({ key: estimateKey, value });
        }
      },
      (reason: unknown) => {
        if (current) {
          setError(describeError(reason));
        }
      },
    );
    return () => {
      current = false;
    };
  }, [world, estimateKey]);

  async function chooseFallback(value: string) {
    if (choice.modelList === undefined) {
      return;
    }
    try {
      choice.setSavedList(
        await api.setTaskModels({
          ...choice.modelList.tasks,
          kartenuebertragung_ausweich: value === "" ? null : value,
        }),
      );
    } catch (reason: unknown) {
      setError(describeError(reason));
    }
  }

  const own = worlds.filter(
    (each) => !each.archived && each.name !== GUEST_WORLD,
  );
  // The open world, unless it is archived or the guest collection itself.
  const chosenWorld = own.find((each) => each.id === target) ?? own[0];

  /** The world the figure goes to; the guest collection is created on first use. */
  async function targetWorld(): Promise<World> {
    if (!asGuest) {
      if (chosenWorld === undefined) {
        throw new Error("Bitte eine Welt wählen.");
      }
      return chosenWorld;
    }
    const guests = worlds.find((each) => each.name === GUEST_WORLD);
    return guests ?? (await api.createWorld(GUEST_WORLD, GUEST_DESCRIPTION));
  }

  /** The card for the preview: as in the file, or after the AI run (step 12.5). */
  async function workingCard(): Promise<TransferredCard | null> {
    if (!needsAi) {
      return null;
    }
    try {
      const result = await transferCard(
        world,
        card,
        slots,
        order,
        { model: choice.chosenModel, fallback },
        kept.current,
        (done, total) => {
          setStep({ done, total });
        },
      );
      setTransferred(result);
      return result;
    } finally {
      setStep(null);
    }
  }

  async function showPreview() {
    setError(null);
    setReview(null);
    try {
      const run = await workingCard();
      const base = run?.card ?? card;
      const dropped = run?.dropped;
      const kept = (list: number[] | undefined, at: number) =>
        list === undefined || !list.includes(at);
      if (dropped !== undefined && dropped.scenes.length > 0) {
        setExtras((before) => ({
          ...before,
          scenes: before.scenes.map(
            (value, at) => value && kept(dropped.scenes, at),
          ),
        }));
      }
      const destination = await targetWorld();
      const { markdown } = await api.buildCardFigure(destination.id, {
        name: name.trim(),
        aliases: aliasList(aliases),
        traits: base.traits
          .map((trait, at) => ({
            ...trait,
            section: sections[at] ?? "Weiteres",
          }))
          .filter((_, at) => chosen[at] && kept(dropped?.traits, at)),
        lore: withLore
          ? base.lore
              .filter((_, at) => kept(dropped?.lore, at))
              .map((entry) => ({ name: entry.name, text: entry.text }))
          : [],
        dialogs: withDialogs
          ? base.dialogs.filter((_, at) => kept(dropped?.dialogs, at))
          : [],
        user_word: userWord.trim(),
      });
      const preview = await api.previewImport(destination.id, markdown);
      setReview({ world: destination.id, markdown, preview });
      setRound((number) => number + 1);
      if (!worlds.some((each) => each.id === destination.id)) {
        setWorlds([...worlds, destination]);
      }
    } catch (reason: unknown) {
      setError(describeError(reason));
    }
  }

  async function applied(destination: string, result: ImportResult) {
    const where = worlds.find((each) => each.id === destination)?.name ?? "";
    const taken = result.created[0] ?? result.overwritten[0];
    let picture = "";
    if (withPortrait && portrait !== null && taken !== undefined) {
      try {
        await api.addImage(
          destination,
          taken,
          await base64(await shrinkImage(portrait.file)),
        );
        picture = " Das Porträt ist dabei.";
      } catch (reason: unknown) {
        picture = ` Das Porträt fehlt: ${describeError(reason)}`;
      }
    }
    if (taken !== undefined) {
      const more = await addPictures(pictures, destination, taken);
      picture += more === "" ? "" : ` ${more}`;
    }
    // A figure that was kept as it is still gets the stories and the rule.
    const figure = taken ?? result.skipped[0];
    // The rule and the stories take the texts of the last run, without what fell away.
    const base = needsAi && transferred !== null ? transferred : null;
    const source =
      base === null
        ? card
        : {
            ...base.card,
            lore: base.card.lore.filter(
              (_, at) => !base.dropped.lore.includes(at),
            ),
          };
    const added =
      figure === undefined
        ? []
        : await applyExtras(
            source,
            extras,
            own,
            { world: destination, id: figure, name: name.trim() },
            userWord.trim(),
          );
    setReview(null);
    const more = added.length > 0 ? ` ${added.join(" ")}` : "";
    if (taken === undefined) {
      onApplied(`Figur nicht übernommen.${more}`);
      return;
    }
    onApplied(
      asGuest
        ? `${name.trim()} ist jetzt in „${where}“. In einer Geschichte holst du die Figur unter „Gäste aus anderen Welten“ dazu.${picture}${more}`
        : `${name.trim()} ist jetzt eine Figur in „${where}“.${picture}${more}`,
    );
  }

  const contents = [
    "1 Figur",
    count(card.lore.length, "Lorebook-Eintrag", "Lorebook-Einträge"),
    count(card.scenes.length, "Einstiegsszene", "Einstiegsszenen"),
    count(card.dialogs.length, "Beispieldialog", "Beispieldialoge"),
  ].join(" · ");

  return (
    <div className="card-import">
      <section className="card">
        <h2>Figurenkarte erkannt: {card.name}</h2>
        <dl className="pairs">
          <dt>Datei</dt>
          <dd>{fileName}</dd>
          {card.creator !== "" && (
            <>
              <dt>Von</dt>
              <dd>{card.creator}</dd>
            </>
          )}
          <dt>Enthält</dt>
          <dd>{contents}</dd>
        </dl>
        <button type="button" className="link" onClick={onAsMaterial}>
          Stattdessen als Welt-Material importieren
        </button>
      </section>

      <section className="card">
        <h2>Wohin kommt {card.name}?</h2>
        <div className="choice" role="radiogroup" aria-label="Ziel">
          <label>
            <input
              type="radio"
              name="ziel"
              checked={asGuest}
              onChange={() => {
                setAsGuest(true);
              }}
            />
            <span>Als Gast-Figur, keine Welt wird verändert</span>
            <small>
              Die Figur kommt in die Sammlung „{GUEST_WORLD}“ (wird beim ersten
              Import angelegt). In jeder Geschichte jeder Welt holst du sie
              unter „Gäste aus anderen Welten“ dazu. Sie wirkt nur in den
              Geschichten, in die du sie einbindest.
            </small>
          </label>
          <label>
            <input
              type="radio"
              name="ziel"
              checked={!asGuest}
              onChange={() => {
                setAsGuest(false);
              }}
            />
            <span>Als Figur in eine Welt</span>
            <small>
              Die Figur wird ein Kanon-Eintrag der gewählten Welt und kann in
              allen Geschichten dieser Welt vorkommen.
            </small>
          </label>
        </div>
        {!asGuest && (
          <label className="field">
            <span>Welt</span>
            <select
              value={chosenWorld?.id ?? ""}
              onChange={(event) => {
                setTarget(event.target.value);
              }}
            >
              {own.map((each) => (
                <option key={each.id} value={each.id}>
                  {each.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      <LanguageChoice
        translate={translate}
        removing={removed.length > 0}
        onTranslate={setTranslate}
        choice={choice}
        fallback={fallback}
        onFallback={(value) => void chooseFallback(value)}
        estimate={estimate}
        busy={step !== null}
      />

      <section className="card">
        <h2>Figur</h2>
        <div className="pairs">
          <label htmlFor="karte-name">Name</label>
          <input
            id="karte-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
          <label htmlFor="karte-aliasse">Aliasse</label>
          <div>
            <input
              id="karte-aliasse"
              value={aliases}
              onChange={(event) => {
                setAliases(event.target.value);
              }}
            />
            <p className="note">
              Durch Komma getrennt. Eigenschaften mit dem Abschnitt „Aliasse“
              kommen dazu.
            </p>
          </div>
          <label htmlFor="karte-user">{"{{user}} wird"}</label>
          <div>
            <input
              id="karte-user"
              value={userWord}
              onChange={(event) => {
                setUserWord(event.target.value);
              }}
            />
            <p className="note">
              Steht in der Karte für die Person, die mit der Figur spricht. Leer
              lassen, dann bleibt die Stelle markiert.
            </p>
          </div>
        </div>
        <h3>Eigenschaften</h3>
        <p className="note">
          Jede Eigenschaft der Karte steht einzeln da. Haken weg heißt: nicht
          übernehmen. Der Abschnitt lässt sich je Zeile ändern.
        </p>
        <div className="trait-rows">
          <div className="trait-row head" aria-hidden="true">
            <span />
            <span>Eigenschaft</span>
            <span>Abschnitt</span>
          </div>
          {shown.traits.map((trait, at) => (
            <div
              key={`${String(at)}-${trait.label}`}
              className={chosen[at] ? "trait-row" : "trait-row off"}
            >
              <input
                type="checkbox"
                aria-label={trait.label}
                checked={chosen[at]}
                onChange={(event) => {
                  setChosen(
                    chosen.map((value, index) =>
                      index === at ? event.target.checked : value,
                    ),
                  );
                }}
              />
              <strong>{trait.label}</strong>
              <select
                aria-label={`Abschnitt für ${trait.label}`}
                value={sections[at]}
                onChange={(event) => {
                  setSections(
                    sections.map((value, index) =>
                      index === at
                        ? (event.target.value as TraitSection)
                        : value,
                    ),
                  );
                }}
              >
                {TRAIT_SECTIONS.map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
              <span className="sub">{excerpt(trait.text)}</span>
            </div>
          ))}
        </div>
        {discarded > 0 && (
          <RemovalChoice
            discarded={discarded}
            remove={removeDependent}
            onRemove={setRemoveDependent}
          />
        )}
      </section>

      {card.lore.length > 0 && (
        <section className="card">
          <h2>Lorebook ({card.lore.length})</h2>
          <div className="choice">
            <label>
              <input
                type="checkbox"
                checked={withLore}
                onChange={(event) => {
                  setWithLore(event.target.checked);
                }}
              />
              <span>Alles in die Figur</span>
              <small>
                Kommt als Abschnitt „Hintergrund“ in die Figur und gilt nur, wo
                sie vorkommt. Die Welt bleibt unverändert. Die Stichwörter der
                Karte werden keine Aliasse.{" "}
                {card.lore.map((entry) => entry.name).join(" · ")}
              </small>
            </label>
          </div>
          <RuleChoice
            card={card}
            worlds={own}
            choice={extras}
            onChange={setExtras}
          />
        </section>
      )}

      {card.scenes.length > 0 && (
        <SceneChoice
          card={card}
          worlds={own}
          choice={extras}
          onChange={setExtras}
        />
      )}

      {card.dialogs.length > 0 && (
        <section className="card">
          <h2>Beispieldialoge ({card.dialogs.length})</h2>
          <div className="choice">
            <label>
              <input
                type="checkbox"
                checked={withDialogs}
                onChange={(event) => {
                  setWithDialogs(event.target.checked);
                }}
              />
              <span>Als „Sprechproben“ in die Figur</span>
              <small>
                Zeigen der KI, wie die Figur spricht. Sie kommen als eigener
                Abschnitt in die Figur.
              </small>
            </label>
          </div>
        </section>
      )}

      {portrait !== null && (
        <section className="card">
          <h2>Porträt</h2>
          <label className="portrait-choice">
            <input
              type="checkbox"
              checked={withPortrait}
              onChange={(event) => {
                setWithPortrait(event.target.checked);
              }}
            />
            <span>Bild der Karte als Figurenbild übernehmen</span>
            <img
              src={`data:image/png;base64,${portrait.content}`}
              alt={`Porträt von ${card.name}`}
            />
          </label>
        </section>
      )}

      {pictures.length > 0 && (
        <PictureChoice
          pictures={pictures}
          loading={loadingPictures}
          onLoad={() => {
            setLoadingPictures(true);
            void loadPictures(pictures, portrait !== null, (at, change) => {
              setPictures((current) =>
                current.map((each, index) =>
                  index === at ? { ...each, ...change } : each,
                ),
              );
            }).finally(() => {
              setLoadingPictures(false);
            });
          }}
          onChange={setPictures}
        />
      )}

      <section className="card">
        <h2>Wird nicht übernommen</h2>
        <ul className="note">
          {pictures.length > 0 && <li>Bilder, die du nicht ankreuzt</li>}
          <li>
            Notizen des Erstellers und Schlagwörter werden nicht übernommen.
          </li>
        </ul>
      </section>

      <div className="row">
        <button
          type="button"
          disabled={
            step !== null ||
            name.trim() === "" ||
            (!asGuest && chosenWorld === undefined) ||
            (needsAi && choice.chosenModel === "")
          }
          onClick={() => void showPreview()}
        >
          Weiter zur Vorschau
        </button>
        {step !== null && (
          <span className="note" aria-live="polite">
            Die KI überträgt Teil {Math.min(step.done + 1, step.total)} von{" "}
            {step.total} …
          </span>
        )}
      </div>
      {needsAi && transferred !== null && transferred.notes.length > 0 && (
        <ul className="note">
          {transferred.notes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <ErrorText
        message={error ?? choice.loadError ?? choice.modelError ?? null}
      />
      {review !== null && (
        <section className="card">
          <ImportReview
            key={round}
            world={review.world}
            markdown={review.markdown}
            preview={review.preview}
            onApplied={(result) => void applied(review.world, result)}
          />
        </section>
      )}
    </div>
  );
}
