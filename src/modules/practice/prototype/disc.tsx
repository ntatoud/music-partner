import { cn } from "cn";
import type { ReactNode } from "react";

declare module "react" {
  interface CSSProperties {
    [name: `--${string}`]: string | undefined;
  }
}

const KINDS = {
  muted: "bg-(--unplayed-fill) border-white",
  next: "bg-(--next-fill) border-white border-dashed",
  "next-on-page":
    "bg-background border-foreground text-foreground border-dashed",
  open: "bg-white border-(--play-fill) border-6",
  play: "bg-(--play-fill) border-white",
  right:
    "bg-(--success-fill) border-white scale-150 opacity-0 transition duration-700 starting:scale-100 starting:opacity-100",
};

interface DiscProps {
  readonly children?: ReactNode;
  readonly kind: keyof typeof KINDS;
  readonly left: string;
  readonly testId?: string;
  readonly top: string;
}

/** A finger mark: `--disc` is its size, `--digit` the size of its number. */
export const Disc = ({ children, kind, left, testId, top }: DiscProps) => (
  <span
    className={cn(
      "absolute top-(--top) left-(--left) z-10 grid size-(--disc) -translate-1/2 place-items-center rounded-full border-3 text-(length:--digit) leading-none font-bold text-white",
      KINDS[kind]
    )}
    data-testid={testId}
    style={{ "--left": left, "--top": top }}
  >
    {children}
  </span>
);

/** The size of a mark, from the height or the width given to one string. */
export const discSize = (single: boolean, string: string) =>
  single
    ? `clamp(3.25rem, calc(${string} * 1.2), 7rem)`
    : `clamp(2.7rem, ${string}, 6rem)`;

export const DIGIT_SIZE = "max(var(--stage-sm), calc(var(--disc) * 0.78))";
