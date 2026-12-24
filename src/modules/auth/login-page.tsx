import { useHydrated, useLocation } from "@tanstack/react-router";
import { Result } from "better-result";
import { CircleAlertIcon, LoaderCircleIcon, MusicIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { authClient } from "#/modules/auth/client.ts";

const SIGN_IN_ENTRY = "music-partner.google-sign-in";

const messages = {
  interrupted: "La connexion a été interrompue. Réessayez.",
  retry: "La connexion a échoué. Réessayez.",
  unavailable:
    "La connexion Google n’est pas configurée. Contactez l’administrateur.",
};

const Staff = () => (
  <svg
    className="text-foreground/10 h-1/4 w-full mask-r-from-10% mask-r-to-90% last:rotate-180 sm:h-2/5"
    preserveAspectRatio="none"
    viewBox="0 0 1000 300"
  >
    <path
      d="M-10 165 C200 330 330 -70 680 65 S960 90 1010 50
         M-10 190 C225 325 325 -45 680 76 S960 105 1010 65
         M-10 215 C250 320 320 -20 680 87 S960 120 1010 80
         M-10 240 C275 315 315 5 680 98 S960 135 1010 95
         M-10 265 C300 310 310 30 680 109 S960 150 1010 110"
      fill="none"
      stroke="currentColor"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

const interruptedSignIn = (entry: string | undefined) => {
  if (import.meta.env.SSR || entry === undefined) {
    return false;
  }

  const previous = Result.try(() => sessionStorage.getItem(SIGN_IN_ENTRY));

  return previous.isOk() && previous.value === entry;
};

const waitForDeparture = async (entry: string | undefined) => {
  const departure = Promise.withResolvers<PageTransitionEvent>();
  window.addEventListener("pagehide", departure.resolve, { once: true });
  const { persisted } = await departure.promise;

  // WARNING: Back restores the button state from cache or loads a new document for this entry.
  if (!persisted && entry !== undefined) {
    Result.try(() => {
      sessionStorage.setItem(SIGN_IN_ENTRY, entry);
    });
  }
};

export const LoginPage = ({ failed }: { readonly failed: boolean }) => {
  const hydrated = useHydrated();
  const entry = useLocation({ select: ({ state }) => state.__TSR_key });
  const initialError = failed ? "retry" : undefined;

  const [error, setError] = useState<keyof typeof messages | undefined>(() =>
    interruptedSignIn(entry) ? "interrupted" : initialError
  );

  const alert = hydrated ? error : initialError;

  useEffect(() => {
    Result.try(() => {
      sessionStorage.removeItem(SIGN_IN_ENTRY);
    });
  }, []);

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
    } else if (
      result.value.data.redirect &&
      result.value.data.url !== undefined
    ) {
      await waitForDeparture(entry);
      setError("interrupted");
    } else {
      setError("retry");
    }
  };

  return (
    <main className="bg-muted/40 short:pb-14 relative grid min-h-dvh place-items-center p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex flex-col justify-between mask-radial-from-transparent mask-radial-from-56 mask-radial-to-black mask-radial-to-72 mask-circle"
      >
        <Staff />
        <Staff />
      </div>
      <div className="relative w-full max-w-sm">
        <section
          aria-label="Connexion"
          className="bg-card text-card-foreground short:gap-4 short:py-4 grid gap-6 rounded-2xl border px-5 py-8 text-center shadow-sm sm:px-8"
        >
          <div className="relative grid place-items-center" aria-hidden>
            <svg
              className="text-border absolute h-6 w-full mask-x-from-30%"
              viewBox="0 0 300 24"
              preserveAspectRatio="none"
            >
              <path
                d="M0 1h300M0 6.5h300M0 12h300M0 17.5h300M0 23h300"
                stroke="currentColor"
              />
            </svg>
            <MusicIcon className="bg-primary text-primary-foreground relative size-12 rounded-xl p-3" />
          </div>
          <div className="grid gap-2">
            <h1 className="text-2xl font-semibold">Music Partner</h1>
            <p className="text-muted-foreground text-sm text-balance">
              Retrouvez vos morceaux et entraînez-vous à votre rythme.
            </p>
          </div>
          <Button
            size="touch"
            disabled={!hydrated || error === "unavailable"}
            onClick={signIn}
            pendingAnnouncement="Connexion en cours"
          >
            <span className="in-data-pending:hidden">
              Se connecter avec Google
            </span>
            <span className="hidden items-center gap-2 in-data-pending:flex">
              <LoaderCircleIcon
                aria-hidden
                className="motion-safe:animate-spin"
              />
              Connexion en cours…
            </span>
          </Button>
        </section>
        {alert && (
          <p
            role="alert"
            className="text-destructive short:py-2 absolute inset-x-0 top-full flex items-start justify-center gap-2 py-4 text-sm text-balance"
          >
            <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            {messages[alert]}
          </p>
        )}
      </div>
    </main>
  );
};
