import type { Page } from "@playwright/test";

export const newSong = async (page: Page) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
};

export const openPanel = async (
  page: Page,
  name: "Ajouter" | "Modifier" | "Morceau"
) => {
  await page.getByRole("tab", { name }).click();
};

type Way = "Accords" | "Dicter" | "Fichier" | "Guitare" | "Notes";

/** From the list of ways, which a new device shows first. */
export const chooseWay = async (page: Page, way: Way) => {
  await page.getByRole("button", { name: new RegExp(`^${way}`, "u") }).click();
};

export const changeWay = async (page: Page, way: Way) => {
  await page.getByRole("button", { name: /^Changer de façon/u }).click();
  await chooseWay(page, way);
};
