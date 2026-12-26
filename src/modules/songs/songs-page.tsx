import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { PencilIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { Button, buttonVariants } from "#/components/ui/button.tsx";
import { emptySong, saveSong, useMySongs } from "#/modules/songs/my-songs.ts";
import type { Song } from "#/music/song/song.ts";

const SongLink = ({ song: { author, id, title } }: { readonly song: Song }) => (
  <Link
    className="border-input bg-card text-card-foreground hover:bg-muted active:bg-muted block min-w-0 flex-1 rounded-lg border p-4"
    params={{ songId: id }}
    to="/songs/$songId"
  >
    <span className="block truncate font-medium">{title}</span>
    {author === undefined ? undefined : (
      <span className="text-muted-foreground block">{author}</span>
    )}
  </Link>
);

export const SongsPage = ({
  examples,
}: {
  readonly examples: readonly Song[];
}) => {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const mine = useMySongs();
  const [refused, setRefused] = useState(false);

  const create = () => {
    const song = emptySong();

    if (saveSong(song).isOk()) {
      void navigate({ params: { songId: song.id }, to: "/songs/$songId/edit" });
    } else {
      setRefused(true);
    }
  };

  return (
    <main className="grid grid-cols-1 gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Mes morceaux</h1>
        <Button disabled={!hydrated} onClick={create} size="touch">
          <PlusIcon />
          Nouveau morceau
        </Button>
      </header>
      {refused && (
        <p className="text-destructive" role="alert">
          Ton navigateur refuse de garder des morceaux sur cet appareil.
        </p>
      )}
      {mine.length === 0 ? (
        <p className="text-muted-foreground">
          Les morceaux que tu crées restent sur cet appareil.
        </p>
      ) : (
        <ul aria-label="Mes morceaux" className="grid grid-cols-1 gap-3">
          {mine.map((song) => (
            <li className="flex items-stretch gap-3" key={song.id}>
              <SongLink song={song} />
              <Link
                aria-label={`Modifier ${song.title}`}
                className={buttonVariants({
                  className: "h-auto",
                  size: "touch-icon",
                  variant: "outline",
                })}
                params={{ songId: song.id }}
                to="/songs/$songId/edit"
              >
                <PencilIcon aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Exemples</h2>
        <ul className="grid gap-3">
          {examples.map((song) => (
            <li key={song.id}>
              <SongLink song={song} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};
