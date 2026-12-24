import type { Reading } from "#/audio/realtime/listener.ts";
import { midiFromFrequency } from "#/music/pitch.ts";

const SILENCE = 0.005;
const ATTACK_RATIO = 2;
const STEADY_READINGS = 8;
const LONGEST_HOLE = 0.05;

const DECAY_ACROSS_LOWEST_PERIOD = 0.85;

export interface HeardNote {
  midi: number;
  /** Seconds from the attack of the note to its recognition. */
  delay: number;
}

export interface NoteTracking {
  readonly attackedAt: number;
  readonly candidate: number | undefined;
  readonly current: number | undefined;
  readonly envelope: number;
  /** When the last sound came, however faint. */
  readonly soundAt: number;
  /** The note this reading made certain, if any. */
  readonly started: HeardNote | undefined;
  readonly steadyReadings: number;
}

export const SILENT: NoteTracking = {
  attackedAt: 0,
  candidate: undefined,
  current: undefined,
  envelope: 0,
  soundAt: 0,
  started: undefined,
  steadyReadings: 0,
};

/** Follows the notes played, one reading after the other. */
export const trackNote = (
  before: NoteTracking,
  { frequency, level, time }: Reading
): NoteTracking => {
  const attacked = level > Math.max(before.envelope, SILENCE) * ATTACK_RATIO;

  // WARNING: a microphone is never at zero: the browser ran out of sound. Let the envelope fall and a string that rings on seems struck again.
  const hole = level === 0 && time - before.soundAt < LONGEST_HOLE;

  const envelope = hole
    ? before.envelope
    : Math.max(level, before.envelope * DECAY_ACROSS_LOWEST_PERIOD);

  const silent = envelope < SILENCE;
  const fresh = attacked || silent;
  const attackedAt = attacked ? time : before.attackedAt;
  const current = fresh ? undefined : before.current;

  const candidate = frequency === 0 ? undefined : midiFromFrequency(frequency);

  const steadyReadings =
    !fresh && candidate === before.candidate ? before.steadyReadings + 1 : 1;

  const started =
    candidate !== undefined &&
    candidate !== current &&
    steadyReadings >= STEADY_READINGS &&
    !silent
      ? { delay: time - attackedAt, midi: candidate }
      : undefined;

  return {
    attackedAt,
    candidate,
    current: started?.midi ?? current,
    envelope,
    soundAt: level === 0 ? before.soundAt : time,
    started,
    steadyReadings,
  };
};
