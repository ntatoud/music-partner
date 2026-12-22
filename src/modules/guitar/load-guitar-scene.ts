import { Result } from "better-result";

import type { FretRange, GuitarScene } from "#/modules/guitar/scene.ts";

interface LoadOptions {
  readonly onFail: () => void;
  readonly onReady: (scene: GuitarScene) => void;
  /** Disposes of the scene, even when it is still loading. */
  readonly signal: AbortSignal;
}

/** Draws the guitar in `container`. Three.js is fetched only now. */
export const loadGuitarScene = async (
  container: HTMLElement,
  range: FretRange,
  { onFail, onReady, signal }: LoadOptions
) => {
  const loaded = await Result.tryPromise(
    async () => await import("#/modules/guitar/scene.ts")
  );

  if (signal.aborted) {
    return;
  }

  const scene = loaded.isOk()
    ? Result.try(() => loaded.value.createGuitarScene(container, range))
    : loaded;

  if (scene.isOk()) {
    signal.addEventListener("abort", scene.value.dispose, { once: true });
    onReady(scene.value);
  } else {
    onFail();
  }
};
