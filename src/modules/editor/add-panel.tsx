import { useState } from "react";

import { Choice } from "#/components/ui/choice.tsx";
import { Dictation } from "#/modules/editor/dictation.tsx";
import { FileImport } from "#/modules/editor/file-import.tsx";
import { NotePalette } from "#/modules/editor/note-palette.tsx";
import { Recorder } from "#/modules/editor/recorder.tsx";
import type { useRecorder } from "#/modules/editor/use-recorder.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

const WAYS = [
  { name: "Notes", value: "notes" },
  { name: "Accords", value: "chords" },
  { name: "Dicter", value: "words" },
  { name: "Guitare", value: "guitar" },
  { name: "Fichier", value: "file" },
];

interface AddPanelProps {
  /** The event the new ones come after. */
  readonly index: number;
  /** `settings` are for a song without notes, such as the tempo they had. */
  readonly onAdd: (
    events: readonly SongEvent[],
    settings?: Partial<Song>
  ) => void;
  readonly recorder: ReturnType<typeof useRecorder>;
  readonly song: Song;
}

/** All the ways to add notes to the song. */
export const AddPanel = ({ index, onAdd, recorder, song }: AddPanelProps) => {
  const [way, setWay] = useState<string>("notes");

  return (
    <section aria-labelledby="add-title" className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold" id="add-title">
          Ajouter des notes
        </h2>
        <Choice
          label="Façon d’ajouter"
          onValueChange={(chosen) => {
            recorder.stop();
            setWay(chosen);
          }}
          options={WAYS}
          value={way}
        />
      </div>
      {way === "words" && <Dictation index={index} onAdd={onAdd} song={song} />}
      {way === "guitar" && (
        <Recorder onAdd={onAdd} recorder={recorder} song={song} />
      )}
      {way === "file" && <FileImport onAdd={onAdd} song={song} />}
      {(way === "notes" || way === "chords") && (
        <NotePalette
          index={index}
          kind={way}
          onAdd={(event) => {
            onAdd([event]);
          }}
          song={song}
        />
      )}
    </section>
  );
};
