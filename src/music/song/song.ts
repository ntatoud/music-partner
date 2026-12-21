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

const positionsOf = (event: SongEvent) => {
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
