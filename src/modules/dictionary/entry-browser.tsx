import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { playSong } from "#/audio/play-song.ts";
import { Button } from "#/components/ui/button.tsx";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
import type { Entry, EntryFamily } from "#/modules/dictionary/entries.ts";
import { GuitarView } from "#/modules/guitar/guitar-view.tsx";
import { positionText } from "#/modules/guitar/labels.ts";
import type { FretRange } from "#/modules/guitar/scene.ts";
import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { positionsOf } from "#/music/song/song.ts";

const TEMPO = 80;

const getTempo = () => TEMPO;

const EntryDetails = ({ entry }: { readonly entry: Entry }) => (
  <>
    <p className="text-4xl leading-none font-bold">{entry.name}</p>
    <ul className="text-muted-foreground flex flex-wrap gap-x-4 text-sm max-lg:sr-only">
      {positionsOf(entry.event).map((position) => (
        <li key={position.string}>{positionText(position)}</li>
      ))}
    </ul>
    {entry.elsewhere.length > 0 && (
      <div className="text-muted-foreground flex flex-wrap gap-x-4 text-sm">
        <p>En pointillés, la même note ailleurs</p>
        <ul className="flex flex-wrap gap-x-4 max-lg:sr-only">
          {entry.elsewhere.map((position) => (
            <li key={position.string}>{positionText(position)}</li>
          ))}
        </ul>
      </div>
    )}
  </>
);

interface EntryBrowserProps {
  /** Shown one at a time, behind tabs when there are several. */
  readonly families: readonly EntryFamily[];
  readonly range: FretRange;
}

/** A guitar over a list: an entry chosen in the list is played and shown on the neck. */
export const EntryBrowser = ({ families, range }: EntryBrowserProps) => {
  const sound = useRef<AbortController>(undefined);
  const [ready, setReady] = useState(false);
  const [familyTitle, setFamilyTitle] = useState<string | null>(null);
  const [chosen, setChosen] = useState<{ readonly entry: Entry }>();

  const family =
    families.find(({ title }) => title === familyTitle) ?? families[0];

  const settle = useCallback(() => {
    setReady(true);
  }, []);

  const step = useMemo(
    () => ({
      coming: chosen?.entry.elsewhere ?? [],
      playing: chosen === undefined ? [] : positionsOf(chosen.entry.event),
    }),
    [chosen]
  );

  useEffect(
    () => () => {
      sound.current?.abort();
    },
    []
  );

  const choose = (entry: Entry) => {
    const controller = new AbortController();

    sound.current?.abort();
    sound.current = controller;
    setChosen({ entry });

    void playSong(
      { events: [entry.event], tuning: STANDARD_TUNING },
      { getTempo, signal: controller.signal }
    );
  };

  return (
    <div className="short:flex-row flex min-h-0 flex-1 flex-col">
      <section
        aria-label="Sur la guitare"
        className="short:h-full short:w-3/5 short:border-b-0 relative flex h-1/2 shrink-0 flex-col border-b sm:h-3/5 lg:h-2/3"
      >
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 grid gap-1 pr-20 pl-4 lg:static lg:flex lg:h-12 lg:items-center lg:gap-6"
        >
          {chosen !== undefined && <EntryDetails entry={chosen.entry} />}
        </div>
        <div className="min-h-0 flex-1">
          <GuitarView
            onSettled={settle}
            range={range}
            right={undefined}
            ringing
            step={step}
          />
        </div>
      </section>
      <div className="grid min-h-0 min-w-0 flex-1 content-start gap-6 overflow-y-auto overscroll-contain p-4">
        {families.length > 1 && (
          <SegmentedControl
            aria-label="Famille"
            className="-m-0.5 flex-wrap"
            onValueChange={setFamilyTitle}
            value={family?.title ?? null}
          >
            {families.map(({ title }) => (
              <SegmentedControlItem
                className="m-0.5"
                key={title}
                value={title}
                variant="tab"
              >
                {title}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        )}
        {family?.groups.map(({ entries, title }) => (
          <section className="grid gap-2" key={title}>
            <h2 className="font-semibold">{title}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 xl:grid-cols-12">
              {entries.map((entry) => (
                <li key={entry.name}>
                  <Button
                    aria-pressed={chosen?.entry === entry}
                    className="w-full"
                    disabled={!ready}
                    onClick={() => {
                      choose(entry);
                    }}
                    size="touch"
                    variant={chosen?.entry === entry ? "default" : "secondary"}
                  >
                    {entry.name}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
