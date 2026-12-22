import { chordOfMidis } from "#/music/guitar/chords.ts";
import { LAST_FRET, midiAt } from "#/music/guitar/tuning.ts";
import type { Tuning } from "#/music/guitar/tuning.ts";
import type { MidiFile, MidiPart, PlayedNote } from "#/music/midi/read-midi.ts";
import {
  EIGHTH,
  QUARTER,
  SIXTEENTH,
  triplet,
  WHOLE,
} from "#/music/song/duration.ts";
import { nearestMidi, noteAt } from "#/music/song/edit.ts";
import { measureDuration } from "#/music/song/song.ts";
import type { SongEvent, TimeSignature } from "#/music/song/song.ts";
import { chord, rest } from "#/music/song/write.ts";

const OCTAVE = 12;
const OCTAVE_SHIFTS = [0, 12, -12, 24, -24, 36, -36];
const FOUR_FOUR: TimeSignature = { beats: 4, unit: 4 };

const snapped = (ticks: number) => {
  const straight = Math.round(ticks / SIXTEENTH) * SIXTEENTH;
  const third = Math.round(ticks / triplet(EIGHTH)) * triplet(EIGHTH);

  return Math.abs(third - ticks) < Math.abs(straight - ticks)
    ? third
    : straight;
};

const rests = (duration: number) => {
  const left = duration % WHOLE;

  return [
    ...Array.from({ length: Math.floor(duration / WHOLE) }, () => rest(WHOLE)),
    ...(left === 0 ? [] : [rest(left)]),
  ];
};

const shiftOntoNeck = (tuning: Tuning, notes: readonly PlayedNote[]) => {
  const lowest = midiAt(tuning, { fret: 0, string: 6 });
  const highest = midiAt(tuning, { fret: LAST_FRET, string: 1 });

  const fitting = OCTAVE_SHIFTS.map((shift) => ({
    count: notes.filter(
      ({ midi }) => midi + shift >= lowest && midi + shift <= highest
    ).length,
    shift,
  }));

  return (
    fitting.toSorted((one, other) => other.count - one.count)[0]?.shift ?? 0
  );
};

/** The measure of a file, when the app can count it. */
export const signatureOf = ({
  signature: { beats, unit },
}: MidiFile): TimeSignature =>
  unit === 2 || unit === 4 || unit === 8 ? { beats, unit } : FOUR_FOUR;

/**
 * Writes one part of a MIDI file for the guitar, one event at a time: notes
 * struck together make a chord the app knows, or leave only the highest.
 * Octaves move when the part does not fit on the neck.
 */
export const writePart = (
  file: MidiFile,
  { notes }: MidiPart,
  tuning: Tuning
): SongEvent[] => {
  const scale = QUARTER / file.ticksPerQuarter;
  const shift = shiftOntoNeck(tuning, notes);

  const struck = Array.from(
    Map.groupBy(notes, ({ start }) => snapped(start * scale)),
    ([start, together]) => ({
      end: snapped(Math.max(...together.map(({ end }) => end)) * scale),
      midis: together.map(({ midi }) => midi + shift),
      start,
    })
  );

  const first = struck[0]?.start ?? 0;

  return [
    ...rests(first % measureDuration(signatureOf(file))),
    ...struck.flatMap(({ end, midis, start }, index) => {
      const next = struck[index + 1]?.start;
      const room = (next ?? Math.max(end, start + SIXTEENTH)) - start;
      const held = Math.max(SIXTEENTH, end - start);
      const duration = held * 2 > room ? room : held;
      const fingering = chordOfMidis(midis);
      const top = Math.max(...midis);
      const midi = nearestMidi(tuning, ((top % OCTAVE) + OCTAVE) % OCTAVE, top);

      const note =
        midi === undefined ? undefined : noteAt(tuning, midi, duration);

      return [
        fingering === undefined
          ? (note ?? rest(duration))
          : chord(duration, fingering),
        ...rests(room - duration),
      ];
    }),
  ];
};
