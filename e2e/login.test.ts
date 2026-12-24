import { expect, test } from "@playwright/test";

test("starts Google sign-in and lets the user retry on failure", async ({
  page,
}) => {
  await page.route("**/api/auth/sign-in/social", async (route) => {
    await route.fulfill({ status: 503, json: { message: "Unavailable" } });
  });
  await page.goto("/login");
  const login = page.getByRole("button", { name: "Se connecter avec Google" });
  await expect(login).toBeEnabled();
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
});

test("shows a retry prompt when Google returns an error", async ({ page }) => {
  await page.goto("/login?error=access_denied");
  await expect(page.getByRole("alert")).toContainText("Réessayez");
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
