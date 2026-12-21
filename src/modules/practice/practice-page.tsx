import { useHydrated } from "@tanstack/react-router";
import { PlayIcon, SquareIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import { usePlayback } from "#/modules/practice/use-playback.ts";
import type { Song } from "#/music/song/song.ts";

export const PracticePage = ({ song }: { readonly song: Song }) => {
  const [chosenTempo, setChosenTempo] = useState<number>();
  const tempo = chosenTempo ?? song.tempo;
  const hydrated = useHydrated();
  const { play, playing, stop } = usePlayback(song, tempo);

  return (
    <main className="mx-auto grid max-w-xl gap-6 p-6">
      <BackToSongs />
      <h1 className="text-2xl font-semibold">{song.title}</h1>
      <p>
        Tempo : <output className="tabular-nums">{tempo}</output>
      </p>
      <TempoSlider onTempoChange={setChosenTempo} tempo={tempo} />
      <Button
        className="justify-self-start"
        disabled={!hydrated}
        onClick={() => {
          if (playing) {
            stop();
          } else {
            void play();
          }
        }}
        size="lg"
      >
        {playing ? <SquareIcon /> : <PlayIcon />}
        {playing ? "Arrêter" : "Écouter"}
      </Button>
    </main>
  );
};
