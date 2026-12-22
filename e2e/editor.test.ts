import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
});

test("writes a melody note by note, then plays it", async ({ page }) => {
  const notes = page.getByRole("radio");

  await page.getByRole("button", { exact: true, name: "Do" }).click();
  await page.getByRole("button", { exact: true, name: "Mi" }).click();
  await page.getByRole("button", { exact: true, name: "Silence" }).click();
  await page.getByRole("button", { exact: true, name: "Si" }).click();

  await expect(notes).toHaveText(["Do", "Mi", /Silence/u, "Si"]);
  await expect(page.getByText("Corde 2 · à vide")).toBeVisible();

  await notes.nth(0).click();
  await page.getByRole("button", { exact: true, name: "Ré" }).click();
  await expect(notes).toHaveText(["Do", "Ré", "Mi", /Silence/u, "Si"]);

  await notes.nth(2).click();
  await page.getByRole("button", { exact: true, name: "Supprimer" }).click();
  await expect(notes).toHaveText(["Do", "Ré", /Silence/u, "Si"]);
  await expect(page.getByTestId("chosen")).toHaveText("Silence");

  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(notes).toHaveText(["Do", "Ré", /Silence/u, "Si"]);
  await expect(page.getByTestId("now")).toHaveText("Do");
});
