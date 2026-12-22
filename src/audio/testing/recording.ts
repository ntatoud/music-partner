import { readFileSync } from "node:fs";

const HEADER_BYTES = 44;
const SAMPLE_BYTES = 2;
const FULL_SCALE = 32_768;

export const RATE = 22_050;

/** One second for each note: see `test/recordings/README.md`. */
export const readRecording = () => {
  const bytes = readFileSync("test/recordings/guitar-notes.wav");

  return Float32Array.from(
    { length: (bytes.length - HEADER_BYTES) / SAMPLE_BYTES },
    (_, index) =>
      bytes.readInt16LE(HEADER_BYTES + index * SAMPLE_BYTES) / FULL_SCALE
  );
};
