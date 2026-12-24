import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { Choice } from "#/components/ui/choice.tsx";
import { topNoteBefore } from "#/modules/editor/melody.ts";
import { chordName } from "#/modules/guitar/labels.ts";
import { chordOf, QUALITIES, ROOTS } from "#/music/guitar/chords.ts";
import { midiOf, noteName } from "#/music/pitch.ts";
import { QUARTER } from "#/music/song/duration.ts";
import { nearestMidi, noteAt } from "#/music/song/edit.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";
import { chord, rest } from "#/music/song/write.ts";

const PITCHES = Array.from({ length: 12 }, (_, pitch) => pitch);
const OCTAVES = [2, 3, 4, 5];
const NEAREST = "nearest";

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

interface NotePaletteProps {
  /** The event the new one comes after. */
  readonly index: number;
  readonly kind: "chords" | "notes";
  readonly onAdd: (event: SongEvent) => void;
  readonly song: Song;
}

/** Every note of the neck and every chord the app knows, to add to the song. */
export const NotePalette = ({ index, kind, onAdd, song }: NotePaletteProps) => {
  const [octave, setOctave] = useState(NEAREST);
  const [qualityName, setQualityName] = useState("");
  const duration = song.events[index]?.duration ?? QUARTER;
  const quality = QUALITIES.find((each) => each === qualityName) ?? "";
  const before = topNoteBefore(song, index);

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
    <>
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
            corners={kind === "notes" ? "pill" : "block"}
            size="touch"
            variant="outline"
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
    </>
  );
};
