import { createListener } from "#/audio/realtime/listener.ts";

declare const sampleRate: number;

declare const currentTime: number;

declare const AudioWorkletProcessor: new () => { readonly port: MessagePort };

declare const registerProcessor: (
  name: string,
  processor: new () => InstanceType<typeof AudioWorkletProcessor>
) => void;

class ListenProcessor extends AudioWorkletProcessor {
  private readonly listen = createListener(
    sampleRate,
    (reading) => {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a MessagePort takes no origin
      this.port.postMessage(reading);
    },
    currentTime
  );

  public process([input]: Float32Array[][]) {
    const [channel] = input ?? [];

    if (channel !== undefined) {
      this.listen(channel);
    }

    return true;
  }
}

registerProcessor("listen", ListenProcessor);
