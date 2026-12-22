import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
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
  await page.getByRole("button", { name: "Pointée" }).click();
  await expect.poll(widthOfFa).toBeCloseTo(quarter * 3, 0);

  await page.getByRole("button", { name: "Déplacer vers la gauche" }).click();
  await expect(notes).toHaveText(["Fa", "Do"]);
  await expect(notes.nth(0)).toBeChecked();
});
