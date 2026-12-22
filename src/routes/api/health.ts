import { createFileRoute } from "@tanstack/react-router";

import { checkDatabase } from "#/server/health.ts";

const headers = { "Cache-Control": "no-store" };

const check = async () => {
  const result = await checkDatabase();

  return result.isOk()
    ? new Response("ok", { headers })
    : new Response("unavailable", { headers, status: 503 });
};

export const Route = createFileRoute("/api/health")({
  server: { handlers: { GET: check } },
});
