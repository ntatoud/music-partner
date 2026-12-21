import { createFileRoute } from "@tanstack/react-router";

import { ComingSoonPage } from "#/modules/layout/coming-soon-page.tsx";

const Settings = () => (
  <ComingSoonPage title="Réglages">
    Les réglages de l’application s’afficheront ici.
  </ComingSoonPage>
);

export const Route = createFileRoute("/_tabs/settings")({
  component: Settings,
});
