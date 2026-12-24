import { cn } from "cn";
import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { Button } from "#/components/ui/button.tsx";
import { GuitarView } from "#/modules/guitar/guitar-view.tsx";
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
import { SongStrip } from "#/modules/practice/song-strip.tsx";
import { fretRangeOf, measuresOf } from "#/music/song/song.ts";

const INLAYS = new Set([3, 5, 7, 9, 12, 15, 17, 19]);
const MANY_FRETS = 9;
const NOTHING_TICKED: ReadonlySet<number> = new Set();

const KINDS = {
  muted: { className: "fill-(--unplayed-fill) stroke-white", dash: undefined },
  next: { className: "fill-(--next-fill) stroke-white", dash: "10 7" },
  open: {
    className: "fill-white stroke-(--play-fill) [stroke-width:7px]",
    dash: undefined,
  },
  play: { className: "fill-(--play-fill) stroke-white", dash: undefined },
  right: { className: "fill-(--success-fill) stroke-white", dash: undefined },
};

interface MarkProps {
  readonly children?: ReactNode;
  readonly kind: keyof typeof KINDS;
  readonly single: boolean;
  readonly testId?: string;
  readonly x: number | string;
  readonly y: string;
}

const Mark = ({ children, kind, single, testId, x, y }: MarkProps) => {
  const { className, dash } = KINDS[kind];

  return (
    <svg className="overflow-visible" x={x} y={y}>
      <g className="roomy:scale-150">
        <g
          className={
            kind === "right"
              ? "scale-150 opacity-0 transition duration-700 starting:scale-100 starting:opacity-100"
              : undefined
          }
        >
          <circle
            className={className}
            data-testid={testId}
            r={single ? 27 : 21.5}
            strokeDasharray={dash}
            strokeWidth={3}
          />
          <text
            className="text-stage-sm fill-white font-bold"
            dominantBaseline="central"
            textAnchor="middle"
          >
            {children}
          </text>
        </g>
      </g>
    </svg>
  );
};

interface DrawingProps {
  readonly marks: Marks;
  readonly range: { readonly from: number; readonly to: number };
}

const along = (fret: number) => 1 - 2 ** (-fret / 12);

const yOf = (string: number, share: number) => {
  const edge = 9.5 - 1.5 * share;

  return `${edge + ((string - 1) / 5) * (100 - 2 * edge)}%`;
};

