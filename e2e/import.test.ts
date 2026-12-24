import { writeFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { changeWay, chooseWay, newSong, openPanel } from "./editor-steps.ts";

const ascii = (text: string) => [...new TextEncoder().encode(text)];

const track = (name: string, ...events: readonly (readonly number[])[]) => {
  const data = [
    [0, 0xff, 0x03, name.length],
    ascii(name),
    events.flat(),
    [0, 0xff, 0x2f, 0],
  ].flat();

  return [ascii("MTrk"), [0, 0, 0, data.length], data].flat();
};

const quarter = (...midis: readonly number[]) => [
  ...midis.flatMap((midi) => [0, 0x90, midi, 100]),
  ...midis.flatMap((midi, index) => [index === 0 ? 96 : 0, 0x80, midi, 0]),
];

const midiFile = (...tracks: readonly (readonly number[])[]) =>
  new Uint8Array(
    [
      ascii("MThd"),
      [0, 0, 0, 6, 0, 1, 0, tracks.length, 0, 96],
      tracks.flat(),
    ].flat()
  );

const TEMPO = [0, 0xff, 0x51, 3, 0x0a, 0x2c, 0x2a];
const THREE_FOUR = [0, 0xff, 0x58, 4, 3, 2, 24, 8];

const GUITAR = track(
  "Guitare",
  TEMPO,
  THREE_FOUR,
  quarter(64),
  quarter(57, 60, 64),
  quarter(67),
  quarter(65)
);

const BASS = track("Basse", quarter(28), quarter(33));

const choose = async (page: Page, bytes: Uint8Array) => {
  const file = test.info().outputPath("valse.mid");

  await writeFile(file, bytes);
  await page.locator("input[type=file]").setInputFiles(file);
};

test.beforeEach(async ({ page }) => {
  await newSong(page);
  await chooseWay(page, "Fichier");
});

test("imports a MIDI file with its tempo and its measures", async ({
  page,
}) => {
  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  await choose(page, midiFile(GUITAR));
  await expect(notes).toHaveText(["Mi", "Lam", "Sol", "Fa"]);
  await openPanel(page, "Morceau");
  await expect(
    page.getByRole("main").getByRole("status").filter({ hasText: /^90$/u })
  ).toBeVisible();

  await page.getByRole("button", { name: "Annuler la modification" }).click();
  await expect(
    page.getByRole("main").getByRole("status").filter({ hasText: /^100$/u })
  ).toBeVisible();
  await page.getByRole("button", { name: "Rétablir la modification" }).click();

  await page.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(page.getByText("Mesure 1/2")).toBeVisible();
});

test("asks which instrument to import", async ({ page }) => {
  await choose(page, midiFile(GUITAR, BASS));
  await page.getByRole("button", { name: "Basse · 2 notes" }).click();

  await expect(
    page
      .getByRole("radiogroup", { name: "Position dans le morceau" })
      .getByRole("radio")
  ).toHaveText(["Mi", "La"]);
});

test("says so when a file holds no notes", async ({ page }) => {
  await choose(page, new TextEncoder().encode("not music"));

  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Aucune note"
  );
});

test("writes down the recording of a guitar", async ({ page }) => {
  await page
    .locator("input[type=file]")
    .setInputFiles("test/recordings/guitar-notes.wav");

  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  await expect(notes).toHaveText([
    "Mi",
    "La",
    "Ré",
    "Sol",
    "Si",
    "Mi",
    "Sol♯",
    "Do♯",
    "La",
    "Ré",
  ]);
  await openPanel(page, "Morceau");
  await expect(
    page
      .getByRole("main")
      .getByRole("status")
      .filter({ hasText: /^(?:59|60|61)$/u })
  ).toBeVisible();
});

test("keeps the changes made while a recording is read", async ({ page }) => {
  await page.addInitScript(() => {
    window.OfflineAudioContext = class extends OfflineAudioContext {
      override async decodeAudioData(data: ArrayBuffer) {
        const asked = Promise.withResolvers<unknown>();

        addEventListener("decode", asked.resolve, { once: true });
        await asked.promise;

        return await super.decodeAudioData(data);
      }
    };
  });
  await page.reload();
  await changeWay(page, "Notes");
  await page.getByRole("button", { exact: true, name: "Fa" }).click();
  await page.getByRole("button", { exact: true, name: "Sol" }).click();
  await changeWay(page, "Fichier");
  await page
    .locator("input[type=file]")
    .setInputFiles("test/recordings/guitar-notes.wav");
  await expect(page.getByText("Lecture du fichier…")).toBeVisible();
  await openPanel(page, "Modifier");
  await page.getByRole("button", { exact: true, name: "Supprimer" }).click();
  await page.evaluate(() => dispatchEvent(new Event("decode")));

  const notes = page
    .getByRole("radiogroup", { name: "Position dans le morceau" })
    .getByRole("radio");

  await expect(notes).toHaveCount(11);
  await expect(notes.first()).toHaveText("Fa");
  await expect(notes.nth(1)).toHaveText("Mi");
});

test("keeps the changes made while a MIDI file is read", async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(File.prototype, {
      async arrayBuffer(this: File) {
        const asked = Promise.withResolvers<unknown>();

        addEventListener("loaded", asked.resolve, { once: true });
        await asked.promise;

        return await new Response(this).arrayBuffer();
      },
    });
  });
  await page.reload();
  await changeWay(page, "Notes");
  await page.getByRole("button", { exact: true, name: "Fa" }).click();
  await page.getByRole("button", { exact: true, name: "Sol" }).click();
  await changeWay(page, "Fichier");
  await choose(page, midiFile(BASS));
  await expect(page.getByText("Lecture du fichier…")).toBeVisible();
  await openPanel(page, "Modifier");
  await page.getByRole("button", { exact: true, name: "Supprimer" }).click();
  await page.evaluate(() => dispatchEvent(new Event("loaded")));

  await expect(
    page
      .getByRole("radiogroup", { name: "Position dans le morceau" })
      .getByRole("radio")
  ).toHaveText(["Fa", "Mi", "La"]);
});
