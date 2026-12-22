/** 1 is the high E string, 6 the low one, as players count them. */
export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6;

/** From the index to the little finger. */
export type Finger = 1 | 2 | 3 | 4;

export interface Position {
  readonly finger?: Finger;
  /** 0 is the open string. */
  readonly fret: number;
  readonly string: StringNumber;
}

/** The MIDI note of each open string. */
export type Tuning = Readonly<Record<StringNumber, number>>;

export const STANDARD_TUNING: Tuning = {
  1: 64,
  2: 59,
  3: 55,
  4: 50,
  5: 45,
  6: 40,
};

export const midiAt = (tuning: Tuning, { fret, string }: Position) =>
  tuning[string] + fret;

/** The last fret of the guitar the app draws. */
export const LAST_FRET = 19;

const STRINGS = [1, 2, 3, 4, 5, 6] as const;

/** Every place that sounds a note up to a fret, the nearest to the nut first. */
export const placesOf = (
  tuning: Tuning,
  midi: number,
  lastFret: number
): Position[] =>
  STRINGS.flatMap((string) => {
    const fret = midi - tuning[string];

    return fret >= 0 && fret <= lastFret ? [{ fret, string }] : [];
  }).toSorted((one, other) => one.fret - other.fret);