const Drawing = ({ marks, range: { from, to } }: DrawingProps) => {
  const { barres, coming, muted, open, playing, pressed, right, rightKey } =
    marks;

  const single = playing.length < 2;

  const shareOf = (fret: number) =>
    ((along(fret) - along(from)) / (along(to) - along(from))) * 0.985;

  const middle = (fret: number) => (shareOf(fret - 1) + shareOf(fret)) / 2;
  const xOf = (fret: number) => `${middle(fret) * 100}%`;

  const frets = Array.from(
    { length: to - from },
    (_, index) => from + index + 1
  );

  const labelled = frets.filter(
    (fret) =>
      to - from <= MANY_FRETS ||
      INLAYS.has(fret) ||
      playing.some((position) => position.fret === fret)
  );

  return (
    <div
      className="roomy:pl-24 roomy:pr-8 absolute inset-0 overflow-hidden pr-5 pl-15"
      data-testid="drawing"
    >
      <svg
        className="h-[calc(100%-2rem)] w-full overflow-visible"
        data-testid="board"
      >
        <defs>
          <linearGradient id="neck-wood" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--board-light)" />
            <stop offset="0.5" stopColor="var(--board)" />
            <stop offset="1" stopColor="var(--board-dark)" />
          </linearGradient>
          <linearGradient id="neck-fret" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--fret)" />
            <stop offset="0.5" stopColor="var(--nut)" />
            <stop offset="1" stopColor="var(--fret)" />
          </linearGradient>
        </defs>
        <rect
          fill={from === 0 ? "var(--headstock)" : "url(#neck-wood)"}
          height="100%"
          width="100"
          x="-100"
        />
        <rect fill="url(#neck-wood)" height="100%" width="115%" />
        {frets.map((fret) => (
          <svg className="overflow-visible" key={fret} x={xOf(fret)} y="50%">
            {INLAYS.has(fret) && (
              <circle fill="var(--inlay)" r={fret === 12 ? 11 : 8} />
            )}
          </svg>
        ))}
        {frets.map((fret) => (
          <svg
            className="overflow-visible"
            key={fret}
            x={`${shareOf(fret) * 100}%`}
          >
            <rect fill="url(#neck-fret)" height="100%" width="5" x="-2.5" />
          </svg>
        ))}
        {from === 0 && (
          <rect fill="var(--nut)" height="100%" width="10" x="-10" />
        )}
        {STRINGS.map((string) => (
          <line
            key={string}
            stroke={string > 3 ? "var(--bronze)" : "var(--string)"}
            strokeWidth={1.5 + string * 0.7}
            x1="-100"
            x2="115%"
            y1={yOf(string, 0)}
            y2={yOf(string, 1.15)}
          />
        ))}
        {playing.map(({ fret, string }) => {
          const start = fret === 0 ? 0 : middle(fret);

          return ["white", "var(--play-fill)"].map((color, layer) => (
            <line
              key={`${string}-${color}`}
              stroke={color}
              strokeWidth={layer === 0 ? 11 : 7}
              x1={`${start * 100}%`}
              x2="115%"
              y1={yOf(string, start)}
              y2={yOf(string, 1.15)}
            />
          ));
        })}
        {barres.map(({ finger, fret, high, low }) => (
          <g key={finger}>
            {["stroke-white", "stroke-(--play-fill)"].map((color, layer) => (
              <line
                className={cn(
                  color,
                  layer === 0
                    ? "roomy:[stroke-width:69px] [stroke-width:46px]"
                    : "roomy:[stroke-width:60px] [stroke-width:40px]"
                )}
                key={color}
                strokeLinecap="round"
                x1={xOf(fret)}
                x2={xOf(fret)}
                y1={yOf(high, middle(fret))}
                y2={yOf(low, middle(fret))}
              />
            ))}
            <svg className="overflow-visible" x={xOf(fret)} y="50%">
              <text
                className="text-stage-sm roomy:scale-150 fill-white font-bold"
                dominantBaseline="central"
                textAnchor="middle"
              >
                {finger}
              </text>
            </svg>
          </g>
        ))}
        {coming !== undefined && (
          <Mark
            key={keyOf(coming)}
            kind="next"
            single={single}
            x={coming.fret === 0 ? -34 : xOf(coming.fret)}
            y={yOf(coming.string, coming.fret === 0 ? 0 : middle(coming.fret))}
          >
            {coming.fret === 0 ? "" : numberOf(coming)}
          </Mark>
        )}
        {muted.map((string) => (
          <Mark
            key={string}
            kind="muted"
            single={false}
            x={-34}
            y={yOf(string, 0)}
          >
            ×
          </Mark>
        ))}
        {open.map(({ string }) => (
          <Mark
            key={string}
            kind="open"
            single={single}
            testId="mark"
            x={-34}
            y={yOf(string, 0)}
          />
        ))}
        {pressed.map((position) => (
          <Mark
            key={keyOf(position)}
            kind="play"
            single={single}
            testId="mark"
            x={xOf(position.fret)}
            y={yOf(position.string, middle(position.fret))}
          >
            {numberOf(position)}
          </Mark>
        ))}
        {right !== undefined && (
          <Mark
            key={rightKey}
            kind="right"
            single
            x={right.fret === 0 ? -34 : xOf(right.fret)}
            y={yOf(right.string, right.fret === 0 ? 0 : middle(right.fret))}
          >
            ✓
          </Mark>
        )}
        {labelled.map((fret) => (
          <svg className="overflow-visible" key={fret} x={xOf(fret)} y="100%">
            <text
              className={cn(
                "text-2xl tabular-nums",
                playing.some((position) => position.fret === fret)
                  ? "fill-play font-bold"
                  : "fill-muted-foreground"
              )}
              textAnchor="middle"
              y={25}
            >
              {fret}
            </text>
          </svg>
        ))}
      </svg>
    </div>
  );
};

