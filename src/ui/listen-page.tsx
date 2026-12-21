import { useHydrated } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { openMicrophone } from "#/audio/microphone.ts";
import type { Microphone } from "#/audio/microphone.ts";
import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import type { HeardNote } from "#/audio/note-tracker.ts";
import { noteName, octave } from "#/music/pitch.ts";

type Status = "off" | "opening" | "listening" | "measuring" | "refused";

type RoundTrip = number | "unheard" | undefined;

const MESSAGES: Record<Status, string> = {
  listening: "J’écoute : joue une note à la fois.",
  measuring: "Mesure en cours : ne joue pas, laisse le son sortir.",
  off: "Rien n’est enregistré : le son reste sur ton appareil.",
  opening: "Autorise le micro dans ton navigateur.",
  refused:
    "Le micro n’est pas accessible. Autorise-le pour ce site, puis réessaie.",
};

const milliseconds = (seconds: number) => `${Math.round(seconds * 1000)} ms`;

const roundTripText = (roundTrip: RoundTrip) => {
  if (roundTrip === undefined) {
    return "–";
  }

  return roundTrip === "unheard"
    ? "Bips non entendus : monte le volume, sans casque"
    : milliseconds(roundTrip);
};

const buttonClass =
  "min-h-12 rounded-full bg-black px-6 text-white disabled:opacity-40 dark:bg-white dark:text-black";

export const ListenPage = () => {
  const hydrated = useHydrated();
  const microphone = useRef<Microphone>(undefined);
  const tracking = useRef(SILENT);
  const [status, setStatus] = useState<Status>("off");
  const [note, setNote] = useState<HeardNote>();
  const [roundTrip, setRoundTrip] = useState<RoundTrip>();

  useEffect(
    () => () => {
      void microphone.current?.close();
    },
    []
  );

  const start = async () => {
    setStatus("opening");

    tracking.current = SILENT;

    try {
      microphone.current = await openMicrophone((reading) => {
        tracking.current = trackNote(tracking.current, reading);

        if (tracking.current.started !== undefined) {
          setNote(tracking.current.started);
        }
      });
      setStatus("listening");
    } catch {
      setStatus("refused");
    }
  };

  const stop = async () => {
    await microphone.current?.close();
    microphone.current = undefined;
    setNote(undefined);
    setStatus("off");
  };

  const measure = async () => {
    setStatus("measuring");
    setRoundTrip((await microphone.current?.measureRoundTrip()) ?? "unheard");
    setNote(undefined);
    setStatus("listening");
  };

  const open = status === "listening" || status === "measuring";

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-8 p-6 text-center">
      <h1 className="text-xl font-semibold">Test du micro</h1>
      <p aria-live="polite" className="text-8xl font-bold" data-testid="note">
        {note === undefined
          ? "–"
          : `${noteName(note.midi)}${octave(note.midi)}`}
      </p>
      <output>{MESSAGES[status]}</output>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          className={buttonClass}
          disabled={!hydrated || status === "opening" || status === "measuring"}
          onClick={() => {
            void (open ? stop() : start());
          }}
          type="button"
        >
          {open ? "Arrêter" : "Écouter"}
        </button>
        <button
          className={buttonClass}
          disabled={status !== "listening"}
          onClick={() => {
            void measure();
          }}
          type="button"
        >
          Mesurer la latence
        </button>
      </div>
      <dl className="grid gap-4 text-sm">
        <div>
          <dt>De l’attaque à la note reconnue</dt>
          <dd className="text-lg tabular-nums" data-testid="delay">
            {note === undefined ? "–" : milliseconds(note.delay)}
          </dd>
        </div>
        <div>
          <dt>Du haut-parleur au micro</dt>
          <dd className="text-lg tabular-nums" data-testid="round-trip">
            {roundTripText(roundTrip)}
          </dd>
        </div>
      </dl>
    </main>
  );
};
