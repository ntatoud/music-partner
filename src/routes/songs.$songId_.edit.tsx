import { createFileRoute } from "@tanstack/react-router";

import { EditorPage } from "#/modules/editor/editor-page.tsx";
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
  component: Edit,
});
