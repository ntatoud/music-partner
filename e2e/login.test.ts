import { expect, test } from "@playwright/test";
import type { Route } from "@playwright/test";

test("starts Google sign-in and lets the user retry on failure", async ({
  page,
}) => {
  await page.route("**/api/auth/sign-in/social", async (route) => {
    await route.fulfill({ status: 503, json: { message: "Unavailable" } });
  });
  await page.goto("/login");
  const login = page.getByRole("button", { name: "Se connecter avec Google" });
  await expect(login).toBeEnabled();
  const card = page.getByRole("region", { name: "Connexion" });
  const initialCard = await card.boundingBox();
  const initialButton = await login.boundingBox();
  const request = page.waitForRequest("**/api/auth/sign-in/social");
  await login.press("Enter");
  const signIn = await request;
  expect(signIn.postDataJSON()).toMatchObject({
    provider: "google",
    callbackURL: "/",
    errorCallbackURL: "/login",
  });
  await expect(page.getByRole("alert")).toContainText("Réessayez");
  await expect(login).toBeEnabled();
  expect(await card.boundingBox()).toEqual(initialCard);
  expect(await login.boundingBox()).toEqual(initialButton);
});

test("clears the Google error while retrying", async ({ page }) => {
  const retry = Promise.withResolvers<Route>();
  await page.route("**/api/auth/sign-in/social", retry.resolve);
  await page.goto("/login?error=access_denied");
  await expect(page.getByRole("alert")).toContainText("Réessayez");
  await page.getByRole("button", { name: "Se connecter avec Google" }).click();
  await expect(page.getByRole("alert")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Connexion en cours" })
  ).toBeVisible();
  const route = await retry.promise;
  await route.fulfill({ status: 503, json: { message: "Unavailable" } });
  await expect(page.getByRole("alert")).toContainText("Réessayez");
});

test("keeps sign-in pending until Google opens and lets the user retry after going back", async ({
  page,
}) => {
  const provider = "https://accounts.example.test/sign-in";
  await page.route(provider, async (route) => {
    await route.fulfill({
      contentType: "text/html",
      body: "<title>Google</title>",
    });
  });
  await page.route("**/api/auth/sign-in/social", async (route) => {
    await route.fulfill({ json: { redirect: true, url: provider } });
  });
  await page.goto("/login");
  const login = page.getByRole("button", { name: "Se connecter avec Google" });
  await login.evaluate((button) => {
    window.addEventListener("pagehide", () => {
      sessionStorage.setItem("sign-in-busy", String(button.ariaBusy));
    });
  });
  await login.click();
  await page.waitForURL(provider);
  await page.goBack();

  const busy = await page.evaluate(() =>
    sessionStorage.getItem("sign-in-busy")
  );

  expect(busy).toBe("true");
  await expect(page.getByRole("alert")).toContainText("interrompue");
  await expect(login).toBeEnabled();
  await page.reload();
  await expect(login).toBeEnabled();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("keeps the app locked when Google is unavailable on this installation", async ({
  page,
}) => {
  await page.route("**/api/auth/sign-in/social", async (route) => {
    await route.fulfill({ status: 404, json: { code: "PROVIDER_NOT_FOUND" } });
  });
  await page.goto("/login");
  await page.getByRole("button", { name: "Se connecter avec Google" }).click();
  await expect(page.getByRole("alert")).toContainText("pas configurée");
  await expect(
    page.getByRole("link", { name: "Continuer sans compte" })
  ).toHaveCount(0);
});

for (const path of ["/", "/tuner", "/songs/inconnu/edit", "/settings"]) {
  test(`requires a Google session at ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL("/login");
    await expect(
      page.getByRole("button", { name: "Se connecter avec Google" })
    ).toBeVisible();
    await expect(page.getByRole("navigation")).toHaveCount(0);
  });
}
