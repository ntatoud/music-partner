import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import { dotted, HALF, QUARTER } from "#/music/song/duration.ts";
import type { Song } from "#/music/song/song.ts";
import { notes } from "#/music/song/write.ts";
import type { Measure } from "#/music/song/write.ts";

const E4: Position = { fret: 0, string: 1 };
const F_SHARP_4: Position = { finger: 1, fret: 2, string: 1 };
const G4: Position = { finger: 2, fret: 3, string: 1 };
const A4: Position = { finger: 1, fret: 5, string: 1 };
const B4: Position = { finger: 3, fret: 7, string: 1 };
const C5: Position = { finger: 4, fret: 8, string: 1 };
const D5: Position = { finger: 2, fret: 10, string: 1 };
const D_SHARP_5: Position = { finger: 3, fret: 11, string: 1 };
const E5: Position = { finger: 4, fret: 12, string: 1 };

const MEASURES: readonly Measure[] = [
  notes(QUARTER, B4, B4, B4),
  notes(QUARTER, B4, A4, G4),
  notes(QUARTER, G4, F_SHARP_4, E4),
  notes(QUARTER, E4, G4, B4),
  notes(QUARTER, E5, E5, E5),
  notes(QUARTER, E5, D5, C5),
  notes(QUARTER, C5, B4, A4),
  notes(QUARTER, A4, B4, C5),
  notes(QUARTER, B4, C5, B4),
  notes(QUARTER, D_SHARP_5, C5, B4),
  notes(QUARTER, B4, A4, G4),
  notes(QUARTER, G4, F_SHARP_4, E4),
  notes(QUARTER, F_SHARP_4, F_SHARP_4, F_SHARP_4),
  notes(QUARTER, F_SHARP_4, G4, F_SHARP_4),
  notes(QUARTER, E4, E4, E4),
  notes(dotted(HALF), E4),
];

/** The first part of the melody, all on the high E string. */
export const romance: Song = {
  author: "Anonyme",
  events: MEASURES.flat(),
  id: "romance",
  signature: { beats: 3, unit: 4 },
  tempo: 90,
  title: "Romance",
  tuning: STANDARD_TUNING,
};
