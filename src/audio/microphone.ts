import { Result } from "better-result";

// oxlint-disable-next-line import/default -- Vite makes the default export of a ?url import
import workletUrl from "#/audio/realtime/listen.worklet.ts?worker&url";
import type { Reading } from "#/audio/realtime/listener.ts";
import { BEEP_GAP, medianRoundTrip } from "#/audio/round-trip.ts";

const BEEPS = 5;
const BEEP_LENGTH = 0.05;
const BEEP_FREQUENCY = 1000;

type OnReading = (reading: Reading) => void;

const connect = async (context: AudioContext, onReading: OnReading) => {
  await context.resume();

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      autoGainControl: false,
      echoCancellation: false,
      noiseSuppression: false,
    },
  });

  await context.audioWorklet.addModule(workletUrl);

  const source = context.createMediaStreamSource(stream);

  const node = new AudioWorkletNode(context, "listen", {
    numberOfOutputs: 0,
  });

  const listeners = new Set<OnReading>([onReading]);

  node.port.addEventListener("message", ({ data }: MessageEvent<Reading>) => {
    for (const listener of listeners) {
      listener(data);
    }
  });
  node.port.start();
  source.connect(node);

  const beepAt = (time: number) => {
    const beep = new OscillatorNode(context, { frequency: BEEP_FREQUENCY });

    beep.connect(context.destination);
    beep.start(time);
    beep.stop(time + BEEP_LENGTH);
  };

  const measureRoundTrip = async () => {
    const readings: Reading[] = [];

    const collect = (reading: Reading) => {
      readings.push(reading);
    };

    const beeps = Array.from(
      { length: BEEPS },
      (_, index) => context.currentTime + BEEP_GAP * (index + 1)
    );

    listeners.add(collect);

    for (const beep of beeps) {
      beepAt(beep);
    }

    const played = Promise.withResolvers<undefined>();

    setTimeout(played.resolve, BEEP_GAP * (BEEPS + 1) * 1000);
    await played.promise;
    listeners.delete(collect);

    return medianRoundTrip(beeps, readings);
  };

  const close = async () => {
    for (const track of stream.getTracks()) {
      track.stop();
    }

    await context.close();
  };

  return { close, measureRoundTrip };
};

export type Microphone = Awaited<ReturnType<typeof connect>>;

/** Opens the microphone. Call it from a click: iOS refuses sound otherwise. */
export const openMicrophone = async (onReading: OnReading) => {
  const context = Result.try(
    () => new AudioContext({ latencyHint: "interactive" })
  );

  if (context.isErr()) {
    return Result.err(context.error);
  }

  const microphone = await Result.tryPromise(
    async () => await connect(context.value, onReading)
  );

  if (microphone.isErr()) {
    await context.value.close();
  }

  return microphone;
};
