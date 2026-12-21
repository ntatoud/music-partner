import { createFileRoute, notFound } from "@tanstack/react-router";

import { PracticePage } from "#/modules/practice/practice-page.tsx";
import { SongNotFoundPage } from "#/modules/practice/song-not-found-page.tsx";
import { EXAMPLES } from "#/music/examples/examples.ts";

const Practice = () => {
  const song = Route.useLoaderData();

  return <PracticePage key={song.id} song={song} />;
};

export const Route = createFileRoute("/songs/$songId")({
  loader: ({ params }) => {
    const song = EXAMPLES.find(({ id }) => id === params.songId);

    if (song === undefined) {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router catches this object
      throw notFound();
    }

    return song;
  },
  component: Practice,
  notFoundComponent: SongNotFoundPage,
});
