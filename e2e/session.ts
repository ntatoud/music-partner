import { globSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { parseEnv } from "node:util";

import { test as base } from "@playwright/test";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";

const local = parseEnv(readFileSync(".env", "utf-8"));

export const test = base.extend({
  context: async ({ baseURL, context }, run) => {
    const file = globSync(".void/v3/d1/*/*.sqlite").find(
      (path) => !path.endsWith("metadata.sqlite")
    );

    if (file === undefined) {
      throw new Error("Missing local D1 database");
    }

    const database = new DatabaseSync(file, { timeout: 5000 });

    const auth = betterAuth({
      baseURL,
      database,
      secret: local.BETTER_AUTH_SECRET,
      plugins: [testUtils()],
    });

    const { test: helpers } = await auth.$context;
    const user = await helpers.saveUser(helpers.createUser());
    const { cookies } = await helpers.login({ userId: user.id });
    await context.addCookies(cookies);
    await run(context);
    await helpers.deleteUser(user.id);
    database.close();
  },
});
