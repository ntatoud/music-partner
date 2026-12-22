import { Link, useNavigate } from "@tanstack/react-router";
import { PlayIcon } from "lucide-react";
import { useState } from "react";

import { Input } from "#/components/ui/input.tsx";
import { DeleteSongButton } from "#/modules/editor/delete-song-button.tsx";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import { deleteSong, saveSong, UNTITLED } from "#/modules/songs/my-songs.ts";
import type { Song } from "#/music/song/song.ts";

/** Every change is saved at once: there is nothing to confirm before leaving. */
export const EditorPage = ({ song }: { readonly song: Song }) => {
  const navigate = useNavigate();
  const [refused, setRefused] = useState(false);

  const change = (changes: Partial<Song>) => {
    setRefused(saveSong({ ...song, ...changes }).isErr());
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-4 px-4 pt-2 pb-4">
      <header className="flex items-center gap-3">
        <BackToSongs />
        <h1 className="sr-only">Modifier le morceau</h1>
        <Input
          aria-label="Titre"
          className="flex-1"
          defaultValue={song.title === UNTITLED ? "" : song.title}
          onValueChange={(title) => {
            change({ title: title.trim() || UNTITLED });
          }}
          placeholder={UNTITLED}
        />
        <DeleteSongButton
          onDelete={() => {
            if (deleteSong(song.id).isOk()) {
              void navigate({ replace: true, to: "/" });
            } else {
              setRefused(true);
            }
          }}
          title={song.title}
        />
      </header>
      {refused && (
        <p className="text-destructive" role="alert">
          Ce changement n’est pas gardé : l’espace de cet appareil est plein ou
          bloqué.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <TempoSlider
          onTempoChange={(tempo) => {
            change({ tempo });
          }}
          tempo={song.tempo}
        />
        <Link
          className="bg-primary text-primary-foreground flex h-12 items-center gap-2 rounded-lg px-4 font-medium"
          params={{ songId: song.id }}
          to="/songs/$songId"
        >
          <PlayIcon aria-hidden className="size-5" />
          Jouer ce morceau
        </Link>
      </div>
    </main>
  );
};
