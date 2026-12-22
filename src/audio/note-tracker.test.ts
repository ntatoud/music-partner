import { describe, expect, it } from "vite-plus/test";

import { listenTo } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";

const PLAYED_IN_RECORDING = [40, 45, 50, 55, 59, 64, 44, 49, 69, 74];

describe("notes heard in a real guitar recording", () => {
  it("hears each note of a real guitar once, with none missed or invented", () => {
    const heard = listenTo(readRecording(), RATE);

    expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
  });

  it("recognises each note within 120 ms of its attack", () => {
    const slowest = Math.max(
      ...listenTo(readRecording(), RATE).map(({ delay }) => delay)
    );

    expect(slowest).toBeLessThan(0.12);
  });
});
