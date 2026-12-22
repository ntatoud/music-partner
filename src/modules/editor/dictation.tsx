import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { topNoteBefore } from "#/modules/editor/melody.ts";
import { eventName } from "#/modules/practice/labels.ts";
import { readWords } from "#/music/song/read-words.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface DictationProps {
  readonly index: number;
  readonly onAdd: (events: readonly SongEvent[]) => void;
  readonly song: Song;
}

/** Notes said through the keyboard of the device, or typed. */
export const Dictation = ({ index, onAdd, song }: DictationProps) => {
  const [text, setText] = useState("");

  const { events, unknown } = readWords(
    text,
    song.tuning,
    topNoteBefore(song, index)
  );

  return (
    <div className="grid gap-3">
      <Textarea
        aria-label="Notes à ajouter"
        autoCapitalize="none"
        lang="fr"
        onValueChange={setText}
        placeholder="do ré mi, sol croche, la mineur, silence"
        value={text}
      />
      <p className="text-muted-foreground text-sm">
        Écris les notes, ou dicte-les avec le micro de ton clavier. Tu peux
        ajouter une durée (« croche », « blanche pointée »), une octave (« mi 2
        ») ou un accord (« sol 7 »).
      </p>
      <output className="block">
        {events.map((event) => eventName(song, event)).join(" ")}
      </output>
      {unknown.length > 0 && (
        <p className="text-destructive" role="alert">
          Pas compris : {unknown.join(", ")}
        </p>
      )}
      <Button
        disabled={events.length === 0}
        onClick={() => {
          onAdd(events);
          setText("");
        }}
        size="touch"
      >
        Ajouter au morceau
      </Button>
    </div>
  );
};
