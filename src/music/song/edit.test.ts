import { describe, expect, it } from "vite-plus/test";

import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { QUARTER } from "#/music/song/duration.ts";
import { nearestMidi, shifted } from "#/music/song/edit.ts";
import type { Note } from "#/music/song/song.ts";

const DO = 0;
const MI = 4;
const SI = 11;
const E2 = 40;
const C4 = 60;
const B5 = 83;

const note = (string: 1 | 2 | 3 | 6, fret: number): Note => ({
  duration: QUARTER,
  kind: "note",
  position: { fret, string },
});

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

describe("note made higher or lower", () => {
  it.each([
    { by: 1, from: note(2, 1), name: "stays on its string", to: note(2, 2) },
    {
      by: -2,
      from: note(2, 1),
      name: "goes under the nut to the next string",
      to: note(3, 3),
    },
    {
      by: 1,
      from: note(2, 19),
      name: "goes past the last fret to another string",
      to: note(1, 15),
    },
    {
      by: -1,
      from: note(6, 0),
      name: "stops at the lowest note",
      to: undefined,
    },
    {
      by: 1,
      from: note(1, 19),
      name: "stops at the highest note",
      to: undefined,
    },
  ])("$name", ({ by, from, to }) => {
    expect(shifted(STANDARD_TUNING, from, by)).toStrictEqual(to);
  });
});
