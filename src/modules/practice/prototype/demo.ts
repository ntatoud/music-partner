import { useEffect, useMemo, useState } from "react";

import type { Heard } from "#/audio/follow-song.ts";
import type { Activity, Practising } from "#/modules/practice/use-practice.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

export const LOOKS = [
  "ready",
  "playing",
  "right",
  "wrong",
  "octave",
  "finished",
] as const;

export type Look = (typeof LOOKS)[number];

interface Step {
  readonly activity: Activity;
  readonly heard: Heard | undefined;
  readonly index: number;
  readonly look: Look;
}

const LASTS: Record<Look, number> = {
  finished: 4000,
  octave: 3500,
  playing: 2500,
  ready: 3000,
  right: 1500,
  wrong: 3500,
};

const STEPS_BEFORE_THE_JUMP = 20;
const STEPS_AT_THE_END = 3;

const WRONG_AT = 2;
const OCTAVE_AT = 4;
const OCTAVE = 12;

const missesOf = (
  song: Song,
  event: SongEvent,
  index: number,
  nth: number
): Step[] => {
  if (event.kind !== "note" || (nth !== WRONG_AT && nth !== OCTAVE_AT)) {
    return [];
  }

  const wanted = midiAt(song.tuning, event.position);
  const wrong = nth === WRONG_AT;

  return [
    {
      activity: "playing",
      heard: {
        index,
        midi: wrong ? wanted + 1 : wanted - OCTAVE,
        result: "wrong",
      },
      index,
      look: wrong ? "wrong" : "octave",
    },
  ];
};

const scriptOf = (song: Song): readonly Step[] => {
  const playable = [...song.events.entries()].flatMap(([index, event]) =>
    event.kind === "rest" ? [] : [{ event, index }]
  );

  return [
    { activity: "idle", heard: undefined, index: 0, look: "ready" },
    {
      activity: "playing",
      heard: undefined,
      index: playable[0]?.index ?? 0,
      look: "playing",
    },
    ...playable.flatMap(({ event, index }, nth): Step[] => {
      const next = playable[nth + 1]?.index;

      const heard: Heard =
        event.kind === "note"
          ? {
              index,
              midi: midiAt(song.tuning, event.position),
              result: "right",
            }
          : { index, result: "strummed" };

      return [
        ...missesOf(song, event, index, nth),
        next === undefined
          ? { activity: "finished", heard, index: 0, look: "finished" }
          : { activity: "playing", heard, index: next, look: "right" },
      ];
    }),
  ];
};

const stepAfter = (steps: readonly Step[], at: number) =>
  at === STEPS_BEFORE_THE_JUMP &&
  steps.length > STEPS_BEFORE_THE_JUMP + STEPS_AT_THE_END
    ? steps.length - STEPS_AT_THE_END
    : (at + 1) % steps.length;

/**
 * Goes through the states of the practice screen without a microphone. Nobody
 * would wait for a whole song, so it jumps to the end after a while.
 */
export const useDemo = (song: Song, start: Look, auto: boolean) => {
  const steps = useMemo(() => scriptOf(song), [song]);

  const [at, setAt] = useState(() =>
    Math.max(
      0,
      steps.findIndex(({ look }) => look === start)
    )
  );

  const [running, setRunning] = useState(auto);
  const step = steps[at];

  const right = useMemo(
    () =>
      new Set(
        steps
          .slice(0, at + 1)
          .flatMap(({ heard }) =>
            heard?.result === "right" ? [heard.index] : []
          )
      ),
    [at, steps]
  );

  useEffect(() => {
    const timer = setTimeout(
      () => {
        if (running) {
          setAt(stepAfter(steps, at));
        }
      },
      LASTS[step?.look ?? "ready"]
    );

    return () => {
      clearTimeout(timer);
    };
  }, [at, running, step, steps]);

  const show = (look: Look) => {
    setRunning(false);
    setAt(
      Math.max(
        0,
        steps.findIndex((other) => other.look === look)
      )
    );
  };

  const practice: Practising = {
    activity: step?.activity ?? "idle",
    goTo: (index) => {
      setRunning(false);
      setAt(
        Math.max(
          1,
          steps.findIndex(
            (other) => other.activity === "playing" && other.index === index
          )
        )
      );
    },
    heard: step?.heard,
    index: step?.index ?? 0,
    listen: async () => {
      await Promise.resolve();
    },
    play: async () => {
      setAt(1);
      setRunning(true);
      await Promise.resolve();
    },
    right,
    stop: () => {
      show("ready");
    },
  };

  return {
    look: step?.look ?? "ready",
    looks: new Set(steps.map((other) => other.look)),
    pause: () => {
      setRunning(false);
    },
    practice,
    resume: () => {
      setRunning(true);
    },
    running,
    show,
    tap: () => {
      setRunning(false);
      setAt(stepAfter(steps, at));
    },
  };
};

export type Demo = ReturnType<typeof useDemo>;
