import { LAST_FRET, midiAt, placesOf } from "#/music/guitar/tuning.ts";
import type { Tuning } from "#/music/guitar/tuning.ts";
import type { Note } from "#/music/song/song.ts";

const SEMITONES = 12;

/** A note at its place nearest to the nut, or undefined off the neck. */
export const noteAt = (
  tuning: Tuning,
  midi: number,
  duration: number
): Note | undefined => {
  const [position] = placesOf(tuning, midi, LAST_FRET);

  return position === undefined
    ? undefined
    : { duration, kind: "note", position };
};

/**
 * The octave of a note that a melody most likely means: the nearest to the
 * note before it. `pitch` counts semitones from C.
 */
export const nearestMidi = (tuning: Tuning, pitch: number, before: number) => {
  const lowest = midiAt(tuning, { fret: 0, string: 6 });
  const highest = midiAt(tuning, { fret: LAST_FRET, string: 1 });

  const octaves = Array.from(
    { length: Math.ceil(highest / SEMITONES) },
    (_, octave) => octave * SEMITONES + pitch
  ).filter((midi) => midi >= lowest && midi <= highest);

  return octaves.toSorted(
    (one, other) => Math.abs(one - before) - Math.abs(other - before)
  )[0];
};

/** The same note higher or lower, on the same string when it can stay there. */
export const shifted = (
  tuning: Tuning,
  { duration, position }: Note,
  semitones: number
): Note | undefined => {
  const { string } = position;
  const fret = position.fret + semitones;

  return fret >= 0 && fret <= LAST_FRET
    ? { duration, kind: "note", position: { fret, string } }
    : noteAt(tuning, midiAt(tuning, position) + semitones, duration);
};
