import { expect } from "@playwright/test";

import { test } from "./session.ts";

test("waits for the right note before it moves on", async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== "chromium", "only Chromium plays a file as a mic");

  await page.goto("/songs/hymne-a-la-joie");
  await expect(page.getByTestId("guitar").locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Jouer" }).click();

  const notes = page.getByRole("radio");

  await expect(page.getByTestId("verdict")).toContainText("Entendu");
  await expect(notes.first()).toBeChecked();

  await expect(notes.nth(1)).toBeChecked({ timeout: 15_000 });
  await expect(notes.first()).toHaveAccessibleName("Mi juste");

  await page.getByRole("button", { name: "Arrêter" }).click();
  await expect(page.getByRole("button", { name: "Jouer" })).toBeVisible();
});

test("shows where to put the fingers for the chosen chord", async ({
  page,
}) => {
  await page.goto("/songs/quatre-accords");
  await expect(page.getByRole("button", { name: "Écouter" })).toBeEnabled();
  await page.getByRole("radio", { name: "Lam" }).first().click();

  await expect(page.getByTestId("now")).toHaveText("Lam");
  await expect(page.getByText("Corde 2 · case 1 · doigt 1")).toBeAttached();
});

test("says so when the microphone is refused", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      await Promise.resolve();

      throw new DOMException("refused", "NotAllowedError");
    };
  });
  await page.goto("/songs/hymne-a-la-joie");
  await page.getByRole("button", { name: "Jouer" }).click();

  await expect(page.getByRole("alert")).toContainText("pas accessible");
  await expect(page.getByRole("button", { name: "Jouer" })).toBeVisible();
});
