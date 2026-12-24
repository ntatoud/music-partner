import { cn } from "cn";

import { Button, buttonVariants } from "#/components/ui/button.tsx";
import { MessagePage } from "#/modules/layout/message-page.tsx";

/** Both ways out load the app again: what failed may be the app itself. */
export const ErrorPage = () => (
  <MessagePage
    actions={
      <>
        <Button
          onClick={() => {
            location.reload();
          }}
          size="touch"
        >
          Réessayer
        </Button>
        <a
          className={cn(buttonVariants({ size: "touch", variant: "outline" }))}
          href="/"
        >
          Voir les morceaux
        </a>
      </>
    }
    title="La page n’a pas pu s’afficher"
  >
    Réessaie. Si rien ne change, reviens à tes morceaux.
  </MessagePage>
);
