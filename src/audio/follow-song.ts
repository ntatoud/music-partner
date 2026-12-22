import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import type { NoteTracking } from "#/audio/note-tracker.ts";
import type { Reading } from "#/audio/realtime/listener.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import type { Song } from "#/music/song/song.ts";

const SHORTEST_GAP_BETWEEN_STRUMS = 0.25;
const FAINTEST_STRUM = 0.003;
const STRUM_RATIO = 1.6;
const RINGING_DECAY = 0.97;

export interface HeardNote {
  /** The event that was expected. */
  readonly index: number;
  readonly midi: number;
  readonly result: "right" | "wrong";
}

/** A strum only says that strings sounded: the detection cannot tell which chord. */
export type Heard =
  | HeardNote
  | { readonly index: number; readonly result: "strummed" };

export interface Following {
  /** What this reading made certain, if anything. */
  readonly heard: Heard | undefined;
  /** The event to play now, or undefined once the song is over. */
  readonly index: number | undefined;
  /** How bright the sound has been lately. */
  readonly ringing: number;
  /** When the last event that moved the song on was struck. */
  readonly struckAt: number;
  readonly tracking: NoteTracking;
}

const playableFrom = (song: Song, index: number) => {
  const found = song.events.findIndex(
    (event, at) => at >= index && event.kind !== "rest"
  );

  return found === -1 ? undefined : found;
};

/** Pass the state you leave when you jump: a string still ringing is no new note. */
export const followFrom = (
  song: Song,
  index: number,
  before?: Following
): Following => ({
  heard: undefined,
  index: playableFrom(song, index),
  ringing: before?.ringing ?? 0,
  struckAt: Number.NEGATIVE_INFINITY,
  tracking: before?.tracking ?? SILENT,
});

const hear = (
  song: Song,
  { index, ringing, struckAt }: Following,
  tracking: NoteTracking,
  { brightness, time }: Reading
): Heard | undefined => {
  const event = index === undefined ? undefined : song.events[index];

  if (index === undefined || event === undefined || event.kind === "rest") {
    return undefined;
  }

  if (event.kind === "chord") {
    return brightness > Math.max(ringing, FAINTEST_STRUM) * STRUM_RATIO &&
      time - struckAt > SHORTEST_GAP_BETWEEN_STRUMS
      ? { index, result: "strummed" }
      : undefined;
  }

  const midi = tracking.started?.midi;

  return midi === undefined
    ? undefined
    : {
        index,
        midi,
        result:
          midi === midiAt(song.tuning, event.position) ? "right" : "wrong",
      };
};

/** Waits for each event of the song in turn, one reading after the other. */
export const followSong = (
  song: Song,
  before: Following,
  reading: Reading
): Following => {
  const tracking = trackNote(before.tracking, reading);
  const heard = hear(song, before, tracking, reading);
  const ringing = Math.max(reading.brightness, before.ringing * RINGING_DECAY);

  return heard === undefined || heard.result === "wrong"
    ? { ...before, heard, ringing, tracking }
    : {
        heard,
        index: playableFrom(song, heard.index + 1),
        ringing,
        struckAt: heard.result === "right" ? tracking.attackedAt : reading.time,
        tracking,
      };
};
