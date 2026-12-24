import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { PageNotFound } from "#/modules/layout/page-not-found.tsx";

import styles from "#/styles.css?url";

const Document = ({ children }: { children: ReactNode }) => (
  <html lang="fr">
    <head>
      <HeadContent />
    </head>
    <body>
      {children}
      <Scripts />
    </body>
  </html>
);

export const Route = createRootRoute({
  head: () => ({
    links: [{ href: styles, rel: "stylesheet" }],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "music-partner" },
    ],
  }),
  notFoundComponent: PageNotFound,
  shellComponent: Document,
});
