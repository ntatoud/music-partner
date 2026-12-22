type Availability =
  | "available"
  | "downloadable"
  | "downloading"
  | "unavailable";

interface SpeechResultEvent extends Event {
  readonly results: Iterable<Iterable<{ readonly transcript: string }>>;
}

interface Recognition extends EventTarget {
  abort: () => void;
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  processLocally: boolean;
  start: () => void;
  stop: () => void;
}

interface RecognitionConstructor {
  readonly available: (options: LocalOptions) => Promise<Availability>;
  readonly install: (options: LocalOptions) => Promise<boolean>;
  new (): Recognition;
}

interface LocalOptions {
  readonly langs: readonly string[];
  readonly processLocally: true;
}

const FRENCH = "fr-FR";
const LOCAL: LocalOptions = { langs: [FRENCH], processLocally: true };

declare global {
  interface Window {
    readonly SpeechRecognition?: Partial<RecognitionConstructor> &
      (new () => Recognition);
  }
}

const isLocal = (
  recognition: Window["SpeechRecognition"]
): recognition is RecognitionConstructor =>
  recognition?.available !== undefined && recognition.install !== undefined;

const hasResults = (event: Event): event is SpeechResultEvent =>
  "results" in event;

/**
 * Whether this browser can be asked to keep the voice on the device. The
 * others would send it to a server of their maker: we never do.
 */
export const canRecogniseLocally = () =>
  isLocal(globalThis.window.SpeechRecognition);

const isModelReady = async (recognition: RecognitionConstructor) => {
  const availability = await recognition.available(LOCAL);

  return (
    availability === "available" ||
    (availability !== "unavailable" && (await recognition.install(LOCAL)))
  );
};

/**
 * Listens on the device only, until `signal` aborts. `onText` gets all that
 * was said so far. The browser downloads the French model the first time.
 */
export const recogniseSpeech = async (
  onText: (text: string) => void,
  signal: AbortSignal
) => {
  const { SpeechRecognition } = globalThis.window;

  if (!isLocal(SpeechRecognition) || !(await isModelReady(SpeechRecognition))) {
    throw new Error("No speech recognition on this device");
  }

  if (signal.aborted) {
    return;
  }

  const recognition = new SpeechRecognition();
  const ended = Promise.withResolvers<undefined>();

  recognition.lang = FRENCH;
  recognition.processLocally = true;
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.addEventListener("result", (event) => {
    if (hasResults(event)) {
      onText(
        Array.from(event.results, ([best]) => best?.transcript.trim()).join(" ")
      );
    }
  });
  recognition.addEventListener("error", (event) => {
    if ("error" in event && event.error !== "no-speech") {
      ended.reject(new Error(String(event.error)));
    }
  });
  recognition.addEventListener("end", () => {
    ended.resolve(undefined);
  });
  signal.addEventListener(
    "abort",
    () => {
      recognition.stop();
    },
    { once: true }
  );
  recognition.start();
  await ended.promise;
};
