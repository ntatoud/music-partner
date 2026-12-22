import { describe, expect, it } from "vite-plus/test";

import { listenTo } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";

const PLAYED_IN_RECORDING = [40, 45, 50, 55, 59, 64, 44, 49, 69, 74];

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

describe("notes heard in a real guitar recording", () => {
  it("hears each note of a real guitar once, with none missed or invented", () => {
    const heard = listenTo(readRecording(), RATE);

    expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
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
