import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "#/modules/auth/login-page.tsx";

const Login = () => <LoginPage failed={Route.useSearch().error === true} />;

export const Route = createFileRoute("/login")({
  component: Login,
  validateSearch: (search) => ("error" in search ? { error: true } : {}),
});
