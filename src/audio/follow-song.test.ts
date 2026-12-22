import { describe, expect, it } from "vite-plus/test";

import { followFrom, followSong } from "#/audio/follow-song.ts";
import type { Heard } from "#/audio/follow-song.ts";
import { readingsOf } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";
import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { StringNumber } from "#/music/guitar/tuning.ts";
import { QUARTER } from "#/music/song/duration.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

const STRUM_DELAY = 0.015;

const songOf = (...events: SongEvent[]): Song => ({
  events,
  id: "test",
  signature: { beats: 4, unit: 4 },
  tempo: 100,
  title: "Test",
  tuning: STANDARD_TUNING,
});

const open = (string: StringNumber): SongEvent => ({
  duration: QUARTER,
  kind: "note",
  position: { fret: 0, string },
});

const rest: SongEvent = { duration: QUARTER, kind: "rest" };

const openStrings: SongEvent = {
  duration: QUARTER,
  kind: "chord",
  name: "Em",
  positions: ([6, 5, 4, 3, 2, 1] as const).map((string) => ({
    fret: 0,
    string,
  })),
};

const follow = (song: Song, samples: Float32Array) => {
  const heard: Heard[] = [];

  // oxlint-disable-next-line unicorn/no-array-reduce -- each reading needs the state the last one left
  const last = readingsOf(samples, RATE).reduce(
    (before, reading) => {
      const after = followSong(song, before, reading);

      if (after.heard !== undefined) {
        heard.push(after.heard);
      }

      return after;
    },
    followFrom(song, 0)
  );

  return { heard, index: last.index };
};

const strumOpenStrings = (count: number, gap: number) => {
  const recording = readRecording();
  const mix = new Float32Array(RATE * (count * gap + 1));

  for (const strum of Array.from({ length: count }).keys()) {
    for (const string of [0, 1, 2, 3, 4, 5]) {
      const start = Math.round(
        (strum * gap + 0.1 + string * STRUM_DELAY) * RATE
      );

      const note = recording.subarray(string * RATE, (string + 0.85) * RATE);

      for (const [index, sample] of note.entries()) {
        const at = start + index;

        mix[at] = (mix[at] ?? 0) + sample / 3;
      }
    }
  }

  return mix;
};

describe("following a song played on a real guitar", () => {
  it("waits for each note, reports the wrong ones and skips the rests", () => {
    const song = songOf(open(6), open(3), rest, open(1));

    expect(follow(song, readRecording().subarray(0, 6 * RATE))).toStrictEqual({
      heard: [
        { index: 0, midi: 40, result: "right" },
        { index: 1, midi: 45, result: "wrong" },
        { index: 1, midi: 50, result: "wrong" },
        { index: 1, midi: 55, result: "right" },
        { index: 3, midi: 59, result: "wrong" },
        { index: 3, midi: 64, result: "right" },
      ],
      index: undefined,
    });
  });

  it.each([
    { gap: 1, played: "slowly" },
    { gap: 0.4, played: "faster, over the strings still ringing" },
  ])("moves on by one chord at each strum, played $played", ({ gap }) => {
    const song = songOf(...Array.from({ length: 8 }, () => openStrings));

    expect(follow(song, strumOpenStrings(4, gap))).toStrictEqual({
      heard: [0, 1, 2, 3].map((index) => ({ index, result: "strummed" })),
      index: 4,
    });
  });
});
