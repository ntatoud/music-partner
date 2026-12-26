import { Button } from "#/components/ui/button.tsx";
import { Choice } from "#/components/ui/choice.tsx";
import {
  dotted,
  EIGHTH,
  HALF,
  QUARTER,
  SIXTEENTH,
  WHOLE,
} from "#/music/song/duration.ts";

const PLAIN = [
  { name: "Double", plain: SIXTEENTH },
  { name: "Croche", plain: EIGHTH },
  { name: "Noire", plain: QUARTER },
  { name: "Blanche", plain: HALF },
  { name: "Ronde", plain: WHOLE },
];

const DURATIONS = PLAIN.map(({ name, plain }) => ({
  name,
  value: String(plain),
}));

interface DurationPickerProps {
  readonly duration: number;
  readonly onDurationChange: (duration: number) => void;
}

export const DurationPicker = ({
  duration,
  onDurationChange,
}: DurationPickerProps) => {
  const undotted = PLAIN.find(({ plain }) => dotted(plain) === duration)?.plain;

  return (
    <div className="flex flex-wrap gap-2">
      <Choice
        label="Durée"
        onValueChange={(value) => {
          onDurationChange(
            undotted === undefined ? Number(value) : dotted(Number(value))
          );
        }}
        options={DURATIONS}
        value={String(undotted ?? duration)}
      />
      <Button
        aria-pressed={undotted !== undefined}
        disabled={
          undotted === undefined &&
          !PLAIN.some(({ plain }) => plain === duration)
        }
        onClick={() => {
          onDurationChange(undotted ?? dotted(duration));
        }}
        size="touch"
        variant="outline"
      >
        Pointée
      </Button>
    </div>
  );
};
