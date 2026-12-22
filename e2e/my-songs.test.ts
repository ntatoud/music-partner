import { expect, test } from "@playwright/test";

test("keeps a new song on the device until it is deleted", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
  await page.getByRole("textbox", { name: "Titre" }).fill("Ma berceuse");
  await page.getByRole("button", { name: "Ralentir" }).click();

  await page.reload();
  await expect(page.getByRole("textbox", { name: "Titre" })).toHaveValue(
    "Ma berceuse"
  );
  await expect(page.getByRole("status")).toHaveText("99");

  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(page.getByText("pas encore de notes")).toBeVisible();
  await page.getByRole("link", { name: "Morceaux" }).click();

  await page.getByRole("link", { name: "Modifier Ma berceuse" }).click();
  await page.getByRole("button", { name: "Supprimer le morceau" }).click();
  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(page.getByRole("textbox", { name: "Titre" })).toBeVisible();

  await page.getByRole("button", { name: "Supprimer le morceau" }).click();
  await page.getByRole("button", { exact: true, name: "Supprimer" }).click();
  await expect(
    page.getByRole("heading", { name: "Mes morceaux" })
  ).toBeVisible();
  await expect(page.getByText("Ma berceuse")).toHaveCount(0);

  await page.reload();
  await expect(
    page.getByRole("button", { name: "Nouveau morceau" })
  ).toBeEnabled();
  await expect(page.getByText("Ma berceuse")).toHaveCount(0);
});
