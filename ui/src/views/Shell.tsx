import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  matchPath,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import { api } from "../api";
import {
  asksToCreate,
  chapterPath,
  linkPath,
  NavigationContext,
  storyPath,
  useNavigation,
  worldPath,
  type WorldArea,
} from "../paths";
import { useLoad } from "../useLoad";
import { appTitle } from "../title";
import { Account } from "./Account";
import { CanonLinks } from "./CanonLinks";
import { LinkAlign } from "./LinkAlign";
import { Settings } from "./Settings";
import { Usage } from "./Usage";
import { ErrorText } from "./Common";
import { MenuButton, MenuContext } from "./Menu";
import { StoryList } from "./StoryList";
import { StoryPage } from "./StoryPage";
import { ThemeChoice } from "./ThemeChoice";
import { WorldPage } from "./WorldPage";
import { Worlds } from "./Worlds";
import { Icon } from "./Icons";

const AREAS: readonly WorldArea[] = [
  "geschichten",
  "kanon",
  "karten",
  "import",
  "beschreibung",
];

/**
 * Frame of the logged-in views (step 5.11): a narrow bar of symbols on the left that is always
 * there, next to it the list of worlds, stories and chapters, which can be folded away, and the
 * view of the address in the middle. On small screens bar and list open over the page as a menu.
 */
