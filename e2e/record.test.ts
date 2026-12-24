import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { changeWay, chooseWay, newSong, openPanel } from "./editor-steps.ts";

const RECORDING = "Mi La Ré Sol Si Mi Sol♯ Do♯ La Ré ";

const HEADER_BYTES = 44;
const FILE_SIZE_AT = 4;
const SOUND_SIZE_AT = 40;
const SILENCE = new Uint8Array(44_100);

const recordingAfterSilence = async () => {
  const recording = await readFile("test/recordings/guitar-notes.wav");
  const header = recording.subarray(0, HEADER_BYTES);

  for (const at of [FILE_SIZE_AT, SOUND_SIZE_AT]) {
    header.writeUInt32LE(header.readUInt32LE(at) + SILENCE.length, at);
  }

  return [header, SILENCE, recording.subarray(HEADER_BYTES)];
};

test.use({
  // WARNING: the fake microphone plays before the app listens. Without a silence first, a slow start misses the first strike and finds another tempo.
  launchOptions: async (
    { browserName, launchOptions },
    provide,
    { project, workerIndex }
  ) => {
    if (browserName !== "chromium") {
      await provide(launchOptions);

      return;
    }

    const file = path.resolve(project.outputDir, `guitar-${workerIndex}.wav`);

    await mkdir(project.outputDir, { recursive: true });
    await writeFile(file, await recordingAfterSilence());
    await provide({
      ...launchOptions,
      args: [
        ...(launchOptions.args ?? []),
        `--use-file-for-fake-audio-capture=${file}`,
      ],
    });
  },
});

test("writes down what is played on the guitar", async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== "chromium", "only Chromium plays a file as a mic");

  await newSong(page);
  await chooseWay(page, "Guitare");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByTestId("heard")).toHaveText(/^(?:\S+ ){4}/u, {
    timeout: 15_000,
  });
  await page.getByRole("button", { name: "Terminer" }).click();

  const strip = page.getByRole("radiogroup", {
    name: "Position dans le morceau",
  });

  await expect(strip.getByRole("radio").nth(4)).toBeVisible();

  const played = await strip.getByRole("radio").allTextContents();

  expect(RECORDING.repeat(2)).toContain(played.join(" "));
  await openPanel(page, "Morceau");
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    /^(?:59|60|61)$/u
  );

  await strip.getByRole("radio").nth(1).click();
  await openPanel(page, "Modifier");
  await expect(
    page.getByRole("radio", { exact: true, name: "Noire" })
  ).toBeChecked();
});

test("stays silent while it records", async ({ browserName, page }) => {
  test.skip(browserName !== "chromium", "only Chromium plays a file as a mic");

  const listen = page.getByRole("button", { name: "Écouter" });

  await newSong(page);
  await chooseWay(page, "Notes");
  await page.getByRole("button", { exact: true, name: "Do" }).click();
  await page.getByRole("button", { exact: true, name: "Mi" }).click();
  await changeWay(page, "Guitare");
  await listen.click();
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(listen).toBeDisabled();

  await page.getByRole("button", { name: "Terminer" }).click();
  await expect(listen).toBeEnabled();
});
