import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import type { HeardNote } from "#/audio/note-tracker.ts";
import { createListener } from "#/audio/realtime/listener.ts";
import type { Reading } from "#/audio/realtime/listener.ts";

const BLOCK = 128;

/** The readings the microphone would give for these samples. */
export const readingsOf = (samples: Float32Array, sampleRate: number) => {
  const readings: Reading[] = [];

  const listen = createListener(sampleRate, (reading) => {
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

/** What the app hears in a recording: the same detection as the microphone. */
export const listenTo = (samples: Float32Array, sampleRate: number) => {
  const heard: HeardNote[] = [];

  // oxlint-disable-next-line unicorn/no-array-reduce -- each reading needs the state the last one left
  readingsOf(samples, sampleRate).reduce((before, reading) => {
    const after = trackNote(before, reading);

    if (after.started !== undefined) {
      heard.push(after.started);
    }

    return after;
  }, SILENT);

  return heard;
};
