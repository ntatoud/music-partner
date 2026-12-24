import { Result } from "better-result";
import { FileUpIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { readRecordedNotes } from "#/audio/read-recording.ts";
import { tempoOf, transcribe } from "#/audio/transcribe.ts";
import { Button } from "#/components/ui/button.tsx";
import { FileInput, FileInputTrigger } from "#/components/ui/file-input.tsx";
import { readMidi } from "#/music/midi/read-midi.ts";
import type { MidiFile, MidiPart } from "#/music/midi/read-midi.ts";
import { signatureOf, writePart } from "#/music/midi/write-part.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";
import { playableTempo } from "#/music/song/tempo.ts";

const ACCEPTED = [".mid", ".midi", "audio/midi", "audio/x-midi", "audio/*"];

interface FileImportProps {
  readonly onAdd: (
    events: readonly SongEvent[],
    settings: Partial<Song>
  ) => void;
  readonly song: Song;
}

/** Notes read from a MIDI file, or heard in the recording of a guitar. */
export const FileImport = ({ onAdd, song }: FileImportProps) => {
  const [file, setFile] = useState<MidiFile>();
  const session = useRef<AbortController>(undefined);
  const latest = useRef({ onAdd, song });

  const [status, setStatus] = useState<"idle" | "reading" | "unreadable">(
    "idle"
  );

  useEffect(() => {
    latest.current = { onAdd, song };
  }, [onAdd, song]);

  useEffect(
    () => () => {
      session.current?.abort();
    },
    []
  );

  const add = (from: MidiFile, part: MidiPart) => {
    // WARNING: the song may have changed while the file was read.
    const { current } = latest;

    current.onAdd(
      writePart(from, part, current.song.tuning),
      current.song.events.length === 0
        ? { signature: signatureOf(from), tempo: playableTempo(from.tempo) }
        : {}
    );
    setFile(undefined);
  };

  const addRecording = async (chosen: File, signal: AbortSignal) => {
    const heard = await readRecordedNotes(chosen, signal);

    if (signal.aborted) {
      return;
    }

    if (heard.isErr()) {
      setStatus("unreadable");

      return;
    }

    const struck = heard.value;

    const { current } = latest;
    const { events, tempo: songTempo, tuning } = current.song;
    const first = events.length === 0;
    const tempo = first ? tempoOf(struck) : songTempo;
    const notes = transcribe(struck, tempo, tuning);

    const heardOne = notes.some(({ kind }) => kind === "note");

    setStatus(heardOne ? "idle" : "unreadable");

    if (heardOne) {
      current.onAdd(notes, first ? { tempo } : {});
    }
  };

  const read = async (chosen: File) => {
    const controller = new AbortController();

    session.current?.abort();
    session.current = controller;
    setStatus("reading");
    setFile(undefined);

    const midi = await Result.tryPromise(async () =>
      readMidi(new Uint8Array(await chosen.arrayBuffer()))
    );

    if (controller.signal.aborted) {
      return;
    }

    if (midi.isErr()) {
      setStatus("unreadable");

      return;
    }

    if (midi.value === undefined) {
      await addRecording(chosen, controller.signal);

      return;
    }

    const [only, ...others] = midi.value.parts;

    setStatus(only === undefined ? "unreadable" : "idle");

    if (only !== undefined && others.length === 0) {
      add(midi.value, only);
    } else {
      setFile(midi.value);
    }
  };

  return (
    <div className="col-span-2 grid gap-3">
      <p className="text-muted-foreground text-sm">
        Choisis un fichier MIDI, ou l’enregistrement d’une guitare seule qui
        joue une note à la fois. Il reste sur ton appareil. Dans un fichier
        MIDI, quand plusieurs notes ne forment pas un accord connu, la plus
        aiguë est gardée.
      </p>
      <FileInput
        accept={ACCEPTED}
        disabled={status === "reading"}
        announcement={() => null}
        onReject={() => {
          setStatus("unreadable");
        }}
        onValueChange={([chosen]) => {
          if (chosen !== undefined) {
            void read(chosen);
          }
        }}
        value={[]}
      >
        <FileInputTrigger render={<Button variant="outline" />}>
          <FileUpIcon />
          {status === "reading" ? "Lecture du fichier…" : "Choisir un fichier"}
        </FileInputTrigger>
      </FileInput>
      {status === "unreadable" && (
        <p className="text-destructive" role="alert">
          Aucune note trouvée dans ce fichier.
        </p>
      )}
      {file !== undefined && file.parts.length > 0 && (
        <section aria-labelledby="parts-title" className="grid gap-2">
          <h3 className="font-semibold" id="parts-title">
            Quel instrument ajouter&#x202F;?
          </h3>
          {file.parts.map((part, index) => (
            <Button
              key={part.id}
              onClick={() => {
                add(file, part);
              }}
              size="touch"
              variant="outline"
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
