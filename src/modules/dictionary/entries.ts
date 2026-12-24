import { chordName } from "#/modules/guitar/labels.ts";
import { chordOf, EASY_CHORDS, ROOTS } from "#/music/guitar/chords.ts";
import type { Quality } from "#/music/guitar/chords.ts";
import {
  LAST_FRET,
  midiAt,
  placesOf,
  STANDARD_TUNING,
} from "#/music/guitar/tuning.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import { noteName, octave } from "#/music/pitch.ts";
import { WHOLE } from "#/music/song/duration.ts";
import type { SongEvent } from "#/music/song/song.ts";
import { chord } from "#/music/song/write.ts";

export interface Entry {
  /** What the address of the page calls it, such as "fa-diese-m7". */
  readonly address: string;
  /** Other places on the neck that sound the same. */
  readonly elsewhere: readonly Position[];
  readonly event: SongEvent;
  readonly name: string;
}

export interface EntryGroup {
  readonly entries: readonly Entry[];
  readonly title: string;
}

export interface EntryFamily {
  readonly groups: readonly EntryGroup[];
  readonly title: string;
}

// WARNING: plain letters only, as a message app may cut a link at a "♯".
const addressOf = (root: string, rest: string) =>
  [root.replace("♯", "-diese").replace("é", "e").toLowerCase(), rest]
    .filter(Boolean)
    .join("-");

const LOWEST = midiAt(STANDARD_TUNING, { fret: 0, string: 6 });
const HIGHEST = midiAt(STANDARD_TUNING, { fret: LAST_FRET, string: 1 });

const MIDIS = Array.from(
  { length: HIGHEST - LOWEST + 1 },
  (_, index) => LOWEST + index
);

const noteEntries = (midi: number): Entry[] => {
  const [position, ...elsewhere] = placesOf(STANDARD_TUNING, midi, LAST_FRET);

  return position === undefined
    ? []
    : [
        {
          address: addressOf(noteName(midi), String(octave(midi))),
          elsewhere,
          event: { duration: WHOLE, kind: "note", position },
          name: `${noteName(midi)}${octave(midi)}`,
        },
      ];
};

/** Every note of the neck from low to high. */
export const NOTES: readonly EntryFamily[] = [
  {
    groups: Array.from(Map.groupBy(MIDIS, octave), ([number, midis]) => ({
      entries: midis.flatMap((midi) => noteEntries(midi)),
      title: `Octave ${number}`,
    })),
    title: "Notes",
  },
];

const chordGroup = (title: string, quality: Quality): EntryGroup => ({
  entries: ROOTS.map((root) => {
    const fingering = chordOf(root, quality);

    return {
      address: addressOf(chordName(root), quality),
      elsewhere: [],
      event: chord(WHOLE, fingering),
      name: chordName(fingering.name),
    };
  }),
  title,
});

const BY_QUALITY: readonly EntryFamily[] = [
  { groups: [chordGroup("Accords majeurs", "")], title: "Majeurs" },
  { groups: [chordGroup("Accords mineurs", "m")], title: "Mineurs" },
  {
    groups: [
      chordGroup("Septième (7)", "7"),
      chordGroup("Septième majeure (maj7)", "maj7"),
      chordGroup("Mineur septième (m7)", "m7"),
    ],
    title: "Septièmes",
  },
  {
    groups: [
      chordGroup("Seconde (sus2)", "sus2"),
      chordGroup("Quarte (sus4)", "sus4"),
    ],
    title: "Suspendus",
  },
  { groups: [chordGroup("Accords diminués", "dim")], title: "Diminués" },
];

export const entriesOf = (families: readonly EntryFamily[]) =>
  families.flatMap(({ groups }) => groups.flatMap(({ entries }) => entries));

const easyEntry = (easy: string) =>
  entriesOf(BY_QUALITY).filter(({ name }) => name === chordName(easy));

export const CHORDS: readonly EntryFamily[] = [
  {
    groups: [
      { entries: EASY_CHORDS.flatMap(easyEntry), title: "Accords faciles" },
    ],
    title: "Faciles",
  },
  ...BY_QUALITY,
];
