import { createFileRoute } from "@tanstack/react-router";

import { EditorPending } from "#/modules/editor/editor-frame.tsx";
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

const Pending = () => <EditorPending songId={Route.useParams().songId} />;

const loadPending = async (): Promise<void> => {
  await Route.options.pendingComponent?.preload?.();
};

export const Route = createFileRoute("/songs/$songId_/edit")({
  // WARNING: left alone, the pending page would weigh on the first load of every page.
  codeSplitGroupings: [["component", "pendingComponent"]],
  // WARNING: the server does not wait for this page by itself. It would send it in pieces, which look for a place the app has already taken.
  ssr: async () => {
    await loadPending();

    return false;
  },
  head: () => pageTitle("Modifier le morceau"),
  component: Edit,
  pendingComponent: Pending,
  pendingMinMs: 0,
});
