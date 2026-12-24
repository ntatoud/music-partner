import { Link, useHydrated } from "@tanstack/react-router";
import { cn } from "cn";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { LOOKS } from "#/modules/practice/prototype/demo.ts";
import type { Demo, Look } from "#/modules/practice/prototype/demo.ts";
import { EXAMPLES } from "#/music/examples/examples.ts";

export const VERSIONS = ["now", "A", "B", "C"] as const;

export type Version = (typeof VERSIONS)[number];

const ABOUT: Record<Version, string> = {
  A: "Le manche est à plat et montre les cinq cases sous la main. Il glisse quand la main bouge.",
  B: "Le manche est debout, comme une grille d’accord : le sillet en haut, la corde grave à gauche.",
  C: "Un grand dessin immobile de toutes les cases du morceau, et la guitare 3D à la demande.",
  now: "L’écran d’aujourd’hui, pour comparer.",
};

const LOOK_NAMES: Record<Look, string> = {
  finished: "Fini",
  octave: "Octave",
  playing: "Joue",
  ready: "Prêt",
  right: "Juste",
  wrong: "Faux",
};

interface PrototypeBarProps {
  readonly demo: Demo;
  readonly onMicChange: (mic: boolean) => void;
  readonly onVersionChange: (version: Version) => void;
  readonly songId: string;
  readonly usesMic: boolean;
  readonly version: Version;
}

const BUTTON = "grid size-11 shrink-0 place-items-center";
const CHIP = "min-h-11 rounded-lg px-3 font-medium disabled:opacity-40";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.closest("input, textarea, [contenteditable], [role=radiogroup]") !==
    null;

/** Not part of the design: it changes the version, the song and the state. */
export const PrototypeBar = ({
  demo,
  onMicChange,
  onVersionChange,
  songId,
  usesMic,
  version,
}: PrototypeBarProps) => {
  const [open, setOpen] = useState(false);
  const canListen = useHydrated() && isSecureContext;

  useEffect(() => {
    const turn = (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

      if (step !== undefined && !isTyping(event.target)) {
        onVersionChange(
          VERSIONS.at((VERSIONS.indexOf(version) + step) % VERSIONS.length) ??
            "A"
        );
      }
    };

    addEventListener("keydown", turn);

    return () => {
      removeEventListener("keydown", turn);
    };
  }, [onVersionChange, version]);

  const other = (step: number) => () => {
    onVersionChange(
      VERSIONS.at((VERSIONS.indexOf(version) + step) % VERSIONS.length) ?? "A"
    );
  };

  return (
    <div
      className="side:left-18 side:translate-x-0 side:justify-items-start fixed top-1 left-1/2 z-50 grid w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 justify-items-center gap-2 text-base"
      data-prototype-bar
    >
      <div className="flex items-center rounded-full bg-(--prototype) text-white shadow-lg">
        <button
          aria-label="Version précédente"
          className={BUTTON}
          onClick={other(-1)}
          type="button"
        >
          <ChevronLeftIcon />
        </button>
        <button
          aria-expanded={open}
          className="min-h-11 min-w-11 px-1 text-lg font-bold"
          onClick={() => {
            setOpen((before) => !before);
          }}
          type="button"
        >
          {version === "now" ? "Auj." : version}
        </button>
        <button
          aria-label="Version suivante"
          className={BUTTON}
          onClick={other(1)}
          type="button"
        >
          <ChevronRightIcon />
        </button>
      </div>
      {open && (
        <div className="grid max-h-[calc(100dvh-4rem)] w-88 max-w-full gap-3 overflow-y-auto rounded-2xl bg-(--prototype) p-4 text-white shadow-lg">
          <p>{ABOUT[version]}</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(({ id, title }) => (
              <Link
                className={cn(
                  CHIP,
                  "grid place-items-center",
                  id === songId ? "bg-white text-black" : "bg-white/15"
                )}
                key={id}
                params={{ songId: id }}
                search={(before) => before}
                to="/songs/$songId"
              >
                {title}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {LOOKS.map((look) => (
              <button
                className={cn(
                  CHIP,
                  look === demo.look ? "bg-white text-black" : "bg-white/15"
                )}
                disabled={usesMic || !demo.looks.has(look)}
                key={look}
                onClick={() => {
                  demo.show(look);
                }}
                type="button"
              >
                {LOOK_NAMES[look]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className={cn(CHIP, "flex items-center gap-2 bg-white/15")}
              disabled={usesMic}
              onClick={demo.running ? demo.pause : demo.resume}
              type="button"
            >
              {demo.running ? <PauseIcon /> : <PlayIcon />}
              {demo.running ? "Arrêter la démo" : "Lancer la démo"}
            </button>
            <button
              className={cn(CHIP, "bg-white/15")}
              disabled={!canListen}
              onClick={() => {
                onMicChange(!usesMic);
              }}
              type="button"
            >
              {usesMic ? "Revenir à la démo" : "Vrai micro"}
            </button>
          </div>
          <p className="text-sm">
            {canListen
              ? "Touche l’écran pour passer à l’état suivant."
              : "Touche l’écran pour passer à l’état suivant. Le vrai micro demande HTTPS."}
          </p>
        </div>
      )}
    </div>
  );
};
