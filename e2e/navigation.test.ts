import { expect, test } from "@playwright/test";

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

test("says so when the page does not exist", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning") {
      warnings.push(message.text());
    }
  });

  await page.goto("/adresse-inconnue");

  await expect(
    page.getByRole("heading", { name: "Page introuvable" })
  ).toBeVisible();
  await expect(page.getByText("Not Found")).toHaveCount(0);
  expect(warnings).toEqual([]);
  await page.getByRole("link", { name: "Voir les morceaux" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", { name: "Mes morceaux" })
  ).toBeVisible();
});
