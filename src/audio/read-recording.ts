import { Result } from "better-result";

import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import { createListener } from "#/audio/realtime/listener.ts";
import type { Reading } from "#/audio/realtime/listener.ts";
import { struckNote } from "#/audio/transcribe.ts";
import type { StruckNote } from "#/audio/transcribe.ts";

const DECODED_RATE = 44_100;
const SECONDS_AT_ONCE = 5;

const notesIn = (readings: readonly Reading[]) => {
  const struck: StruckNote[] = [];

  // oxlint-disable-next-line unicorn/no-array-reduce -- each reading needs the state the last one left
  readings.reduce((before, reading) => {
    const after = trackNote(before, reading);
    const note = struckNote(after, struck.at(-1));

    if (note !== undefined) {
      struck.push(note);
    }

    return after;
  }, SILENT);

  return struck;
};

/** Finds the notes struck in a sound as the microphone finds them. */
export const listenForNotes = (sampleRate: number) => {
  const readings: Reading[] = [];

  const listen = createListener(sampleRate, (reading) => {
    readings.push({ ...reading });
  });

  return { listen, struck: () => notesIn(readings) };
};

const mixed = (sound: AudioBuffer) => {
  const channels = Array.from(
    { length: sound.numberOfChannels },
    (_, channel) => sound.getChannelData(channel)
  );

  const [only, ...others] = channels;

  return only === undefined || others.length === 0
    ? (only ?? new Float32Array())
    : only.map(
        (sample, index) =>
          // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
          others.reduce((sum, other) => sum + (other[index] ?? 0), sample) /
          channels.length
      );
};

/**
 * The notes played in a sound file, on this device only. Fails on a file the
 * browser cannot decode.
 */
export const readRecordedNotes = async (file: Blob, signal: AbortSignal) => {
  const decoded = await Result.tryPromise(async () => {
    const context = new OfflineAudioContext(1, 1, DECODED_RATE);

    return await context.decodeAudioData(await file.arrayBuffer());
  });

  if (decoded.isErr()) {
    return Result.err(decoded.error);
  }

  const sound = decoded.value;
  const samples = mixed(sound);
  const { listen, struck } = listenForNotes(sound.sampleRate);
  const step = sound.sampleRate * SECONDS_AT_ONCE;

  const listenFrom = async (start: number): Promise<void> => {
    if (start >= samples.length || signal.aborted) {
      return;
    }

    listen(samples.subarray(start, start + step));

    const pause = Promise.withResolvers<undefined>();

    // WARNING: without this pause a long file would freeze the page.
    setTimeout(pause.resolve, 0);
    await pause.promise;
    await listenFrom(start + step);
  };

  await listenFrom(0);

  return Result.ok(struck());
};
