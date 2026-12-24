import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "#/modules/layout/page-title.ts";
import { ListenPage } from "#/modules/tuner/listen-page.tsx";

export const Route = createFileRoute("/_tabs/tuner")({
  head: () => pageTitle("Test du micro"),
  component: ListenPage,
});
