const LOWEST_FREQUENCY = 70;
const WINDOW_SECONDS = 0.03;
const SHORTEST_LAG = 6;
const CLEAR = 0.15;

const longestLag = (rate: number) => Math.ceil(rate / LOWEST_FREQUENCY);

const windowLength = (rate: number) => Math.round(rate * WINDOW_SECONDS);

/** How many samples `detectPitch` reads at this rate. */
export const frameLength = (rate: number) =>
  windowLength(rate) + longestLag(rate) + 1;

const refine = (before: number, at: number, after: number) => {
  const curve = before - 2 * at + after;

  return curve === 0 ? 0 : (before - after) / 2 / curve;
};

/**
 * The frequency of a frame in hertz, or 0 when none is clear (YIN algorithm).
 * `scratch` holds as many samples as the frame, so that no call allocates.
 */
export const detectPitch = (
  frame: Float32Array,
  rate: number,
  scratch: Float32Array
) => {
  const length = windowLength(rate);
  const lags = longestLag(rate);
  let total = 0;

  for (let lag = 1; lag <= lags; lag += 1) {
    let difference = 0;

    for (let index = 0; index < length; index += 1) {
      difference += ((frame[index] ?? 0) - (frame[index + lag] ?? 0)) ** 2;
    }

    total += difference;
    scratch[lag] = total === 0 ? 1 : (difference * lag) / total;
  }

  const at = (lag: number) => scratch[lag] ?? 1;

  for (let lag = SHORTEST_LAG; lag < lags; lag += 1) {
    if (at(lag) < CLEAR && at(lag) <= at(lag + 1)) {
      return rate / (lag + refine(at(lag - 1), at(lag), at(lag + 1)));
    }
  }

  return 0;
};
