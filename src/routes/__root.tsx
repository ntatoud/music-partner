import {
  createRootRoute,
  HeadContent,
  redirect,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { hasSession } from "#/server/session.ts";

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
  beforeLoad: async ({ location }) => {
    const connected = await hasSession();
    const login = location.pathname === "/login";

    if (!connected && !login) {
      redirect({ throw: true, to: "/login" });
    }

    if (connected && login) {
      redirect({ throw: true, to: "/" });
    }
  },
  head: () => ({
    links: [{ href: styles, rel: "stylesheet" }],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { title: "music-partner" },
    ],
  }),
  shellComponent: Document,
});
