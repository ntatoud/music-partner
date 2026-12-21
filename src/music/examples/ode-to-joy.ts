import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import { dotted, EIGHTH, HALF, QUARTER } from "#/music/song/duration.ts";
import type { Note, Song } from "#/music/song/song.ts";

const G3: Position = { fret: 0, string: 3 };
const C4: Position = { finger: 1, fret: 1, string: 2 };
const D4: Position = { finger: 3, fret: 3, string: 2 };
const E4: Position = { fret: 0, string: 1 };
const F4: Position = { finger: 1, fret: 1, string: 1 };
const G4: Position = { finger: 3, fret: 3, string: 1 };

const note = (position: Position, duration = QUARTER): Note => ({
  duration,
  kind: "note",
  position,
});

const quarters = (...positions: Position[]) =>
  positions.map((position) => note(position));

const eighths = (...positions: Position[]) =>
  positions.map((position) => note(position, EIGHTH));

const theme = [
  ...quarters(E4, E4, F4, G4),
  ...quarters(G4, F4, E4, D4),
  ...quarters(C4, C4, D4, E4),
];

const openEnding = [
  note(E4, dotted(QUARTER)),
  note(D4, EIGHTH),
  note(D4, HALF),
];

const closedEnding = [
  note(D4, dotted(QUARTER)),
  note(C4, EIGHTH),
  note(C4, HALF),
];

const bridge = [
  ...quarters(D4, D4, E4, C4),
  ...quarters(D4),
  ...eighths(E4, F4),
  ...quarters(E4, C4),
  ...quarters(D4),
  ...eighths(E4, F4),
  ...quarters(E4, D4),
  ...quarters(C4, D4),
  note(G3, HALF),
];

export const odeToJoy: Song = {
  author: "Ludwig van Beethoven",
  events: [
    ...theme,
    ...openEnding,
    ...theme,
    ...closedEnding,
    ...bridge,
    ...theme,
    ...closedEnding,
  ],
  id: "hymne-a-la-joie",
  signature: { beats: 4, unit: 4 },
  tempo: 100,
  title: "Hymne à la joie",
  tuning: STANDARD_TUNING,
};
