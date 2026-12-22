import { useEffect, useRef } from "react";

import { playSong } from "#/audio/play-song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

/** Plays one event, so that a change is heard at once. */
export const usePreview = ({ tempo, tuning }: Song) => {
  const sound = useRef<AbortController>(undefined);

  useEffect(
    () => () => {
      sound.current?.abort();
    },
    []
  );

  return (event: SongEvent) => {
    const controller = new AbortController();

    sound.current?.abort();
    sound.current = controller;

    void playSong(
      { events: [event], tuning },
      { getTempo: () => tempo, signal: controller.signal }
    );
  };
};
