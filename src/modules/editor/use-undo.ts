import { useState } from "react";

interface History<Moment> {
  readonly future: readonly Moment[];
  readonly past: readonly Moment[];
}

/** Remembers what `now` was before each change. `onRestore` puts a moment back. */
export const useUndo = <Moment>(
  now: Moment,
  onRestore: (moment: Moment) => void
) => {
  const [history, setHistory] = useState<History<Moment>>({
    future: [],
    past: [],
  });

  const { future, past } = history;
  const previous = past.at(-1);
  const [next] = future;

  return {
    redo:
      next === undefined
        ? undefined
        : () => {
            setHistory({ future: future.slice(1), past: [...past, now] });
            onRestore(next);
          },
    remember: () => {
      setHistory({ future: [], past: [...past, now] });
    },
    undo:
      previous === undefined
        ? undefined
        : () => {
            setHistory({ future: [now, ...future], past: past.slice(0, -1) });
            onRestore(previous);
          },
  };
};
