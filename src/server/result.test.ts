import { describe, expect, it } from "vite-plus/test";

import { attempt } from "#/server/result.ts";

describe(attempt, () => {
  it("returns the value of a successful operation", async () => {
    const result = await attempt(
      async () => await new Response("ok").text(),
      "unavailable"
    );

    expect(result).toStrictEqual({ ok: true, value: "ok" });
  });

  it("hides details when a promise rejects", async () => {
    const result = await attempt(
      async () => await new Response("invalid").json(),
      "unavailable"
    );

    expect(result).toStrictEqual({ ok: false, error: "unavailable" });
  });

  it("hides details when creating the operation throws", async () => {
    const result = await attempt(() => {
      throw new Error("internal details");
    }, "unavailable");

    expect(result).toStrictEqual({ ok: false, error: "unavailable" });
  });
});
