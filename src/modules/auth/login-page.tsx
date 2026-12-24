import { useHydrated } from "@tanstack/react-router";
import { Result } from "better-result";
import { MusicIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { authClient } from "#/modules/auth/client.ts";

export const LoginPage = ({ failed }: { readonly failed: boolean }) => {
  const [error, setError] = useState<"unavailable" | "retry">();

  const signIn = async () => {
    setError(undefined);

    const result = await Result.tryPromise(
      async () =>
        await authClient.signIn.social({
          provider: "google",
          callbackURL: "/",
          errorCallbackURL: "/login",
        })
    );

    if (result.isErr()) {
      setError("retry");
    } else if (result.value.error !== null) {
      setError(
        result.value.error.code === "PROVIDER_NOT_FOUND"
          ? "unavailable"
          : "retry"
      );
    }
  };

  return (
    <main className="bg-muted/40 grid min-h-dvh place-items-center p-4">
      <section className="bg-background grid w-full max-w-sm gap-6 rounded-2xl border px-5 py-9 text-center shadow-sm sm:px-8">
        <div className="flex items-center justify-center gap-2 font-semibold">
          <MusicIcon
            aria-hidden
            className="bg-primary text-primary-foreground size-9 rounded-xl p-2"
          />
          music-partner
        </div>
        <div className="grid gap-2">
          <h1 className="text-2xl font-semibold">Connexion</h1>
          <p className="text-muted-foreground text-sm">
            Connectez-vous pour accéder à votre espace de pratique.
          </p>
        </div>
        <Button
          size="touch"
          disabled={!useHydrated() || error === "unavailable"}
          onClick={signIn}
          pendingAnnouncement="Connexion en cours"
        >
          Se connecter avec Google
        </Button>
        {error === "unavailable" ? (
          <p role="alert" className="text-sm">
            La connexion Google n’est pas configurée. Contactez
            l’administrateur.
          </p>
        ) : (
          (error === "retry" || failed) && (
            <p role="alert" className="text-destructive text-sm">
              La connexion a échoué. Réessayez.
            </p>
          )
        )}
      </section>
    </main>
  );
};
