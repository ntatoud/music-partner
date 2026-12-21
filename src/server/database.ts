import { env } from "cloudflare:workers";
import { Kysely } from "kysely";
import { D1Dialect } from "kysely-d1";

/** The columns the app reads. Better Auth writes this table itself. */
export interface Database {
  user: { id: string; name: string };
}

export const createDatabase = () =>
  // oxlint-disable-next-line typescript/no-unsafe-class-instance-assignment -- workerd makes the D1 binding
  new Kysely<Database>({ dialect: new D1Dialect({ database: env.DB }) });
