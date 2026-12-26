import { Link } from "@tanstack/react-router";
import {
  PlayIcon,
  Redo2Icon,
  SquareIcon,
  Undo2Icon,
  Volume2Icon,
} from "lucide-react";

import { Button, buttonVariants } from "#/components/ui/button.tsx";

interface EditorBarProps {
  readonly listening: boolean;
  /** Undefined when there is nothing to hear, or when the microphone would hear it. */
  readonly onListen?: (() => void) | undefined;
  readonly onRedo?: (() => void) | undefined;
  readonly onStop?: () => void;
  readonly onUndo?: (() => void) | undefined;
  readonly songId: string;
}

/** What concerns the whole song. Its buttons keep their place and their size. */
export const EditorBar = ({
  listening,
  onListen,
  onRedo,
  onStop,
  onUndo,
  songId,
}: EditorBarProps) => (
  <section
    aria-label="Morceau entier"
    className="bg-background pb-safe-2 beside:order-none beside:p-0 bottom-0 z-10 order-last flex gap-2 pt-2 [@media(height>=15rem)]:sticky"
  >
    <Button
      aria-label="Annuler la modification"
      disabled={onUndo === undefined}
      onClick={onUndo}
      size="touch-icon"
      variant="outline"
    >
      <Undo2Icon />
    </Button>
    <Button
      aria-label="Rétablir la modification"
      disabled={onRedo === undefined}
      onClick={onRedo}
      size="touch-icon"
      variant="outline"
    >
      <Redo2Icon />
    </Button>
    <Button
      disabled={onListen === undefined}
      onClick={listening ? onStop : onListen}
      size="touch-share"
      variant="outline"
    >
      {listening ? <SquareIcon /> : <Volume2Icon />}
      {listening ? "Arrêter" : "Écouter"}
    </Button>
    <Link
      aria-label="Jouer ce morceau"
      className={buttonVariants({ size: "touch-share" })}
      params={{ songId }}
      to="/songs/$songId"
    >
      <PlayIcon aria-hidden />
      Jouer
    </Link>
  </section>
);
