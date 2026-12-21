import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";

export const SongNotFoundPage = () => (
  <main className="grid gap-4 p-6">
    <BackToSongs />
    <h1 className="text-2xl font-semibold">Morceau introuvable</h1>
  </main>
);
