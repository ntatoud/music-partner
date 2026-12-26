import { midiAt, STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Finger, Position } from "#/music/guitar/tuning.ts";

export interface Fingering {
  /** International spelling, such as "Am": the screen translates it. */
  readonly name: string;
  /** A string left out is not played. */
  readonly positions: readonly Position[];
}

/** The twelve notes a chord is built on, from C. */
export const ROOTS = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export type Root = (typeof ROOTS)[number];

/** What follows the root in the name of a chord: nothing when it is major. */
export const QUALITIES = [
  "",
  "m",
  "7",
  "m7",
  "maj7",
  "sus2",
  "sus4",
  "dim",
] as const;

export type Quality = (typeof QUALITIES)[number];

const CHORD_TONES: Record<Quality, readonly number[]> = {
  "": [0, 4, 7],
  "7": [0, 4, 7, 10],
  dim: [0, 3, 6],
  m: [0, 3, 7],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
};

type Diagram = readonly [fretsFromLowE: string, fingersFromLowE: string];

const LOW_TO_HIGH = [6, 5, 4, 3, 2, 1] as const;
const FINGERS = [1, 2, 3, 4] as const;
const SEMITONES = 12;

const MOVABLE_BARRES: Record<Quality, readonly Diagram[]> = {
  "": [
    ["022100", "-231--"],
    ["x02220", "x-123-"],
    ["xx0232", "xx-132"],
  ],
  "7": [
    ["020100", "-2-1--"],
    ["x02020", "x-2-3-"],
    ["xx0212", "xx-213"],
  ],
  dim: [
    ["0120xx", "-12-xx"],
    ["x0121x", "x-132x"],
    ["xx0131", "xx-132"],
  ],
  m: [
    ["022000", "-23---"],
    ["x02210", "x-231-"],
    ["xx0231", "xx-231"],
  ],
  m7: [
    ["020000", "-2----"],
    ["x02010", "x-2-1-"],
    ["xx0211", "xx-211"],
  ],
  maj7: [
    ["0x110x", "-x12-x"],
    ["x02120", "x-213-"],
    ["xx0222", "xx-123"],
  ],
  sus2: [
    ["x02200", "x-23--"],
    ["xx0230", "xx-23-"],
  ],
  sus4: [
    ["022200", "-123--"],
    ["x02230", "x-123-"],
    ["xx0233", "xx-123"],
  ],
};

const OPEN_CHORDS: Partial<Record<Quality, readonly Diagram[]>> = {
  "": [
    ["x32010", "x32-1-"],
    ["320003", "21---3"],
  ],
  "7": [
    ["x32310", "x3241-"],
    ["320001", "32---1"],
    ["x21202", "x213-4"],
  ],
  maj7: [
    ["x32000", "x32---"],
    ["021100", "-312--"],
    ["xx3210", "xx321-"],
    ["320002", "31---2"],
  ],
};

const place = (
  string: Position["string"],
  fret: number,
  finger: Finger | undefined
): Position =>
  finger === undefined ? { fret, string } : { finger, fret, string };

const positionsIn = ([frets, fingers]: Diagram) =>
  LOW_TO_HIGH.flatMap((string, index) => {
    const fret = Number(frets[index]);
    const finger = FINGERS.find((each) => String(each) === fingers[index]);

    return Number.isNaN(fret) ? [] : [place(string, fret, finger)];
  });

const slide = (positions: readonly Position[], by: number) =>
  by === 0
    ? positions
    : positions.map(({ finger = 0, fret, string }) =>
        place(
          string,
          fret + by,
          FINGERS.find((each) => each === finger + 1)
        )
      );

const fretsUpTo = (pitch: number, [lowest]: readonly Position[]) =>
  lowest === undefined
    ? 0
    : (pitch - (midiAt(STANDARD_TUNING, lowest) % SEMITONES) + SEMITONES) %
      SEMITONES;

/** The most usual way to play a chord in standard tuning, nearest to the nut. */
export const chordOf = (root: Root, quality: Quality): Fingering => {
  const pitch = ROOTS.indexOf(root);

  const open = (OPEN_CHORDS[quality] ?? []).flatMap((diagram) => {
    const positions = positionsIn(diagram);

    return fretsUpTo(pitch, positions) === 0 ? [positions] : [];
  });

  const slid = MOVABLE_BARRES[quality]
    .map((diagram) => positionsIn(diagram))
    .toSorted((one, other) => fretsUpTo(pitch, one) - fretsUpTo(pitch, other))
    .map((positions) => slide(positions, fretsUpTo(pitch, positions)));

  return {
    name: `${root}${quality}`,
    positions: [...open, ...slid][0] ?? [],
  };
};

/**
 * The first chords of a beginner, the easiest first: open strings ring, no
 * finger holds two of them, and the hand stays on the first three frets.
 */
export const EASY_CHORDS = [
  "Em",
  "E",
  "Am",
  "A",
  "D",
  "Dm",
  "C",
  "G",
] as const satisfies readonly `${Root}${Quality}`[];

/**
 * The chord made of these MIDI notes, in any octave. The lowest note settles
 * between two names for the same notes, such as Csus2 and Gsus4.
 */
export const chordOfMidis = (midis: readonly number[]) => {
  const pitches = new Set(midis.map((midi) => midi % SEMITONES));
  const lowest = Math.min(...midis) % SEMITONES;

  const found = ROOTS.flatMap((root, pitch) =>
    QUALITIES.flatMap((quality) => {
      const wanted = CHORD_TONES[quality].map(
        (semitones) => (pitch + semitones) % SEMITONES
      );

      return wanted.length === pitches.size &&
        wanted.every((each) => pitches.has(each))
        ? [{ pitch, quality, root }]
        : [];
    })
  );

  const best = found.find(({ pitch }) => pitch === lowest) ?? found[0];

  return best === undefined ? undefined : chordOf(best.root, best.quality);
};

/** The same kind of chord on a higher or lower root. */
export const shiftedChord = (
  { name }: Fingering,
  semitones: number
): Fingering | undefined => {
  // WARNING: "C" also starts "C#", which comes after it in the list.
  const root = ROOTS.findLast((each) => name.startsWith(each));
  const quality = QUALITIES.find((each) => `${root}${each}` === name);

  const next =
    root === undefined
      ? undefined
      : ROOTS.at((ROOTS.indexOf(root) + semitones) % ROOTS.length);

  return next === undefined || quality === undefined
    ? undefined
    : chordOf(next, quality);
};

export const C_MAJOR = chordOf("C", "");
export const G_MAJOR = chordOf("G", "");
export const A_MINOR = chordOf("A", "m");
export const F_MAJOR = chordOf("F", "");
