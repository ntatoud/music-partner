import { createFileRoute } from "@tanstack/react-router";

import { DictionaryPage } from "#/modules/dictionary/dictionary-page.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

export const Route = createFileRoute("/_tabs/dictionary")({
  head: () => pageTitle("Dictionnaire"),
  component: DictionaryPage,
});
