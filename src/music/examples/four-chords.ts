import { A_MINOR, C_MAJOR, F_MAJOR, G_MAJOR } from "#/music/guitar/chords.ts";
import type { Fingering } from "#/music/guitar/chords.ts";
import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { HALF, QUARTER, WHOLE } from "#/music/song/duration.ts";
import type { Song } from "#/music/song/song.ts";
import { chord, rest } from "#/music/song/write.ts";
import type { Measure } from "#/music/song/write.ts";

const strummed = (fingering: Fingering): Measure => [
  chord(HALF, fingering),
  chord(QUARTER, fingering),
  rest(QUARTER),
];

const MEASURES: readonly Measure[] = [
  strummed(C_MAJOR),
  strummed(G_MAJOR),
  strummed(A_MINOR),
  strummed(F_MAJOR),
  [chord(WHOLE, C_MAJOR)],
];

export const fourChords: Song = {
  events: MEASURES.flat(),
  id: "quatre-accords",
  signature: { beats: 4, unit: 4 },
  tempo: 80,
  title: "Quatre accords",
  tuning: STANDARD_TUNING,
};
