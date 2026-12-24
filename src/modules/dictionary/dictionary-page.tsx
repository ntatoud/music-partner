import { useHydrated, useNavigate } from "@tanstack/react-router";
import { startTransition, useOptimistic } from "react";

import { Choice } from "#/components/ui/choice.tsx";
import { CHORDS, entriesOf, NOTES } from "#/modules/dictionary/entries.ts";
import { EntryBrowser } from "#/modules/dictionary/entry-browser.tsx";
import { LAST_FRET } from "#/music/guitar/tuning.ts";
import { positionsOf } from "#/music/song/song.ts";

const LAST_CHORD_FRET = Math.max(
  ...entriesOf(CHORDS).flatMap(({ event }) =>
    positionsOf(event).map(({ fret }) => fret)
  )
);

const KINDS = {
  chords: {
    families: CHORDS,
    invitation: "Choisis un accord dans la liste.",
    range: { from: 0, to: LAST_CHORD_FRET },
    refusal: "Ce lien ne mène à aucun accord. Choisis-en un dans la liste.",
  },
  notes: {
    families: NOTES,
    invitation: "Choisis une note dans la liste.",
    range: { from: 0, to: LAST_FRET },
    refusal: "Ce lien ne mène à aucune note. Choisis-en une dans la liste.",
  },
};

const painted = async () => {
  const { promise, resolve } = Promise.withResolvers<undefined>();

  requestAnimationFrame(() => {
    setTimeout(resolve, 0);
  });
  await promise;
};

interface DictionaryPageProps {
  /** The note or the chord the link asks for, maybe one we do not have. */
  readonly address: string | undefined;
  readonly kind: keyof typeof KINDS;
}

export const DictionaryPage = (place: DictionaryPageProps) => {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  // WARNING: the address takes its time on a slow phone: show the choice, paint it, then navigate.
  const [{ address, kind }, show] = useOptimistic(place);

  // WARNING: without replace, "back" replays each choice instead of leaving the dictionary.
  const goTo = (next: DictionaryPageProps) => {
    startTransition(async () => {
      show(next);
      await painted();
      await navigate({
        params: { entry: next.address, kind: next.kind },
        replace: true,
        to: "/dictionary/{-$kind}/{-$entry}",
      });
    });
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col" data-fills-screen>
      <header className="short:min-h-14 short:py-1 flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-x-4 px-4 py-2">
        <h1 className="text-2xl font-semibold">Dictionnaire</h1>
        <Choice
          disabled={!hydrated}
          label="Contenu du dictionnaire"
          onValueChange={(value) => {
            goTo({
              address: undefined,
              kind: value === "chords" ? "chords" : "notes",
            });
          }}
          options={[
            { name: "Notes", value: "notes" },
            { name: "Accords", value: "chords" },
          ]}
          value={kind}
        />
      </header>
      <EntryBrowser
        address={address}
        key={kind}
        onAddressChange={(next) => {
          goTo({ address: next, kind });
        }}
        {...KINDS[kind]}
      />
    </main>
  );
};
