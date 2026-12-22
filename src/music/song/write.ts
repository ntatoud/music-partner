import type { Fingering } from "#/music/guitar/chords.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import type { Chord, Note, Rest, SongEvent } from "#/music/song/song.ts";

/** The events of one measure: a song is written as a list of them. */
export type Measure = readonly SongEvent[];

/** Notes played one after the other, each with the same duration. */
export const notes = (duration: number, ...positions: Position[]): Note[] =>
  positions.map((position) => ({ duration, kind: "note", position }));

export const chord = (duration: number, fingering: Fingering): Chord => ({
  ...fingering,
  duration,
  kind: "chord",
});

export const rest = (duration: number): Rest => ({ duration, kind: "rest" });
