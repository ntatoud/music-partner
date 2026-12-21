import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "#/components/ui/button.tsx";
import { Slider } from "#/components/ui/slider.tsx";

const SLOWEST = 40;
const FASTEST = 208;

interface TempoSliderProps {
  readonly onTempoChange: (tempo: number) => void;
  readonly tempo: number;
}

export const TempoSlider = ({ onTempoChange, tempo }: TempoSliderProps) => (
  <div className="flex items-center gap-3">
    <Button
      aria-label="Ralentir"
      disabled={tempo <= SLOWEST}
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
      max={FASTEST}
      min={SLOWEST}
      onValueChange={onTempoChange}
      value={tempo}
    />
    <Button
      aria-label="Accélérer"
      disabled={tempo >= FASTEST}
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
