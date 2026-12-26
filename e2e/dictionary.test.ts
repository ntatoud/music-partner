import { expect, test } from "@playwright/test";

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

test("opens a copied link on the same chord, and leaves in one step back", async ({
  browser,
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("navigation")).toHaveAttribute(
    "data-hydrated",
    "true"
  );
  await page.getByRole("link", { name: "Dictionnaire" }).click();
  await page.getByRole("button", { exact: true, name: "Mi4" }).click();
  await expect(page).toHaveURL(/\/dictionary\/notes\/mi-4$/u);
  await page.getByRole("radio", { name: "Accords" }).click();
  await expect(page).toHaveURL(/\/dictionary\/chords$/u);
  await page.getByRole("button", { exact: true, name: "Mim" }).click();
  await page.getByRole("button", { exact: true, name: "Lam" }).click();
  await expect(page).toHaveURL(/\/dictionary\/chords\/la-m$/u);
  await expect(
    page.getByRole("link", { name: "Dictionnaire" })
  ).toHaveAttribute("aria-current", "page");

  const withoutScript = await browser.newContext({ javaScriptEnabled: false });
  const sent = await withoutScript.newPage();

  await sent.goto(page.url());
  await expect(
    sent.getByRole("region", { name: "Sur la guitare" }).getByText("Lam")
  ).toBeVisible();
  await withoutScript.close();

  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Mes morceaux" })
  ).toBeVisible();
});

test("keeps the chord of a link once the page runs, and after a song", async ({
  page,
}) => {
  const complaints: string[] = [];

  page.on("console", (message) => {
    if (/hydrat/iu.test(message.text())) {
      complaints.push(message.text());
    }
  });
  page.on("pageerror", ({ message }) => {
    complaints.push(message);
  });

  const guitar = page.getByRole("region", { name: "Sur la guitare" });
  const chord = page.getByRole("button", { exact: true, name: "Lam" });

  await page.goto("/dictionary/chords/la-m");
  await expect(chord).toBeEnabled();
  await expect(chord).toHaveAttribute("aria-pressed", "true");
  await expect(guitar.getByText("Corde 2 · case 1 · doigt 1")).toBeAttached();
  expect(complaints).toEqual([]);

  await guitar.getByRole("link", { name: "Jouer ce morceau" }).click();
  await expect(
    page.getByRole("heading", { name: "Quatre accords" })
  ).toBeVisible();

  await page.goBack();
  await expect(chord).toHaveAttribute("aria-pressed", "true");
  await expect(guitar.getByText("Lam")).toBeVisible();

  await page.getByRole("button", { exact: true, name: "Rém" }).click();
  await expect(guitar.getByText("Rém")).toBeVisible();
  await expect(guitar.getByRole("link")).toHaveCount(0);
});

test("says so when a link asks for an unknown chord", async ({ page }) => {
  await page.goto("/dictionary/chords/la-mineur");
  await expect(page.getByText("Ce lien ne mène à aucun accord.")).toBeVisible();

  await page.getByRole("button", { exact: true, name: "Lam" }).click();
  await expect(page).toHaveURL(/\/dictionary\/chords\/la-m$/u);
  await expect(page.getByText("Ce lien ne mène à aucun accord.")).toHaveCount(
    0
  );
});

for (const viewport of [
  { height: 660, width: 393 },
  { height: 393, width: 852 },
]) {
  test(`keeps the neck still while the list scrolls, at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/dictionary/chords");

    const neck = page.getByTestId("guitar");
    const first = page.getByRole("button", { exact: true, name: "Lam" });

    await expect(first).toBeEnabled();

    const before = await neck.boundingBox();

    await first.click();
    await expect(
      page.getByRole("link", { name: "Jouer ce morceau" })
    ).toBeVisible();
    expect(await neck.boundingBox()).toEqual(before);

    await page.getByRole("radio", { name: "Septièmes" }).click();

    const last = page.getByRole("button", { exact: true, name: "Sim7" });

    await last.click();
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(first).toHaveCount(0);
    await expect(neck).toBeInViewport({ ratio: 1 });
    expect(await neck.boundingBox()).toEqual(before);

    const tabs = await page.getByRole("navigation").boundingBox();
    const reached = await last.boundingBox();

    expect((reached?.y ?? 0) + (reached?.height ?? 0)).toBeLessThanOrEqual(
      tabs?.y ?? 0
    );
  });
}
