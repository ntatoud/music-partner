import { FileUpIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { FileInput, FileInputTrigger } from "#/components/ui/file-input.tsx";
import { readMidi } from "#/music/midi/read-midi.ts";
import type { MidiFile, MidiPart } from "#/music/midi/read-midi.ts";
import { signatureOf, writePart } from "#/music/midi/write-part.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";
import { playableTempo } from "#/music/song/tempo.ts";

const ACCEPTED = [".mid", ".midi", "audio/midi", "audio/x-midi"];

interface FileImportProps {
  readonly onAdd: (
    events: readonly SongEvent[],
    settings: Partial<Song>
  ) => void;
  readonly song: Song;
}

/** Notes read from a MIDI file, one instrument at a time. */
export const FileImport = ({ onAdd, song }: FileImportProps) => {
  const [file, setFile] = useState<MidiFile>();
  const [unreadable, setUnreadable] = useState(false);

  const add = (from: MidiFile, part: MidiPart) => {
    onAdd(
      writePart(from, part, song.tuning),
      song.events.length === 0
        ? { signature: signatureOf(from), tempo: playableTempo(from.tempo) }
        : {}
    );
    setFile(undefined);
  };

  const read = async (chosen: File) => {
    const midi = readMidi(new Uint8Array(await chosen.arrayBuffer()));
    const [only, ...others] = midi?.parts ?? [];

    setUnreadable(only === undefined);
    setFile(undefined);

    if (midi !== undefined && only !== undefined) {
      if (others.length === 0) {
        add(midi, only);
      } else {
        setFile(midi);
      }
    }
  };

  return (
    <div className="grid gap-3">
      <p className="text-muted-foreground text-sm">
        Choisis un fichier MIDI (.mid). Il reste sur ton appareil. Quand
        plusieurs notes ne forment pas un accord connu, la plus aiguë est
        gardée.
      </p>
      <FileInput
        accept={ACCEPTED}
        announcement={() => null}
        onReject={() => {
          setUnreadable(true);
        }}
        onValueChange={([chosen]) => {
          if (chosen !== undefined) {
            void read(chosen);
          }
        }}
        value={[]}
      >
        <FileInputTrigger render={<Button size="touch-lg" />}>
          <FileUpIcon />
          Choisir un fichier
        </FileInputTrigger>
      </FileInput>
      {unreadable && (
        <p className="text-destructive" role="alert">
          Aucune note trouvée dans ce fichier.
        </p>
      )}
      {file !== undefined && (
        <section aria-labelledby="parts-title" className="grid gap-2">
          <h3 className="font-medium" id="parts-title">
            Quel instrument ajouter ?
          </h3>
          {file.parts.map((part, index) => (
            <Button
              key={part.id}
              onClick={() => {
                add(file, part);
              }}
              size="touch"
              variant="secondary"
            >
              {part.name || `Instrument ${index + 1}`} · {part.notes.length}{" "}
              notes
            </Button>
          ))}
        </section>
      )}
    </div>
  );
};
