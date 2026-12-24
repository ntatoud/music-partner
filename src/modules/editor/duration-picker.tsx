import { useId } from "react";

import { Choice } from "#/components/ui/choice.tsx";
import { Switch } from "#/components/ui/switch.tsx";
import { NoteSign } from "#/modules/editor/note-sign.tsx";
import {
  dotted,
  EIGHTH,
  HALF,
  QUARTER,
  SIXTEENTH,
  WHOLE,
} from "#/music/song/duration.ts";

const PLAIN = [
  { look: { flags: 2 }, name: "Double croche", plain: SIXTEENTH },
  { look: { flags: 1 }, name: "Croche", plain: EIGHTH },
  { look: {}, name: "Noire", plain: QUARTER },
  { look: { filled: false }, name: "Blanche", plain: HALF },
  { look: { filled: false, stem: false }, name: "Ronde", plain: WHOLE },
] as const;

interface DurationProps {
  readonly duration: number;
  readonly onDurationChange: (duration: number) => void;
}

const undottedOf = (duration: number) =>
  PLAIN.find(({ plain }) => dotted(plain) === duration)?.plain;

/** The five durations as they are written, with the name of the chosen one. */
export const DurationPicker = ({
  duration,
  onDurationChange,
}: DurationProps) => {
  const undotted = undottedOf(duration);
  const isDotted = undotted !== undefined;
  const now = PLAIN.find(({ plain }) => plain === (undotted ?? duration));

  return (
    <div className="grid gap-1">
      <p aria-hidden className="text-muted-foreground text-sm">
        Durée
        {now !== undefined && (
          <>
            &nbsp;:{" "}
            <span className="text-foreground">
              {now.name.toLowerCase()}
              {isDotted && " pointée"}
            </span>
          </>
        )}
      </p>
      <Choice
        label="Durée"
        onValueChange={(value) => {
          onDurationChange(isDotted ? dotted(Number(value)) : Number(value));
        }}
        options={PLAIN.map(({ look, name, plain }) => ({
          name,
          sign: <NoteSign dotted={isDotted} {...look} />,
          value: String(plain),
        }))}
        value={String(now?.plain)}
      />
    </div>
  );
};

export const DottedSwitch = ({ duration, onDurationChange }: DurationProps) => {
  const id = useId();
  const undotted = undottedOf(duration);

  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id}>Pointée</label>
      <Switch
        checked={undotted !== undefined}
        disabled={
          undotted === undefined &&
          !PLAIN.some(({ plain }) => plain === duration)
        }
        onCheckedChange={() => {
          onDurationChange(undotted ?? dotted(duration));
        }}
        id={id}
      />
    </div>
  );
};
