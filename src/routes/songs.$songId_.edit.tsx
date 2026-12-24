import { createFileRoute } from "@tanstack/react-router";

import { EditorPage } from "#/modules/editor/editor-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";
import { SongNotFoundPage } from "#/modules/practice/song-not-found-page.tsx";
import { useMySongs } from "#/modules/songs/my-songs.ts";

const Edit = () => {
  const { songId } = Route.useParams();
  const song = useMySongs().find(({ id }) => id === songId);

  return song === undefined ? (
    <SongNotFoundPage />
  ) : (
    <EditorPage key={song.id} song={song} />
  );
};

export const Route = createFileRoute("/songs/$songId_/edit")({
  ssr: false,
  head: () => pageTitle("Modifier le morceau"),
  component: Edit,
});
