import { createRouter } from "@tanstack/react-router";

import { ErrorPage } from "#/modules/layout/error-page.tsx";
import { routeTree } from "#/routeTree.gen.ts";

export const getRouter = () =>
  createRouter({
    defaultErrorComponent: ErrorPage,
    routeTree,
    scrollRestoration: true,
  });

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
