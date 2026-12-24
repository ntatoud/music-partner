import { Link } from "@tanstack/react-router";

import { buttonVariants } from "#/components/ui/button.tsx";
import type { Entry } from "#/modules/dictionary/entries.ts";
import { positionText } from "#/modules/guitar/labels.ts";
import { EXAMPLES } from "#/music/examples/examples.ts";
import { positionsOf } from "#/music/song/song.ts";

const exampleWith = (chord: string) =>
  EXAMPLES.find(({ events }) =>
    events.some((event) => event.kind === "chord" && event.name === chord)
  );

/** The name of what the neck shows, where to put the fingers, and a song to try it in. */
export const ChosenEntry = ({
  entry: { elsewhere, event, name },
}: {
  readonly entry: Entry;
}) => {
  const example = event.kind === "chord" ? exampleWith(event.name) : undefined;

  return (
    <>
      <div className="grid flex-[1_0_auto] gap-1 lg:flex lg:items-center lg:gap-6">
        <p className="text-4xl leading-none font-bold">{name}</p>
        <div className="text-muted-foreground w-0 min-w-full text-sm lg:min-w-0 lg:flex-1">
          <ul className="flex flex-wrap gap-x-4 max-lg:sr-only">
            {positionsOf(event).map((position) => (
              <li key={position.string}>{positionText(position)}</li>
            ))}
          </ul>
          {elsewhere.length > 0 && (
            <div className="flex flex-wrap gap-x-4">
              <p>En pointillés, la même note ailleurs</p>
              <ul className="flex flex-wrap gap-x-4 max-lg:sr-only">
                {elsewhere.map((position) => (
                  <li key={position.string}>{positionText(position)}</li>
                ))}
              </ul>
            </div>
          )}
          {example !== undefined && (
            <p className="truncate">Dans «&nbsp;{example.title}&nbsp;»</p>
          )}
        </div>
      </div>
      {example !== undefined && (
        <Link
          className={buttonVariants({
            className: "h-auto min-h-12 shrink text-center whitespace-normal",
            variant: "outline",
          })}
          params={{ songId: example.id }}
          to="/songs/$songId"
        >
          Jouer ce morceau
        </Link>
      )}
    </>
  );
};
