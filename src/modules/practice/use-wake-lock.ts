import { useEffect } from "react";

const keepScreenOn = async (signal: AbortSignal) => {
  try {
    const lock = await navigator.wakeLock.request("screen");

    const release = () => {
      void lock.release();
    };

    if (signal.aborted) {
      release();
    } else {
      signal.addEventListener("abort", release, { once: true });
    }
  } catch {
    // WARNING: a browser may lack wake locks or refuse one; the screen then turns off as usual.
  }
};

/** Keeps the screen on while `active`: hands on a guitar cannot tap it. */
export const useWakeLock = (active: boolean) => {
  useEffect(() => {
    const over = new AbortController();

    const request = () => {
      if (active && document.visibilityState === "visible") {
        void keepScreenOn(over.signal);
      }
    };

    request();
    document.addEventListener("visibilitychange", request);

    return () => {
      document.removeEventListener("visibilitychange", request);
      over.abort();
    };
  }, [active]);
};
