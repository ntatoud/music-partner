import { describe, expect, it } from "vite-plus/test";

import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import { readingsOf } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";
import { struckNote, tempoOf, transcribe } from "#/audio/transcribe.ts";
import type { StruckNote } from "#/audio/transcribe.ts";
import { midiAt, STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import {
  dotted,
  EIGHTH,
  HALF,
  QUARTER,
  secondsOf,
} from "#/music/song/duration.ts";

const IN_RECORDING = [40, 45, 50, 55, 59, 64, 44, 49, 69, 74];
const HUMAN_ERRORS = [0.012, -0.02, 0.018, -0.009, 0.02, -0.015];

const RHYTHM = [
  [59, QUARTER],
  [59, QUARTER],
  [64, EIGHTH],
  [69, EIGHTH],
  [74, QUARTER],
  [69, dotted(QUARTER)],
  [64, EIGHTH],
  [59, HALF],
  [55, QUARTER],
  [50, QUARTER],
] as const;

const struckIn = (samples: Float32Array) => {
  const struck: StruckNote[] = [];

  // oxlint-disable-next-line unicorn/no-array-reduce -- each reading needs the state the last one left
  readingsOf(samples, RATE).reduce((before, reading) => {
    const after = trackNote(before, reading);
    const note = struckNote(after, struck.at(-1));

    if (note !== undefined) {
      struck.push(note);
    }

    return after;
  }, SILENT);

  return struck;
};

const cutRecordingToRhythm = (tempo: number) => {
  const recording = readRecording();
  const samples = new Float32Array(RATE * 12);
  const beats = RHYTHM.map(([, duration]) => duration);

  for (const [index, [midi, duration]] of RHYTHM.entries()) {
    const beat = beats
      .slice(0, index)
      // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
      .reduce((sum, each) => sum + each, 0);

    const at =
      0.2 +
      secondsOf(beat, tempo) +
      (HUMAN_ERRORS[index % HUMAN_ERRORS.length] ?? 0);

    const from = IN_RECORDING.indexOf(midi) * RATE;
    const length = Math.min(0.85, secondsOf(duration, tempo) - 0.04) * RATE;

    samples.set(
      recording.subarray(from, from + Math.floor(length)),
      Math.round(at * RATE)
    );
  }

  return samples;
};

const written = (samples: Float32Array, tempo?: number) => {
  const struck = struckIn(samples);

  return transcribe(struck, tempo ?? tempoOf(struck), STANDARD_TUNING).map(
    ({ duration, position }) => [midiAt(STANDARD_TUNING, position), duration]
  );
};

describe("writing down a real guitar", () => {
  it.each([80, 100, 120])(
    "finds the notes, their lengths and the tempo, played at %i",
    (tempo) => {
      const samples = cutRecordingToRhythm(tempo);

      expect(Math.abs(tempoOf(struckIn(samples)) - tempo)).toBeLessThan(5);
      expect(written(samples)).toStrictEqual(RHYTHM);
    }
  );

  it("follows the tempo of the song when it has one", () => {
    expect(written(readRecording(), 120).slice(0, 9)).toStrictEqual(
      IN_RECORDING.slice(0, 9).map((midi) => [midi, HALF])
    );
  });
});
