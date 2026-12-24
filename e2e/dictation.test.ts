import { expect } from "@playwright/test";

import { test } from "./session.ts";

test("dictates into the microphone when the voice stays on the device", async ({
  page,
}) => {
  await page.addInitScript(() => {
    class FakeRecognition extends EventTarget {
      static available = async () => await Promise.resolve("available");
      static install = async () => await Promise.resolve(true);
      processLocally = false;

      start() {
        const said = this.processLocally ? "do ré" : "sent to a server";

        this.dispatchEvent(
          Object.assign(new Event("result"), {
            results: [[{ transcript: said }], [{ transcript: " mi mineur" }]],
          })
        );
      }

      stop() {
        this.dispatchEvent(new Event("end"));
      }
    }

    Object.assign(window, { SpeechRecognition: FakeRecognition });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
  await page.getByRole("radio", { name: "Dicter" }).click();

  const words = page.getByRole("textbox", { name: "Notes à ajouter" });

  await words.fill("sol");
  await page.getByRole("button", { name: "Dicter au micro" }).click();
  await expect(words).toHaveValue("sol do ré mi mineur");
  await expect(words).not.toBeEditable();
  await page.getByRole("button", { name: "Arrêter la dictée" }).click();
  await page.getByRole("button", { name: "Ajouter au morceau" }).click();
  await expect(
    page
      .getByRole("radiogroup", { name: "Position dans le morceau" })
      .getByRole("radio")
  ).toHaveText(["Sol", "Do", "Ré", "Mim"]);
});

test("offers no microphone when the voice would leave the device", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.assign(window, { SpeechRecognition: EventTarget });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
  await page.getByRole("radio", { name: "Dicter" }).click();

  await expect(page.getByText("avec le micro de ton clavier")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Dicter au micro" })
  ).toHaveCount(0);
});

test("stops a dictation while the browser downloads French", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.assign(window, {
      SpeechRecognition: Object.assign(EventTarget, {
        available: async () => await Promise.resolve("downloadable"),
        install: async () => await Promise.withResolvers().promise,
      }),
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Nouveau morceau" }).click();
  await page.getByRole("radio", { name: "Dicter" }).click();
  await page.getByRole("button", { name: "Dicter au micro" }).click();
  await page.getByRole("button", { name: "Arrêter la dictée" }).click();

  await expect(
    page.getByRole("button", { name: "Dicter au micro" })
  ).toBeVisible();
});
