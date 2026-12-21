import { Link } from "@tanstack/react-router";

import type { Song } from "#/music/song/song.ts";

export const SongsPage = ({ songs }: { readonly songs: readonly Song[] }) => (
  <main className="grid gap-4 p-6">
    <h1 className="text-2xl font-semibold">Mes morceaux</h1>
    <ul className="grid gap-3">
      {songs.map(({ author, id, title }) => (
        <li key={id}>
          <Link
            className="bg-card text-card-foreground block rounded-lg border p-4"
            params={{ songId: id }}
            to="/songs/$songId"
          >
            <span className="block font-medium">{title}</span>
            {author === undefined ? undefined : (
              <span className="text-muted-foreground block">{author}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  </main>
);
