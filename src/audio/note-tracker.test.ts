import { readFileSync } from "node:fs";

import { describe, expect, it } from "vite-plus/test";

import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import type { HeardNote } from "#/audio/note-tracker.ts";
import { createListener } from "#/audio/realtime/listener.ts";
import type { Reading } from "#/audio/realtime/listener.ts";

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

const readingsOf = (samples: Float32Array) => {
  const readings: Reading[] = [];

  const listen = createListener(RATE, (reading) => {
    readings.push({ ...reading });
  });

  const blocks = Array.from(
    { length: Math.ceil(samples.length / BLOCK) },
    (_, block) => samples.subarray(block * BLOCK, (block + 1) * BLOCK)
  );

  for (const block of blocks) {
    listen(block);
  }

  return readings;
};

const listenTo = (samples: Float32Array) => {
  const heard: HeardNote[] = [];

  // oxlint-disable-next-line unicorn/no-array-reduce -- each reading needs the state the last one left
  readingsOf(samples).reduce((before, reading) => {
    const after = trackNote(before, reading);

    if (after.started !== undefined) {
      heard.push(after.started);
    }

    return after;
  }, SILENT);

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
