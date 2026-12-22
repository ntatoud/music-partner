export const SLOWEST_TEMPO = 40;
export const FASTEST_TEMPO = 208;

/** The nearest tempo the app can play. */
export const playableTempo = (tempo: number) =>
  Math.min(FASTEST_TEMPO, Math.max(SLOWEST_TEMPO, tempo));
