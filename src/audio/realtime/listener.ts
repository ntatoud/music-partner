import { detectPitch, frameLength } from "#/audio/realtime/detect-pitch.ts";

const TARGET_RATE = 12_000;
const HOP = 64;

export interface Reading {
  /** Seconds on the clock of the stream, at the end of the samples heard. */
  time: number;
  level: number;
  /** The level of the high frequencies: it jumps when a string is struck. */
  brightness: number;
  /** Hertz, or 0 when no pitch is clear. */
  frequency: number;
}

/**
 * Turns a stream of samples into readings, one every 5 ms or so. It allocates
 * only when created, as it runs on the audio thread, so every call to `report`
 * gets the same object: copy what you keep.
 */
export const createListener = (
  sampleRate: number,
  report: (reading: Readonly<Reading>) => void,
  startedAt = 0
) => {
  const factor = Math.max(1, Math.round(sampleRate / TARGET_RATE));
  const rate = sampleRate / factor;
  const frame = new Float32Array(frameLength(rate));
  const scratch = new Float32Array(frame.length);

  const reading: Reading = {
    brightness: 0,
    frequency: 0,
    level: 0,
    time: 0,
  };

  const hopStart = frame.length - HOP;
  let heard = 0;
  let sum = 0;
  let summed = 0;
  let filled = 0;

  const finishHop = () => {
    let energy = 0;
    let highEnergy = 0;

    for (let index = hopStart; index < frame.length; index += 1) {
      const sample = frame[index] ?? 0;

      energy += sample ** 2;
      highEnergy +=
        (sample - 2 * (frame[index - 1] ?? 0) + (frame[index - 2] ?? 0)) ** 2;
    }

    reading.time = startedAt + heard / sampleRate;
    reading.level = Math.sqrt(energy / HOP);
    reading.brightness = Math.sqrt(highEnergy / HOP);
    reading.frequency = detectPitch(frame, rate, scratch);
    report(reading);
    frame.copyWithin(0, HOP);
    filled = 0;
  };

  return (samples: Float32Array) => {
    for (const sample of samples) {
      sum += sample;
      summed += 1;
      heard += 1;

      if (summed === factor) {
        frame[hopStart + filled] = sum / factor;
        filled += 1;
        sum = 0;
        summed = 0;

        if (filled === HOP) {
          finishHop();
        }
      }
    }
  };
};
