import type { Position } from "#/music/guitar/tuning.ts";
import { positionsOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

/** Four fingers and a stretch. */
export const FRETS_SHOWN = 5;

const pressed = (events: readonly SongEvent[]) =>
  events.flatMap((event) =>
    positionsOf(event).flatMap(({ fret }) => (fret === 0 ? [] : [fret]))
  );

const fits = (events: readonly SongEvent[]) => {
  const frets = pressed(events);

  return Math.max(...frets) - Math.min(...frets) < FRETS_SHOWN;
};

const lengthThatFits = (events: readonly SongEvent[]) => {
  const tooLong = events.findIndex(
    (_, index) => !fits(events.slice(0, index + 1))
  );

  return tooLong === -1 ? events.length : Math.max(1, tooLong);
};

const placeFor = (frets: readonly number[], before: number) => {
  const highest = Math.max(...frets);

  if (frets.length === 0) {
    return before;
  }

  return highest <= FRETS_SHOWN
    ? 0
    : Math.min(Math.max(before, highest - FRETS_SHOWN), Math.min(...frets) - 1);
};

/**
 * Where the hand is at each event: the first fret shown is the one after. It
 * moves as late and as little as it can, and an open string never moves it.
 */
export const windowsOf = (
  events: Song["events"],
  before = 0
): readonly number[] => {
  if (events.length === 0) {
    return [];
  }

  const length = lengthThatFits(events);
  const from = placeFor(pressed(events.slice(0, length)), before);

  return [
    ...Array.from({ length }, () => from),
    ...windowsOf(events.slice(length), from),
  ];
};

export const isInside = ({ fret }: Position, from: number) =>
  fret === 0 || (fret > from && fret <= from + FRETS_SHOWN);
