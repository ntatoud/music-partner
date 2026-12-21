import { betterAuth } from "better-auth";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { env } from "void/env";

import { createDatabase } from "#/server/database.ts";

/** Google only: hashing a password does not fit in the CPU time we have. */
export const getAuth = () =>
  betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    database: { db: createDatabase(), type: "sqlite" },
    plugins: [tanstackStartCookies()],
    secret: env.BETTER_AUTH_SECRET,
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    },
  });
