import { cn } from "cn";
import { useEffect, useRef } from "react";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
import {
  DIGIT_SIZE,
  Disc,
  discSize,
} from "#/modules/practice/prototype/disc.tsx";
import {
  Actions,
  Header,
  NoteName,
  Verdict,
  WhereTo,
} from "#/modules/practice/prototype/parts.tsx";
import type { VariantProps } from "#/modules/practice/prototype/parts.tsx";
import {
  marksOf,
  keyOf,
  numberOf,
  STRINGS,
} from "#/modules/practice/prototype/steps.ts";
import type { Marks } from "#/modules/practice/prototype/steps.ts";
import {
  FRETS_SHOWN,
  isInside,
  windowsOf,
} from "#/modules/practice/prototype/windows.ts";
import { nameAt } from "#/modules/practice/prototype/words.ts";
import { LAST_FRET } from "#/music/guitar/tuning.ts";
import type { Position, StringNumber } from "#/music/guitar/tuning.ts";

const LOOKS = { chord: "card", note: "pill", rest: "ghost" } as const;
const INLAYS = [3, 5, 7, 9, 12, 15, 17, 19];
const CELL = 100 / FRETS_SHOWN;
const FRETS = Array.from({ length: LAST_FRET }, (_, index) => index + 1);

const EDGE = 9.6;
const GAP = (100 - 2 * EDGE) / 5;
const topOf = (string: number) => `${EDGE + (string - 1) * GAP}%`;
const middleOf = (fret: number) => `${(fret - 0.5) * CELL}%`;

const Sounding = ({ left, string }: { left: string; string: StringNumber }) => (
  <span
    className="absolute top-(--top) -right-[400%] left-(--left) h-2.5 -translate-y-1/2 border-y-2 border-white bg-(--play-fill)"
    style={{ "--left": left, "--top": topOf(string) }}
  />
);

interface NeckProps {
  readonly from: number;
  readonly marks: Marks;
}

interface BeyondProps {
  readonly fret: number;
  readonly from: number;
  readonly playing: readonly Position[];
}

const Beyond = ({ fret, from, playing }: BeyondProps) => {
  const isHigher = fret > from;
  const isPlayedOnTop = playing.every(({ string }) => string < 4);

  return (
    <span
      className={cn(
        "absolute top-(--top) z-20 -translate-y-1/2 rounded-full border-3 border-dashed border-white bg-(--unplayed-fill) px-3 pb-1 text-(length:--stage-sm) leading-none font-bold whitespace-nowrap text-white",
        isHigher ? "right-2" : "left-2"
      )}
      style={{ "--top": topOf(isPlayedOnTop ? 5 : 2) }}
    >
      {isHigher ? `case ${fret} ›` : `‹ case ${fret}`}
    </span>
  );
};

