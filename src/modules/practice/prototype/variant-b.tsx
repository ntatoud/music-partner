import { cn } from "cn";

import { Slider } from "#/components/ui/slider.tsx";
import {
  DIGIT_SIZE,
  Disc,
  discSize,
} from "#/modules/practice/prototype/disc.tsx";
import {
  Actions,
  Header,
  NextName,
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
import type { Position, StringNumber } from "#/music/guitar/tuning.ts";

const CELL = 100 / FRETS_SHOWN;

const leftOf = (string: StringNumber) => `${((6.5 - string) / 6) * 100}%`;

const Sounding = ({ string, top }: { string: StringNumber; top: string }) => (
  <span
    className="absolute top-(--top) bottom-0 left-(--left) w-2.5 -translate-x-1/2 border-x-2 border-white bg-(--play-fill)"
    style={{ "--left": leftOf(string), "--top": top }}
  />
);

interface ChartProps {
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
  const isPlayedOnRight = playing.every(({ string }) => string < 4);

  return (
    <span
      className={cn(
        "bg-background text-foreground border-foreground absolute z-20 rounded-full border-3 border-dashed px-3 pb-1 text-(length:--stage-sm) leading-none font-bold whitespace-nowrap",
        isHigher ? "bottom-1" : "top-3",
        isPlayedOnRight ? "left-2" : "right-2"
      )}
    >
      case {fret} {isHigher ? "↓" : "↑"}
    </span>
  );
};

const Chart = ({ from, marks }: ChartProps) => {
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

  const frets = Array.from(
    { length: FRETS_SHOWN },
    (_, index) => from + index + 1
  );

  const topOf = (fret: number) => `${(fret - from - 0.5) * CELL}%`;

  return (
    <div
      aria-hidden
      className="[container-type:size] min-h-0 [grid-area:neck]"
      data-testid="neck"
    >
      <div
        className="grid h-full grid-cols-[2rem_1fr] grid-rows-[clamp(3.75rem,13cqh,7.5rem)_1fr]"
        style={{
          "--digit": DIGIT_SIZE,
          "--disc": discSize(playing.length < 2, "min(15cqw, 16cqh)"),
        }}
      >
        <span />
        <div className="relative">
          {free.map((string) => (
            <span
              className="text-muted-foreground absolute bottom-1 left-(--left) -translate-x-1/2 text-xl leading-6"
              key={string}
              style={{ "--left": leftOf(string) }}
            >
              {string}
            </span>
          ))}
          {muted.map((string) => (
            <Disc key={string} kind="muted" left={leftOf(string)} top="50%">
              ×
            </Disc>
          ))}
          {coming?.fret === 0 && (
            <Disc
              key={keyOf(coming)}
              kind="next-on-page"
              left={leftOf(coming.string)}
              top="50%"
            />
          )}
          {open.map(({ string }) => (
            <Disc
              key={string}
              kind="open"
              left={leftOf(string)}
              testId="mark"
              top="50%"
            />
          ))}
          {right?.fret === 0 && (
            <Disc
              key={rightKey}
              kind="right"
              left={leftOf(right.string)}
              top="50%"
            >
              ✓
            </Disc>
          )}
        </div>
        <div className="relative">
          {frets.map((fret) => (
            <span
              className={cn(
                "absolute top-(--top) left-0 -translate-y-1/2 text-2xl tabular-nums",
                playing.some((position) => position.fret === fret)
                  ? "text-play font-bold"
                  : "text-muted-foreground"
              )}
              key={fret}
              style={{ "--top": topOf(fret) }}
            >
              {fret}
            </span>
          ))}
        </div>
        <div
          className="relative transition-opacity duration-200 starting:opacity-0"
          data-testid="board"
          key={from}
        >
          {STRINGS.map((string) => (
            <span
              className="bg-foreground/70 absolute inset-y-0 left-(--left) w-(--width) -translate-x-1/2"
              key={string}
              style={{
                "--left": leftOf(string),
                "--width": `${1 + string * 0.6}px`,
              }}
            />
          ))}
          <span
            className={cn(
              "bg-foreground absolute inset-x-[7%] top-0 -translate-y-1/2",
              from === 0 ? "h-2.5 rounded-sm" : "h-0.5 opacity-40"
            )}
          />
          {frets.map((fret) => (
            <span
              className="bg-foreground/40 absolute inset-x-[8.33%] top-(--top) h-0.5"
              key={fret}
              style={{ "--top": `${(fret - from) * CELL}%` }}
            />
          ))}
          {open.map(({ string }) => (
            <Sounding key={string} string={string} top="0" />
          ))}
          {playing.flatMap(({ fret, string }) =>
            fret === 0
              ? []
              : [
                  <Sounding
                    key={keyOf({ fret, string })}
                    string={string}
                    top={topOf(fret)}
                  />,
                ]
          )}
          {barres.map(({ finger, fret, high, low }) => (
            <span
              className="absolute top-(--top) left-(--left) z-10 grid h-(--disc) w-(--width) -translate-1/2 place-items-center rounded-full border-3 border-white bg-(--play-fill) text-(length:--digit) leading-none font-bold text-white"
              data-testid="mark"
              key={finger}
              style={{
                "--left": `${((13 - low - high) / 12) * 100}%`,
                "--top": topOf(fret),
                "--width": `calc(${((low - high) / 6) * 100}% + var(--disc))`,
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
                kind="next-on-page"
                left={leftOf(coming.string)}
                top={topOf(coming.fret)}
              >
                {numberOf(coming)}
              </Disc>
            )}
          {pressed.map((position) => (
            <Disc
              key={keyOf(position)}
              kind="play"
              left={leftOf(position.string)}
              testId="mark"
              top={topOf(position.fret)}
            >
              {numberOf(position)}
            </Disc>
          ))}
          {right !== undefined && right.fret > 0 && isInside(right, from) && (
            <Disc
              key={rightKey}
              kind="right"
              left={leftOf(right.string)}
              top={topOf(right.fret)}
            >
              ✓
            </Disc>
          )}
          {coming !== undefined && !isInside(coming, from) && (
            <Beyond fret={coming.fret} from={from} playing={playing} />
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * The neck stands up like a chord chart, whichever way the screen is held:
 * across the phone when it is upright, beside the text when there is width.
 */
export const VariantB = ({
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
  const { goTo } = practice;

  return (
    <main className="roomy:grid-cols-[minmax(0,1fr)_17rem] roomy:grid-rows-[auto_auto_auto_minmax(0,1fr)_auto_auto] roomy:gap-x-6 roomy:gap-y-4 roomy:[grid-template-areas:'head_head'_'neck_now'_'neck_words'_'neck_verdict'_'seek_seek'_'acts_acts'] side:grid-cols-[minmax(0,1fr)_20.5rem] side:grid-rows-[auto_auto_auto_minmax(0,1fr)_auto_auto] side:gap-x-4 side:[grid-template-areas:'head_neck'_'now_neck'_'words_neck'_'verdict_neck'_'seek_neck'_'acts_neck'] side:roomy:grid-cols-[minmax(0,1fr)_30rem] side:roomy:grid-rows-[auto_auto_auto_minmax(0,1fr)_auto_auto] side:roomy:[grid-template-areas:'head_neck'_'now_neck'_'words_neck'_'verdict_neck'_'seek_neck'_'acts_neck'] grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_auto_auto_minmax(0,1fr)_auto_auto] gap-y-1.5 overflow-hidden px-4 pt-1 pb-3 [grid-template-areas:'head'_'now'_'words'_'verdict'_'neck'_'seek'_'acts']">
      <Header {...parts} />
      <div className="roomy:h-52 roomy:grid-cols-1 roomy:content-start side:h-18 side:roomy:h-28 side:roomy:grid-cols-[minmax(0,1fr)_13rem] side:roomy:content-center grid h-20 grid-cols-[minmax(0,1fr)_7rem] items-center gap-4 [grid-area:now]">
        <NoteName {...parts} />
        <NextName {...parts} />
      </div>
      <WhereTo
        className="roomy:text-stage-sm roomy:h-36 roomy:flex-col roomy:gap-0 side:roomy:h-12 side:roomy:flex-row side:roomy:gap-x-4 side:text-stage-sm side:h-11 roomy:items-start side:roomy:items-center flex h-8 items-center gap-x-2 text-2xl leading-none [grid-area:words]"
        isInline
        {...parts}
      />
      <Verdict
        className="side:h-full roomy:h-full h-12 [grid-area:verdict]"
        {...parts}
      />
      <Chart
        from={from}
        marks={marksOf(song, practice.index, practice.heard)}
      />
      <div className="side:h-6 flex h-8 items-center [grid-area:seek]">
        <Slider
          aria-label="Position dans le morceau"
          disabled={!ready}
          max={song.events.length - 1}
          min={0}
          onValueChange={goTo}
          value={practice.index}
        />
      </div>
      <Actions onTempoChange={onTempoChange} tempo={tempo} {...parts} />
    </main>
  );
};
