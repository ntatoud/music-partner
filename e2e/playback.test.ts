import { expect } from "@playwright/test";

import { test } from "./session.ts";

declare global {
  interface Window {
    noteStarts: number[];
  }
}

test("plays a song at the chosen tempo, until told to stop", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.noteStarts = [];

    window.AudioBufferSourceNode = class extends AudioBufferSourceNode {
      override start(when = 0) {
        window.noteStarts.push(when);
        super.start(when);
      }
    };
  });
  await page.goto("/songs/hymne-a-la-joie");
  await expect(page.getByRole("button", { name: "Écouter" })).toBeEnabled();
  await page.getByRole("slider", { name: "Tempo" }).press("End");
  await expect(page.getByRole("status")).toHaveText("208");
  await page.getByRole("button", { name: "Écouter" }).click();

  await expect
    .poll(async () => await page.evaluate(() => window.noteStarts.length))
    .toBeGreaterThanOrEqual(5);

  const starts = await page.evaluate(() => window.noteStarts.slice(0, 5));

  const gaps = starts
    .slice(1)
    .map((time, index) => time - (starts[index] ?? 0));

  for (const gap of gaps) {
    expect(gap).toBeCloseTo(60 / 208, 2);
  }

  await expect(page.getByRole("radio").first()).not.toBeChecked();
  await page.getByRole("button", { name: "Arrêter" }).click();
  await expect(page.getByRole("button", { name: "Écouter" })).toBeVisible();
});
