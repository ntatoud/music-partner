import { createFileRoute } from "@tanstack/react-router";

import { DictionaryPage } from "#/modules/dictionary/dictionary-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

const KINDS = ["notes", "chords"] as const;

const Dictionary = () => {
  const { entry, kind = "notes" } = Route.useParams();

  return <DictionaryPage address={entry} kind={kind} />;
};

/** `/dictionary/chords/la-m` shows a chord, `/dictionary/chords` only the list. */
export const Route = createFileRoute("/_tabs/dictionary/{-$kind}/{-$entry}")({
  params: {
    parse: ({ entry, kind }) => {
      const known = KINDS.find((each) => each === kind);

      // WARNING: false sends an unknown kind on to the 404 page.
      return known === undefined && (kind ?? entry) !== undefined
        ? false
        : { entry, kind: known };
    },
  },
  head: () => pageTitle("Dictionnaire"),
  component: Dictionary,
});
