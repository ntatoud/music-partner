import type { Reading } from "#/audio/listener.ts";
import { midiFromFrequency } from "#/music/pitch.ts";

const SILENCE = 0.005;
const ATTACK_RATIO = 2;
const STEADY_READINGS = 8;

const DECAY_ACROSS_LOWEST_PERIOD = 0.85;

export interface HeardNote {
  midi: number;
  /** Seconds from the attack of the note to its recognition. */
  delay: number;
}

/** Turns readings into notes: each call answers the note that just started. */
export const createNoteTracker = () => {
  let envelope = 0;
  let attackedAt = 0;
  let candidate = 0;
  let steady = 0;
  let current = 0;

  return ({ frequency, level, time }: Reading): HeardNote | undefined => {
    const attacked = level > Math.max(envelope, SILENCE) * ATTACK_RATIO;

    envelope = Math.max(level, envelope * DECAY_ACROSS_LOWEST_PERIOD);

    if (attacked) {
      attackedAt = time;
    }

    if (attacked || envelope < SILENCE) {
      current = 0;
      steady = 0;
    }

    const midi = frequency === 0 ? 0 : midiFromFrequency(frequency);

    steady = midi === candidate ? steady + 1 : 1;
    candidate = midi;

    if (
      midi === 0 ||
      midi === current ||
      steady < STEADY_READINGS ||
      envelope < SILENCE
    ) {
      return undefined;
    }

    current = midi;

    return { delay: time - attackedAt, midi };
  };
};
