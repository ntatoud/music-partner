import { describe, expect, it } from "vite-plus/test";

import { midiAt, STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { writePart } from "#/music/midi/write-part.ts";
import type { SongEvent } from "#/music/song/song.ts";

const TICKS = 480;

const spelled = (event: SongEvent) => {
  const names = {
    chord: event.kind === "chord" ? event.name : "",
    note: event.kind === "note" ? midiAt(STANDARD_TUNING, event.position) : "",
    rest: "rest",
  };

  return [names[event.kind], event.duration];
};

const write = (
  notes: readonly (readonly [midi: number, start: number, length: number])[]
) => {
  const part = {
    id: "",
    name: "",
    notes: notes.map(([midi, start, length]) => ({
      end: (start + length) * TICKS,
      midi,
      start: start * TICKS,
    })),
  };

  return writePart(
    {
      parts: [part],
      signature: { beats: 4, unit: 4 },
      tempo: 100,
      ticksPerQuarter: TICKS,
    },
    part,
    STANDARD_TUNING
  ).map((event) => spelled(event));
};

describe("part of a MIDI file written for the guitar", () => {
  it("snaps notes played by hand to their length", () => {
    expect(
      write([
        [64, 0.02, 0.9],
        [65, 0.98, 0.45],
        [67, 1.51, 0.4],
        [69, 2.01, 1.9],
      ])
    ).toStrictEqual([
      [64, 24],
      [65, 12],
      [67, 12],
      [69, 48],
    ]);
  });

  it("keeps triplets", () => {
    expect(
      write([
        [64, 0, 1 / 3],
        [65, 1 / 3, 1 / 3],
        [67, 2 / 3, 1 / 3],
        [69, 1, 1],
      ])
    ).toStrictEqual([
      [64, 8],
      [65, 8],
      [67, 8],
      [69, 24],
    ]);
  });

  it("writes the silences, but not the empty measures at the start", () => {
    expect(
      write([
        [64, 9, 1],
        [65, 12, 1],
        [65, 18, 1],
      ])
    ).toStrictEqual([
      ["rest", 24],
      [64, 24],
      ["rest", 48],
      [65, 24],
      ["rest", 96],
      ["rest", 24],
      [65, 24],
    ]);
  });

  it("names the chords, and keeps the top note of the others", () => {
    expect(
      write([
        [57, 0, 1],
        [60, 0.01, 1],
        [64, 0.02, 1],
        [48, 1, 1],
        [50, 1, 1],
        [55, 1, 1],
        [52, 2, 1],
        [72, 2, 1],
      ])
    ).toStrictEqual([
      ["Am", 24],
      ["Csus2", 24],
      [72, 24],
    ]);
  });

  it("moves a bass part up to the neck, all by the same octaves", () => {
    expect(
      write([
        [28, 0, 1],
        [31, 1, 1],
        [40, 2, 1],
      ])
    ).toStrictEqual([
      [40, 24],
      [43, 24],
      [52, 24],
    ]);
  });
});
