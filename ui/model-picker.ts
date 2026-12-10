/**
 * Test helpers for the model button beside the instruction (step 11.30): open its panel, read
 * the offered models, choose one by its identifier, open "Modelle verwalten …".
 */
import { screen, waitFor, within } from "@testing-library/react";
import type userEvent from "@testing-library/user-event";
import { expect } from "vitest";

type User = ReturnType<typeof userEvent.setup>;

/** The model button, once the model list has loaded (the panel then offers the management). */
export async function modelButton(expected?: string): Promise<HTMLElement> {
  const button = await screen.findByRole("button", { name: /^Modell: / });
  if (expected !== undefined) {
    await waitFor(() => {
      expect(button.getAttribute("aria-label")).toBe(`Modell: ${expected}`);
    });
  }
  return button;
}

/** Open the panel of the model button. */
export async function openModels(user: User, expected?: string) {
  const button = await modelButton(expected);
  if (button.getAttribute("aria-expanded") !== "true") {
    await user.click(button);
  }
  return screen.findByRole("dialog", { name: "Modell wählen" });
}

/** Names of the models the panel offers without a search; closes the panel again. */
export async function offeredNames(
  user: User,
  expected?: string,
): Promise<string[]> {
  const panel = await openModels(user, expected);
  const names = within(panel)
    .queryAllByRole("button")
    .filter((button) => button.classList.contains("model-option"))
    .map((button) => button.getAttribute("aria-label") ?? "");
  await user.keyboard("{Escape}");
  return names;
}

/** Choose the model `id`; searches for it when the panel does not show it at once. */
export async function chooseModel(user: User, id: string) {
  const panel = await openModels(user);
  const find = () => panel.querySelector<HTMLElement>(`[title="${id}"]`);
  if (find() === null) {
    await user.type(within(panel).getByLabelText("Modell suchen"), id);
  }
  const option = find();
  if (option === null) {
    throw new Error(`Modell nicht angeboten: ${id}`);
  }
  await user.click(option);
}

/** Open "Modelle verwalten …" from the panel. */
export async function openManagement(user: User, expected?: string) {
  const panel = await openModels(user, expected);
  await user.click(
    within(panel).getByRole("button", { name: "Modelle verwalten …" }),
  );
  return screen.findByRole("dialog", { name: "Modelle verwalten" });
}
