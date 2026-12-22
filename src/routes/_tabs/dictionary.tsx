import { createFileRoute } from "@tanstack/react-router";

import { DictionaryPage } from "#/modules/dictionary/dictionary-page.tsx";

export const Route = createFileRoute("/_tabs/dictionary")({
  component: DictionaryPage,
});
