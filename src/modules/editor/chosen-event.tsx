import { positionText } from "#/modules/guitar/labels.ts";
import { eventName } from "#/modules/practice/labels.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import { octave } from "#/music/pitch.ts";
import { positionsOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface ChosenEventProps {
  readonly event: SongEvent;
  readonly song: Song;
}

/** What the neck shows, in words. The fingers of a chord are too long to read there. */
export const ChosenEvent = ({ event, song }: ChosenEventProps) => (
  <>
    <p
      className="short:text-xl text-xl font-bold md:text-4xl"
      data-testid="chosen"
    >
      {eventName(song, event)}
    </p>
    <p
      className={
        event.kind === "chord" ? "sr-only" : "text-muted-foreground truncate"
      }
    >
      {event.kind === "note" && (
        <>Octave {octave(midiAt(song.tuning, event.position))} · </>
      )}
      {positionsOf(event)
        .map((position) => positionText(position))
        .join(", ")}
    </p>
  </>
);
