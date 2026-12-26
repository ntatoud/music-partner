import { cn } from "cn";
import { CheckIcon, XIcon } from "lucide-react";

import type { Heard } from "#/audio/follow-song.ts";
import { positionText } from "#/modules/guitar/labels.ts";
import { eventName, heardName } from "#/modules/practice/labels.ts";
import { comingAfter, positionsOf } from "#/music/song/song.ts";
import type { Song } from "#/music/song/song.ts";

interface VerdictProps {
  readonly heard: Heard | undefined;
  readonly song: Song;
}

const Verdict = ({ heard, song }: VerdictProps) => (
  <div
    aria-live="polite"
    className={cn(
      "min-w-0 flex-1 text-xl font-semibold",
      heard?.result === "right" ? "text-success" : "text-destructive"
    )}
    data-testid="verdict"
  >
    {heard?.result === "right" && (
      <>
        <CheckIcon aria-hidden className="size-14" strokeWidth={4} />
        <span className="sr-only">
          Bonne note&nbsp;: {heardName(song, heard)}
        </span>
      </>
    )}
    {heard?.result === "wrong" && (
      <>
        <XIcon aria-hidden className="size-10" strokeWidth={4} />
        <span className="sr-only">Entendu&nbsp;: </span>
        {heardName(song, heard)}
      </>
    )}
  </div>
);

interface NowPlayingProps extends VerdictProps {
  readonly index: number;
}

/** What to play now and next, and what was heard, readable from a metre away. */
export const NowPlaying = ({ heard, index, song }: NowPlayingProps) => {
  const event = song.events[index];
  const next = comingAfter(song, index);

  if (event === undefined) {
    return null;
  }

  return (
    <div className="short:w-56 short:flex-wrap short:content-start flex shrink-0 items-end gap-6">
      <p
        className="short:text-5xl text-7xl leading-none font-bold sm:text-8xl"
        data-testid="now"
      >
        {eventName(song, event)}
      </p>
      <p className="sr-only">
        {positionsOf(event)
          .map((position) => positionText(position))
          .join(", ")}
      </p>
      {next !== undefined && (
        <p className="text-muted-foreground">
          Ensuite
          <span className="short:text-xl block text-3xl leading-tight font-semibold">
            {eventName(song, next)}
          </span>
        </p>
      )}
      <Verdict heard={heard} song={song} />
    </div>
  );
};
