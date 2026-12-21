import { useHydrated } from "@tanstack/react-router";
import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { Slider } from "#/components/ui/slider.tsx";

const SLOWEST = 40;
const FASTEST = 208;

interface TempoSliderProps {
  readonly onTempoChange: (tempo: number) => void;
  readonly tempo: number;
}

export const TempoSlider = ({ onTempoChange, tempo }: TempoSliderProps) => {
  const hydrated = useHydrated();

  return (
    <div className="flex items-center gap-3">
      <Button
        aria-label="Ralentir"
        disabled={!hydrated || tempo <= SLOWEST}
        onClick={() => {
          onTempoChange(tempo - 1);
        }}
        size="icon"
        variant="outline"
      >
        <MinusIcon />
      </Button>
      <Slider
        aria-label="Tempo"
        disabled={!hydrated}
        max={FASTEST}
        min={SLOWEST}
        onValueChange={onTempoChange}
        value={tempo}
      />
      <Button
        aria-label="Accélérer"
        disabled={!hydrated || tempo >= FASTEST}
        onClick={() => {
          onTempoChange(tempo + 1);
        }}
        size="icon"
        variant="outline"
      >
        <PlusIcon />
      </Button>
    </div>
  );
};
