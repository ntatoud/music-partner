import { createFileRoute } from "@tanstack/react-router";

import { ComingSoonPage } from "#/modules/layout/coming-soon-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

const Settings = () => (
  <ComingSoonPage title="Réglages">
    Les réglages de l’application s’afficheront ici.
  </ComingSoonPage>
);

export const Route = createFileRoute("/_tabs/settings")({
  head: () => pageTitle("Réglages"),
  component: Settings,
});
