import { fourChords } from "#/music/examples/four-chords.ts";
import { odeToJoy } from "#/music/examples/ode-to-joy.ts";
import { romance } from "#/music/examples/romance.ts";
import type { Song } from "#/music/song/song.ts";

export const EXAMPLES: readonly Song[] = [odeToJoy, romance, fourChords];
