import { useHydrated } from "@tanstack/react-router";
import { useState } from "react";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
import { CHORDS, NOTES } from "#/modules/dictionary/entries.ts";
import { EntryBrowser } from "#/modules/dictionary/entry-browser.tsx";
import { LAST_FRET } from "#/music/guitar/tuning.ts";
import { positionsOf } from "#/music/song/song.ts";

const LAST_CHORD_FRET = Math.max(
  ...CHORDS.flatMap(({ groups }) =>
    groups.flatMap(({ entries }) =>
      entries.flatMap(({ event }) => positionsOf(event).map(({ fret }) => fret))
    )
  )
);

const KINDS = {
  chords: {
    families: CHORDS,
    range: { from: 0, to: LAST_CHORD_FRET },
  },
  notes: {
    families: NOTES,
    range: { from: 0, to: LAST_FRET },
  },
};

export const DictionaryPage = () => {
  const hydrated = useHydrated();
  const [kind, setKind] = useState<keyof typeof KINDS>("notes");

  return (
    <main className="flex min-h-0 flex-1 flex-col" data-fills-screen>
      <header className="short:min-h-14 short:py-1 flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-x-4 px-4 py-2">
        <h1 className="text-xl font-semibold">Dictionnaire</h1>
        <SegmentedControl
          aria-label="Contenu du dictionnaire"
          disabled={!hydrated}
          onValueChange={(value) => {
            setKind(value === "chords" ? "chords" : "notes");
          }}
          value={kind}
        >
          <SegmentedControlItem value="notes" variant="tab">
            Notes
          </SegmentedControlItem>
          <SegmentedControlItem className="ml-1" value="chords" variant="tab">
            Accords
          </SegmentedControlItem>
        </SegmentedControl>
      </header>
      <EntryBrowser key={kind} {...KINDS[kind]} />
    </main>
  );
};
