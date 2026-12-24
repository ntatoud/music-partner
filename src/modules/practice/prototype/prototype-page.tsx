import { useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import type { MouseEvent } from "react";

import { PracticePage } from "#/modules/practice/practice-page.tsx";
import { useDemo } from "#/modules/practice/prototype/demo.ts";
import type { Look } from "#/modules/practice/prototype/demo.ts";
import { PrototypeBar } from "#/modules/practice/prototype/prototype-bar.tsx";
import type { Version } from "#/modules/practice/prototype/prototype-bar.tsx";
import { VariantA } from "#/modules/practice/prototype/variant-a.tsx";
import { VariantB } from "#/modules/practice/prototype/variant-b.tsx";
import { VariantC } from "#/modules/practice/prototype/variant-c.tsx";
import { usePractice } from "#/modules/practice/use-practice.ts";
import { useWakeLock } from "#/modules/practice/use-wake-lock.ts";
import type { Song } from "#/music/song/song.ts";

const VARIANTS = { A: VariantA, B: VariantB, C: VariantC };

const isControl = (target: EventTarget) =>
  target instanceof Element &&
  target.closest(
    "a, button, input, canvas, [role=radio], [role=slider], [data-prototype-bar]"
  ) !== null;

interface PrototypePageProps {
  readonly look: Look | undefined;
  readonly onVersionChange: (version: Version) => void;
  readonly song: Song;
  readonly version: Version;
}

/**
 * PROTOTYPE, not to be merged. The question: which way to show the neck is read
 * best at one metre? Three versions of the practice screen and the one of today,
 * on the real route, with `?variant=now|A|B|C`. A demo stands for the microphone.
 */
export const PrototypePage = ({
  look,
  onVersionChange,
  song,
  version,
}: PrototypePageProps) => {
  const [chosenTempo, setChosenTempo] = useState<number>();
  const [usesMic, setUsesMic] = useState(false);
  const tempo = chosenTempo ?? song.tempo;
  const ready = useHydrated();
  const real = usePractice(song, tempo);
  const demo = useDemo(song, look ?? "ready", look === undefined);
  const isReal = usesMic || real.activity === "listening";

  const practice = isReal
    ? real
    : {
        ...demo.practice,
        listen: async () => {
          demo.pause();
          await real.listen(demo.practice.index);
        },
      };

  useWakeLock(true);

  const tap = ({ target }: MouseEvent) => {
    if (!isReal && !isControl(target)) {
      demo.tap();
    }
  };

  const Variant = version === "now" ? undefined : VARIANTS[version];

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- a tap anywhere is a shortcut of the prototype: its bar has the same buttons
    <div onClick={tap}>
      {Variant === undefined ? (
        <PracticePage practice={practice} song={song} />
      ) : (
        <Variant
          onTempoChange={setChosenTempo}
          practice={practice}
          ready={ready}
          song={song}
          tempo={tempo}
        />
      )}
      <PrototypeBar
        demo={demo}
        onMicChange={setUsesMic}
        onVersionChange={onVersionChange}
        songId={song.id}
        usesMic={usesMic}
        version={version}
      />
    </div>
  );
};
