import { expect, test } from "@playwright/test";

declare global {
  interface Window {
    notesStarted: number;
  }
}

test("plays the chosen note or chord and shows where it is", async ({
  page,
}) => {
  const say = (text: string) => {
    console.log(`DBG ${Date.now() % 1e6} ${text}`);
  };
  page.on("console", (m) => say(`console ${m.type()} ${m.text().slice(0, 300)}`));
  page.on("pageerror", (e) => say(`pageerror ${e.message}`));
  page.on("framenavigated", (f) => say(`nav ${f.url()}`));
  page.on("requestfailed", (r) => say(`failed ${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) say(`${r.status()} ${r.url()}`); });
  setTimeout(() => {
    void page.locator("body").innerText().then((t) => say(`body at 12s ${page.url()} ${t.slice(0, 400)}`), () => undefined);
  }, 12_000);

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
