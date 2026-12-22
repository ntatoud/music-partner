import { Vector3 } from "three";

import type { Position, StringNumber } from "#/music/guitar/tuning.ts";

/**
 * One unit is about 10 cm. x runs along the neck from the nut to the bridge, y
 * from the low string to the high one, z out of the soundboard. The neck is
 * wider than a real one, so that six numbered fingers fit side by side.
 */
export const SCALE = 6.5;
export const BOARD = 0.1;
export const HOLE = 5.22;
export const HOLE_RADIUS = 0.5;
export const BOARD_END = HOLE - HOLE_RADIUS - 0.04;

export const STRINGS = [1, 2, 3, 4, 5, 6] as const;

export const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

export const at = (x: number, y: number, z = 0) => new Vector3(x, y, z);

export const fretX = (fret: number) => SCALE * (1 - 2 ** (-fret / 12));

export const middleOf = (fret: number) => (fretX(fret - 1) + fretX(fret)) / 2;

export const boardHalf = (x: number) => mix(0.5, 0.6, x / SCALE);

export const stringY = (string: StringNumber, x: number) =>
  (3.5 - string) * mix(0.164, 0.19, x / SCALE);

export const stringZ = (x: number) => mix(0.165, 0.25, x / SCALE);

export const stringRadius = (string: StringNumber) => 0.008 + string * 0.0024;

export const nutOf = (string: StringNumber) =>
  at(0, stringY(string, 0), stringZ(0));

export const saddleOf = (string: StringNumber) =>
  at(SCALE, stringY(string, SCALE), stringZ(SCALE));

/** Where the finger goes, or beside the nut for an open string. */
export const fingerAt = ({ fret, string }: Position) => {
  const x = fret === 0 ? -0.14 : mix(fretX(fret - 1), fretX(fret), 0.55);

  return at(x, stringY(string, x), fret === 0 ? 0.2 : BOARD + 0.09);
};
