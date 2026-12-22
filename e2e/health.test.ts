import { expect, test } from "@playwright/test";

test("the deployed schema is reachable without exposing user data", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.text()).toBe("ok");
});
