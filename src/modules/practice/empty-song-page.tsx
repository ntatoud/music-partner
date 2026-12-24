import { Link } from "@tanstack/react-router";

import { buttonVariants } from "#/components/ui/button.tsx";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import type { Song } from "#/music/song/song.ts";

/** Without a single note there is nothing to show on the neck, nor to wait for. */
export const EmptySongPage = ({ song }: { readonly song: Song }) => (
  <main className="pt-safe-6 pr-safe-6 pb-safe-6 pl-safe-6 grid gap-4">
    <BackToSongs />
    <h1 className="text-2xl font-semibold">{song.title}</h1>
    <p className="text-muted-foreground">Ce morceau n’a pas encore de notes.</p>
    <Link
      className={buttonVariants({ className: "justify-self-start" })}
      params={{ songId: song.id }}
      to="/songs/$songId/edit"
    >
      Ajouter des notes
    </Link>
  </main>
);
