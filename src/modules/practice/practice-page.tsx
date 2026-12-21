import { useState } from "react";

import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import type { Song } from "#/music/song/song.ts";

export const PracticePage = ({ song }: { readonly song: Song }) => {
  const [chosenTempo, setChosenTempo] = useState<number>();
  const tempo = chosenTempo ?? song.tempo;

  return (
    <main className="mx-auto grid max-w-xl gap-6 p-6">
      <BackToSongs />
      <h1 className="text-2xl font-semibold">{song.title}</h1>
      <p>
        Tempo : <output className="tabular-nums">{tempo}</output>
      </p>
      <TempoSlider onTempoChange={setChosenTempo} tempo={tempo} />
    </main>
  );
};
