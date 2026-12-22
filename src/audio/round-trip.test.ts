import { describe, expect, it } from "vite-plus/test";

import { medianRoundTrip } from "#/audio/round-trip.ts";

const BEEPS = [1, 1.6, 2.2];
const READING_GAP = 0.005;
const NOISE = 0.002;

const hear = (loudFrom: readonly number[]) =>
  Array.from({ length: 600 }, (_, index) => {
    const time = index * READING_GAP;
    const loud = loudFrom.some((from) => time >= from && time < from + 0.05);

    return { brightness: 0, frequency: 0, level: loud ? 0.1 : NOISE, time };
  });

describe("round trip of a beep", () => {
  it("is the delay between a beep and the sound the microphone hears", () => {
    expect(medianRoundTrip(BEEPS, hear([1.08, 1.68, 2.28]))).toBeCloseTo(
      0.08,
      2
    );
  });

  it("ignores one beep hidden by a noise", () => {
    expect(medianRoundTrip(BEEPS, hear([1.08, 1.58, 2.28]))).toBeCloseTo(
      0.08,
      2
    );
  });

  it("is unknown when the microphone hears no beep", () => {
    expect(medianRoundTrip(BEEPS, hear([]))).toBeUndefined();
  });
});
