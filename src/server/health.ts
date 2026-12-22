import { Result, TaggedError as tagged } from "better-result";

import { createDatabase } from "#/server/database.ts";

export class DatabaseHealthError extends tagged("DatabaseHealthError")<{
  stage: "initialization" | "query";
  cause: unknown;
}> {}

export const checkDatabase = async (): Promise<
  Result<void, DatabaseHealthError>
> => {
  const database = Result.try({
    try: createDatabase,
    catch: (cause) =>
      new DatabaseHealthError({ stage: "initialization", cause }),
  });

  if (database.isErr()) {
    return Result.err(database.error);
  }

  return await Result.tryPromise({
    try: async () => {
      await database.value.selectFrom("user").select("id").limit(0).execute();
    },
    catch: (cause) => new DatabaseHealthError({ stage: "query", cause }),
  });
};
