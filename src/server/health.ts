import { createDatabase } from "#/server/database.ts";
import { attempt } from "#/server/result.ts";

export const checkDatabase = async () =>
  await attempt(async () => {
    await createDatabase().selectFrom("user").select("id").limit(0).execute();
  }, "unavailable");
