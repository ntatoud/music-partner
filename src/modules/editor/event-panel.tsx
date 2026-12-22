import { ArrowLeftIcon, ArrowRightIcon, Trash2Icon } from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { DurationPicker } from "#/modules/editor/duration-picker.tsx";
import { PitchButtons } from "#/modules/editor/pitch-buttons.tsx";
import { positionText } from "#/modules/guitar/labels.ts";
import { eventName } from "#/modules/practice/labels.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import { octave } from "#/music/pitch.ts";
import { positionsOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface EventPanelProps {
  readonly event: SongEvent;
  readonly index: number;
  readonly onDelete: () => void;
  readonly onEventChange: (event: SongEvent) => void;
  readonly onMove: (to: number) => void;
  readonly song: Song;
}

/** The chosen event, and all that can be done to it. */
export const EventPanel = ({
  event,
  index,
  onDelete,
  onEventChange,
  onMove,
  song,
}: EventPanelProps) => (
  <section aria-label="Note choisie" className="grid gap-3">
    <div className="flex flex-wrap items-center gap-3">
      <div className="min-w-32 flex-1">
        <p className="text-4xl font-bold" data-testid="chosen">
          {eventName(song, event)}
        </p>
        <p className="text-muted-foreground">
          {event.kind === "note" && (
            <>Octave {octave(midiAt(song.tuning, event.position))} · </>
          )}
          {positionsOf(event)
            .map((position) => positionText(position))
            .join(", ")}
        </p>
      </div>
      {event.kind !== "rest" && (
        <PitchButtons
          event={event}
          onEventChange={onEventChange}
          tuning={song.tuning}
        />
      )}
    </div>
    <DurationPicker
      duration={event.duration}
      onDurationChange={(duration) => {
        onEventChange({ ...event, duration });
      }}
    />
    <div className="flex flex-wrap gap-2">
      <Button
        aria-label="Déplacer vers la gauche"
        disabled={index === 0}
        onClick={() => {
          onMove(index - 1);
        }}
        size="touch-icon"
        variant="outline"
      >
        <ArrowLeftIcon />
      </Button>
      <Button
        aria-label="Déplacer vers la droite"
        disabled={index === song.events.length - 1}
        onClick={() => {
          onMove(index + 1);
        }}
        size="touch-icon"
        variant="outline"
      >
        <ArrowRightIcon />
      </Button>
      <Button onClick={onDelete} size="touch" variant="destructive">
        <Trash2Icon />
        Supprimer
      </Button>
    </div>
  </section>
);
