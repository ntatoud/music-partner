import { useEffect, useRef, useState } from "react";

import { openMicrophone } from "#/audio/microphone.ts";
import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import { struckNote } from "#/audio/transcribe.ts";
import type { StruckNote } from "#/audio/transcribe.ts";

type Status = "off" | "opening" | "recording" | "refused";

/** Keeps the notes heard by the microphone, never the sound itself. */
export const useRecorder = () => {
  const session = useRef<AbortController>(undefined);
  const tracking = useRef(SILENT);
  const [status, setStatus] = useState<Status>("off");
  const [struck, setStruck] = useState<readonly StruckNote[]>([]);

  useEffect(
    () => () => {
      session.current?.abort();
    },
    []
  );

  const start = async () => {
    const controller = new AbortController();
    const { signal } = controller;
    const notes: StruckNote[] = [];

    session.current = controller;
    tracking.current = SILENT;
    setStruck([]);
    setStatus("opening");

    const microphone = await openMicrophone((reading) => {
      tracking.current = trackNote(tracking.current, reading);

      const note = struckNote(tracking.current, notes.at(-1));

      if (note !== undefined && !signal.aborted) {
        notes.push(note);
        setStruck([...notes]);
      }
    });

    if (microphone.isErr()) {
      if (!signal.aborted) {
        setStatus("refused");
      }

      return;
    }

    const close = () => {
      void microphone.value.close();
    };

    if (signal.aborted) {
      close();
    } else {
      signal.addEventListener("abort", close, { once: true });
      setStatus("recording");
    }
  };

  const stop = () => {
    session.current?.abort();
    setStruck([]);
    setStatus("off");
  };

  return { start, status, stop, struck };
};
