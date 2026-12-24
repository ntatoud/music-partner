import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "#/modules/layout/page-title.ts";
import { SongsPage } from "#/modules/songs/songs-page.tsx";
import { EXAMPLES } from "#/music/examples/examples.ts";

const Songs = () => <SongsPage examples={EXAMPLES} />;

export const Route = createFileRoute("/_tabs/")({
  head: () => pageTitle("Morceaux"),
  component: Songs,
});
