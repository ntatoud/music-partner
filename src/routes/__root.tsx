import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import font from "#/fonts/atkinson-hyperlegible-next.woff2?url";

import styles from "#/styles.css?url";

const Document = ({ children }: { children: ReactNode }) => (
  <html lang="fr">
    <head>
      <HeadContent />
      <meta
        content="#ffffff"
        media="(prefers-color-scheme: light)"
        name="theme-color"
      />
      <meta
        content="#0a0a0a"
        media="(prefers-color-scheme: dark)"
        name="theme-color"
      />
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
      { href: "/icon.svg", rel: "icon", type: "image/svg+xml" },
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
      {
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
        name: "viewport",
      },
      {
        content:
          "Apprends un morceau à la guitare\u00A0: l’application montre quoi jouer, t’écoute au micro et te dit si la note est juste.",
        name: "description",
      },
      { title: "music-partner" },
    ],
  }),
  shellComponent: Document,
});
