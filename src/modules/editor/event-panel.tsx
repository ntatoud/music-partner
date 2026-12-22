import { Trash2Icon } from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { positionText } from "#/modules/guitar/labels.ts";
import { eventName } from "#/modules/practice/labels.ts";
import { positionsOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

interface EventPanelProps {
  readonly event: SongEvent;
  readonly onDelete: () => void;
  readonly song: Song;
}

/** The chosen event, and all that can be done to it. */
export const EventPanel = ({ event, onDelete, song }: EventPanelProps) => (
  <section
    aria-label="Note choisie"
    className="flex flex-wrap items-center gap-3"
  >
    <div className="min-w-32 flex-1">
      <p className="text-4xl font-bold" data-testid="chosen">
        {eventName(song, event)}
      </p>
      <p className="text-muted-foreground">
        {positionsOf(event)
          .map((position) => positionText(position))
          .join(", ")}
      </p>
    </div>
    <Button onClick={onDelete} size="touch" variant="destructive">
      <Trash2Icon />
      Supprimer
    </Button>
  </section>
);
