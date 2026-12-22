import { useEffect, useRef, useState } from "react";

import { canRecogniseLocally, recogniseSpeech } from "#/audio/speech.ts";

type Speech = "listening" | "off" | "refused" | "unavailable";

/** Dictation with the microphone, where the voice can stay on the device. */
export const useSpeech = () => {
  const session = useRef<AbortController>(undefined);

  const [speech, setSpeech] = useState<Speech>(() =>
    canRecogniseLocally() ? "off" : "unavailable"
  );

  useEffect(
    () => () => {
      session.current?.abort();
    },
    []
  );

  const stop = () => {
    session.current?.abort();
  };

  const start = async (onText: (text: string) => void) => {
    const controller = new AbortController();

    session.current = controller;
    setSpeech("listening");

    try {
      await recogniseSpeech(onText, controller.signal);
      setSpeech("off");
    } catch {
      setSpeech("refused");
    }
  };

  return { speech, start, stop };
};
