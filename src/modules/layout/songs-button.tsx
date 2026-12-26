import { Link } from "@tanstack/react-router";
import { cn } from "cn";

import { buttonVariants } from "#/components/ui/button.tsx";

export const SongsButton = () => (
  <Link className={cn(buttonVariants({ size: "touch" }))} to="/">
    Voir les morceaux
  </Link>
);
