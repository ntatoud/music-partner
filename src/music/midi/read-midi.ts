const HEADER = "MThd";
const TRACK = "MTrk";
const DRUMS = 9;
const USUAL_TEMPO = 120;
const LONGEST_NUMBER = 4;

export interface PlayedNote {
  /** Ticks, `ticksPerQuarter` to a quarter note. */
  readonly end: number;
  readonly midi: number;
  readonly start: number;
}

export interface MidiPart {
  /** Its track and channel: two parts may share a name. */
  readonly id: string;
  readonly name: string;
  readonly notes: readonly PlayedNote[];
}

export interface MidiFile {
  /** One for each instrument that plays notes. Drums are left out. */
  readonly parts: readonly MidiPart[];
  /** Beats in a measure, and the note that lasts one beat. */
  readonly signature: { readonly beats: number; readonly unit: number };
  /** Quarter notes per minute, at the start. */
  readonly tempo: number;
  readonly ticksPerQuarter: number;
}

interface Meta {
  readonly data: Uint8Array;
  readonly type: number;
}

interface Played {
  readonly channel: number;
  readonly midi: number;
  readonly on: boolean;
  readonly tick: number;
}

const uint = (bytes: Uint8Array) =>
  // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
  bytes.reduce((sum, byte) => sum * 256 + byte, 0);

const textOf = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

const sevenBitNumberAt = (bytes: Uint8Array, at: number) => {
  const written = bytes.subarray(at, at + LONGEST_NUMBER);
  const length = written.findIndex((byte) => byte < 0x80) + 1;

  return {
    end: at + Math.max(1, length),
    // oxlint-disable-next-line unicorn/no-array-reduce -- a plain sum
    value: written
      .subarray(0, length)
      .reduce((sum, byte) => sum * 128 + (byte % 128), 0),
  };
};

const chunksIn = (bytes: Uint8Array) => {
  const chunks: { readonly data: Uint8Array; readonly type: string }[] = [];

  const readFrom = (at: number) => {
    const start = at + 8;
    const end = start + uint(bytes.subarray(at + 4, start));

    if (start <= bytes.length) {
      chunks.push({
        data: bytes.subarray(start, end),
        type: textOf(bytes.subarray(at, at + 4)),
      });
      readFrom(end);
    }
  };

  readFrom(0);

  return chunks;
};

const readTrack = (bytes: Uint8Array) => {
  const metas: Meta[] = [];
  const played: Played[] = [];

  const readEvent = (at: number, from: number, running: number) => {
    const { end: statusAt, value: delta } = sevenBitNumberAt(bytes, at);
    const first = bytes[statusAt] ?? 0;
    const status = first < 0x80 ? running : first;
    const dataAt = first < 0x80 ? statusAt : statusAt + 1;
    const tick = from + delta;

    if (status >= 0xf0) {
      const lengthAt = status === 0xff ? dataAt + 1 : dataAt;
      const { end, value: length } = sevenBitNumberAt(bytes, lengthAt);

      if (status === 0xff) {
        metas.push({
          data: bytes.subarray(end, end + length),
          type: bytes[dataAt] ?? 0,
        });
      }

      return { next: end + length, running, tick };
    }

    const kind = Math.floor(status / 16);
    const [midi = 0, velocity = 0] = bytes.subarray(dataAt, dataAt + 2);

    if (kind === 8 || kind === 9) {
      played.push({
        channel: status % 16,
        midi,
        on: kind === 9 && velocity > 0,
        tick,
      });
    }

    const length = kind === 0xc || kind === 0xd ? 1 : 2;

    return { next: dataAt + length, running: status, tick };
  };

  // oxlint-disable-next-line unicorn/no-array-reduce -- each event starts where the one before ends
  [...bytes.keys()].reduce(
    (before, at) =>
      at === before.next ? readEvent(at, before.tick, before.running) : before,
    { next: 0, running: 0, tick: 0 }
  );

  return { metas, played };
};

const notesOf = (played: readonly Played[]) => {
  const started = new Map<number, number>();
  const notes: PlayedNote[] = [];

  for (const { midi, on, tick } of played) {
    const start = started.get(midi);

    if (start !== undefined && tick > start) {
      notes.push({ end: tick, midi, start });
    }

    if (on) {
      started.set(midi, tick);
    } else {
      started.delete(midi);
    }
  }

  return notes.toSorted((one, other) => one.start - other.start);
};

/** Reads a Standard MIDI File, or gives undefined when it is not one. */
export const readMidi = (bytes: Uint8Array): MidiFile | undefined => {
  // WARNING: other files hold long runs of zeros, too many chunks to read.
  if (textOf(bytes.subarray(0, 4)) !== HEADER) {
    return undefined;
  }

  const [header, ...others] = chunksIn(bytes);
  const division = uint(header?.data.subarray(4, 6) ?? new Uint8Array());

  // WARNING: a division from 0x8000 counts film frames, not notes: no sheet music uses it.
  if (division === 0 || division >= 0x80_00) {
    return undefined;
  }

  const tracks = others.flatMap(({ data, type }) =>
    type === TRACK ? [readTrack(data)] : []
  );

  const metas = tracks.flatMap((track) => track.metas);
  const tempo = metas.find(({ type }) => type === 0x51)?.data;
  const signature = metas.find(({ type }) => type === 0x58)?.data;

  return {
    parts: tracks.flatMap((track, index) => {
      const name = track.metas.find(({ type }) => type === 0x03)?.data;

      return Array.from(
        Map.groupBy(track.played, ({ channel }) => channel),
        ([channel, played]) => ({
          channel,
          id: `${index}-${channel}`,
          name: name === undefined ? "" : textOf(name).trim(),
          notes: notesOf(played),
        })
      ).flatMap(({ channel, ...part }) =>
        channel === DRUMS || part.notes.length === 0 ? [] : [part]
      );
    }),
    signature: {
      beats: signature?.[0] ?? 4,
      unit: 2 ** (signature?.[1] ?? 2),
    },
    tempo:
      tempo === undefined
        ? USUAL_TEMPO
        : Math.round(60_000_000 / Math.max(1, uint(tempo))),
    ticksPerQuarter: division,
  };
};
