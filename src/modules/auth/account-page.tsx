import { useHydrated } from "@tanstack/react-router";
import { Result } from "better-result";
import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { authClient } from "#/modules/auth/client.ts";

export const AccountPage = () => {
  const [failed, setFailed] = useState(false);

  const signOut = async () => {
    const result = await Result.tryPromise(
      async () => await authClient.signOut()
    );

    if (result.isErr() || result.value.error !== null) {
      setFailed(true);

      return;
    }

    window.location.replace("/login");
  };

  return (
    <main className="grid justify-items-start gap-4 p-6">
      <h1 className="text-2xl font-semibold">Réglages</h1>
      <p className="text-muted-foreground">
        Vos morceaux restent sur cet appareil après la déconnexion.
      </p>
      <Button
        size="touch"
        variant="outline"
        disabled={!useHydrated()}
        onClick={signOut}
        pendingAnnouncement="Déconnexion en cours"
      >
        Se déconnecter
      </Button>
      {failed && <p role="alert">La déconnexion a échoué. Réessayez.</p>}
    </main>
  );
};
