import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import { dotted, EIGHTH, HALF, QUARTER } from "#/music/song/duration.ts";
import type { Song } from "#/music/song/song.ts";
import { notes } from "#/music/song/write.ts";
import type { Measure } from "#/music/song/write.ts";

const G3: Position = { fret: 0, string: 3 };
const C4: Position = { finger: 1, fret: 1, string: 2 };
const D4: Position = { finger: 3, fret: 3, string: 2 };
const E4: Position = { fret: 0, string: 1 };
const F4: Position = { finger: 1, fret: 1, string: 1 };
const G4: Position = { finger: 3, fret: 3, string: 1 };

const THEME: readonly Measure[] = [
  notes(QUARTER, E4, E4, F4, G4),
  notes(QUARTER, G4, F4, E4, D4),
  notes(QUARTER, C4, C4, D4, E4),
];

const OPEN_ENDING: Measure = [
  ...notes(dotted(QUARTER), E4),
  ...notes(EIGHTH, D4),
  ...notes(HALF, D4),
];

const CLOSED_ENDING: Measure = [
  ...notes(dotted(QUARTER), D4),
  ...notes(EIGHTH, C4),
  ...notes(HALF, C4),
];

const BRIDGE: readonly Measure[] = [
  notes(QUARTER, D4, D4, E4, C4),
  [...notes(QUARTER, D4), ...notes(EIGHTH, E4, F4), ...notes(QUARTER, E4, C4)],
  [...notes(QUARTER, D4), ...notes(EIGHTH, E4, F4), ...notes(QUARTER, E4, D4)],
  [...notes(QUARTER, C4, D4), ...notes(HALF, G3)],
];

const MEASURES: readonly Measure[] = [
  ...THEME,
  OPEN_ENDING,
  ...THEME,
  CLOSED_ENDING,
  ...BRIDGE,
  ...THEME,
  CLOSED_ENDING,
];

export const odeToJoy: Song = {
  author: "Ludwig van Beethoven",
  events: MEASURES.flat(),
  id: "hymne-a-la-joie",
  signature: { beats: 4, unit: 4 },
  tempo: 100,
  title: "Hymne à la joie",
  tuning: STANDARD_TUNING,
};
