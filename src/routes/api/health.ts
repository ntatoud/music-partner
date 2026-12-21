import { createFileRoute } from "@tanstack/react-router";

import { createDatabase } from "#/server/database.ts";

const headers = { "Cache-Control": "no-store" };

const check = async () => {
  try {
    await createDatabase().selectFrom("user").select("id").limit(0).execute();

    return new Response("ok", { headers });
  } catch {
    return new Response("unavailable", { headers, status: 503 });
  }
};

export const Route = createFileRoute("/api/health")({
  server: { handlers: { GET: check } },
});
