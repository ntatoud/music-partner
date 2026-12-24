import type { Heard } from "#/audio/follow-song.ts";
import { positionText } from "#/modules/guitar/labels.ts";
import { eventName } from "#/modules/practice/labels.ts";
import type { Activity } from "#/modules/practice/use-practice.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import { noteName } from "#/music/pitch.ts";
import { positionsOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

const OCTAVE = 12;

const GAPS = [
  "",
  "un demi-ton",
  "un ton",
  "un ton et demi",
  "deux tons",
] as const;

export interface Told {
  /** The advice where there is room, and the same in two words. */
  readonly long?: string;
  readonly name: string;
  readonly short?: string;
  readonly sign: "none" | "right" | "wrong";
}

const WAITING: Record<Activity, string> = {
  finished: "Terminé",
  idle: "Prêt",
  listening: "Écoute",
  opening: "Un instant…",
  playing: "À toi",
  refused: "",
};

const adviceFor = (heard: number, wanted: number) => {
  const high = heard > wanted;
  const gap = Math.abs(heard - wanted);

  if (gap % OCTAVE === 0) {
    return `, mais une octave trop ${high ? "haut" : "bas"}`;
  }

  return `. Joue ${GAPS[gap] ?? "bien"} plus ${high ? "bas" : "haut"}.`;
};

/** What the screen says of the last sound, or of what it waits for. */
export const tell = (
  song: Song,
  activity: Activity,
  heard: Heard | undefined
): Told => {
  if (heard === undefined || activity === "finished") {
    return { name: WAITING[activity], sign: "none" };
  }

  if (heard.result === "strummed") {
    return { name: "Accord entendu", sign: "none" };
  }

  const name = noteName(heard.midi);
  const event = song.events[heard.index];

  if (heard.result === "right" || event?.kind !== "note") {
    return { name, sign: "right" };
  }

  const wanted = midiAt(song.tuning, event.position);

  return {
    long: adviceFor(heard.midi, wanted),
    name,
    short: heard.midi > wanted ? "trop aigu" : "trop grave",
    sign: "wrong",
  };
};

/** String, fret and finger, in words. A chord says which strings to strum. */
export const whereTo = (event: SongEvent): readonly string[] => {
  const positions = positionsOf(event);
  const [only] = positions;

  if (only === undefined) {
    return [];
  }

  if (event.kind === "note") {
    return positionText(only).split(" · ");
  }

  const strings = positions.map(({ string }) => string);
  const fingers = new Set(positions.flatMap(({ finger }) => finger ?? []));

  return [
    `Cordes ${Math.max(...strings)} à ${Math.min(...strings)}`,
    `${fingers.size} doigts`,
  ];
};

export const nameAt = (song: Song, event: SongEvent | undefined) =>
  event === undefined ? "" : eventName(song, event);
