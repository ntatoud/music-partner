import { MicIcon, SquareIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { topNoteBefore } from "#/modules/editor/melody.ts";
import { useSpeech } from "#/modules/editor/use-speech.ts";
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

  const { speech, start, stop } = useSpeech();

  const { events, unknown } = readWords(
    text,
    song.tuning,
    topNoteBefore(song, index)
  );

  return (
    <div className="col-span-2 grid gap-3">
      <Textarea
        aria-invalid={unknown.length > 0}
        aria-label="Notes à ajouter"
        autoCapitalize="none"
        className="max-h-32 scroll-mb-36"
        lang="fr"
        onValueChange={setText}
        readOnly={speech === "listening"}
        placeholder="do ré mi, sol croche, la mineur, silence"
        value={text}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={events.length === 0 || speech === "listening"}
          onClick={() => {
            onAdd(events);
            setText("");
          }}
          variant="outline"
        >
          Ajouter au morceau
        </Button>
        {speech !== "unavailable" && (
          <Button
            onClick={() => {
              if (speech === "listening") {
                stop();
              } else {
                void start((said) => {
                  setText(`${text} ${said}`.trim());
                });
              }
            }}
            size="touch"
            variant="outline"
          >
            {speech === "listening" ? <SquareIcon /> : <MicIcon />}
            {speech === "listening" ? "Arrêter la dictée" : "Dicter au micro"}
          </Button>
        )}
      </div>
      {speech === "listening" && (
        <p className="text-muted-foreground text-sm">
          J’écoute. La première fois, le navigateur télécharge d’abord le
          français.
        </p>
      )}
      {speech === "refused" && (
        <p className="text-destructive" role="alert">
          La dictée ne marche pas ici. Autorise le micro, ou passe par celui de
          ton clavier.
        </p>
      )}
      {unknown.length > 0 && (
        <p className="text-destructive" role="alert">
          Pas compris&nbsp;: {unknown.join(", ")}
        </p>
      )}
      <output className="block min-h-6">
        {events.map((event) => eventName(song, event)).join(" ")}
      </output>
      <p className="text-muted-foreground text-sm">
        Écris les notes, ou dicte-les avec le micro de ton clavier. Tu peux
        ajouter une durée («&nbsp;croche&nbsp;», «&nbsp;blanche pointée&nbsp;»),
        une octave («&nbsp;mi&nbsp;2&nbsp;») ou un accord
        («&nbsp;sol&nbsp;7&nbsp;»).
      </p>
    </div>
  );
};
