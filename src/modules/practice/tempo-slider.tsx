import { useHydrated } from "@tanstack/react-router";
import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { Slider } from "#/components/ui/slider.tsx";
import { FASTEST_TEMPO, SLOWEST_TEMPO } from "#/music/song/tempo.ts";

interface TempoSliderProps {
  readonly onTempoChange: (tempo: number) => void;
  readonly tempo: number;
}

export const TempoSlider = ({ onTempoChange, tempo }: TempoSliderProps) => {
  const hydrated = useHydrated();

  return (
    <div className="flex min-w-60 flex-1 items-center gap-3">
      <Button
        aria-label="Ralentir"
        disabled={!hydrated || tempo <= SLOWEST_TEMPO}
        onClick={() => {
          onTempoChange(tempo - 1);
        }}
        size="touch-icon"
        variant="outline"
      >
        <MinusIcon />
      </Button>
      <output className="w-11 shrink-0 text-center text-lg font-semibold tabular-nums">
        {tempo}
      </output>
      <Slider
        aria-label="Tempo"
        disabled={!hydrated}
        max={FASTEST_TEMPO}
        min={SLOWEST_TEMPO}
        onValueChange={onTempoChange}
        value={tempo}
      />
      <Button
        aria-label="Accélérer"
        disabled={!hydrated || tempo >= FASTEST_TEMPO}
        onClick={() => {
          onTempoChange(tempo + 1);
        }}
        size="touch-icon"
        variant="outline"
      >
        <PlusIcon />
      </Button>
    </div>
  );
};
