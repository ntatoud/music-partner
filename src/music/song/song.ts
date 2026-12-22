import { midiAt } from "#/music/guitar/tuning.ts";
import type { Position, Tuning } from "#/music/guitar/tuning.ts";
import { WHOLE } from "#/music/song/duration.ts";

export interface Note {
  readonly duration: number;
  readonly kind: "note";
  readonly position: Position;
}

export interface Chord {
  readonly duration: number;
  readonly kind: "chord";
  /** International spelling, such as "Am": the screen translates it. */
  readonly name: string;
  /** A string left out is not played. */
  readonly positions: readonly Position[];
}

export interface Rest {
  readonly duration: number;
  readonly kind: "rest";
}

export type SongEvent = Chord | Note | Rest;

export interface TimeSignature {
  readonly beats: number;
  /** The note that lasts one beat: 4 for a quarter, 8 for an eighth. */
  readonly unit: 2 | 4 | 8;
}

export interface Song {
  readonly author?: string;
  /** Each event starts when the one before ends. */
  readonly events: readonly SongEvent[];
  readonly id: string;
  readonly signature: TimeSignature;
  /** Suggested quarter notes per minute. */
  readonly tempo: number;
  readonly title: string;
  readonly tuning: Tuning;
}

export const measureDuration = ({ beats, unit }: TimeSignature) =>
  (beats * WHOLE) / unit;

export const positionsOf = (event: SongEvent): readonly Position[] => {
  if (event.kind === "rest") {
    return [];
  }

  return event.kind === "note" ? [event.position] : event.positions;
};

/** The MIDI notes of an event, from the low string to the high one. */
export const midisOf = (tuning: Tuning, event: SongEvent) =>
  positionsOf(event)
    .toSorted((left, right) => right.string - left.string)
    .map((position) => midiAt(tuning, position));

/** The measure where each event starts, counted from 1. */
export const measuresOf = ({ events, signature }: Song) =>
  events.map((_, index) => {
    const start = events
      .slice(0, index)
      // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
      .reduce((sum, { duration }) => sum + duration, 0);

    return Math.floor(start / measureDuration(signature)) + 1;
  });

const FEWEST_FRETS = 7;

/** The part of the neck a song needs, from the nut when an open string is played. */
export const fretRangeOf = ({ events }: Song) => {
  const frets = events.flatMap((event) =>
    positionsOf(event).map(({ fret }) => fret)
  );

  const from = Math.max(0, Math.min(...frets) - 1);

  return { from, to: Math.max(from + FEWEST_FRETS, ...frets) };
};

/** What to prepare for: the next note, or the next chord with another name. */
export const comingAfter = ({ events }: Song, index: number) => {
  const now = events[index];

  return events
    .slice(index + 1)
    .find(
      (event) =>
        event.kind === "note" ||
        (event.kind === "chord" &&
          (now?.kind !== "chord" || now.name !== event.name))
    );
};
