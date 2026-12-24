import type { Heard } from "#/audio/follow-song.ts";
import type { Position } from "#/music/guitar/tuning.ts";
import { comingAfter, positionsOf } from "#/music/song/song.ts";
import type { Song } from "#/music/song/song.ts";

export const STRINGS = [1, 2, 3, 4, 5, 6] as const;

const FINGERS = [1, 2, 3, 4] as const;

const isSame = (one: Position, other: Position) =>
  one.string === other.string && one.fret === other.fret;

const positionsAt = (song: Song, index: number | undefined) => {
  const event = index === undefined ? undefined : song.events[index];

  return event === undefined ? [] : positionsOf(event);
};

/** What the neck shows: the fingers now, the note to come, what was right. */
export const marksOf = (
  song: Song,
  index: number,
  heard: Heard | undefined
) => {
  const playing = positionsAt(song, index);
  const next = comingAfter(song, index);

  const coming =
    next?.kind === "note" &&
    playing.length < 2 &&
    !playing.some((position) => isSame(position, next.position))
      ? next.position
      : undefined;

  const barres = FINGERS.flatMap((finger) => {
    const held = playing.filter(
      (position) => position.finger === finger && position.fret > 0
    );

    const strings = held.map(({ string }) => string);
    const [first] = held;

    return first === undefined || held.length < 2
      ? []
      : [
          {
            finger,
            fret: first.fret,
            high: Math.min(...strings),
            low: Math.max(...strings),
          },
        ];
  });

  const muted =
    playing.length > 1
      ? STRINGS.filter((string) =>
          playing.every((position) => position.string !== string)
        )
      : [];

  const open = playing.filter(({ fret }) => fret === 0);

  const taken = new Set([
    ...muted,
    ...open.map(({ string }) => string),
    ...(coming?.fret === 0 ? [coming.string] : []),
  ]);

  return {
    barres,
    coming,
    free: STRINGS.filter((string) => !taken.has(string)),
    muted,
    open,
    playing,
    pressed: playing.filter(
      ({ finger, fret }) =>
        fret > 0 && !barres.some((barre) => barre.finger === finger)
    ),
    right:
      heard?.result === "right" ? positionsAt(song, heard.index)[0] : undefined,
    rightKey: heard?.result === "right" ? heard.index : -1,
  };
};

export type Marks = ReturnType<typeof marksOf>;

/** A mark at another place is another mark: it does not travel there. */
export const keyOf = ({ fret, string }: Position) => `${string}-${fret}`;

/** The number on a finger, or the fret when no finger is given. */
export const numberOf = ({ finger, fret }: Position) => finger ?? fret;
