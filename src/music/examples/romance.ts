import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Finger } from "#/music/guitar/tuning.ts";
import { dotted, HALF, QUARTER } from "#/music/song/duration.ts";
import type { Note, Song } from "#/music/song/song.ts";

const note = (fret: number, finger?: Finger, duration = QUARTER): Note => ({
  duration,
  kind: "note",
  position:
    finger === undefined ? { fret, string: 1 } : { finger, fret, string: 1 },
});

const E4 = note(0);
const F_SHARP = note(2, 1);
const G = note(3, 2);
const A = note(5, 1);
const B = note(7, 3);
const C = note(8, 4);
const D = note(10, 2);
const D_SHARP = note(11, 3);
const E5 = note(12, 4);

const MEASURES = [
  [B, B, B],
  [B, A, G],
  [G, F_SHARP, E4],
  [E4, G, B],
  [E5, E5, E5],
  [E5, D, C],
  [C, B, A],
  [A, B, C],
  [B, C, B],
  [D_SHARP, C, B],
  [B, A, G],
  [G, F_SHARP, E4],
  [F_SHARP, F_SHARP, F_SHARP],
  [F_SHARP, G, F_SHARP],
  [E4, E4, E4],
];

/** The first part of the melody, all on the high E string. */
export const romance: Song = {
  author: "Anonyme",
  events: [...MEASURES.flat(), note(0, undefined, dotted(HALF))],
  id: "romance",
  signature: { beats: 3, unit: 4 },
  tempo: 90,
  title: "Romance",
  tuning: STANDARD_TUNING,
};
