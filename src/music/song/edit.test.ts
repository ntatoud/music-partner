import { describe, expect, it } from "vite-plus/test";

import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { nearestMidi } from "#/music/song/edit.ts";

const DO = 0;
const MI = 4;
const SI = 11;
const E2 = 40;
const C4 = 60;
const B5 = 83;

describe("octave of a note added to a melody", () => {
  it.each([
    {
      before: C4,
      expected: 59,
      name: "goes down to the Si below Do",
      pitch: SI,
    },
    { before: 59, expected: C4, name: "goes up to the Do above Si", pitch: DO },
    {
      before: E2,
      expected: 48,
      name: "never goes under the low string",
      pitch: DO,
    },
    {
      before: B5,
      expected: 76,
      name: "never goes past the last fret",
      pitch: MI,
    },
  ])("$name", ({ before, expected, pitch }) => {
    expect(nearestMidi(STANDARD_TUNING, pitch, before)).toBe(expected);
  });
});
