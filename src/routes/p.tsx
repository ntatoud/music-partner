import { createFileRoute, redirect } from "@tanstack/react-router";

/** PROTOTYPE, not to be merged: a short address to type on a phone. */
export const Route = createFileRoute("/p")({
  beforeLoad: () => {
    // oxlint-disable-next-line typescript/only-throw-error -- a redirect of TanStack Router is thrown
    throw redirect({
      params: { songId: "hymne-a-la-joie" },
      search: { variant: "A" },
      to: "/songs/$songId",
    });
  },
});
