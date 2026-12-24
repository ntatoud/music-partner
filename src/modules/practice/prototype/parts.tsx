import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import {
  ArrowLeftIcon,
  CheckIcon,
  MicIcon,
  SquareIcon,
  Volume2Icon,
  XIcon,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { Button } from "#/components/ui/button.tsx";
import { nameAt, tell, whereTo } from "#/modules/practice/prototype/words.ts";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import type { Practising } from "#/modules/practice/use-practice.ts";
import { comingAfter, measuresOf } from "#/music/song/song.ts";
import type { Song } from "#/music/song/song.ts";

export interface VariantProps {
  readonly practice: Practising;
  readonly ready: boolean;
  readonly song: Song;
}

interface HeaderProps extends VariantProps {
  readonly children?: ReactNode;
}

export const Header = ({ children, practice, song }: HeaderProps) => {
  const measures = measuresOf(song);
  const { activity, index } = practice;
  const done = activity === "finished" ? song.events.length : index;

  return (
    <header className="[grid-area:head]">
      <div className="flex h-12 items-center gap-3">
        <Link
          aria-label="Morceaux"
          className="grid size-12 shrink-0 place-items-center"
          to="/"
        >
          <ArrowLeftIcon aria-hidden />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">
          {song.title}
        </h1>
        <span className="text-muted-foreground whitespace-nowrap tabular-nums">
          <span className="side:sr-only side:roomy:not-sr-only">Mesure </span>
          {measures[index]} sur {measures.at(-1)}
        </span>
        {children}
      </div>
      <div aria-hidden className="bg-muted h-1 overflow-hidden rounded-full">
        <div
          className="bg-foreground h-full origin-left scale-x-(--share) transition-transform duration-200"
          style={{ "--share": String(done / song.events.length) }}
        />
      </div>
    </header>
  );
};

interface TextProps extends VariantProps {
  readonly className?: string;
}

interface WhereToProps extends TextProps {
  readonly isInline?: boolean;
}

export const NoteName = ({ className, practice, song }: TextProps) => (
  <p
    className={cn(
      "text-stage-lg leading-none font-bold whitespace-nowrap",
      className
    )}
    data-testid="now"
  >
    {nameAt(song, song.events[practice.index])}
  </p>
);

export const NextName = ({ className, practice, song }: TextProps) => (
  <p className={cn("whitespace-nowrap", className)}>
    <span className="text-muted-foreground block text-base leading-5">
      Ensuite
    </span>
    <span
      className="text-stage-sm roomy:text-stage-md block leading-none font-semibold"
      data-testid="next"
    >
      {nameAt(song, comingAfter(song, practice.index)) || "–"}
    </span>
  </p>
);

export const WhereTo = ({
  className,
  isInline = false,
  practice,
  song,
}: WhereToProps) => {
  const event = song.events[practice.index];
  const parts = event === undefined ? [] : whereTo(event);

  return (
    <p className={className} data-testid="words">
      {parts.map((part, at) => (
        <span className="whitespace-nowrap" key={part}>
          {part}
          {isInline && at < parts.length - 1 && (
            <span className="text-muted-foreground roomy:hidden side:roomy:inline">
              {" "}
              ·{" "}
            </span>
          )}
        </span>
      ))}
    </p>
  );
};

const SIGNS = {
  none: undefined,
  right: (
    <CheckIcon aria-label="Juste" className="size-[1em]" strokeWidth={4} />
  ),
  wrong: <XIcon aria-label="Faux" className="size-[1em]" strokeWidth={4} />,
};

const TONES = {
  none: "text-muted-foreground font-medium",
  right: "text-success font-bold",
  wrong: "text-wrong font-bold",
};

/** Its box has the same size whatever it says, and when it says nothing. */
export const Verdict = ({
  className,
  practice: { activity, heard },
  song,
}: TextProps) => {
  const { long, name, short, sign } = tell(song, activity, heard);

  return (
    <p
      className={cn(
        "overflow-hidden text-(length:--stage-sm) leading-none [&_svg]:mr-2 [&_svg]:inline [&_svg]:align-[-0.12em]",
        TONES[sign],
        className
      )}
      data-testid="verdict"
    >
      {activity === "refused" && (
        <span className="text-destructive block text-base" role="alert">
          Le micro n’est pas accessible. Autorise-le pour ce site, puis
          réessaie.
        </span>
      )}
      <span key={`${heard?.index ?? ""}${name}`}>
        {SIGNS[sign]}
        {name}
      </span>
      {short !== undefined && (
        <span className="side:hidden roomy:hidden"> {short}</span>
      )}
      {long !== undefined && (
        <span className="side:inline roomy:inline hidden">{long}</span>
      )}
    </p>
  );
};

interface ActionsProps extends VariantProps {
  readonly className?: string;
  readonly onTempoChange: (tempo: number) => void;
  readonly tempo: number;
}

/** « Arrêter » takes the place of « Jouer », and nothing else moves. */
export const Actions = ({
  className,
  onTempoChange,
  practice,
  ready,
  tempo,
}: ActionsProps) => {
  const { activity, listen, play, stop } = practice;
  const [choosing, setChoosing] = useState(false);

  const busy =
    activity === "opening" ||
    activity === "playing" ||
    activity === "listening";

  return (
    <div className={cn("relative flex gap-2 [grid-area:acts]", className)}>
      {choosing && !busy && (
        <div className="bg-popover absolute inset-x-0 bottom-full z-20 mb-2 rounded-xl border p-3 shadow-lg">
          <p className="mb-1 font-medium">Tempo d’écoute</p>
          <TempoSlider onTempoChange={onTempoChange} tempo={tempo} />
        </div>
      )}
      <Button
        disabled={!ready || busy}
        onClick={() => {
          void listen();
        }}
        size="touch-lg"
        variant="outline"
      >
        <span className="grid justify-items-center text-sm font-medium">
          <Volume2Icon />
          Écouter
        </span>
      </Button>
      <Button
        aria-expanded={choosing}
        disabled={!ready || busy}
        onClick={() => {
          setChoosing((before) => !before);
        }}
        size="touch-lg"
        variant="outline"
      >
        <span className="grid justify-items-center text-sm font-medium">
          <span className="text-lg leading-6 tabular-nums">{tempo}</span>
          Tempo
        </span>
      </Button>
      <Button
        className="min-w-0 flex-1"
        disabled={!ready}
        onClick={() => {
          setChoosing(false);

          if (busy) {
            stop();
          } else {
            void play();
          }
        }}
        size="touch-lg"
        variant={busy ? "outline" : "default"}
      >
        {busy ? <SquareIcon /> : <MicIcon />}
        {busy ? "Arrêter" : "Jouer"}
      </Button>
    </div>
  );
};
