import { MicIcon, SquareIcon, Volume2Icon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import type { Heard } from "#/audio/follow-song.ts";
import { Button } from "#/components/ui/button.tsx";
import { GuitarView } from "#/modules/guitar/guitar-view.tsx";
import type { GuitarStep } from "#/modules/guitar/guitar-view.tsx";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import { NowPlaying } from "#/modules/practice/now-playing.tsx";
import { SongStrip } from "#/modules/practice/song-strip.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import { usePractice } from "#/modules/practice/use-practice.ts";
import type { Practising } from "#/modules/practice/use-practice.ts";
import { useWakeLock } from "#/modules/practice/use-wake-lock.ts";
import {
  comingAfter,
  fretRangeOf,
  measuresOf,
  positionsOf,
} from "#/music/song/song.ts";
import type { Song } from "#/music/song/song.ts";

const positionsAt = (song: Song, index: number) => {
  const event = song.events[index];

  return event === undefined ? [] : positionsOf(event);
};

const stepAt = (song: Song, index: number): GuitarStep => {
  const playing = positionsAt(song, index);
  const next = comingAfter(song, index);

  // WARNING: over the fingers of a chord, those of the next chord are unreadable.
  const crowded = next?.kind === "chord" && playing.length > 0;

  return {
    coming: next === undefined || crowded ? [] : positionsOf(next),
    playing,
  };
};

const playedRight = (song: Song, heard: Heard | undefined) =>
  heard?.result === "right" ? [...positionsAt(song, heard.index)] : undefined;

interface PracticePageProps {
  /** Stands for the microphone in the prototype. */
  readonly practice?: Practising;
  readonly song: Song;
}

export const PracticePage = ({ practice, song }: PracticePageProps) => {
  const [chosenTempo, setChosenTempo] = useState<number>();
  const tempo = chosenTempo ?? song.tempo;
  const [ready, setReady] = useState(false);

  const settle = useCallback(() => {
    setReady(true);
  }, []);

  const own = usePractice(song, tempo);

  const { activity, goTo, heard, index, listen, play, right, stop } =
    practice ?? own;

  const measures = useMemo(() => measuresOf(song), [song]);
  const range = useMemo(() => fretRangeOf(song), [song]);
  const step = useMemo(() => stepAt(song, index), [song, index]);
  const rightPositions = useMemo(() => playedRight(song, heard), [song, heard]);
  const practising = activity === "opening" || activity === "playing";
  const busy = practising || activity === "listening";

  useWakeLock(busy);

  return (
    <main className="short:gap-1 short:pt-0 short:pb-2 flex h-dvh flex-col gap-3 px-4 pt-2 pb-4">
      <header className="flex items-center gap-4">
        <BackToSongs />
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">
          {song.title}
        </h1>
        <span className="text-muted-foreground whitespace-nowrap tabular-nums">
          Mesure {measures[index]}/{measures.at(-1)}
        </span>
      </header>
      <div className="short:flex-row short:gap-4 flex min-h-0 flex-1 flex-col gap-2">
        <NowPlaying heard={heard} index={index} song={song} />
        <div className="short:ml-0 -mx-4 min-h-0 min-w-0 flex-1">
          <GuitarView
            onSettled={settle}
            range={range}
            right={rightPositions}
            ringing={activity === "listening"}
            step={step}
          />
        </div>
      </div>
      <SongStrip
        disabled={!ready || activity === "opening"}
        index={index}
        measures={measures}
        onIndexChange={goTo}
        right={right}
        song={song}
      />
      {activity === "refused" && (
        <p className="text-destructive" role="alert">
          Le micro n’est pas accessible. Autorise-le pour ce site, puis
          réessaie.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {!practising && (
          <TempoSlider onTempoChange={setChosenTempo} tempo={tempo} />
        )}
        <div className="flex min-w-72 flex-1 gap-3">
          {busy ? (
            <Button
              className="flex-1"
              onClick={stop}
              size="touch-lg"
              variant="outline"
            >
              <SquareIcon />
              Arrêter
            </Button>
          ) : (
            <>
              <Button
                disabled={!ready}
                onClick={() => {
                  void listen();
                }}
                size="touch-lg"
                variant="outline"
              >
                <Volume2Icon />
                Écouter
              </Button>
              <Button
                className="flex-1"
                disabled={!ready}
                onClick={() => {
                  void play();
                }}
                size="touch-lg"
              >
                <MicIcon />
                Jouer
              </Button>
            </>
          )}
        </div>
      </div>
    </main>
  );
};
