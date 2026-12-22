import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
import { chordName } from "#/modules/guitar/labels.ts";
import { chordOf, QUALITIES, ROOTS } from "#/music/guitar/chords.ts";
import { midiOf, noteName } from "#/music/pitch.ts";
import { QUARTER } from "#/music/song/duration.ts";
import { nearestMidi, noteAt } from "#/music/song/edit.ts";
import { midisOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";
import { chord, rest } from "#/music/song/write.ts";

const PITCHES = Array.from({ length: 12 }, (_, pitch) => pitch);
const OCTAVES = [2, 3, 4, 5];
const NEAREST = "nearest";
const MIDDLE_C = 60;

const QUALITY_NAMES = {
  "": "Majeur",
  "7": "7",
  dim: "Diminué",
  m: "Mineur",
  m7: "m7",
  maj7: "maj7",
  sus2: "sus2",
  sus4: "sus4",
};

const topNoteBefore = ({ events, tuning }: Song, index: number) =>
  events
    .slice(0, index + 1)
    .flatMap((event) => midisOf(tuning, event).slice(-1))
    .at(-1);

interface NotePaletteProps {
  /** The event the new one comes after. */
  readonly index: number;
  readonly onAdd: (event: SongEvent) => void;
  readonly song: Song;
}

interface ChoiceProps {
  readonly label: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly {
    readonly name: string;
    readonly value: string;
  }[];
  readonly value: string;
}

const Choice = ({ label, onValueChange, options, value }: ChoiceProps) => (
  <SegmentedControl
    aria-label={label}
    className="-m-0.5 flex-wrap"
    onValueChange={(next) => {
      onValueChange(next ?? value);
    }}
    value={value}
  >
    {options.map((option) => (
      <SegmentedControlItem
        className="m-0.5"
        key={option.value}
        value={option.value}
        variant="tab"
      >
        {option.name}
      </SegmentedControlItem>
    ))}
  </SegmentedControl>
);

/** Every note of the neck and every chord the app knows, to add to the song. */
export const NotePalette = ({ index, onAdd, song }: NotePaletteProps) => {
  const [kind, setKind] = useState("notes");
  const [octave, setOctave] = useState(NEAREST);
  const [qualityName, setQualityName] = useState("");
  const duration = song.events[index]?.duration ?? QUARTER;
  const quality = QUALITIES.find((each) => each === qualityName) ?? "";
  const before = topNoteBefore(song, index) ?? MIDDLE_C;

  const noteOf = (pitch: number) => {
    const midi =
      octave === NEAREST
        ? nearestMidi(song.tuning, pitch, before)
        : midiOf(pitch, Number(octave));

    return midi === undefined ? undefined : noteAt(song.tuning, midi, duration);
  };

  const choices =
    kind === "notes"
      ? PITCHES.map((pitch) => ({
          event: noteOf(pitch),
          name: noteName(pitch),
        }))
      : ROOTS.map((root) => {
          const fingering = chordOf(root, quality);

          return {
            event: chord(duration, fingering),
            name: chordName(fingering.name),
          };
        });

  return (
    <section aria-labelledby="add-title" className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-semibold" id="add-title">
          Ajouter après
        </h2>
        <Choice
          label="Quoi ajouter"
          onValueChange={setKind}
          options={[
            { name: "Notes", value: "notes" },
            { name: "Accords", value: "chords" },
          ]}
          value={kind}
        />
      </div>
      {kind === "notes" ? (
        <Choice
          label="Octave"
          onValueChange={setOctave}
          options={[
            { name: "Octave proche", value: NEAREST },
            ...OCTAVES.map((each) => ({
              name: String(each),
              value: String(each),
            })),
          ]}
          value={octave}
        />
      ) : (
        <Choice
          label="Type d’accord"
          onValueChange={setQualityName}
          options={QUALITIES.map((each) => ({
            name: QUALITY_NAMES[each],
            value: each,
          }))}
          value={quality}
        />
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
        {choices.map(({ event, name }) => (
          <Button
            disabled={event === undefined}
            key={name}
            onClick={() => {
              if (event !== undefined) {
                onAdd(event);
              }
            }}
            size="touch"
            variant="secondary"
          >
            {name}
          </Button>
        ))}
        <Button
          className="col-span-2"
          onClick={() => {
            onAdd(rest(duration));
          }}
          size="touch"
          variant="outline"
        >
          Silence
        </Button>
      </div>
    </section>
  );
};
