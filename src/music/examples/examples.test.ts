import { describe, expect, it } from "vite-plus/test";

import { EXAMPLES } from "#/music/examples/examples.ts";
import { fourChords } from "#/music/examples/four-chords.ts";
import { odeToJoy } from "#/music/examples/ode-to-joy.ts";
import { romance } from "#/music/examples/romance.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import { noteName } from "#/music/pitch.ts";
import { measureDuration, measuresOf } from "#/music/song/song.ts";

const ODE_TO_JOY = [
  "Mi Mi Fa Sol Sol Fa Mi Ré Do Do Ré Mi Mi Ré Ré",
  "Mi Mi Fa Sol Sol Fa Mi Ré Do Do Ré Mi Ré Do Do",
  "Ré Ré Mi Do Ré Mi Fa Mi Do Ré Mi Fa Mi Ré Do Ré Sol",
  "Mi Mi Fa Sol Sol Fa Mi Ré Do Do Ré Mi Ré Do Do",
].join(" ");

const ROMANCE = [
  "Si Si Si Si La Sol Sol Fa♯ Mi Mi Sol Si",
  "Mi Mi Mi Mi Ré Do Do Si La La Si Do",
  "Si Do Si Ré♯ Do Si Si La Sol Sol Fa♯ Mi",
  "Fa♯ Fa♯ Fa♯ Fa♯ Sol Fa♯ Mi Mi Mi Mi",
].join(" ");

describe("example songs", () => {
  it.each([
    { names: ODE_TO_JOY, song: odeToJoy },
    { names: ROMANCE, song: romance },
  ])("places $song.title on the right frets", ({ names, song }) => {
    const placed = song.events.map((event) =>
      event.kind === "note"
        ? noteName(midiAt(song.tuning, event.position))
        : event.kind
    );

    expect(placed.join(" ")).toBe(names);
  });

  it("frets each chord with its own three notes", () => {
    const notes = Object.fromEntries(
      fourChords.events.flatMap((event) =>
        event.kind === "chord"
          ? [
              [
                event.name,
                new Set(
                  event.positions.map((position) =>
                    noteName(midiAt(fourChords.tuning, position))
                  )
                ),
              ],
            ]
          : []
      )
    );

    expect(notes).toStrictEqual({
      Am: new Set(["La", "Do", "Mi"]),
      C: new Set(["Do", "Mi", "Sol"]),
      F: new Set(["Fa", "La", "Do"]),
      G: new Set(["Sol", "Si", "Ré"]),
    });
  });

  it.each(EXAMPLES)("$title fills each measure exactly", (song) => {
    const lengths = Map.groupBy(
      song.events.map(({ duration }, index) => ({
        duration,
        measure: measuresOf(song)[index],
      })),
      ({ measure }) => measure
    );

    for (const events of lengths.values()) {
      const total = events
        .map(({ duration }) => duration)
        // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
        .reduce((sum, duration) => sum + duration, 0);

      expect(total).toBe(measureDuration(song.signature));
    }
  });
});
