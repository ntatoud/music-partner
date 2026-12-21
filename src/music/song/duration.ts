/** Durations are whole numbers of ticks: a third of a beat has no exact decimal. */
export const WHOLE = 96;
export const HALF = 48;
export const QUARTER = 24;
export const EIGHTH = 12;
export const SIXTEENTH = 6;

export const dotted = (duration: number) => (duration * 3) / 2;

/** One of three notes played in the time of two. */
export const triplet = (duration: number) => (duration * 2) / 3;

/** The tempo counts quarter notes per minute. */
export const secondsOf = (duration: number, tempo: number) =>
  ((duration / QUARTER) * 60) / tempo;
