import { ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { loadGuitarScene } from "#/modules/practice/guitar/load-guitar-scene.ts";
import type {
  FretRange,
  GuitarScene,
  View,
} from "#/modules/practice/guitar/scene.ts";
import type { Position } from "#/music/guitar/tuning.ts";

export interface GuitarStep {
  readonly coming: readonly Position[];
  readonly playing: readonly Position[];
}

interface GuitarViewProps {
  /** Called once the guitar is drawn, or cannot be. */
  readonly onSettled: () => void;
  readonly range: FretRange;
  /** Positions just played right: a new array shows them again. */
  readonly right: readonly Position[] | undefined;
  /** Whether the strings move, as when the app plays them. */
  readonly ringing: boolean;
  /** What to play: a new object shows it again. */
  readonly step: GuitarStep;
}

export const GuitarView = ({
  onSettled,
  range,
  right,
  ringing,
  step,
}: GuitarViewProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<GuitarScene>();
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>("neck");

  useEffect(() => {
    const unmounted = new AbortController();

    if (container.current !== null) {
      void loadGuitarScene(container.current, range, {
        onFail: () => {
          setFailed(true);
          onSettled();
        },
        onReady: (loaded) => {
          setScene(loaded);
          onSettled();
        },
        signal: unmounted.signal,
      });
    }

    return () => {
      unmounted.abort();
    };
  }, [onSettled, range]);

  useEffect(() => {
    scene?.show(step.playing, step.coming, ringing);
  }, [ringing, scene, step]);

  useEffect(() => {
    if (right !== undefined) {
      scene?.cheer(right);
    }
  }, [right, scene]);

  const other = view === "neck" ? "guitar" : "neck";

  return (
    <div className="short:ml-0 relative -mx-4 min-h-0 min-w-0 flex-1">
      <div
        aria-hidden
        className="absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing"
        data-testid="guitar"
        ref={container}
      />
      {failed && (
        <p className="text-muted-foreground absolute inset-0 grid place-items-center text-center">
          La guitare 3D ne s’affiche pas sur ce navigateur.
        </p>
      )}
      {scene !== undefined && (
        <Button
          aria-label={
            view === "neck" ? "Voir toute la guitare" : "Voir le manche"
          }
          className="absolute top-0 right-4"
          onClick={() => {
            setView(other);
            scene.look(other);
          }}
          size="touch-icon"
          variant="secondary"
        >
          {view === "neck" ? <ZoomOutIcon /> : <ZoomInIcon />}
        </Button>
      )}
    </div>
  );
};
