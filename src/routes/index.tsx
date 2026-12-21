import { createFileRoute } from "@tanstack/react-router";

import { ListenPage } from "#/ui/listen-page.tsx";

export const Route = createFileRoute("/")({ component: ListenPage });
