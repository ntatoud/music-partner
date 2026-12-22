import {
  ChevronDownIcon,
  ChevronsDownIcon,
  ChevronsUpIcon,
  ChevronUpIcon,
} from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { shifted } from "#/music/song/edit.ts";
import type { Note, Song } from "#/music/song/song.ts";

const SHIFTS = [
  { Icon: ChevronsDownIcon, label: "Une octave plus bas", semitones: -12 },
  { Icon: ChevronDownIcon, label: "Un demi-ton plus bas", semitones: -1 },
  { Icon: ChevronUpIcon, label: "Un demi-ton plus haut", semitones: 1 },
  { Icon: ChevronsUpIcon, label: "Une octave plus haut", semitones: 12 },
];

interface PitchButtonsProps {
  readonly note: Note;
  readonly onNoteChange: (note: Note) => void;
  readonly song: Song;
}

export const PitchButtons = ({
  note,
  onNoteChange,
  song,
}: PitchButtonsProps) => (
  <div className="flex gap-2">
    {SHIFTS.map(({ Icon, label, semitones }) => {
      const next = shifted(song.tuning, note, semitones);

      return (
        <Button
          aria-label={label}
          disabled={next === undefined}
          key={semitones}
          onClick={() => {
            if (next !== undefined) {
              onNoteChange(next);
            }
          }}
          size="touch-icon"
          variant="outline"
        >
          <Icon />
        </Button>
      );
    })}
  </div>
);
