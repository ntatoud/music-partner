import { Result } from "better-result";

import { pluck } from "#/audio/pluck.ts";
import { secondsOf } from "#/music/song/duration.ts";
import { midisOf } from "#/music/song/song.ts";
import type { Song } from "#/music/song/song.ts";

const COUNT_IN = 0.15;
const AHEAD = 0.3;
const STRUM = 0.012;
const RELEASE = 0.08;

const BODY = [
  { Q: 1.2, frequency: 110, gain: 4 },
  { Q: 1.4, frequency: 230, gain: 4 },
  { Q: 0.8, frequency: 3200, gain: -4 },
];

interface PlaySongOptions {
  /** Read before each event, so the tempo can change while the song plays. */
  readonly getTempo: () => number;
  /** Called with the index of each event when it sounds. */
  readonly onEvent?: (index: number) => void;
  readonly signal: AbortSignal;
  readonly startIndex?: number;
}

/**
 * Plays a song on a synthetic guitar, until its end or the signal. Call it
 * from a click: browsers refuse sound otherwise.
 */
export const playSong = async (
  song: Pick<Song, "events" | "tuning">,
  { getTempo, onEvent, signal, startIndex = 0 }: PlaySongOptions
) => {
  const created = Result.try(() => new AudioContext());

  if (created.isErr()) {
    return Result.err(created.error);
  }

  const context = created.value;

  const guitar = new GainNode(context);

  const body = BODY.map(
    (resonance) =>
      new BiquadFilterNode(context, { ...resonance, type: "peaking" })
  );

  const chain = [guitar, ...body, context.destination];

  for (const [index, node] of chain.slice(1).entries()) {
    chain[index]?.connect(node);
  }

  const noteBuffer = (midi: number) => {
    const samples = pluck(midi, context.sampleRate);

    const buffer = new AudioBuffer({
      length: samples.length,
      sampleRate: context.sampleRate,
    });

    buffer.copyToChannel(samples, 0);

    return buffer;
  };

  const waitUntil = async (time: number) => {
    const { promise, resolve } = Promise.withResolvers<undefined>();

    const timer = setTimeout(
      () => {
        resolve(undefined);
      },
      (time - context.currentTime) * 1000
    );

    const stop = () => {
      clearTimeout(timer);
      resolve(undefined);
    };

    signal.addEventListener("abort", stop, { once: true });
    await promise;
    signal.removeEventListener("abort", stop);
  };

  const announce = async (index: number, start: number) => {
    await waitUntil(start);

    if (!signal.aborted) {
      onEvent?.(index);
    }
  };

  const played = await Result.tryPromise(async () => {
    await context.resume();

    const midis = song.events.flatMap((event) => midisOf(song.tuning, event));

    const buffers = new Map(
      [...new Set(midis)].map((midi) => [midi, noteBuffer(midi)])
    );

    const playNote = (
      midi: number,
      start: number,
      end: number,
      gain: number
    ) => {
      const source = new AudioBufferSourceNode(context, {
        buffer: buffers.get(midi) ?? null,
      });

      const envelope = new GainNode(context, { gain });

      envelope.gain.setValueAtTime(gain, Math.max(start, end - RELEASE));
      envelope.gain.linearRampToValueAtTime(0, end);
      source.connect(envelope).connect(guitar);
      source.start(start);
      source.stop(end);
    };

    const playFrom = async (index: number, planned: number): Promise<void> => {
      const event = song.events[index];

      await waitUntil(event === undefined ? planned : planned - AHEAD);

      if (event === undefined || signal.aborted) {
        return;
      }

      const start = Math.max(planned, context.currentTime);
      const end = start + secondsOf(event.duration, getTempo());
      const notes = midisOf(song.tuning, event);

      void announce(index, start);

      for (const [string, midi] of notes.entries()) {
        playNote(
          midi,
          start + string * STRUM,
          end,
          1 / Math.sqrt(notes.length)
        );
      }

      await playFrom(index + 1, end);
    };

    await playFrom(startIndex, context.currentTime + COUNT_IN);
  });

  await context.close();

  return played;
};
