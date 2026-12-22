import { createFileRoute } from "@tanstack/react-router";

import { EmptySongPage } from "#/modules/practice/empty-song-page.tsx";
import { PracticePage } from "#/modules/practice/practice-page.tsx";
import { SongNotFoundPage } from "#/modules/practice/song-not-found-page.tsx";
import { useMySongs } from "#/modules/songs/my-songs.ts";
import { EXAMPLES } from "#/music/examples/examples.ts";

const Practice = () => {
  const { songId } = Route.useParams();
  const song = [...EXAMPLES, ...useMySongs()].find(({ id }) => id === songId);

  if (song === undefined) {
    return <SongNotFoundPage />;
  }

  return song.events.some(({ kind }) => kind !== "rest") ? (
    <PracticePage key={song.id} song={song} />
  ) : (
    <EmptySongPage song={song} />
  );
};

export const Route = createFileRoute("/songs/$songId")({
  // WARNING: the server has only the examples: the songs of the user are on their device.
  ssr: ({ params }) =>
    params.status === "success" &&
    EXAMPLES.some(({ id }) => id === params.value.songId),
  component: Practice,
});
