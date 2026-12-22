import { describe, expect, it } from "vite-plus/test";

import { readMidi } from "#/music/midi/read-midi.ts";

const ascii = (text: string) => [...new TextEncoder().encode(text)];

const NESTING = 3;

const HEADER = [ascii("MThd"), 0, 0, 0, 6, 0, 1, 0, 2, 0, 96];

const TEMPO_TRACK = [
  [ascii("MTrk"), 0, 0, 0, 19],
  [0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20],
  [0, 0xff, 0x58, 4, 3, 2, 24, 8],
  [0, 0xff, 0x2f, 0],
];

const GUITAR = [
  [0, 0xff, 0x03, 6, ascii("Guitar")],
  [0, 0xc0, 24],
  [0, 0x90, 64, 100],
  [96, 64, 0],
  [0, 0xf0, 2, 1, 0xf7],
  [0, 0x90, 65, 100],
  [0x81, 0x40, 0x80, 65, 0],
  [0, 0x99, 35, 100],
  [96, 0x89, 35, 0],
  [0, 0xff, 0x2f, 0],
].flat(NESTING);

const FILE = new Uint8Array(
  [HEADER, TEMPO_TRACK, ascii("MTrk"), 0, 0, 0, GUITAR.length, GUITAR].flat(
    NESTING
  )
);

describe("MIDI file, written byte by byte from its specification", () => {
  it("gives the notes, the tempo and the measure, without the drums", () => {
    expect(readMidi(FILE)).toStrictEqual({
      parts: [
        {
          id: "1-0",
          name: "Guitar",
          notes: [
            { end: 96, midi: 64, start: 0 },
            { end: 288, midi: 65, start: 96 },
          ],
        },
      ],
      signature: { beats: 3, unit: 4 },
      tempo: 120,
      ticksPerQuarter: 96,
    });
  });

  it("refuses a file of another kind", () => {
    expect(
      readMidi(new TextEncoder().encode("RIFF, not MIDI"))
    ).toBeUndefined();
    expect(readMidi(new Uint8Array())).toBeUndefined();
    expect(readMidi(new Uint8Array(1_000_000))).toBeUndefined();
  });

  it("keeps what a file cut short still says", () => {
    expect(readMidi(FILE.subarray(0, -20))?.parts).toStrictEqual([
      { id: "1-0", name: "Guitar", notes: [{ end: 96, midi: 64, start: 0 }] },
    ]);
  });
});
