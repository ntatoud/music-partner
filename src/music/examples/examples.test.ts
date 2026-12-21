import { describe, expect, it } from "vite-plus/test";

import { EXAMPLES } from "#/music/examples/examples.ts";
import { fourChords } from "#/music/examples/four-chords.ts";
import { odeToJoy } from "#/music/examples/ode-to-joy.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import { noteName } from "#/music/pitch.ts";
import { measureDuration } from "#/music/song/song.ts";

const ODE_TO_JOY = [
  "Mi Mi Fa Sol Sol Fa Mi Ré Do Do Ré Mi Mi Ré Ré",
  "Mi Mi Fa Sol Sol Fa Mi Ré Do Do Ré Mi Ré Do Do",
  "Ré Ré Mi Do Ré Mi Fa Mi Do Ré Mi Fa Mi Ré Do Ré Sol",
  "Mi Mi Fa Sol Sol Fa Mi Ré Do Do Ré Mi Ré Do Do",
].join(" ");

describe("example songs", () => {
  it("places the Ode to Joy on the right frets", () => {
    const names = odeToJoy.events.map((event) =>
      event.kind === "note"
        ? noteName(midiAt(odeToJoy.tuning, event.position))
        : event.kind
    );

    expect(names.join(" ")).toBe(ODE_TO_JOY);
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

  it.each(EXAMPLES)("$title fills whole measures", ({ events, signature }) => {
    const total = events
      .map(({ duration }) => duration)
      // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
      .reduce((sum, duration) => sum + duration, 0);

    expect(total % measureDuration(signature)).toBe(0);
  });
});
