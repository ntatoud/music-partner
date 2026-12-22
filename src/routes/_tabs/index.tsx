import { createFileRoute } from "@tanstack/react-router";

import { SongsPage } from "#/modules/songs/songs-page.tsx";
import { EXAMPLES } from "#/music/examples/examples.ts";

const Songs = () => <SongsPage examples={EXAMPLES} />;

export const Route = createFileRoute("/_tabs/")({ component: Songs });
