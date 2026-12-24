import { createFileRoute } from "@tanstack/react-router";

import { AccountPage } from "#/modules/auth/account-page.tsx";

export const Route = createFileRoute("/_tabs/settings")({
  component: AccountPage,
});
