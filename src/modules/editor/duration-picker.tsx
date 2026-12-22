import { Button } from "#/components/ui/button.tsx";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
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
    <div className="flex flex-wrap gap-1">
      <SegmentedControl
        aria-label="Durée"
        className="-m-0.5 flex-wrap"
        onValueChange={(value) => {
          onDurationChange(
            undotted === undefined ? Number(value) : dotted(Number(value))
          );
        }}
        value={String(undotted ?? duration)}
      >
        {PLAIN.map(({ name, plain }) => (
          <SegmentedControlItem
            className="m-0.5"
            key={plain}
            value={String(plain)}
            variant="tab"
          >
            {name}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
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
        variant={undotted === undefined ? "outline" : "default"}
      >
        Pointée
      </Button>
    </div>
  );
};
