import type { NoteTracking } from "#/audio/note-tracker.ts";
import type { Tuning } from "#/music/guitar/tuning.ts";
import {
  dotted,
  EIGHTH,
  HALF,
  QUARTER,
  secondsOf,
  SIXTEENTH,
  WHOLE,
} from "#/music/song/duration.ts";
import { noteAt } from "#/music/song/edit.ts";
import type { Note, Rest } from "#/music/song/song.ts";

const USUAL_TEMPO = 100;
const SLOWEST = 60;
const FASTEST = 150;

const TEMPOS = Array.from(
  { length: FASTEST - SLOWEST + 1 },
  (_, index) => SLOWEST + index
).toSorted(
  (one, other) => Math.abs(one - USUAL_TEMPO) - Math.abs(other - USUAL_TEMPO)
);

const LENGTHS = [
  { duration: SIXTEENTH, rarity: 0.012 },
  { duration: EIGHTH, rarity: 0.004 },
  { duration: dotted(EIGHTH), rarity: 0.016 },
  { duration: QUARTER, rarity: 0 },
  { duration: dotted(QUARTER), rarity: 0.012 },
  { duration: HALF, rarity: 0.004 },
  { duration: dotted(HALF), rarity: 0.012 },
  { duration: WHOLE, rarity: 0.008 },
];

export interface StruckNote {
  /** Seconds on the clock of the stream. */
  readonly at: number;
  readonly midi: number;
}

/** The note a reading made certain, when it was struck. */
export const struckNote = (
  { attackedAt, started }: NoteTracking,
  last: StruckNote | undefined
): StruckNote | undefined => {
  if (started === undefined) {
    return undefined;
  }

  // WARNING: a note slurred from the last one has no attack of its own.
  const slurred = last !== undefined && attackedAt <= last.at;

  return {
    at: slurred ? attackedAt + started.delay : attackedAt,
    midi: started.midi,
  };
};

const gapsBetween = (struck: readonly StruckNote[]) =>
  struck.slice(1).map(({ at }, index) => at - (struck[index]?.at ?? at));

const mismatch = (seconds: number, duration: number, tempo: number) =>
  Math.abs(Math.log2(seconds / secondsOf(duration, tempo)));

const lengthOf = (seconds: number, tempo: number) =>
  LENGTHS.map(({ duration }) => ({
    duration,
    error: mismatch(seconds, duration, tempo),
  })).toSorted((one, other) => one.error - other.error)[0]?.duration ?? QUARTER;

/** The tempo that makes the notes fall on the simplest lengths. */
export const tempoOf = (struck: readonly StruckNote[]) => {
  const gaps = gapsBetween(struck);

  const costs = TEMPOS.map((tempo) => ({
    cost: gaps
      .map((gap) =>
        Math.min(
          ...LENGTHS.map(
            ({ duration, rarity }) =>
              mismatch(gap, duration, tempo) ** 2 + rarity
          )
        )
      )
      // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
      .reduce((sum, cost) => sum + cost, 0),
    tempo,
  }));

  return (
    costs.toSorted((one, other) => one.cost - other.cost)[0]?.tempo ??
    USUAL_TEMPO
  );
};

/**
 * Writes down notes played at a tempo. Each lasts until the next one, a whole
 * note at most, and the last is a quarter. The place on the neck is a guess:
 * the microphone cannot tell the string. A note off the neck becomes a rest.
 */
export const transcribe = (
  struck: readonly StruckNote[],
  tempo: number,
  tuning: Tuning
): (Note | Rest)[] => {
  const gaps = gapsBetween(struck);

  return struck.map(({ midi }, index) => {
    const gap = gaps[index];

    const duration = gap === undefined ? QUARTER : lengthOf(gap, tempo);

    return noteAt(tuning, midi, duration) ?? { duration, kind: "rest" };
  });
};
