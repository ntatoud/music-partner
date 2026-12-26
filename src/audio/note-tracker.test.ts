import { describe, expect, it } from "vite-plus/test";

import { listenTo } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";
import { odeToJoy } from "#/music/examples/ode-to-joy.ts";
import { secondsOf } from "#/music/song/duration.ts";
import { midisOf } from "#/music/song/song.ts";

const PLAYED_IN_RECORDING = [40, 45, 50, 55, 59, 64, 44, 49, 69, 74];

const NOTE_SECONDS = 0.8;
const ODE_TO_JOY_OPENING = odeToJoy.events.slice(0, 15);

const D5 = 74;
const D5_SECOND = 9;

const spedUp = (samples: Float32Array, semitones: number) => {
  const speed = 2 ** (semitones / 12);

  return Float32Array.from(
    { length: Math.floor((samples.length - 1) / speed) },
    (_, index) => {
      const at = Math.floor(index * speed);
      const share = index * speed - at;

      return (samples[at] ?? 0) * (1 - share) + (samples[at + 1] ?? 0) * share;
    }
  );
};

const recorded = (second: number) =>
  readRecording().subarray(second * RATE, (second + 1) * RATE);

const withHoles = (
  notes: readonly Float32Array[],
  { at, seconds }: { readonly at: number; readonly seconds: number }
) =>
  // WARNING: a browser holds the sound back during a hole, it loses none of it.
  Float32Array.from(
    notes.flatMap((note) => [
      ...note.subarray(0, at * RATE),
      ...new Float32Array(seconds * RATE),
      ...note.subarray(at * RATE),
    ])
  );

const playOdeToJoy = () =>
  ODE_TO_JOY_OPENING.map((event) => {
    const [midi = 0] = midisOf(odeToJoy.tuning, event);
    const string = [55, 59, 64].findLast((open) => open <= midi) ?? midi;
    const second = PLAYED_IN_RECORDING.indexOf(string);

    const note = new Float32Array(
      secondsOf(event.duration, odeToJoy.tempo) * RATE
    );

    note.set(
      spedUp(
        recorded(second).subarray(0, NOTE_SECONDS * RATE),
        midi - string
      ).subarray(0, note.length)
    );

    return note;
  });

describe("notes heard in a real guitar recording", () => {
  it("hears each note of a real guitar once, with none missed or invented", () => {
    const heard = listenTo(readRecording(), RATE);

    expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
  });

  it.each([
    { at: 0.1, seconds: 0.02 },
    { at: 0.15, seconds: 0.02 },
    { at: 0.3, seconds: 0.05 },
  ])(
    "hears each note once when its sound stops for $seconds s, $at s in",
    (hole) => {
      const notes = PLAYED_IN_RECORDING.map((_, second) => recorded(second));
      const heard = listenTo(withHoles(notes, hole), RATE);

      expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
    }
  );

  it("hears a note struck twice, twice, when its sound stops for a moment", () => {
    const samples = withHoles(playOdeToJoy(), { at: 0.2, seconds: 0.05 });

    expect(listenTo(samples, RATE).map(({ midi }) => midi)).toStrictEqual(
      ODE_TO_JOY_OPENING.flatMap((event) => midisOf(odeToJoy.tuning, event))
    );
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9])(
    "hears a real D5 sped up by %i semitones, up to fret 19",
    (semitones) => {
      const note = readRecording().subarray(D5_SECOND * RATE);
      const heard = listenTo(spedUp(note, semitones), RATE);

      expect(heard.map(({ midi }) => midi)).toStrictEqual([D5 + semitones]);
    }
  );

  it("recognises each note within 120 ms of its attack", () => {
    const slowest = Math.max(
      ...listenTo(readRecording(), RATE).map(({ delay }) => delay)
    );

    expect(slowest).toBeLessThan(0.12);
  });
});
