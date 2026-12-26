import { describe, expect, it } from "vite-plus/test";

import {
  chordOf,
  EASY_CHORDS,
  QUALITIES,
  ROOTS,
} from "#/music/guitar/chords.ts";
import { midiAt, STANDARD_TUNING } from "#/music/guitar/tuning.ts";

const SEMITONES_FROM_ROOT = {
  "": [0, 4, 7],
  "7": [0, 4, 7, 10],
  dim: [0, 3, 6],
  m: [0, 3, 7],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
};

const FIFTH = 7;

const ALL = QUALITIES.flatMap((quality) =>
  ROOTS.map((root, pitch) => ({
    fingering: chordOf(root, quality),
    pitch,
    quality,
  }))
);

describe("chord dictionary", () => {
  it.each(ALL)(
    "frets $fingering.name with its own notes, the root lowest",
    ({ fingering, pitch, quality }) => {
      const midis = fingering.positions.map((position) =>
        midiAt(STANDARD_TUNING, position)
      );

      const heard = new Set(midis.map((midi) => (midi - pitch) % 12));
      const wanted = SEMITONES_FROM_ROOT[quality];
      const missing = wanted.filter((semitones) => !heard.has(semitones));

      expect(Math.min(...midis) % 12).toBe(pitch);
      expect(wanted).toStrictEqual(expect.arrayContaining([...heard]));
      expect([[], [FIFTH]]).toContainEqual(missing);
    }
  );

  it.each(ALL)(
    "gives $fingering.name fingers a hand has",
    ({ fingering: { positions } }) => {
      const fretted = positions.filter(({ fret }) => fret > 0);
      const frets = fretted.map(({ fret }) => fret);

      const fretsOfFingers = Map.groupBy(fretted, ({ finger }) => finger);

      expect(fretsOfFingers.has(undefined)).toBeFalsy();
      expect(Math.max(...frets) - Math.min(...frets)).toBeLessThanOrEqual(3);

      for (const held of fretsOfFingers.values()) {
        expect(new Set(held.map(({ fret }) => fret)).size).toBe(1);
      }
    }
  );

  it.each(
    ALL.filter(({ fingering: { name } }) =>
      EASY_CHORDS.some((easy) => easy === name)
    )
  )(
    "keeps $fingering.name easy: open strings, and a string for each finger",
    ({ fingering: { positions } }) => {
      const fretted = positions.filter(({ fret }) => fret > 0);
      const fingers = new Set(fretted.map(({ finger }) => finger));

      expect(fretted.length).toBeLessThan(positions.length);
      expect(fingers.size).toBe(fretted.length);
      expect(fretted.length).toBeLessThanOrEqual(3);
      expect(Math.max(...fretted.map(({ fret }) => fret))).toBeLessThan(4);
    }
  );

  it.each([
    { frets: "022000", quality: "m", root: "E" },
    { frets: "022100", quality: "", root: "E" },
    { frets: "x02210", quality: "m", root: "A" },
    { frets: "x02220", quality: "", root: "A" },
    { frets: "xx0231", quality: "m", root: "D" },
    { frets: "x32010", quality: "", root: "C" },
    { frets: "320003", quality: "", root: "G" },
    { frets: "x24432", quality: "m", root: "B" },
    { frets: "xx0232", quality: "", root: "D" },
    { frets: "244322", quality: "", root: "F#" },
    { frets: "x21202", quality: "7", root: "B" },
  ] as const)("frets $root$quality as $frets", ({ frets, quality, root }) => {
    const { positions } = chordOf(root, quality);

    const written = [6, 5, 4, 3, 2, 1].map(
      (string) =>
        positions.find((position) => position.string === string)?.fret ?? "x"
    );

    expect(written.join("")).toBe(frets);
  });
});
