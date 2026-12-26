import { expect, test } from "@playwright/test";

import { changeWay, chooseWay, newSong, openPanel } from "./editor-steps.ts";

test.beforeEach(async ({ page }) => {
  await newSong(page);
  await chooseWay(page, "Notes");
});

test("writes a melody note by note, then plays it", async ({ page }) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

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
  await openPanel(page, "Modifier");
  await page.getByRole("button", { exact: true, name: "Supprimer" }).click();
  await expect(notes).toHaveText(["Do", "Ré", /Silence/u, "Si"]);
  await expect(page.getByTestId("chosen")).toHaveText("Silence");

  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(notes).toHaveText(["Do", "Ré", /Silence/u, "Si"]);
  await expect(page.getByTestId("now")).toHaveText("Do");
});

test("changes the pitch, the length and the place of a note", async ({
  page,
}) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  await page.getByRole("button", { exact: true, name: "Do" }).click();
  await page.getByRole("button", { exact: true, name: "Mi" }).click();
  await openPanel(page, "Modifier");
  await page.getByRole("button", { name: "Un demi-ton plus haut" }).click();
  await expect(notes).toHaveText(["Do", "Fa"]);

  await page.getByRole("button", { name: "Une octave plus bas" }).click();
  await expect(notes).toHaveText(["Do", "Fa"]);
  await expect(page.getByText("Corde 4 · case 3")).toBeVisible();

  const widthOfFa = async () => {
    const box = await notes.nth(1).boundingBox();

    return box?.width ?? 0;
  };

  const quarter = await widthOfFa();

  await page.getByRole("radio", { exact: true, name: "Blanche" }).click();
  await expect.poll(widthOfFa).toBeCloseTo(quarter * 2, 0);
  await page.getByRole("switch", { name: "Pointée" }).click();
  await expect.poll(widthOfFa).toBeCloseTo(quarter * 3, 0);

  await page.getByRole("button", { name: "Déplacer vers la gauche" }).click();
  await expect(notes).toHaveText(["Fa", "Do"]);
  await expect(notes.nth(0)).toBeChecked();
});

test("adds a note of any octave and any chord", async ({ page }) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  const add = page.getByRole("tabpanel", { name: "Ajouter" });

  await add.getByRole("radio", { exact: true, name: "2" }).click();
  await expect(
    add.getByRole("button", { exact: true, name: "Ré♯" })
  ).toBeDisabled();
  await add.getByRole("button", { exact: true, name: "Mi" }).click();
  await expect(page.getByText("Corde 6 · à vide")).toBeVisible();

  await add.getByRole("radio", { exact: true, name: "5" }).click();
  await add.getByRole("button", { exact: true, name: "Si" }).click();
  await expect(page.getByText("Corde 1 · case 19")).toBeVisible();

  await changeWay(page, "Accords");
  await add.getByRole("radio", { name: "Mineur" }).click();
  await add.getByRole("button", { exact: true, name: "Lam" }).click();
  await add.getByRole("radio", { exact: true, name: "maj7" }).click();
  await add.getByRole("button", { exact: true, name: "Do♯maj7" }).click();
  await expect(notes).toHaveText(["Mi", "Si", "Lam", "Do♯maj7"]);

  await openPanel(page, "Modifier");
  await page.getByRole("button", { name: "Un demi-ton plus bas" }).click();
  await expect(notes.nth(3)).toHaveText("Domaj7");
  await page.getByRole("button", { name: "Un demi-ton plus bas" }).click();
  await expect(notes.nth(3)).toHaveText("Simaj7");
});

test("undoes a mistake with a button or the keyboard", async ({ page }) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  const undo = page.getByRole("button", { name: "Annuler la modification" });

  await expect(undo).toBeDisabled();
  await page.getByRole("button", { exact: true, name: "Do" }).click();
  await page.getByRole("button", { exact: true, name: "Mi" }).click();
  await page.getByRole("button", { exact: true, name: "Sol" }).click();
  await notes.nth(1).click();

  await page.keyboard.press("Delete");
  await expect(notes).toHaveText(["Do", "Sol"]);
  await page.keyboard.press("Control+z");
  await expect(notes).toHaveText(["Do", "Mi", "Sol"]);
  await expect(notes.nth(1)).toBeChecked();
  await page.keyboard.press("Control+Shift+Z");
  await expect(notes).toHaveText(["Do", "Sol"]);

  await undo.click();
  await undo.click();
  await expect(notes).toHaveText(["Do", "Mi"]);

  await openPanel(page, "Morceau");
  await page.getByRole("textbox", { name: "Titre" }).press("Backspace");
  await expect(notes).toHaveText(["Do", "Mi"]);

  await page.getByRole("button", { name: "Supprimer le morceau" }).click();
  await page.getByRole("alertdialog").press("Backspace");
  await page.getByRole("button", { exact: true, name: "Annuler" }).click();
  await expect(notes).toHaveText(["Do", "Mi"]);
});

test("plays the song from the chosen note and stops at its end", async ({
  page,
}) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  await openPanel(page, "Morceau");
  await page.getByRole("slider", { name: "Tempo" }).press("End");
  await openPanel(page, "Ajouter");
  await page.getByRole("button", { exact: true, name: "Do" }).click();
  await page.getByRole("button", { exact: true, name: "Mi" }).click();
  await notes.nth(0).click();
  await page.getByRole("button", { name: "Écouter" }).click();

  await expect(page.getByRole("button", { name: "Arrêter" })).toBeVisible();
  await expect(notes.nth(1)).toBeChecked();
  await expect(page.getByRole("button", { name: "Écouter" })).toBeVisible();

  await page.getByRole("button", { name: "Écouter" }).click();
  await expect(notes.nth(0)).toBeChecked();
});

test("adds the notes written or dictated as words", async ({ page }) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  await page.getByRole("button", { exact: true, name: "Do" }).click();
  await changeWay(page, "Dicter");

  const words = page.getByRole("textbox", { name: "Notes à ajouter" });

  await words.fill("ré mi croche bonjour la mineur");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Pas compris : bonjour"
  );
  await page.getByRole("button", { name: "Ajouter au morceau" }).click();
  await expect(notes).toHaveText(["Do", "Ré", "Mi", "Lam"]);
  await expect(words).toHaveValue("");

  await page.getByRole("button", { name: "Annuler la modification" }).click();
  await expect(notes).toHaveText(["Do"]);
});
