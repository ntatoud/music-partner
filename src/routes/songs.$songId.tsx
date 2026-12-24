import { createFileRoute } from "@tanstack/react-router";
import { useCallback } from "react";

import { EmptySongPage } from "#/modules/practice/empty-song-page.tsx";
import { PracticePage } from "#/modules/practice/practice-page.tsx";
import { LOOKS } from "#/modules/practice/prototype/demo.ts";
import type { Look } from "#/modules/practice/prototype/demo.ts";
import { VERSIONS } from "#/modules/practice/prototype/prototype-bar.tsx";
import type { Version } from "#/modules/practice/prototype/prototype-bar.tsx";
import { PrototypePage } from "#/modules/practice/prototype/prototype-page.tsx";
import { SongNotFoundPage } from "#/modules/practice/song-not-found-page.tsx";
import { useMySongs } from "#/modules/songs/my-songs.ts";
import { EXAMPLES } from "#/music/examples/examples.ts";

interface UncheckedSearch {
  readonly state?: unknown;
  readonly variant?: unknown;
}

interface PracticeSearch {
  /** Freezes the demo on one state. */
  readonly state?: Look | undefined;
  readonly variant?: Version | undefined;
}

const Practice = () => {
  const { songId } = Route.useParams();
  const { state, variant } = Route.useSearch();
  const navigate = Route.useNavigate();

  const changeVersion = useCallback(
    (version: Version) => {
      void navigate({
        replace: true,
        search: (before) => ({ ...before, variant: version }),
      });
    },
    [navigate]
  );

  const song = [...EXAMPLES, ...useMySongs()].find(({ id }) => id === songId);

  if (song === undefined) {
    return <SongNotFoundPage />;
  }

  if (song.events.every(({ kind }) => kind === "rest")) {
    return <EmptySongPage song={song} />;
  }

  return variant === undefined ? (
    <PracticePage key={song.id} song={song} />
  ) : (
    <PrototypePage
      key={song.id}
      look={state}
      onVersionChange={changeVersion}
      song={song}
      version={variant}
    />
  );
};

export const Route = createFileRoute("/songs/$songId")({
  // WARNING: the server has only the examples: the songs of the user are on their device.
  ssr: ({ params }) =>
    params.status === "success" &&
    EXAMPLES.some(({ id }) => id === params.value.songId),
  validateSearch: ({ state, variant }: UncheckedSearch): PracticeSearch => ({
    state: LOOKS.find((look) => look === state),
    variant: VERSIONS.find((version) => version === variant),
  }),
  component: Practice,
});
