import {
  ChevronDownIcon,
  FileUpIcon,
  GuitarIcon,
  LayersIcon,
  MessageSquareTextIcon,
  MusicIcon,
} from "lucide-react";
import { Suspense } from "react";

import { Button } from "#/components/ui/button.tsx";
import { Dictation } from "#/modules/editor/dictation.tsx";
import { FileImport } from "#/modules/editor/late-parts.tsx";
import { NotePalette } from "#/modules/editor/note-palette.tsx";
import { Recorder } from "#/modules/editor/recorder.tsx";
import { useLastWay } from "#/modules/editor/use-last-way.ts";
import type { useRecorder } from "#/modules/editor/use-recorder.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

const WAYS = [
  {
    Icon: MusicIcon,
    hint: "Une par une, de Do à Si",
    name: "Notes",
    value: "notes",
  },
  {
    Icon: LayersIcon,
    hint: "Majeur, mineur, 7 et les autres",
    name: "Accords",
    value: "chords",
  },
  {
    Icon: MessageSquareTextIcon,
    hint: "Écris ou dis «\u00A0do ré mi\u00A0»",
    name: "Dicter",
    value: "words",
  },
  {
    Icon: GuitarIcon,
    hint: "Joue, l’app écrit ce qu’elle entend",
    name: "Guitare",
    value: "guitar",
  },
  {
    Icon: FileUpIcon,
    hint: "Un fichier MIDI ou un enregistrement",
    name: "Fichier",
    value: "file",
  },
] as const;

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

/** All the ways to add notes to the song: the list of them, or the chosen one. */
export const AddPanel = ({ index, onAdd, recorder, song }: AddPanelProps) => {
  const { forget, remember, way } = useLastWay();
  const chosen = WAYS.find(({ value }) => value === way);

  if (chosen === undefined) {
    return (
      <ul aria-label="Façons d’ajouter des notes" className="divide-y">
        {WAYS.map(({ Icon, hint, name, value }) => (
          <li key={value}>
            <Button
              onClick={() => {
                remember(value);
              }}
              size="row"
              variant="ghost"
            >
              <Icon aria-hidden />
              <span className="w-16 text-left">{name}</span>{" "}
              <span className="text-muted-foreground min-w-0 flex-1 truncate text-left text-sm font-normal">
                {hint}
              </span>
            </Button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-2">
      <Button
        aria-label={`Changer de façon d’ajouter\u00A0: ${chosen.name}`}
        className="justify-self-start"
        // WARNING: what the guitar played is lost with the recorder: only « Terminer » ends a recording.
        disabled={recorder.status === "recording"}
        onClick={() => {
          recorder.stop();
          forget();
        }}
        variant="outline"
      >
        <chosen.Icon aria-hidden />
        {chosen.name}
        <ChevronDownIcon aria-hidden />
      </Button>
      {chosen.value === "words" && (
        <Dictation index={index} onAdd={onAdd} song={song} />
      )}
      {chosen.value === "guitar" && (
        <Recorder onAdd={onAdd} recorder={recorder} song={song} />
      )}
      {chosen.value === "file" && (
        <Suspense>
          <FileImport onAdd={onAdd} song={song} />
        </Suspense>
      )}
      {(chosen.value === "notes" || chosen.value === "chords") && (
        <NotePalette
          index={index}
          key={chosen.value}
          kind={chosen.value}
          onAdd={(event) => {
            onAdd([event]);
          }}
          song={song}
        />
      )}
    </div>
  );
};
