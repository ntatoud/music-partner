import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { playSong } from "#/audio/play-song.ts";
import { Button } from "#/components/ui/button.tsx";
import { Choice } from "#/components/ui/choice.tsx";
import { ChosenEntry } from "#/modules/dictionary/chosen-entry.tsx";
import { entriesOf } from "#/modules/dictionary/entries.ts";
import type { Entry, EntryFamily } from "#/modules/dictionary/entries.ts";
import { GuitarView } from "#/modules/guitar/guitar-view.tsx";
import type { GuitarStep } from "#/modules/guitar/guitar-view.tsx";
import type { FretRange } from "#/modules/guitar/scene.ts";
import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { positionsOf } from "#/music/song/song.ts";

const TEMPO = 80;

const getTempo = () => TEMPO;

const stepOf = (entry: Entry | undefined): GuitarStep => ({
  coming: entry?.elsewhere ?? [],
  playing: entry === undefined ? [] : positionsOf(entry.event),
});

interface EntryBrowserProps {
  /** The entry chosen, by its address: maybe one that no family has. */
  readonly address: string | undefined;
  /** Shown one at a time, behind tabs when there are several. */
  readonly families: readonly EntryFamily[];
  /** What to do when nothing is chosen. */
  readonly invitation: string;
  readonly onAddressChange: (address: string) => void;
  readonly range: FretRange;
  /** What to say when no family has the entry. */
  readonly refusal: string;
}

/** A guitar over a list: an entry chosen in the list is played and shown on the neck. */
export const EntryBrowser = ({
  address,
  families,
  invitation,
  onAddressChange,
  range,
  refusal,
}: EntryBrowserProps) => {
  const sound = useRef<AbortController>(undefined);
  const [ready, setReady] = useState(false);
  const [played, setPlayed] = useState<{ readonly entry: Entry }>();

  const chosen = entriesOf(families).find((entry) => entry.address === address);

  const [familyTitle, setFamilyTitle] = useState(
    () =>
      families.find((family) =>
        entriesOf([family]).some((entry) => entry === chosen)
      )?.title
  );

  const family =
    families.find(({ title }) => title === familyTitle) ?? families[0];

  const settle = useCallback(() => {
    setReady(true);
  }, []);

  const sounding = played?.entry === chosen ? played : undefined;

  const step = useMemo(
    () => stepOf(sounding?.entry ?? chosen),
    [chosen, sounding]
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
    setPlayed({ entry });
    onAddressChange(entry.address);

    void playSong(
      { events: [entry.event], tuning: STANDARD_TUNING },
      { getTempo, signal: controller.signal }
    );
  };

  return (
    <div className="short:flex-row flex min-h-0 flex-1 flex-col">
      <section
        aria-label="Sur la guitare"
        className="short:h-full short:w-3/5 short:border-b-0 flex h-1/2 shrink-0 flex-col border-b sm:h-3/5 lg:h-2/3"
      >
        <div
          aria-live="polite"
          className="flex min-h-16 shrink-0 items-center gap-3 px-4"
        >
          {chosen === undefined ? (
            <p className="text-muted-foreground">
              {address === undefined ? invitation : refusal}
            </p>
          ) : (
            <ChosenEntry entry={chosen} />
          )}
        </div>
        <div className="min-h-0 flex-1">
          <GuitarView
            onSettled={settle}
            range={range}
            right={undefined}
            ringing={sounding !== undefined}
            step={step}
          />
        </div>
      </section>
      <div className="grid min-h-0 min-w-0 flex-1 content-start gap-6 overflow-y-auto overscroll-contain p-4">
        {families.length > 1 && (
          <Choice
            label="Famille"
            onValueChange={setFamilyTitle}
            options={families.map(({ title }) => ({
              name: title,
              value: title,
            }))}
            value={family?.title ?? ""}
          />
        )}
        {family?.groups.map(({ entries, title }) => (
          <section className="grid gap-2" key={title}>
            <h2
              className={
                family.groups.length > 1 ? "text-xl font-semibold" : "sr-only"
              }
            >
              {title}
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 xl:grid-cols-12">
              {entries.map((entry) => (
                <li key={entry.name}>
                  <Button
                    aria-pressed={chosen === entry}
                    className="w-full"
                    disabled={!ready}
                    onClick={() => {
                      choose(entry);
                    }}
                    corners={entry.event.kind === "note" ? "pill" : "block"}
                    size="touch"
                    variant="outline"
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
