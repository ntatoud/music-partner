import {
  ChevronDownIcon,
  ChevronsDownIcon,
  ChevronsUpIcon,
  ChevronUpIcon,
} from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { shiftedChord } from "#/music/guitar/chords.ts";
import type { Tuning } from "#/music/guitar/tuning.ts";
import { shifted } from "#/music/song/edit.ts";
import type { Chord, Note } from "#/music/song/song.ts";
import { chord } from "#/music/song/write.ts";

const SHIFTS = [
  { Icon: ChevronsDownIcon, label: "Une octave plus bas", semitones: -12 },
  { Icon: ChevronDownIcon, label: "Un demi-ton plus bas", semitones: -1 },
  { Icon: ChevronUpIcon, label: "Un demi-ton plus haut", semitones: 1 },
  { Icon: ChevronsUpIcon, label: "Une octave plus haut", semitones: 12 },
];

const SEMITONE_SHIFTS = SHIFTS.slice(1, 3);

const shiftedEvent = (
  tuning: Tuning,
  event: Chord | Note,
  semitones: number
) => {
  if (event.kind === "note") {
    return shifted(tuning, event, semitones);
  }

  const fingering = shiftedChord(event, semitones);

  return fingering === undefined ? undefined : chord(event.duration, fingering);
};

interface PitchButtonsProps {
  readonly event: Chord | Note;
  readonly onEventChange: (event: Chord | Note) => void;
  readonly tuning: Tuning;
}

export const PitchButtons = ({
  event,
  onEventChange,
  tuning,
}: PitchButtonsProps) => (
  <div className="flex gap-2">
    {(event.kind === "note" ? SHIFTS : SEMITONE_SHIFTS).map(
      ({ Icon, label, semitones }) => {
        const next = shiftedEvent(tuning, event, semitones);

        return (
          <Button
            aria-label={label}
            disabled={next === undefined}
            key={semitones}
            onClick={() => {
              if (next !== undefined) {
                onEventChange(next);
              }
            }}
            size="touch-icon"
            variant="outline"
          >
            <Icon />
          </Button>
        );
      }
    )}
  </div>
);
