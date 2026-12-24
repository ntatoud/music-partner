import { betterAuth } from "better-auth";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { env } from "void/env";

import { createDatabase } from "#/server/database.ts";

const google = () => {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } =
    env;

  return clientId === undefined ||
    clientId === "" ||
    clientSecret === undefined ||
    clientSecret === ""
    ? {}
    : { google: { clientId, clientSecret } };
};

/** Google only: hashing a password does not fit in the CPU time we have. */
export const getAuth = () =>
  betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    database: { db: createDatabase(), type: "sqlite" },
    plugins: [tanstackStartCookies()],
    secret: env.BETTER_AUTH_SECRET,
    socialProviders: google(),
  });
