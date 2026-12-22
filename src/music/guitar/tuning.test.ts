import { describe, expect, it } from "vite-plus/test";

import { placesOf, STANDARD_TUNING } from "#/music/guitar/tuning.ts";

const E4 = 64;

describe("places of a note", () => {
  it("finds each string that has the note, the lowest fret first", () => {
    expect(placesOf(STANDARD_TUNING, E4, 12)).toStrictEqual([
      { fret: 0, string: 1 },
      { fret: 5, string: 2 },
      { fret: 9, string: 3 },
    ]);
  });
});
