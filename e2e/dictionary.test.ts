import { expect } from "@playwright/test";

import { test } from "./session.ts";

declare global {
  interface Window {
    notesStarted: number;
  }
}

test("plays the chosen note or chord and shows where it is", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.notesStarted = 0;

    window.AudioBufferSourceNode = class extends AudioBufferSourceNode {
      override start(when = 0) {
        window.notesStarted += 1;
        super.start(when);
      }
    };
  });

  const started = async () => await page.evaluate(() => window.notesStarted);

  await page.goto("/");
  await expect(page.getByRole("navigation")).toHaveAttribute(
    "data-hydrated",
    "true"
  );
  await page.getByRole("link", { name: "Dictionnaire" }).click();

  const note = page.getByRole("button", { exact: true, name: "Mi4" });

  await note.click();
  await expect(note).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Corde 1 · à vide")).toBeVisible();
  await expect(page.getByText("Corde 2 · case 5")).toBeVisible();
  await expect.poll(started).toBe(1);

  await note.click();
  await expect.poll(started).toBe(2);

  await page.getByRole("button", { exact: true, name: "Si5" }).click();
  await expect(page.getByText("Corde 1 · case 19")).toBeVisible();
  await expect.poll(started).toBe(3);

  await page.getByRole("radio", { name: "Accords" }).click();
  await page.getByRole("radio", { name: "Mineurs" }).click();
  await expect(
    page.getByRole("button", { exact: true, name: "La" })
  ).toHaveCount(0);
  await page.getByRole("button", { exact: true, name: "Lam" }).click();
  await expect(page.getByText("Corde 2 · case 1 · doigt 1")).toBeVisible();
  await expect.poll(started).toBe(8);
});
