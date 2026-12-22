import { midisOf } from "#/music/song/song.ts";
import type { Song } from "#/music/song/song.ts";

const MIDDLE_C = 60;

/** The note a new one continues from: the last one up to `index`. */
export const topNoteBefore = ({ events, tuning }: Song, index: number) =>
  events
    .slice(0, index + 1)
    .flatMap((event) => midisOf(tuning, event).slice(-1))
    .at(-1) ?? MIDDLE_C;
