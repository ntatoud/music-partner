import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";

export const BackToSongs = () => (
  <Link className="flex min-h-12 items-center gap-2 justify-self-start" to="/">
    <ArrowLeftIcon aria-hidden />
    <span className="max-sm:sr-only">Morceaux</span>
  </Link>
);