/**
 * The drawing comes first and never moves: every fret of the song, with the
 * proportions of a real neck. The 3D guitar takes the same box on demand.
 */
export const VariantC = ({
  onTempoChange,
  practice,
  ready,
  song,
  tempo,
}: VariantProps & {
  readonly onTempoChange: (tempo: number) => void;
  readonly tempo: number;
}) => {
  const [solid, setSolid] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const range = useMemo(() => fretRangeOf(song), [song]);
  const measures = useMemo(() => measuresOf(song), [song]);
  const parts = { practice, ready, song };
  const { goTo, heard, index } = practice;

  const marks = useMemo(
    () => marksOf(song, index, heard),
    [heard, index, song]
  );

  const settle = useCallback(() => {
    setDrawn(true);
  }, []);

  const step = useMemo(
    () => ({
      coming: marks.coming === undefined ? [] : [marks.coming],
      playing: marks.playing,
    }),
    [marks]
  );

  const right = useMemo(
    () => (marks.right === undefined ? undefined : [marks.right]),
    [marks]
  );

  return (
    <main className="side:grid-cols-[19rem_minmax(0,1fr)] side:grid-rows-[auto_auto_minmax(0,1fr)_auto] side:gap-x-4 side:[grid-template-areas:'head_neck'_'now_neck'_'verdict_neck'_'acts_strip'] roomy:gap-y-4 side:roomy:grid-cols-[24rem_minmax(0,1fr)] grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto_auto_auto_auto] gap-y-1.5 overflow-hidden px-4 pt-1 pb-3 [grid-template-areas:'head'_'neck'_'now'_'verdict'_'strip'_'acts']">
      <Header {...parts}>
        <Button
          aria-pressed={solid}
          onClick={() => {
            setDrawn(false);
            setSolid((before) => !before);
          }}
          size="touch"
          variant={solid ? "default" : "outline"}
        >
          3D
        </Button>
      </Header>
      <div
        aria-hidden
        className="side:mx-0 side:-mr-4 relative -mx-4 min-h-0 [grid-area:neck]"
        data-testid="neck"
      >
        {!(solid && drawn) && <Drawing marks={marks} range={range} />}
        {solid && (
          <div className={cn("absolute inset-0", !drawn && "opacity-0")}>
            <GuitarView
              onSettled={settle}
              range={range}
              right={right}
              ringing={practice.activity === "listening"}
              step={step}
            />
          </div>
        )}
      </div>
      <div className="roomy:h-30 side:h-27 side:roomy:h-40 side:content-start side:gap-y-1 side:grid-cols-[minmax(0,1fr)_7rem] roomy:grid-cols-[minmax(0,1fr)_17rem_11rem] side:roomy:grid-cols-[minmax(0,1fr)_9rem] grid h-19 grid-cols-[minmax(0,1fr)_6.25rem_5.75rem] items-center gap-2 [grid-area:now]">
        <NoteName {...parts} />
        <WhereTo
          className="roomy:text-stage-sm side:hidden roomy:grid side:roomy:hidden grid self-start pt-0.5 text-lg leading-none"
          {...parts}
        />
        <NextName {...parts} />
        <WhereTo
          className="side:flex side:roomy:text-3xl col-span-2 hidden gap-x-2 text-2xl leading-none"
          isInline
          {...parts}
        />
      </div>
      <Verdict
        className="side:h-full roomy:h-20 side:roomy:h-full h-12 [grid-area:verdict]"
        {...parts}
      />
      <div className="side:[&>div]:ml-0 side:[&>div]:pl-0 min-w-0 [grid-area:strip] [&>div]:[scrollbar-width:none] [&>div]:py-0 [&>div::-webkit-scrollbar]:hidden">
        <SongStrip
          disabled={!ready}
          index={index}
          measures={measures}
          onIndexChange={goTo}
          right={NOTHING_TICKED}
          song={song}
        />
      </div>
      <Actions onTempoChange={onTempoChange} tempo={tempo} {...parts} />
    </main>
  );
};
