import { Link } from "@tanstack/react-router";

import { Button } from "#/components/ui/button.tsx";

export const PageNotFound = () => (
  <main className="grid min-h-dvh content-center gap-4 p-6">
    <h1 className="text-2xl font-semibold">Page introuvable</h1>
    <p className="text-muted-foreground">
      Cette adresse ne mène à aucune page.
    </p>
    <div>
      <Button render={<Link to="/" />} size="touch">
        Voir les morceaux
      </Button>
    </div>
  </main>
);
