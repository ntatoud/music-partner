import type { HeardNote } from "#/audio/follow-song.ts";
import { chordName } from "#/modules/guitar/labels.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import { noteName } from "#/music/pitch.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

export const eventName = (song: Song, event: SongEvent) => {
  if (event.kind === "rest") {
    return "Silence";
  }

  return event.kind === "note"
    ? noteName(midiAt(song.tuning, event.position))
    : chordName(event.name);
};

/** The note heard, with what to change when only the octave is wrong. */
export const heardName = (song: Song, { index, midi }: HeardNote) => {
  const name = noteName(midi);
  const event = song.events[index];

  if (event?.kind !== "note" || eventName(song, event) !== name) {
    return name;
  }

  const wanted = midiAt(song.tuning, event.position);

  if (midi === wanted) {
    return name;
  }

  return midi > wanted ? `${name} trop aigu` : `${name} trop grave`;
};
