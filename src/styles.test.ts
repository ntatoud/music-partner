import { readFileSync } from "node:fs";

import { contrastRatio, mixColor, parseColor } from "@ui-sdk/core/color";
import type { Color } from "@ui-sdk/core/color";
import { describe, expect, it } from "vite-plus/test";

const TEXT = 4.5;
const EDGE = 3;

const css = readFileSync(new URL("styles.css", import.meta.url), "utf-8");

const [light = {}, dark = {}] = Array.from(
  css.matchAll(/:root \{(?<body>[^}]*--background[^}]*)\}/gu),
  ({ groups }) =>
    Object.fromEntries(
      Array.from(
        (groups?.body ?? "").matchAll(/--(?<name>[\w-]+): (?<value>[^;]+);/gu),
        ({ groups: token }) => [token?.name ?? "", token?.value ?? ""]
      )
    )
);

const THEMES = { dark: { ...light, ...dark }, light };

const colorIn = (theme: Record<string, string>, token: string): Color => {
  const value = theme[token] ?? token;
  const other = /^var\(--(?<name>[\w-]+)\)$/u.exec(value)?.groups?.name;

  if (other !== undefined) {
    return colorIn(theme, other);
  }

  const color = parseColor(value);

  if (color === null) {
    throw new Error(`${token} is not a color: ${value}`);
  }

  return color;
};

const PAIRS = [
  ["foreground", "background", TEXT],
  ["primary-foreground", "primary", TEXT],
  ["muted-foreground", "background", TEXT],
  ["muted-foreground", "muted", TEXT],
  ["destructive", "background", TEXT],
  ["wrong", "background", TEXT],
  ["success", "background", TEXT],
  ["play", "background", TEXT],
  ["white", "play-fill", TEXT],
  ["white", "success-fill", TEXT],
  ["white", "unplayed-fill", TEXT],
  ["ring", "background", EDGE],
  ["input", "background", EDGE],
  ["input", "popover", EDGE],
] as const;

const CASES = PAIRS.flatMap(([front, back, least]) => [
  { back, front, least, theme: "light" as const },
  { back, front, least, theme: "dark" as const },
]);

describe("contrast", () => {
  it.each(CASES)("$theme: $front on $back", ({ back, front, least, theme }) => {
    const tokens = THEMES[theme];
    const ratio = contrastRatio(colorIn(tokens, front), colorIn(tokens, back));

    expect(ratio).toBeGreaterThanOrEqual(least);
  });

  it.each([
    { share: 0.1, theme: "light" as const },
    { share: 0.2, theme: "dark" as const },
  ])("$theme: a delete button on its own tint", ({ share, theme }) => {
    const red = colorIn(THEMES[theme], "destructive");

    const tint = mixColor(colorIn(THEMES[theme], "background"), red, share, {
      space: "srgb",
    });

    expect(contrastRatio(red, tint)).toBeGreaterThanOrEqual(TEXT);
  });
});
