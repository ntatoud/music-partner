import type { QUALITIES } from "#/music/guitar/chords.ts";
import { chordOf, ROOTS } from "#/music/guitar/chords.ts";
import type { Tuning } from "#/music/guitar/tuning.ts";
import { midiOf } from "#/music/pitch.ts";
import {
  dotted,
  EIGHTH,
  HALF,
  QUARTER,
  SIXTEENTH,
  WHOLE,
} from "#/music/song/duration.ts";
import { nearestMidi, noteAt } from "#/music/song/edit.ts";
import { midisOf } from "#/music/song/song.ts";
import type { SongEvent } from "#/music/song/song.ts";
import { chord, rest } from "#/music/song/write.ts";

const NAMES = new Map([
  ["do", 0],
  ["re", 2],
  ["mi", 4],
  ["fa", 5],
  ["sol", 7],
  ["la", 9],
  ["si", 11],
]);

const SOUNDS_LIKE = new Map([
  ["d'eau", "do"],
  ["dos", "do"],
  ["ut", "do"],
  ["raie", "re"],
  ["res", "re"],
  ["rez", "re"],
  ["mie", "mi"],
  ["mis", "mi"],
  ["fat", "fa"],
  ["sole", "sol"],
  ["sols", "sol"],
  ["las", "la"],
  ["ci", "si"],
  ["scie", "si"],
  ["six", "si"],
]);

const LENGTHS = [
  { duration: SIXTEENTH, spelling: /double/u },
  { duration: EIGHTH, spelling: /croche/u },
  { duration: QUARTER, spelling: /noir/u },
  { duration: HALF, spelling: /blanc/u },
  { duration: WHOLE, spelling: /ronde/u },
];

const QUALITY_SPELLINGS = [
  { quality: "maj7", spelling: /^maj.*(?:7|sept)/u },
  { quality: "m7", spelling: /^m.*(?:7|sept)/u },
  { quality: "", spelling: /^maj/u },
  { quality: "m", spelling: /^m/u },
  { quality: "7", spelling: /^(?:7|sept)/u },
  { quality: "dim", spelling: /^dim/u },
  { quality: "sus2", spelling: /^sus\s*2/u },
  { quality: "sus4", spelling: /^sus\s*4/u },
] satisfies {
  quality: (typeof QUALITIES)[number];
  spelling: RegExp;
}[];

const OCTAVES = new Map([
  ["deux", 2],
  ["trois", 3],
  ["quatre", 4],
  ["cinq", 5],
]);

const NAME = "do|re|mi|fa|sol|la|si";
const SEVENTH = "(?:7|sept)(?:i?eme)?";
const END = "(?![a-z0-9])";

const LENGTH =
  "(?:double\\s*croche|croche|noire?|blanche?|ronde)s?(?:\\s*pointee?s?)?";

const PHRASE = new RegExp(
  [
    "(?<![a-z])(?:",
    `(?<name>${NAME})`,
    "(?:\\s*(?<accidental>#|diese|bemol|b(?=[^a-z]|m|sus|dim|$)))?",
    `(?:\\s*(?<quality>maj(?:eur)?\\s*${SEVENTH}|m(?:ineur)?\\s*${SEVENTH}|majeur|mineur|m|${SEVENTH}|sus\\s*[24]|dim(?:inue)?)${END})?`,
    `(?:\\s*(?:octave\\s*)?(?<octave>[2-5]|deux|trois|quatre|cinq)${END})?`,
    `|(?<rest>silence|soupir|pause)s?)?`,
    `(?:\\s*(?<length>${LENGTH}))?${END}`,
  ].join(""),
  "gu"
);

const GLUED = new RegExp(`(?<![a-z])(?:${NAME}){2,}(?![a-z])`, "gu");
const ACCENTS = /[\u0300-\u036F]/gu;
const WORD = /[a-z][a-z']*/gu;

const FILLERS = new Set(["et", "puis", "alors", "ensuite", "note", "notes"]);

const normalised = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replaceAll(ACCENTS, "")
    .replaceAll("♯", "#")
    .replaceAll("♭", "b")
    .replaceAll("’", "'")
    .replaceAll(WORD, (word) => SOUNDS_LIKE.get(word) ?? word)
    .replaceAll(GLUED, (word) =>
      word.replaceAll(new RegExp(NAME, "gu"), (name) => `${name} `)
    );

const shiftOf = (accidental: string | undefined) => {
  if (accidental === undefined) {
    return 0;
  }

  return accidental.startsWith("b") ? -1 : 1;
};

const durationOf = (length: string | undefined) => {
  const plain = LENGTHS.find(({ spelling }) =>
    spelling.test(length ?? "")
  )?.duration;

  return plain !== undefined && length?.includes("pointe") === true
    ? dotted(plain)
    : plain;
};

type Words = Partial<Record<string, string>>;

const eventOf = (
  tuning: Tuning,
  { accidental, name, octave, quality, rest: silence }: Words,
  duration: number,
  before: number
): SongEvent | undefined => {
  const natural = NAMES.get(name ?? "");

  if (natural === undefined) {
    return silence === undefined ? undefined : rest(duration);
  }

  const pitch = natural + shiftOf(accidental);
  const root = ROOTS.at(pitch % ROOTS.length);

  if (quality !== undefined && root !== undefined) {
    const kind =
      QUALITY_SPELLINGS.find(({ spelling }) => spelling.test(quality))
        ?.quality ?? "";

    return chord(duration, chordOf(root, kind));
  }

  const asked =
    octave === undefined
      ? undefined
      : noteAt(
          tuning,
          midiOf(pitch, OCTAVES.get(octave) ?? Number(octave)),
          duration
        );

  const near = nearestMidi(
    tuning,
    (pitch + ROOTS.length) % ROOTS.length,
    before
  );

  return (
    asked ?? (near === undefined ? undefined : noteAt(tuning, near, duration))
  );
};

/**
 * Reads notes said or typed in French, such as "do ré mi croche, la mineur".
 * A length holds until the next one. `midi` is the note before them: a note
 * said without its octave takes the nearest one.
 */
export const readWords = (text: string, tuning: Tuning, midi: number) => {
  const words = normalised(text);
  const phrases = [...words.matchAll(PHRASE)].map(({ groups = {} }) => groups);
  const lengths = phrases.map(({ length }) => durationOf(length));
  const events: SongEvent[] = [];

  for (const [at, phrase] of phrases.entries()) {
    const duration =
      lengths.slice(0, at + 1).findLast((length) => length !== undefined) ??
      QUARTER;

    const last = events.findLast(({ kind }) => kind !== "rest");

    const before =
      last === undefined ? midi : (midisOf(tuning, last).at(-1) ?? midi);

    const event = eventOf(tuning, phrase, duration, before);

    if (event !== undefined) {
      events.push(event);
    }
  }

  const unknown = (words.replaceAll(PHRASE, " ").match(WORD) ?? []).filter(
    (word) => !FILLERS.has(word)
  );

  return { events, unknown };
};
