import { cn } from "cn";
import type { ReactNode } from "react";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";

const MOST_SIDE_BY_SIDE = 5;
const MOST_LETTERS_ON_A_LINE = 35;
const MOST_WITH_ROOM_ON_A_PHONE = 3;

interface ChoiceProps {
  readonly disabled?: boolean;
  readonly label: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly {
    readonly name: string;
    /** Shown in place of the name, which screen readers still say. */
    readonly sign?: ReactNode;
    readonly value: string;
  }[];
  readonly value: string;
}

/** One option among a few, side by side. A list when a phone has no room. */
export const Choice = ({
  disabled,
  label,
  onValueChange,
  options,
  value,
}: ChoiceProps) => {
  const letters = options
    .map(({ name, sign }) => (sign === undefined ? name : ""))
    .join("").length;

  const list =
    options.length > MOST_SIDE_BY_SIDE || letters > MOST_LETTERS_ON_A_LINE;

  const tight = !list && options.length > MOST_WITH_ROOM_ON_A_PHONE;

  return (
    <SegmentedControl
      aria-label={label}
      className={
        list
          ? "flex-wrap gap-2"
          : "@container w-full max-w-[calc(var(--options)*6rem)] min-w-0"
      }
      disabled={disabled}
      onValueChange={(next) => {
        onValueChange(next ?? value);
      }}
      style={{ "--options": String(options.length) }}
      value={value}
      variant={list ? "apart" : "joined"}
    >
      {options.map((option) => (
        <SegmentedControlItem
          aria-label={option.sign === undefined ? undefined : option.name}
          className={cn(list && "px-4", tight && "text-sm @sm:text-base")}
          key={option.value}
          value={option.value}
          variant={list ? "block" : "segment"}
        >
          {option.sign ?? option.name}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
};
