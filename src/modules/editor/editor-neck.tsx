import { Result } from "better-result";
import { useCallback, useEffect, useMemo, useState } from "react";

import { loadLateParts } from "#/modules/editor/late-parts.tsx";
import { GuitarView } from "#/modules/guitar/guitar-view.tsx";
import type { FretRange } from "#/modules/guitar/scene.ts";
import { LAST_FRET } from "#/music/guitar/tuning.ts";
import { positionsOf } from "#/music/song/song.ts";
import type { SongEvent } from "#/music/song/song.ts";

const PAUSE = 1000;

const FEWEST_FRETS = { from: 0, to: 7 };
const HALF_NECK = { from: 0, to: 12 };
const WHOLE_NECK = { from: 0, to: LAST_FRET };

const rangeOf = (events: readonly SongEvent[]): FretRange => {
  const highest = Math.max(
    0,
    ...events.flatMap((event) => positionsOf(event).map(({ fret }) => fret))
  );

  return (
    [FEWEST_FRETS, HALF_NECK].find(({ to }) => highest <= to) ?? WHOLE_NECK
  );
};

// WARNING: drawing the guitar, or more of its frets, blocks a slow phone for most of a second. It waits for a pause, so as not to fall between two notes, and for the end of the song, whose sound is only prepared 0.3 s ahead.
const whenQuiet = async (signal: AbortSignal, draw: () => void) => {
  await loadLateParts();
  await Result.tryPromise(
    async () => await import("#/modules/guitar/scene.ts")
  );
  setTimeout(() => {
    if (!signal.aborted) {
      draw();
    }
  }, PAUSE);
};

interface EditorNeckProps {
  readonly event: SongEvent | undefined;
  readonly events: readonly SongEvent[];
  readonly ringing: boolean;
}

/** The chosen event on the guitar, which arrives after everything else. */
export const EditorNeck = ({ event, events, ringing }: EditorNeckProps) => {
  const [range, setRange] = useState<FretRange>();
  const [settled, setSettled] = useState(false);

  const settle = useCallback(() => {
    setSettled(true);
  }, []);

  const step = useMemo(
    () => ({
      coming: [],
      playing: event === undefined ? [] : positionsOf(event),
    }),
    [event]
  );

  useEffect(() => {
    const written = new AbortController();

    if (!ringing) {
      void whenQuiet(written.signal, () => {
        setRange(rangeOf(events));
      });
    }

    return () => {
      written.abort();
    };
  }, [events, ringing]);

  return (
    <div className="relative h-full">
      {!settled && !ringing && (
        <div className="absolute inset-0 grid place-items-center transition-opacity delay-200 starting:opacity-0">
          <p className="text-muted-foreground text-sm">La guitare arrive…</p>
        </div>
      )}
      {range !== undefined && (
        <GuitarView
          onSettled={settle}
          range={range}
          right={undefined}
          ringing={ringing}
          step={step}
        />
      )}
    </div>
  );
};
