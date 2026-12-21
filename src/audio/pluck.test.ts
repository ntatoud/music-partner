import { describe, expect, it } from "vite-plus/test";

import { pluck } from "#/audio/pluck.ts";
import { listenTo } from "#/audio/testing/listen-to.ts";

const RATE = 48_000;
const LOW_E = 40;
const HIGH_E_FRET_12 = 76;

const NECK = Array.from(
  { length: HIGH_E_FRET_12 - LOW_E + 1 },
  (_, fret) => LOW_E + fret
);

describe("plucked string", () => {
  it.each(NECK)("sounds MIDI note %i, as the app hears it", (midi) => {
    const heard = listenTo(pluck(midi, RATE).subarray(0, RATE / 2), RATE);

    expect(heard.map((note) => note.midi)).toStrictEqual([midi]);
  });
});
