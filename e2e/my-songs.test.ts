import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { newSong, openPanel } from "./editor-steps.ts";

const fillStorage = async (page: Page, size: number) => {
  await expect(
    page.evaluate((length) => {
      for (const index of Array.from({ length: 20_000 }).keys()) {
        localStorage.setItem(`${length}-${index}`, "x".repeat(length));
      }
    }, size)
  ).rejects.toThrow("quota");
};

test("keeps a new song on the device until it is deleted", async ({ page }) => {
  await newSong(page);
  await openPanel(page, "Morceau");
  await page.getByRole("textbox", { name: "Titre" }).fill("Ma berceuse");
  await page.getByRole("button", { name: "Ralentir" }).click();

  await page.reload();
  await openPanel(page, "Morceau");
  await expect(page.getByRole("textbox", { name: "Titre" })).toHaveValue(
    "Ma berceuse"
  );
  await expect(page.getByRole("main").getByRole("status")).toHaveText("99");

  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(page.getByText("pas encore de notes")).toBeVisible();
  await page.getByRole("link", { name: "Morceaux" }).click();

  await page.getByRole("link", { name: "Modifier Ma berceuse" }).click();
  await openPanel(page, "Morceau");
  await page.getByRole("button", { name: "Supprimer le morceau" }).click();
  await page.getByRole("button", { exact: true, name: "Annuler" }).click();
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

test("keeps every action on a phone screen next to a long title", async ({
  page,
}) => {
  const title =
    "Une chanson au titre bien trop long pour un téléphone, ".repeat(3);

  await page.setViewportSize({ height: 660, width: 393 });
  await newSong(page);
  await openPanel(page, "Morceau");
  await page.getByRole("textbox", { name: "Titre" }).fill(title);
  await page.getByRole("link", { name: "Morceaux" }).click();

  await expect(
    page.getByRole("link", { name: /^Modifier Une chanson/u })
  ).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByRole("button", { name: "Nouveau morceau" })
  ).toBeInViewport({ ratio: 1 });
});

test("says so when the device has no room left", async ({ page }) => {
  await newSong(page);
  await openPanel(page, "Morceau");
  await page.getByRole("textbox", { name: "Titre" }).fill("Ma berceuse");

  await fillStorage(page, 100_000);
  await fillStorage(page, 10);

  await page
    .getByRole("textbox", { name: "Titre" })
    .fill("Ma berceuse, avec un titre bien trop long pour la place qui reste");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "pas gardé"
  );

  await page.getByRole("link", { name: "Morceaux" }).click();
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "refuse de garder"
  );
});
