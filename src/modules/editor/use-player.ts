import { useEffect, useRef, useState } from "react";

import { playSong } from "#/audio/play-song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

/** Plays one event at each change, or the song. A new sound stops the last one. */
export const usePlayer = ({ events, tempo, tuning }: Song) => {
  const sound = useRef<AbortController>(undefined);
  const latestTempo = useRef(tempo);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    latestTempo.current = tempo;
  }, [tempo]);

  useEffect(
    () => () => {
      sound.current?.abort();
    },
    []
  );

  const stop = () => {
    sound.current?.abort();
    sound.current = undefined;
    setListening(false);
  };

  const begin = () => {
    stop();
    sound.current = new AbortController();

    return sound.current.signal;
  };

  const getTempo = () => latestTempo.current;

  const preview = (event: SongEvent) => {
    void playSong({ events: [event], tuning }, { getTempo, signal: begin() });
  };

  const listen = async (
    startIndex: number,
    onEvent: (index: number) => void
  ) => {
    const signal = begin();

    setListening(true);
    await playSong(
      { events, tuning },
      { getTempo, onEvent, signal, startIndex }
    );

    if (!signal.aborted) {
      setListening(false);
    }
  };

  return { listen, listening, preview, stop };
};
