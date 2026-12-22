import { describe, expect, it } from "vite-plus/test";

import { pluck } from "#/audio/pluck.ts";
import { listenTo } from "#/audio/testing/listen-to.ts";

const RATES = [44_100, 48_000];
const LOW_E = 40;
const HIGH_E_FRET_19 = 83;

const NECK = Array.from(
  { length: HIGH_E_FRET_19 - LOW_E + 1 },
  (_, fret) => LOW_E + fret
);

describe("plucked string", () => {
  it.each(RATES.flatMap((rate) => NECK.map((midi) => ({ midi, rate }))))(
    "sounds MIDI note $midi at $rate Hz, as the app hears it",
    ({ midi, rate }) => {
      const heard = listenTo(pluck(midi, rate).subarray(0, rate / 2), rate);

      expect(heard.map((note) => note.midi)).toStrictEqual([midi]);
    }
  );
});
