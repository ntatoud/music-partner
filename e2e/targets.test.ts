import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { changeWay, chooseWay, newSong, openPanel } from "./editor-steps.ts";

const FINGER = 48;

const tooSmall = async (page: Page) =>
  await page
    .locator("a[href]:visible, button:visible, [role=radio]:visible")
    .or(page.getByRole("textbox"))
    .evaluateAll(
      (controls, least) =>
        controls.flatMap((control) => {
          const { height, width } = control.getBoundingClientRect();

          return Math.round(height) < least || Math.round(width) < least
            ? [`${control.outerHTML.slice(0, 80)} ${width}x${height}`]
            : [];
        }),
      FINGER
    );

test.use({ viewport: { height: 660, width: 393 } });

test("gives every control of a new song the room of a finger", async ({
  page,
}) => {
  await newSong(page);
  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(page.getByText("pas encore de notes")).toBeVisible();
  expect(await tooSmall(page)).toEqual([]);

  await page.goBack();
  await expect(page.getByRole("tab", { name: "Ajouter" })).toBeEnabled();
  expect(await tooSmall(page)).toEqual([]);
  await chooseWay(page, "Notes");
  await page.getByRole("button", { exact: true, name: "Mi" }).click();

  for (const way of [
    "Notes",
    "Accords",
    "Dicter",
    "Guitare",
    "Fichier",
  ] as const) {
    // oxlint-disable-next-line no-await-in-loop -- each panel replaces the one before
    await changeWay(page, way);
    // oxlint-disable-next-line no-await-in-loop -- each panel replaces the one before
    expect(await tooSmall(page)).toEqual([]);
  }

  await openPanel(page, "Modifier");
  expect(await tooSmall(page)).toEqual([]);
  await page.getByRole("button", { exact: true, name: "Supprimer" }).click();
  await expect(
    page.getByRole("button", { exact: true, name: "Annuler" })
  ).toBeVisible();
  expect(await tooSmall(page)).toEqual([]);

  await openPanel(page, "Morceau");
  expect(await tooSmall(page)).toEqual([]);
  await page.getByRole("button", { name: "Supprimer le morceau" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  expect(await tooSmall(page)).toEqual([]);

  await page
    .getByRole("alertdialog")
    .getByRole("button", { exact: true, name: "Annuler" })
    .click();
  await page.getByRole("link", { name: "Morceaux" }).click();
  await expect(
    page.getByRole("link", { name: "Modifier Sans titre" })
  ).toBeVisible();
  expect(await tooSmall(page)).toEqual([]);
});

for (const { path, ready } of [
  { path: "/dictionary", ready: "Mi4" },
  { path: "/dictionary/chords/la-m", ready: "Lam" },
  { path: "/songs/quatre-accords", ready: "Écouter" },
  { path: "/tuner", ready: "Écouter" },
]) {
  test(`gives every control of ${path} the room of a finger`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(
      page.getByRole("button", { exact: true, name: ready })
    ).toBeEnabled();
    expect(await tooSmall(page)).toEqual([]);
  });
}

test("moves the tempo from beside the thin line of the slider", async ({
  page,
}) => {
  await page.goto("/songs/hymne-a-la-joie");

  const thumb = page.getByRole("slider", { name: "Tempo" });

  await expect(thumb).toBeEnabled();

  const box = await thumb.boundingBox();

  await page.mouse.click(
    (box?.x ?? 0) + (box?.width ?? 0) / 2 + 60,
    (box?.y ?? 0) + (box?.height ?? 0) / 2 + FINGER / 2 - 2
  );
  await expect(page.getByRole("status")).not.toHaveText("100");
});
