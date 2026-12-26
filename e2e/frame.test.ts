import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/dictionary",
  "/dictionary/chords/la-m",
  "/tuner",
  "/songs/hymne-a-la-joie",
  "/songs/a-moi/edit",
  "/songs/a-moi-aussi/edit",
  "/songs/inconnu",
  "/nope",
];

const PHONES = [
  {
    bottom: 34,
    height: 852,
    left: 0,
    name: "upright",
    right: 0,
    top: 59,
    width: 393,
  },
  {
    bottom: 21,
    height: 393,
    left: 59,
    name: "on its side",
    right: 59,
    top: 0,
    width: 852,
  },
];

const STEP = 12;

const steps = (length: number) =>
  Array.from({ length: Math.ceil(length / STEP) }, (_, index) => index * STEP);

for (const { height, name, width, ...insets } of PHONES) {
  const hidden = steps(width)
    .flatMap((x) => steps(height).map((y) => ({ x, y })))
    .filter(
      ({ x, y }) =>
        y < insets.top ||
        y >= height - insets.bottom ||
        x < insets.left ||
        x >= width - insets.right
    );

  test(`keeps the pages clear of the notch and the home bar, phone ${name}`, async ({
    browserName,
    context,
  }) => {
    test.skip(browserName !== "chromium", "only Chromium can fake a notch");

    await context.addInitScript(() => {
      localStorage.setItem(
        "music-partner.songs",
        JSON.stringify(
          [
            { events: [], id: "a-moi" },
            {
              events: [
                {
                  duration: 24,
                  kind: "note",
                  position: { fret: 0, string: 1 },
                },
              ],
              id: "a-moi-aussi",
            },
          ].map((song) => ({
            ...song,
            signature: { beats: 4, unit: 4 },
            tempo: 100,
            title: "À moi",
            tuning: { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 },
          }))
        )
      );
    });

    await Promise.all(
      PAGES.map(async (url) => {
        const page = await context.newPage();
        const devtools = await context.newCDPSession(page);

        await page.setViewportSize({ height, width });
        await devtools.send("Emulation.setSafeAreaInsetsOverride", { insets });
        await page.goto(url);
        await expect(page.getByRole("heading", { level: 1 })).toBeAttached();

        const found = await page.evaluate(
          ({ points, top }) =>
            points.map(({ x, y }) => {
              scrollTo({ top: y < top ? 0 : document.body.scrollHeight });

              return document
                .elementFromPoint(x, y)
                ?.closest(
                  "a, button:not([role=radio]), input, output, h1, h2, p"
                )?.textContent;
            }),
          { points: hidden, top: insets.top }
        );

        expect(
          found.filter((text) => text !== undefined),
          url
        ).toStrictEqual([]);
      })
    );
  });
}