const Neck = ({ from, marks }: NeckProps) => {
  const {
    barres,
    coming,
    free,
    muted,
    open,
    playing,
    pressed,
    right,
    rightKey,
  } = marks;

  const slide = { "--shift": `-${from * CELL}%` };

  const sliding =
    "absolute inset-0 translate-x-(--shift) transition-transform duration-350 ease-out motion-reduce:transition-none";

  return (
    <div
      aria-hidden
      className="roomy:grid-cols-[7.5rem_1fr] side:mx-0 side:-mr-4 -mx-4 grid min-h-0 grid-cols-[3.75rem_1fr] grid-rows-[1fr_2rem] [grid-area:neck]"
      data-testid="neck"
      style={{
        "--digit": DIGIT_SIZE,
        "--disc": discSize(playing.length < 2, "16cqh"),
      }}
    >
      <div className="[container-type:size] relative">
        {free.map((string) => (
          <span
            className="text-muted-foreground absolute top-(--top) left-1/2 -translate-1/2 text-xl"
            key={string}
            style={{ "--top": topOf(string) }}
          >
            {string}
          </span>
        ))}
        {muted.map((string) => (
          <Disc key={string} kind="muted" left="50%" top={topOf(string)}>
            ×
          </Disc>
        ))}
        {coming?.fret === 0 && (
          <Disc
            key={keyOf(coming)}
            kind="next-on-page"
            left="50%"
            top={topOf(coming.string)}
          />
        )}
        {open.map(({ string }) => (
          <Disc
            key={string}
            kind="open"
            left="50%"
            testId="mark"
            top={topOf(string)}
          />
        ))}
        {right?.fret === 0 && (
          <Disc
            key={rightKey}
            kind="right"
            left="50%"
            top={topOf(right.string)}
          >
            ✓
          </Disc>
        )}
      </div>
      <div
        className="[container-type:size] relative overflow-hidden bg-(--board)"
        data-testid="board"
      >
        <div className={sliding} style={slide}>
          <span className="absolute inset-y-0 -left-1 w-3 bg-(--nut)" />
          {FRETS.map((fret) => (
            <span
              className="absolute inset-y-0 left-(--left) w-1 -translate-x-1/2 bg-(--fret)"
              key={fret}
              style={{ "--left": `${fret * CELL}%` }}
            />
          ))}
          {INLAYS.map((fret) => (
            <span
              className="absolute top-1/2 left-(--left) size-5 -translate-1/2 rounded-full bg-(--inlay)"
              key={fret}
              style={{ "--left": middleOf(fret) }}
            />
          ))}
        </div>
        {STRINGS.map((string) => (
          <span
            className="absolute inset-x-0 top-(--top) h-(--height) -translate-y-1/2 bg-(--string)"
            key={string}
            style={{
              "--height": `${1 + string * 0.6}px`,
              "--top": topOf(string),
            }}
          />
        ))}
        {open.map(({ string }) => (
          <Sounding key={string} left="0" string={string} />
        ))}
        <div className={sliding} style={slide}>
          {playing.flatMap(({ fret, string }) =>
            fret === 0
              ? []
              : [
                  <Sounding
                    key={keyOf({ fret, string })}
                    left={middleOf(fret)}
                    string={string}
                  />,
                ]
          )}
          {barres.map(({ finger, fret, high, low }) => (
            <span
              className="absolute top-(--top) left-(--left) z-10 grid h-(--height) w-(--disc) -translate-1/2 place-items-center rounded-full border-3 border-white bg-(--play-fill) text-(length:--digit) leading-none font-bold text-white"
              data-testid="mark"
              key={finger}
              style={{
                "--height": `calc(${(low - high) * GAP}% + var(--disc))`,
                "--left": middleOf(fret),
                "--top": topOf((low + high) / 2),
              }}
            >
              {finger}
            </span>
          ))}
          {coming !== undefined &&
            coming.fret > 0 &&
            isInside(coming, from) && (
              <Disc
                key={keyOf(coming)}
                kind="next"
                left={middleOf(coming.fret)}
                top={topOf(coming.string)}
              >
                {numberOf(coming)}
              </Disc>
            )}
          {pressed.map((position) => (
            <Disc
              key={keyOf(position)}
              kind="play"
              left={middleOf(position.fret)}
              testId="mark"
              top={topOf(position.string)}
            >
              {numberOf(position)}
            </Disc>
          ))}
          {right !== undefined && right.fret > 0 && (
            <Disc
              key={rightKey}
              kind="right"
              left={middleOf(right.fret)}
              top={topOf(right.string)}
            >
              ✓
            </Disc>
          )}
        </div>
        {coming !== undefined && !isInside(coming, from) && (
          <Beyond fret={coming.fret} from={from} playing={playing} />
        )}
      </div>
      <span />
      <div className="relative overflow-hidden">
        <div className={sliding} style={slide}>
          {FRETS.map((fret) => (
            <span
              className={cn(
                "absolute top-0.5 left-(--left) -translate-x-1/2 text-2xl leading-7 tabular-nums",
                playing.some((position) => position.fret === fret)
                  ? "text-play font-bold"
                  : "text-muted-foreground"
              )}
              key={fret}
              style={{ "--left": middleOf(fret) }}
            >
              {fret}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const BigStrip = ({ practice, ready, song }: VariantProps) => {
  const strip = useRef<HTMLDivElement>(null);
  const { goTo, index } = practice;

  useEffect(() => {
    const boxAt = (at: number) =>
      strip.current?.querySelector<HTMLElement>(`[data-index="${at}"]`)
        ?.offsetLeft ?? 0;

    strip.current?.scrollTo({ left: boxAt(index) - boxAt(0) });
  }, [index]);

  return (
    <div
      className="side:ml-0 side:pl-0 relative -mx-4 min-w-0 [scrollbar-width:none] overflow-x-auto px-4 [grid-area:strip] motion-safe:scroll-smooth"
      ref={strip}
    >
      <SegmentedControl
        aria-label="Position dans le morceau"
        className="w-max"
        disabled={!ready}
        onValueChange={(value) => {
          goTo(Number(value));
        }}
        value={String(index)}
      >
        {song.events.map((event, at) => (
          <SegmentedControlItem
            className="mr-1.5 h-14"
            data-index={at}
            data-testid={at === index + 1 ? "next" : undefined}
            // oxlint-disable-next-line react/no-array-index-key -- an event has no other identity, and its box keeps no state
            key={at}
            value={String(at)}
            variant={LOOKS[event.kind]}
          >
            <span className="text-stage-sm px-3 leading-none font-semibold">
              {event.kind === "rest" ? "–" : nameAt(song, event)}
            </span>
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
};

/**
 * The neck lies flat and keeps the scale of the fingers: it shows the five
 * frets under the hand, and slides when the hand moves.
 */
export const VariantA = ({
  onTempoChange,
  practice,
  ready,
  song,
  tempo,
}: VariantProps & {
  readonly onTempoChange: (tempo: number) => void;
  readonly tempo: number;
}) => {
  const from = windowsOf(song.events)[practice.index] ?? 0;
  const parts = { practice, ready, song };

  return (
    <main className="side:grid-cols-[19rem_minmax(0,1fr)] side:grid-rows-[auto_auto_minmax(0,1fr)_auto] side:gap-x-4 side:[grid-template-areas:'head_neck'_'now_neck'_'verdict_neck'_'acts_strip'] roomy:gap-y-4 side:roomy:grid-cols-[24rem_minmax(0,1fr)] grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_auto_minmax(0,1fr)_auto_auto] gap-y-2 overflow-hidden px-4 pt-1 pb-3 [grid-template-areas:'head'_'now'_'verdict'_'neck'_'strip'_'acts']">
      <Header {...parts} />
      <div className="side:h-25 roomy:h-28 roomy:grid-cols-[minmax(0,1fr)_17rem] side:grid-cols-[minmax(0,1fr)_8.5rem] side:roomy:grid-cols-[minmax(0,1fr)_10rem] grid h-20 grid-cols-[minmax(0,1fr)_9rem] items-center gap-4 [grid-area:now]">
        <NoteName {...parts} />
        <WhereTo
          className="roomy:text-stage-sm grid self-start pt-0.5 text-2xl leading-none"
          {...parts}
        />
      </div>
      <Verdict
        className="side:h-full roomy:h-20 side:roomy:h-full h-12 [grid-area:verdict]"
        {...parts}
      />
      <Neck from={from} marks={marksOf(song, practice.index, practice.heard)} />
      <BigStrip {...parts} />
      <Actions onTempoChange={onTempoChange} tempo={tempo} {...parts} />
    </main>
  );
};
