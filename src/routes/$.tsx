import { createFileRoute, notFound } from "@tanstack/react-router";

import { PageNotFound } from "#/modules/layout/page-not-found.tsx";
import { pageTitle } from "#/modules/layout/page-title.ts";

/** Every address that no other route knows. */
export const Route = createFileRoute("/$")({
  loader: () => notFound({ throw: true }),
  head: () => pageTitle("Page introuvable"),
  notFoundComponent: PageNotFound,
});
