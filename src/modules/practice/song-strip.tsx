import { cn } from "cn";
import { CheckIcon, LayersIcon } from "lucide-react";
import { useEffect, useRef } from "react";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
import { eventName } from "#/modules/practice/labels.ts";
import { QUARTER } from "#/music/song/duration.ts";
import type { Song } from "#/music/song/song.ts";

const VARIANTS = { chord: "block", note: "pill", rest: "plain" } as const;
const QUARTER_WIDTH = 4.75;

const widthOf = (duration: number) =>
  `${(duration / QUARTER) * QUARTER_WIDTH}rem`;

interface SongStripProps {
  readonly disabled: boolean;
  readonly index: number;
  readonly onIndexChange: (index: number) => void;
  /** The measure of each event. */
  readonly measures: readonly number[];
  readonly right: ReadonlySet<number>;
  readonly song: Song;
}

/** The whole song, one box for each event, as wide as the event is long. */
export const SongStrip = ({
  disabled,
  index,
  measures,
  onIndexChange,
  right,
  song,
}: SongStripProps) => {
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = strip.current?.querySelector<HTMLElement>(
      `[data-index="${index}"]`
    );

    if (strip.current && current) {
      strip.current.scrollTo({
        left:
          current.offsetLeft -
          (strip.current.clientWidth - current.clientWidth) / 2,
      });
    }
  }, [index]);

  return (
    <div
      className="soft-scrollbar relative -mx-4 overflow-x-auto overscroll-x-contain px-4 pt-1 pb-3 motion-safe:scroll-smooth"
      ref={strip}
    >
      <SegmentedControl
        aria-label="Position dans le morceau"
        className="w-max"
        disabled={disabled}
        onValueChange={(value) => {
          onIndexChange(Number(value));
        }}
        value={String(index)}
        variant="apart"
      >
        {song.events.map((event, at) => (
          <SegmentedControlItem
            className={cn(
              "w-(--event-width)",
              at > 0 && (measures[at] === measures[at - 1] ? "ml-2" : "ml-6")
            )}
            data-index={at}
            // oxlint-disable-next-line react/no-array-index-key -- an event has no other identity, and its box keeps no state
            key={at}
            style={{ "--event-width": widthOf(event.duration) }}
            value={String(at)}
            variant={VARIANTS[event.kind]}
          >
            {event.kind === "chord" && (
              <LayersIcon aria-label="accord" className="size-4 shrink-0" />
            )}
            {event.kind === "rest" && <span aria-hidden>–</span>}
            <span className={event.kind === "rest" ? "sr-only" : undefined}>
              {eventName(song, event)}
            </span>
            {right.has(at) && (
              <CheckIcon aria-label="juste" className="size-4" />
            )}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
};
