import { Button } from "#/components/ui/button.tsx";
import { noteName } from "#/music/pitch.ts";

const PITCHES = Array.from({ length: 12 }, (_, pitch) => pitch);

interface NotePaletteProps {
  /** `pitch` counts semitones from C, or is undefined for a rest. */
  readonly onAdd: (pitch: number | undefined) => void;
}

export const NotePalette = ({ onAdd }: NotePaletteProps) => (
  <section aria-labelledby="add-title" className="grid gap-2">
    <h2 className="font-semibold" id="add-title">
      Ajouter après
    </h2>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
      {PITCHES.map((pitch) => (
        <Button
          key={pitch}
          onClick={() => {
            onAdd(pitch);
          }}
          size="touch"
          variant="secondary"
        >
          {noteName(pitch)}
        </Button>
      ))}
      <Button
        className="col-span-2"
        onClick={() => {
          onAdd(undefined);
        }}
        size="touch"
        variant="outline"
      >
        Silence
      </Button>
    </div>
  </section>
);
