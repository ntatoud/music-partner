import type { Position } from "#/music/guitar/tuning.ts";

const ROOTS = new Map([
  ["A", "La"],
  ["B", "Si"],
  ["C", "Do"],
  ["D", "Ré"],
  ["E", "Mi"],
  ["F", "Fa"],
  ["G", "Sol"],
]);

/** Translates the international spelling, such as "Am", to "Lam". */
export const chordName = (name: string) =>
  `${ROOTS.get(name.slice(0, 1)) ?? ""}${name.slice(1).replace("#", "♯")}`;

export const positionText = ({ finger, fret, string }: Position) =>
  [
    `Corde ${string}`,
    fret === 0 ? "à vide" : `case ${fret}`,
    finger === undefined ? "" : `doigt ${finger}`,
  ]
    .filter(Boolean)
    .join(" · ");
