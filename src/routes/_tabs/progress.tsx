import { createFileRoute } from "@tanstack/react-router";

import { ComingSoonPage } from "#/modules/layout/coming-soon-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

const Progress = () => (
  <ComingSoonPage title="Progrès">
    Tes notes ratées et les passages à retravailler s’afficheront ici.
  </ComingSoonPage>
);

export const Route = createFileRoute("/_tabs/progress")({
  head: () => pageTitle("Progrès"),
  component: Progress,
});
