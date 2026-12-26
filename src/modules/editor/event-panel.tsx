import { ArrowLeftIcon, ArrowRightIcon, Trash2Icon } from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import {
  DottedSwitch,
  DurationPicker,
} from "#/modules/editor/duration-picker.tsx";
import { PitchButtons } from "#/modules/editor/pitch-buttons.tsx";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface EventPanelProps {
  readonly event: SongEvent;
  readonly index: number;
  readonly onDelete: () => void;
  readonly onEventChange: (event: SongEvent) => void;
  readonly onMove: (to: number) => void;
  readonly song: Song;
}

/** All that can be done to the chosen event. */
export const EventPanel = ({
  event,
  index,
  onDelete,
  onEventChange,
  onMove,
  song,
}: EventPanelProps) => {
  const changeDuration = (duration: number) => {
    onEventChange({ ...event, duration });
  };

  return (
    <div className="grid gap-3">
      <div className="flex justify-between gap-2">
        {event.kind !== "rest" && (
          <div className="grid gap-1">
            <p aria-hidden className="text-muted-foreground text-sm">
              Hauteur
            </p>
            <PitchButtons
              event={event}
              onEventChange={onEventChange}
              tuning={song.tuning}
            />
          </div>
        )}
        <div className="ml-auto grid gap-1">
          <p aria-hidden className="text-muted-foreground text-sm">
            Place
          </p>
          <div className="flex gap-2">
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
          </div>
        </div>
      </div>
      <DurationPicker
        duration={event.duration}
        onDurationChange={changeDuration}
      />
      <div className="flex justify-between gap-2">
        <DottedSwitch
          duration={event.duration}
          onDurationChange={changeDuration}
        />
        <Button onClick={onDelete} variant="destructive">
          <Trash2Icon />
          Supprimer
        </Button>
      </div>
    </div>
  );
};
