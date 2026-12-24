import { expect, test } from "@playwright/test";

import { chooseWay, newSong } from "./editor-steps.ts";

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
  await newSong(page);
  await chooseWay(page, "Dicter");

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
  await newSong(page);
  await chooseWay(page, "Dicter");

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
  await newSong(page);
  await chooseWay(page, "Dicter");
  await page.getByRole("button", { name: "Dicter au micro" }).click();
  await page.getByRole("button", { name: "Arrêter la dictée" }).click();

  await expect(
    page.getByRole("button", { name: "Dicter au micro" })
  ).toBeVisible();
});
