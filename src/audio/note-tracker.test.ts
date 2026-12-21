import { readFileSync } from "node:fs";

import { describe, expect, it } from "vite-plus/test";

import { createListener } from "#/audio/listener.ts";
import { createNoteTracker } from "#/audio/note-tracker.ts";
import type { HeardNote } from "#/audio/note-tracker.ts";

const HEADER_BYTES = 44;
const SAMPLE_BYTES = 2;
const FULL_SCALE = 32_768;
const RATE = 22_050;
const BLOCK = 128;

const PLAYED_IN_RECORDING = [40, 45, 50, 55, 59, 64, 44, 49, 69, 74];

const readRecording = () => {
  const bytes = readFileSync("test/recordings/guitar-notes.wav");

  return Float32Array.from(
    { length: (bytes.length - HEADER_BYTES) / SAMPLE_BYTES },
    (_, index) =>
      bytes.readInt16LE(HEADER_BYTES + index * SAMPLE_BYTES) / FULL_SCALE
  );
};

const listenTo = (samples: Float32Array) => {
  const track = createNoteTracker();
  const heard: HeardNote[] = [];

  const listen = createListener(RATE, (reading) => {
    const note = track(reading);

    if (note !== undefined) {
      heard.push(note);
    }
  });

  for (let start = 0; start < samples.length; start += BLOCK) {
    listen(samples.subarray(start, start + BLOCK));
  }

  return heard;
};

describe("notes heard in a real guitar recording", () => {
  it("hears each note of a real guitar once, with none missed or invented", () => {
    const heard = listenTo(readRecording());

    expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
  });

  it("recognises each note within 120 ms of its attack", () => {
    const slowest = Math.max(
      ...listenTo(readRecording()).map(({ delay }) => delay)
    );

    expect(slowest).toBeLessThan(0.12);
  });
});
