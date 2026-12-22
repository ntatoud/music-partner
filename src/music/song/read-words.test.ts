import { describe, expect, it } from "vite-plus/test";

import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { noteName, octave } from "#/music/pitch.ts";
import { readWords } from "#/music/song/read-words.ts";
import { midisOf } from "#/music/song/song.ts";

const C4 = 60;

const LENGTH_NAMES = new Map([
  [6, "double"],
  [12, "croche"],
  [18, "croche."],
  [24, ""],
  [36, "noire."],
  [48, "blanche"],
  [96, "ronde"],
]);

const read = (text: string) => {
  const { events, unknown } = readWords(text, STANDARD_TUNING, C4);

  const spelled = events.map((event) => {
    const midi = midisOf(STANDARD_TUNING, event).at(-1) ?? 0;

    const names = {
      chord: event.kind === "chord" ? event.name : "",
      note: `${noteName(midi)}${octave(midi)}`,
      rest: "–",
    };

    return `${names[event.kind]} ${LENGTH_NAMES.get(event.duration)}`.trim();
  });

  return { spelled: spelled.join(", "), unknown };
};

describe("notes said in French", () => {
  it.each([
    { said: "Do Ré Mi", spelled: "Do4, Ré4, Mi4" },
    {
      said: "do, ré, mi, fa, sol, la, si, do",
      spelled: "Do4, Ré4, Mi4, Fa4, Sol4, La4, Si4, Do5",
    },
    { said: "Dorémi fasol", spelled: "Do4, Ré4, Mi4, Fa4, Sol4" },
    { said: "dos raie mie sole scie", spelled: "Do4, Ré4, Mi4, Sol4, Si4" },
    {
      said: "mi fa dièse, si bémol, do# Mib",
      spelled: "Mi4, Fa♯4, La♯4, Do♯5, Ré♯5",
    },
    { said: "mi 2 mi octave 5 do quatre", spelled: "Mi2, Mi5, Do4" },
    {
      said: "do croche ré mi noire pointée fa",
      spelled: "Do4 croche, Ré4 croche, Mi4 noire., Fa4 noire.",
    },
    {
      said: "double croche do ré blanche silence ronde",
      spelled: "Do4 double, Ré4 blanche, – ronde",
    },
    {
      said: "la mineur, Sol 7, do majeur, fa dièse mineur 7",
      spelled: "Am, G7, C, F#m7",
    },
    {
      said: "Lam Do7 Sibmaj7 Résus4 si diminué",
      spelled: "Am, C7, A#maj7, Dsus4, Bdim",
    },
  ])("reads “$said”", ({ said, spelled }) => {
    expect(read(said)).toStrictEqual({ spelled, unknown: [] });
  });

  it("reports the words it does not know, and makes no note of them", () => {
    expect(read("do puis domino et ré bonjour")).toStrictEqual({
      spelled: "Do4, Ré4",
      unknown: ["domino", "bonjour"],
    });
  });
});
