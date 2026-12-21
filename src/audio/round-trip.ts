import type { Reading } from "#/audio/realtime/listener.ts";

export const BEEP_GAP = 0.6;
const NOISE_RATIO = 4;
const FAINTEST_BEEP = 0.004;

const roundTrips = (beeps: readonly number[], readings: readonly Reading[]) =>
  beeps.flatMap((beep) => {
    const before = readings.filter(
      ({ time }) => time > beep - BEEP_GAP / 2 && time <= beep
    );

    const noise = Math.max(0, ...before.map(({ level }) => level));

    const heard = readings.find(
      ({ level, time }) =>
        time > beep &&
        time < beep + BEEP_GAP / 2 &&
        level > Math.max(noise * NOISE_RATIO, FAINTEST_BEEP)
    );

    return heard === undefined ? [] : [heard.time - beep];
  });

const median = (values: readonly number[]) =>
  values.toSorted((left, right) => left - right)[Math.floor(values.length / 2)];

/**
 * Seconds from a beep leaving the app to the microphone hearing it, or
 * undefined when most beeps went unheard. Beeps are `BEEP_GAP` apart.
 */
export const medianRoundTrip = (
  beeps: readonly number[],
  readings: readonly Reading[]
) => {
  const heard = roundTrips(beeps, readings);

  return heard.length > beeps.length / 2 ? median(heard) : undefined;
};
