import type { ModelList } from "../api";
import { optionLabel } from "../models";

/**
 * The fallback model for refused requests (step 11.19, owner 2026-12-09): the favorites, plus the
 * saved one if it is not among them. Saved by the caller as the task "…_ausweich".
 */
export function FallbackSelect({
  list,
  saved,
  disabled,
  onChoose,
}: {
  list: ModelList;
  saved: string;
  disabled: boolean;
  onChoose: (value: string) => void;
}) {
  const ids =
    list.favorites.includes(saved) || saved === ""
      ? list.favorites
      : [...list.favorites, saved];
  return (
    <label className="compact">
      <span>Bei Ablehnung</span>{" "}
      <select
        aria-label="Ausweichmodell bei Ablehnung"
        value={saved}
        disabled={disabled}
        onChange={(event) => {
          onChoose(event.target.value);
        }}
      >
        <option value="">kein Ausweichmodell</option>
        {ids.map((id) => (
          <option key={id} value={id}>
            {optionLabel(
              list.catalog.find((entry) => entry.id === id),
              id,
              list.favorites.includes(id),
            )}
          </option>
        ))}
      </select>
    </label>
  );
}
