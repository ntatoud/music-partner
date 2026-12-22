import { useEffect, useRef, useState } from "react";

import { followFrom, followSong } from "#/audio/follow-song.ts";
import type { Following, Heard } from "#/audio/follow-song.ts";
import { openMicrophone } from "#/audio/microphone.ts";
import { playSong } from "#/audio/play-song.ts";
import type { Song } from "#/music/song/song.ts";

export type Activity =
  | "finished"
  | "idle"
  | "listening"
  | "opening"
  | "playing"
  | "refused";

interface Practice {
  readonly activity: Activity;
  readonly heard: Heard | undefined;
  readonly index: number;
  readonly right: ReadonlySet<number>;
}

const START: Practice = {
  activity: "idle",
  heard: undefined,
  index: 0,
  right: new Set(),
};

const afterReading = (
  before: Practice,
  { heard, index }: Following
): Practice => ({
  activity: index === undefined ? "finished" : before.activity,
  heard,
  index: index ?? 0,
  right:
    heard?.result === "right"
      ? new Set([...before.right, heard.index])
      : before.right,
});

export const usePractice = (song: Song, tempo: number) => {
  const latestTempo = useRef(tempo);
  const session = useRef<AbortController>(undefined);
  const following = useRef<Following>(undefined);
  const [practice, setPractice] = useState(START);
  const { activity, index } = practice;

  useEffect(() => {
    latestTempo.current = tempo;
  }, [tempo]);

  useEffect(
    () => () => {
      session.current?.abort();
    },
    []
  );

  const begin = (next: Partial<Practice>) => {
    const controller = new AbortController();

    session.current?.abort();
    session.current = controller;
    setPractice((before) => ({ ...before, heard: undefined, ...next }));

    return controller;
  };

  const stop = () => {
    session.current?.abort();
    session.current = undefined;
    setPractice((before) => ({
      ...before,
      activity: "idle",
      heard: undefined,
    }));
  };

  const listen = async (startIndex = index) => {
    const controller = begin({ activity: "listening", index: startIndex });

    await playSong(song, {
      getTempo: () => latestTempo.current,
      onEvent: (sounding) => {
        setPractice((before) => ({ ...before, index: sounding }));
      },
      signal: controller.signal,
      startIndex,
    }).finally(() => {
      if (session.current === controller) {
        session.current = undefined;
        setPractice((before) => ({ ...before, activity: "idle", index: 0 }));
      }
    });
  };

  const play = async () => {
    const { signal } = begin({ activity: "opening", right: new Set() });

    const opened = openMicrophone((reading) => {
      const before = following.current;

      if (signal.aborted || before?.index === undefined) {
        return;
      }

      const after = followSong(song, before, reading);

      following.current = after;

      if (after.heard !== undefined) {
        setPractice((shown) => afterReading(shown, after));
      }

      if (after.index === undefined) {
        session.current?.abort();
      }
    });

    try {
      following.current = undefined;

      const microphone = await opened;

      const close = () => {
        void microphone.close();
      };

      if (signal.aborted) {
        close();

        return;
      }

      signal.addEventListener("abort", close, { once: true });

      const first = followFrom(song, index);

      following.current = first;
      setPractice((before) => ({
        ...before,
        activity: "playing",
        index: first.index ?? 0,
      }));
    } catch {
      if (!signal.aborted) {
        setPractice((before) => ({ ...before, activity: "refused" }));
      }
    }
  };

  const goTo = (chosen: number) => {
    if (activity === "listening") {
      void listen(chosen);

      return;
    }

    const next =
      activity === "playing"
        ? followFrom(song, chosen, following.current)
        : undefined;

    following.current = next;
    setPractice((before) => ({
      ...before,
      activity: activity === "finished" ? "idle" : activity,
      heard: undefined,
      index: next?.index ?? chosen,
    }));
  };

  return { ...practice, goTo, listen, play, stop };
};
