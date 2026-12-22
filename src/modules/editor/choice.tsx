import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";

interface ChoiceProps {
  readonly label: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly {
    readonly name: string;
    readonly value: string;
  }[];
  readonly value: string;
}

/** One option among a few, on several lines when they do not fit. */
export const Choice = ({
  label,
  onValueChange,
  options,
  value,
}: ChoiceProps) => (
  <SegmentedControl
    aria-label={label}
    className="-m-0.5 flex-wrap"
    onValueChange={(next) => {
      onValueChange(next ?? value);
    }}
    value={value}
  >
    {options.map((option) => (
      <SegmentedControlItem
        className="m-0.5"
        key={option.value}
        value={option.value}
        variant="tab"
      >
        {option.name}
      </SegmentedControlItem>
    ))}
  </SegmentedControl>
);
