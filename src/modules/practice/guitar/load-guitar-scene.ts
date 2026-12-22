import type {
  FretRange,
  GuitarScene,
} from "#/modules/practice/guitar/scene.ts";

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
  try {
    const { createGuitarScene } =
      await import("#/modules/practice/guitar/scene.ts");

    if (!signal.aborted) {
      const scene = createGuitarScene(container, range);

      signal.addEventListener("abort", scene.dispose, { once: true });
      onReady(scene);
    }
  } catch {
    if (!signal.aborted) {
      onFail();
    }
  }
};
