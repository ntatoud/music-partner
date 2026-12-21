import { expect, test } from "@playwright/test";

const PLAYED = [
  "Mi2",
  "La2",
  "Ré3",
  "Sol3",
  "Si3",
  "Mi4",
  "Sol♯2",
  "Do♯3",
  "La4",
  "Ré5",
];

test.describe("microphone page", () => {
  test("shows each note played into the microphone", async ({
    browserName,
    page,
  }) => {
    test.skip(
      browserName !== "chromium",
      "only Chromium plays a file as a mic"
    );

    await page.goto("/");
    await page.getByRole("button", { name: "Écouter" }).click();

    const shown = new Set<string>();

    await expect
      .poll(
        async () => {
          shown.add((await page.getByTestId("note").textContent()) ?? "");

          return PLAYED.every((note) => shown.has(note));
        },
        { intervals: [50], timeout: 25_000 }
      )
      .toBe(true);
    await expect(page.getByTestId("delay")).toHaveText(/^\d+ ms$/u);
  });

  test("says so when the microphone is refused", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        await Promise.resolve();

        throw new DOMException("refused", "NotAllowedError");
      };
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Écouter" }).click();

    await expect(page.getByRole("status")).toContainText("pas accessible");
  });
});

test.describe("sign-in", () => {
  test("starts a Google sign-in, whose state goes through the database", async ({
    request,
  }) => {
    const answer = await request.post("/api/auth/sign-in/social", {
      data: { provider: "google" },
      headers: { origin: "http://localhost:3000" },
    });

    expect(answer.status()).toBe(200);
    expect(await answer.json()).toMatchObject({
      url: expect.stringContaining("accounts.google.com"),
    });
  });
});
