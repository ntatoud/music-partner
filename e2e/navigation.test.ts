import { expect, test } from "@playwright/test";

import { openPanel } from "./editor-steps.ts";

test("opens a song, changes its tempo and comes back", async ({ page }) => {
  await page.goto("/tuner");
  await expect(page.getByRole("button", { name: "Écouter" })).toBeEnabled();
  await page.getByRole("link", { name: "Morceaux" }).click();
  await page.getByRole("link", { name: "Hymne à la joie" }).click();
  await page.getByRole("button", { name: "Accélérer" }).click();
  await expect(page.getByRole("status")).toHaveText("101");

  await page.getByRole("slider", { name: "Tempo" }).press("ArrowLeft");
  await expect(page.getByRole("status")).toHaveText("100");
  await expect(page.getByRole("navigation")).toHaveCount(0);

  await page.getByRole("link", { name: "Morceaux" }).click();
  await expect(
    page.getByRole("heading", { name: "Mes morceaux" })
  ).toBeVisible();
});

test("says so when the song does not exist", async ({ page }) => {
  await page.goto("/songs/inconnu");

  await expect(
    page.getByRole("heading", { name: "Morceau introuvable" })
  ).toBeVisible();
});

test("names each page in the title of the window", async ({ page }) => {
  await page.goto("/songs/hymne-a-la-joie");
  await expect(page).toHaveTitle("Hymne à la joie · music-partner");

  await page.getByRole("link", { name: "Morceaux" }).click();
  await expect(page).toHaveTitle("Morceaux · music-partner");

  await page.getByRole("button", { name: "Nouveau morceau" }).click();
  await openPanel(page, "Morceau");
  await page.getByRole("textbox", { name: "Titre" }).fill("Ma berceuse");
  await expect(page).toHaveTitle("Modifier le morceau · music-partner");

  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(page).toHaveTitle("Ma berceuse · music-partner");
});

test("leads back to the songs from an unknown address", async ({ page }) => {
  const response = await page.goto("/dictionary/inconnu");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Page introuvable · music-partner");
  await expect(
    page.getByRole("heading", { name: "Page introuvable" })
  ).toBeVisible();

  await page.getByRole("link", { name: "Voir les morceaux" }).click();
  await expect(
    page.getByRole("heading", { name: "Mes morceaux" })
  ).toBeVisible();
});

test("leads back to the songs when a page breaks", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "music-partner.songs",
      JSON.stringify([{ events: [{ kind: "note" }], id: "casse" }])
    );
  });
  await page.goto("/songs/casse");

  await expect(
    page.getByRole("heading", { name: "La page n’a pas pu s’afficher" })
  ).toBeVisible();

  await page.getByRole("link", { name: "Voir les morceaux" }).click();
  await expect(
    page.getByRole("heading", { name: "Mes morceaux" })
  ).toBeVisible();
});
