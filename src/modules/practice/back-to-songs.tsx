import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";

import { buttonVariants } from "#/components/ui/button.tsx";

export const BackToSongs = () => (
  <Link
    className={buttonVariants({
      className: "ml-outdent -mr-3 min-w-12 justify-self-start px-3",
      variant: "ghost",
    })}
    to="/"
  >
    <ArrowLeftIcon aria-hidden />
    <span className="max-sm:sr-only">Morceaux</span>
  </Link>
);
