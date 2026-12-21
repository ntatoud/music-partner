import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import { HALF, QUARTER, WHOLE } from "#/music/song/duration.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface Fingering {
  readonly name: string;
  readonly positions: readonly Position[];
}

const C: Fingering = {
  name: "C",
  positions: [
    { finger: 3, fret: 3, string: 5 },
    { finger: 2, fret: 2, string: 4 },
    { fret: 0, string: 3 },
    { finger: 1, fret: 1, string: 2 },
    { fret: 0, string: 1 },
  ],
};

const G: Fingering = {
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

const AM: Fingering = {
  name: "Am",
  positions: [
    { fret: 0, string: 5 },
    { finger: 2, fret: 2, string: 4 },
    { finger: 3, fret: 2, string: 3 },
    { finger: 1, fret: 1, string: 2 },
    { fret: 0, string: 1 },
  ],
};

const F: Fingering = {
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

const measure = (fingering: Fingering): SongEvent[] => [
  { ...fingering, duration: HALF, kind: "chord" },
  { ...fingering, duration: QUARTER, kind: "chord" },
  { duration: QUARTER, kind: "rest" },
];

export const fourChords: Song = {
  events: [
    ...[C, G, AM, F].flatMap(measure),
    { ...C, duration: WHOLE, kind: "chord" },
  ],
  id: "quatre-accords",
  signature: { beats: 4, unit: 4 },
  tempo: 80,
  title: "Quatre accords",
  tuning: STANDARD_TUNING,
};
