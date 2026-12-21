import { frequencyOf } from "#/music/pitch.ts";

const RING = 5;
const LOUDNESS = 0.15;
const LOUDNESS_WINDOW = 0.3;
const PICK_POSITION = 6;

const LOWEST = 82;
const OCTAVES_OF_BRIGHTNESS = 500;

const mix = (from: number, to: number, share: number) =>
  from + (to - from) * Math.min(1, Math.max(0, share));

const repeatableNoiseAt = (index: number) => {
  const scattered = Math.sin((index + 1) * 12.9898) * 43_758.5453;

  return (scattered - Math.floor(scattered)) * 2 - 1;
};

const pickNoise = (length: number) => {
  const smooth = new Float32Array(length);

  for (const index of smooth.keys()) {
    const before = smooth[index - 1] ?? 0;

    smooth[index] = before + 0.45 * (repeatableNoiseAt(index) - before);
  }

  const pick = Math.round(length / PICK_POSITION);

  return smooth.map(
    (sample, index) => sample - (smooth[(index - pick + length) % length] ?? 0)
  );
};

const loudness = (samples: Float32Array) =>
  Math.sqrt(
    // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
    samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length
  );

/** A plucked string that rings freely, by the Karplus-Strong method. */
export const pluck = (midi: number, sampleRate: number) => {
  const frequency = frequencyOf(midi);
  const softness = mix(0.5, 0.1, (frequency - LOWEST) / OCTAVES_OF_BRIGHTNESS);
  const decay = mix(7, 3.5, frequency / 660);
  const loss = 10 ** (-3 / (frequency * decay));
  const period = sampleRate / frequency;
  const loop = Math.floor(period - softness - 0.2);
  const remainder = period - softness - loop;
  const tuning = (1 - remainder) / (1 + remainder);
  const string = new Float32Array(Math.floor(sampleRate * RING));

  string.set(pickNoise(loop));

  const echo = (index: number) =>
    index < loop
      ? 0
      : loss *
        ((1 - softness) * (string[index - loop] ?? 0) +
          softness * (string[index - loop - 1] ?? 0));

  for (const offset of string.subarray(loop).keys()) {
    const index = loop + offset;
    const before = offset === 0 ? 0 : (string[index - 1] ?? 0);

    string[index] = tuning * echo(index) + echo(index - 1) - tuning * before;
  }

  const gain =
    LOUDNESS / loudness(string.subarray(0, sampleRate * LOUDNESS_WINDOW));

  return string.map((sample) => sample * gain);
};
