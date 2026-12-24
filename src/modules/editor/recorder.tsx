import { MicIcon, SquareIcon } from "lucide-react";

import { tempoOf, transcribe } from "#/audio/transcribe.ts";
import { Button } from "#/components/ui/button.tsx";
import type { useRecorder } from "#/modules/editor/use-recorder.ts";
import { useWakeLock } from "#/modules/practice/use-wake-lock.ts";
import { noteName } from "#/music/pitch.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface RecorderProps {
  readonly onAdd: (
    events: readonly SongEvent[],
    settings: Partial<Song>
  ) => void;
  readonly recorder: ReturnType<typeof useRecorder>;
  readonly song: Song;
}

/** Notes played on the guitar. The first ones also give the song its tempo. */
export const Recorder = ({ onAdd, recorder, song }: RecorderProps) => {
  const { start, status, stop, struck } = recorder;
  const recording = status === "recording";

  useWakeLock(recording);

  const finish = () => {
    const first = song.events.length === 0;
    const tempo = first ? tempoOf(struck) : song.tempo;

    stop();

    if (struck.length > 0) {
      onAdd(transcribe(struck, tempo, song.tuning), first ? { tempo } : {});
    }
  };

  return (
    <div className="grid gap-3">
      <p className="text-muted-foreground text-sm">
        {song.events.length === 0
          ? "Joue une note à la fois, à ton rythme\u00A0: le tempo est trouvé tout seul."
          : `Joue une note à la fois, au tempo du morceau (${song.tempo}).`}{" "}
        Les accords ne sont pas reconnus. Le son reste sur ton appareil.
      </p>
      <Button
        disabled={status === "opening"}
        onClick={() => {
          if (recording) {
            finish();
          } else {
            void start();
          }
        }}
        size="touch-lg"
        variant={recording ? "outline" : "default"}
      >
        {recording ? <SquareIcon /> : <MicIcon />}
        {recording ? "Terminer" : "Enregistrer"}
      </Button>
      {status === "refused" && (
        <p className="text-destructive" role="alert">
          Le micro n’est pas accessible. Autorise-le pour ce site, puis
          réessaie.
        </p>
      )}
      {recording && (
        <output className="block text-xl font-semibold" data-testid="heard">
          {struck.length === 0
            ? "J’écoute…"
            : struck.map(({ midi }) => noteName(midi)).join(" ")}
        </output>
      )}
    </div>
  );
};
