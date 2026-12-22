import { useState } from "react";

import { Choice } from "#/modules/editor/choice.tsx";
import { Dictation } from "#/modules/editor/dictation.tsx";
import { NotePalette } from "#/modules/editor/note-palette.tsx";
import type { Song, SongEvent } from "#/music/song/song.ts";

const WAYS = [
  { name: "Notes", value: "notes" },
  { name: "Accords", value: "chords" },
  { name: "Dicter", value: "words" },
];

interface AddPanelProps {
  /** The event the new ones come after. */
  readonly index: number;
  readonly onAdd: (events: readonly SongEvent[]) => void;
  readonly song: Song;
}

/** All the ways to add notes to the song. */
export const AddPanel = ({ index, onAdd, song }: AddPanelProps) => {
  const [way, setWay] = useState("notes");

  return (
    <section aria-labelledby="add-title" className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-semibold" id="add-title">
          Ajouter après
        </h2>
        <Choice
          label="Façon d’ajouter"
          onValueChange={setWay}
          options={WAYS}
          value={way}
        />
      </div>
      {way === "words" ? (
        <Dictation index={index} onAdd={onAdd} song={song} />
      ) : (
        <NotePalette
          index={index}
          kind={way === "chords" ? "chords" : "notes"}
          onAdd={(event) => {
            onAdd([event]);
          }}
          song={song}
        />
      )}
    </section>
  );
};
