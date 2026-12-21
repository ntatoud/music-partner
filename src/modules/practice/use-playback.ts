import { useEffect, useRef, useState } from "react";

import { playSong } from "#/audio/play-song.ts";
import type { Song } from "#/music/song/song.ts";

export const usePlayback = (song: Song, tempo: number) => {
  const latestTempo = useRef(tempo);
  const player = useRef<AbortController>(undefined);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    latestTempo.current = tempo;
  }, [tempo]);

  useEffect(
    () => () => {
      player.current?.abort();
    },
    []
  );

  const play = async () => {
    const controller = new AbortController();

    player.current = controller;
    setPlaying(true);

    await playSong(song, {
      getTempo: () => latestTempo.current,
      signal: controller.signal,
    }).finally(() => {
      if (player.current === controller) {
        setPlaying(false);
      }
    });
  };

  const stop = () => {
    player.current?.abort();
    player.current = undefined;
    setPlaying(false);
  };

  return { play, playing, stop };
};
