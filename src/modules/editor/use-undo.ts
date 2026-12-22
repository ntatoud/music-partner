import { useState } from "react";

interface History<Moment> {
  readonly future: readonly Moment[];
  readonly past: readonly Moment[];
}

/**
 * Remembers what a change replaced. `nowLike` describes the present as the
 * given moment does, and `onRestore` puts a moment back.
 */
export const useUndo = <Moment>(
  nowLike: (other: Moment) => Moment,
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
            setHistory({
              future: future.slice(1),
              past: [...past, nowLike(next)],
            });
            onRestore(next);
          },
    remember: (moment: Moment) => {
      setHistory({ future: [], past: [...past, moment] });
    },
    undo:
      previous === undefined
        ? undefined
        : () => {
            setHistory({
              future: [nowLike(previous), ...future],
              past: past.slice(0, -1),
            });
            onRestore(previous);
          },
  };
};
