import { Result } from "better-result";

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
): Promise<Result<undefined, string>> => {
  const { SpeechRecognition } = globalThis.window;

  if (!isLocal(SpeechRecognition)) {
    return Result.err("unavailable");
  }

  const stopped = Promise.withResolvers<boolean>();

  signal.addEventListener(
    "abort",
    () => {
      stopped.resolve(false);
    },
    { once: true }
  );

  const ready = await Result.tryPromise(
    async () =>
      await Promise.race([isModelReady(SpeechRecognition), stopped.promise])
  );

  if (signal.aborted) {
    return Result.ok(undefined);
  }

  if (ready.isErr() || !ready.value) {
    return Result.err("unavailable");
  }

  const recognition = new SpeechRecognition();
  const ended = Promise.withResolvers<Result<undefined, string>>();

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
      ended.resolve(Result.err(String(event.error)));
    }
  });
  recognition.addEventListener("end", () => {
    ended.resolve(Result.ok(undefined));
  });
  signal.addEventListener(
    "abort",
    () => {
      recognition.stop();
    },
    { once: true }
  );

  const started = Result.try(() => {
    recognition.start();
  });

  return started.isOk() ? await ended.promise : Result.err("unavailable");
};
