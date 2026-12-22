import type { Position } from "#/music/guitar/tuning.ts";

export interface Fingering {
  /** International spelling, such as "Am": the screen translates it. */
  readonly name: string;
  /** A string left out is not played. */
  readonly positions: readonly Position[];
}

export const C_MAJOR: Fingering = {
  name: "C",
  positions: [
    { finger: 3, fret: 3, string: 5 },
    { finger: 2, fret: 2, string: 4 },
    { fret: 0, string: 3 },
    { finger: 1, fret: 1, string: 2 },
    { fret: 0, string: 1 },
  ],
};

export const G_MAJOR: Fingering = {
  name: "G",
  positions: [
    { finger: 2, fret: 3, string: 6 },
    { finger: 1, fret: 2, string: 5 },
    { fret: 0, string: 4 },
    { fret: 0, string: 3 },
    { fret: 0, string: 2 },
    { finger: 3, fret: 3, string: 1 },
  ],
};

export const A_MINOR: Fingering = {
  name: "Am",
  positions: [
    { fret: 0, string: 5 },
    { finger: 2, fret: 2, string: 4 },
    { finger: 3, fret: 2, string: 3 },
    { finger: 1, fret: 1, string: 2 },
    { fret: 0, string: 1 },
  ],
};

export const F_MAJOR: Fingering = {
  name: "F",
  positions: [
    { finger: 1, fret: 1, string: 6 },
    { finger: 3, fret: 3, string: 5 },
    { finger: 4, fret: 3, string: 4 },
    { finger: 2, fret: 2, string: 3 },
    { finger: 1, fret: 1, string: 2 },
    { finger: 1, fret: 1, string: 1 },
  ],
};
