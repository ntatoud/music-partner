import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { chooseWay, newSong, openPanel } from "./editor-steps.ts";

const PHONE = { height: 660, width: 393 };
const PHONE_ON_ITS_SIDE = { height: 393, width: 852 };
const LAPTOP = { height: 800, width: 1280 };

const button = (page: Page, name: string) =>
  page.getByRole("button", { exact: true, name });

const notesOf = (page: Page) =>
  page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

for (const viewport of [PHONE, PHONE_ON_ITS_SIDE, LAPTOP]) {
  test(`keeps the bar still and one red bin at most at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await newSong(page);

    const bar = page.getByRole("region", { name: "Morceau entier" });

    const places = async () =>
      await bar.locator("a, button").evaluateAll((controls) =>
        controls.map((control) => {
          const { height, width, x, y } = control.getBoundingClientRect();

          return { height, width, x, y };
        })
      );

    const bins = page.locator("button:visible:has(.lucide-trash-2)");

    await expect(bar.locator("a, button")).toHaveCount(4);

    const first = await places();

    await chooseWay(page, "Notes");
    await button(page, "Mi").click();

    for (const panel of ["Ajouter", "Modifier", "Morceau"] as const) {
      // oxlint-disable-next-line no-await-in-loop -- each panel replaces the one before
      await openPanel(page, panel);
      // oxlint-disable-next-line no-await-in-loop -- each panel replaces the one before
      expect(await places()).toEqual(first);
      // oxlint-disable-next-line no-await-in-loop -- each panel replaces the one before
      await expect(bins).toHaveCount(panel === "Ajouter" ? 0 : 1);
    }

    await button(page, "Écouter").click();
    await expect(button(page, "Arrêter")).toBeVisible();
    await expect.poll(places).toEqual(first);
  });
}

test("offers to undo the deletion of a note, and only that", async ({
  page,
}) => {
  await newSong(page);
  await chooseWay(page, "Notes");
  await button(page, "Do").click();
  await button(page, "Mi").click();
  await openPanel(page, "Modifier");
  await button(page, "Supprimer").click();
  await expect(notesOf(page)).toHaveText(["Do"]);
  await expect(page.getByText("Note Mi supprimée").last()).toBeVisible();

  await button(page, "Annuler").click();
  await expect(notesOf(page)).toHaveText(["Do", "Mi"]);
  await expect(button(page, "Annuler")).toHaveCount(0);

  await button(page, "Supprimer").click();
  await expect(button(page, "Annuler")).toBeVisible();
  await page.getByRole("radio", { exact: true, name: "Blanche" }).click();
  await expect(button(page, "Annuler")).toHaveCount(0);
});

test("keeps the words typed while another panel is open", async ({ page }) => {
  const words = page.getByRole("textbox", { name: "Notes à ajouter" });

  await newSong(page);
  await chooseWay(page, "Dicter");
  await words.fill("do ré");
  await openPanel(page, "Modifier");
  await expect(words).toBeHidden();
  await openPanel(page, "Ajouter");
  await expect(words).toHaveValue("do ré");
});

const isUncovered = (control: Element) => {
  const { bottom, left, right, top } = control.getBoundingClientRect();

  return [
    { x: left + 12, y: top + 4 },
    { x: right - 12, y: bottom - 4 },
  ].every(({ x, y }) => control.contains(document.elementFromPoint(x, y)));
};

for (const { height, width } of [
  { height: 330, width: 393 },
  { height: 190, width: 852 },
]) {
  test(`keeps a text field and its button in sight at ${width}x${height}, the room a keyboard leaves`, async ({
    page,
  }) => {
    const words = page.getByRole("textbox", { name: "Notes à ajouter" });
    const save = button(page, "Ajouter au morceau");
    const title = page.getByRole("textbox", { name: "Titre" });

    await page.setViewportSize(width > 600 ? PHONE_ON_ITS_SIDE : PHONE);
    await newSong(page);
    await chooseWay(page, "Dicter");
    await words.fill("do ré mi");

    await page.setViewportSize({ height, width });
    await words.evaluate((field) => {
      field.scrollIntoView({ block: "nearest" });
    });
    await expect.poll(async () => await words.evaluate(isUncovered)).toBe(true);
    expect(await save.evaluate(isUncovered)).toBe(true);
    await save.click();
    await expect(notesOf(page)).toHaveText(["Do", "Ré", "Mi"]);

    await openPanel(page, "Morceau");
    await title.evaluate((field) => {
      field.scrollIntoView({ block: "nearest" });
    });
    await expect.poll(async () => await title.evaluate(isUncovered)).toBe(true);
  });
}
