import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import font from "#/fonts/atkinson-hyperlegible-next.woff2?url";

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
    links: [
      { href: styles, rel: "stylesheet" },
      {
        as: "font",
        crossOrigin: "anonymous",
        href: font,
        rel: "preload",
        type: "font/woff2",
      },
    ],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "music-partner" },
    ],
  }),
  shellComponent: Document,
});