export function Shell({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);
  const navigation = useMemo(
    () => ({ revision, refresh }),
    [revision, refresh],
  );
  const [listOpen, setListOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => {
    setMenuOpen(true);
  }, []);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const chapterMatch = matchPath(
    "/welt/:world/geschichte/:story/kapitel/:chapter",
    pathname,
  );
  const storyMatch =
    chapterMatch ?? matchPath("/welt/:world/geschichte/:story", pathname);
  const worldMatch = storyMatch ?? matchPath("/welt/:world/*", pathname);
  const world = worldMatch?.params.world;
  const chapter = Number(chapterMatch?.params.chapter);
  // Canon and import in the bar refer to the world opened last.
  const [lastWorld, setLastWorld] = useState<string | undefined>(world);
  if (world !== undefined && world !== lastWorld) {
    setLastWorld(world);
  }

  function go(path: string) {
    void navigate(path);
    closeMenu();
  }

  return (
    <NavigationContext.Provider value={navigation}>
      <MenuContext.Provider value={openMenu}>
        <div
          className={[
            "shell",
            listOpen ? "list-open" : "",
            menuOpen ? "menu-open" : "",
          ].join(" ")}
        >
          {menuOpen && (
            <div className="veil" aria-hidden="true" onClick={closeMenu} />
          )}
          <div className="side-nav">
            <nav className="rail" aria-label="Bereiche">
              <RailButton
                symbol={<Icon name="list" />}
                label="Liste"
                pressed={listOpen}
                className="list-toggle"
                onClick={() => {
                  setListOpen(!listOpen);
                }}
              />
              <RailButton
                symbol={<Icon name="worlds" />}
                label="Welten"
                onClick={() => {
                  go("/");
                }}
              />
              <RailButton
                symbol={<Icon name="canon" />}
                label="Kanon"
                disabled={lastWorld === undefined}
                onClick={() => {
                  if (lastWorld !== undefined) {
                    go(worldPath(lastWorld, "kanon"));
                  }
                }}
              />
              <RailButton
                symbol={<Icon name="import" />}
                label="Import"
                disabled={lastWorld === undefined}
                onClick={() => {
                  if (lastWorld !== undefined) {
                    go(worldPath(lastWorld, "import"));
                  }
                }}
              />
              <span className="spacer" />
              <ThemeChoice />
              <RailButton
                symbol={<Icon name="usage" />}
                label="Verbrauch"
                onClick={() => {
                  go("/verbrauch");
                }}
              />
              <RailButton
                symbol={<Icon name="settings" />}
                label="Einstellungen"
                onClick={() => {
                  go("/einstellungen");
                }}
              />
              <RailButton
                symbol={<Icon name="account" />}
                label="Konto"
                onClick={() => {
                  go("/konto");
                }}
              />
              <RailButton
                symbol={<Icon name="logout" />}
                label="Abmelden"
                onClick={onLogout}
              />
            </nav>
            <div className="list-pane">
              <button
                type="button"
                className="link close-menu"
                onClick={closeMenu}
              >
                Schließen
              </button>
              <StoryList
                world={world}
                story={storyMatch?.params.story}
                chapter={Number.isNaN(chapter) ? undefined : chapter}
                onGo={closeMenu}
              />
            </div>
          </div>
          <div className="main-col">
            {storyMatch === null && (
              <div className="mobile-bar">
                <MenuButton />
                <span className="brand">{appTitle()}</span>
              </div>
            )}
            <main className={storyMatch === null ? "page" : "writing"}>
              <Routes>
                <Route path="/" element={<WorldsRoute />} />
                <Route path="/konto" element={<Account />} />
                <Route path="/einstellungen" element={<Settings />} />
                <Route path="/verbrauch" element={<Usage />} />
                <Route path="/abgleich" element={<LinksRoute />} />
                <Route path="/abgleich/:group" element={<LinkAlignRoute />} />
                <Route
                  path="/welt/:world/geschichte/:story/kapitel/:chapter"
                  element={<StoryRoute />}
                />
                <Route
                  path="/welt/:world/geschichte/:story"
                  element={<StoryRoute />}
                />
                <Route
                  path="/welt/:world/kanon/:entry"
                  element={<WorldRoute area="kanon" />}
                />
                <Route path="/welt/:world/:area" element={<WorldRoute />} />
                <Route
                  path="/welt/:world"
                  element={<Navigate to="geschichten" replace />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </MenuContext.Provider>
    </NavigationContext.Provider>
  );
}

function RailButton({
  symbol,
  label,
  onClick,
  pressed,
  disabled,
  className,
}: {
  symbol: ReactNode;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={
        className === undefined ? "rail-button" : `rail-button ${className}`
      }
      aria-pressed={pressed}
      disabled={disabled}
      title={label}
      onClick={onClick}
    >
      <span aria-hidden="true" className="symbol">
        {symbol}
      </span>
      <span className="rail-label">{label}</span>
    </button>
  );
}

/** The cross-world canon alignment (step 11.20). */
function LinksRoute() {
  const navigate = useNavigate();
  return (
    <CanonLinks
      onAlign={(group) => {
        void navigate(linkPath(group));
      }}
    />
  );
}

function LinkAlignRoute() {
  const navigate = useNavigate();
  const { group = "" } = useParams();
  return (
    <LinkAlign
      key={group}
      groupId={group}
      onBack={() => {
        void navigate(linkPath());
      }}
    />
  );
}

/** Start: the worlds; a new world opens with its stories. */
function WorldsRoute() {
  const location = useLocation();
  const create = asksToCreate(location.state);
  const navigate = useNavigate();
  const { refresh } = useNavigation();
  return (
    <Worlds
      // "+ Welt" while the page is open already starts it anew with the form.
      key={create ? location.key : "welten"}
      create={create}
      onOpen={(world) => {
        refresh();
        void navigate(worldPath(world.id));
      }}
    />
  );
}

/** A world with the area from the address. */
function WorldRoute({ area: fixed }: { area?: WorldArea }) {
  const location = useLocation();
  const create = asksToCreate(location.state);
  const params = useParams();
  const { world = "", entry } = params;
  const area = fixed ?? params.area ?? "";
  const { revision } = useNavigation();
  const load = useCallback(() => api.worlds(), []);
  const { data, error } = useLoad(load, revision);
  if (!AREAS.includes(area as WorldArea)) {
    return <Navigate to={worldPath(world)} replace />;
  }
  const found = data?.find((w) => w.id === world);
  if (found === undefined) {
    return (
      <>
        <ErrorText message={error} />
        {data !== undefined && <p className="card">Welt nicht gefunden.</p>}
      </>
    );
  }
  return (
    <WorldPage
      key={create ? location.key : found.id}
      create={create}
      world={found}
      area={area as WorldArea}
      entry={entry ?? null}
    />
  );
}

/** A story with the chapter from the address (the first chapter without one). */
function StoryRoute() {
  const { world = "", story = "", chapter } = useParams();
  const navigate = useNavigate();
  const { revision } = useNavigation();
  const load = useCallback(() => api.stories(world), [world]);
  const { data, error } = useLoad(load, revision);
  const found = data?.find((s) => s.id === story);
  if (found === undefined) {
    return (
      <>
        <ErrorText message={error} />
        {data !== undefined && (
          <p className="card">Geschichte nicht gefunden.</p>
        )}
      </>
    );
  }
  const number = Number(chapter);
  return (
    <StoryPage
      key={found.id}
      story={found}
      chapter={Number.isInteger(number) ? number : undefined}
      onOpenChapter={(next) => {
        void navigate(
          next === null
            ? storyPath(found.world, found.id)
            : chapterPath(found.world, found.id, next),
          { replace: true },
        );
      }}
    />
  );
}
