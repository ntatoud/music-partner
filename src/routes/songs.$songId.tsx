import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "#/modules/layout/page-title.ts";
import { EmptySongPage } from "#/modules/practice/empty-song-page.tsx";
import { PracticePage } from "#/modules/practice/practice-page.tsx";
import { SongNotFoundPage } from "#/modules/practice/song-not-found-page.tsx";
import { mySongs, useMySongs } from "#/modules/songs/my-songs.ts";
import { EXAMPLES } from "#/music/examples/examples.ts";
import type { Song } from "#/music/song/song.ts";

const songIn = (mine: readonly Song[], songId: string) =>
  [...EXAMPLES, ...mine].find(({ id }) => id === songId);

const Practice = () => {
  const { songId } = Route.useParams();
  const song = songIn(useMySongs(), songId);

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
  head: ({ params }) =>
    pageTitle(songIn(mySongs(), params.songId)?.title ?? "Morceau"),
  component: Practice,
});
