import { createFileRoute } from "@tanstack/react-router";

import { ListenPage } from "#/modules/tuner/listen-page.tsx";

export const Route = createFileRoute("/")({ component: ListenPage });
