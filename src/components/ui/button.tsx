import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";

const variants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 border border-transparent text-base font-medium whitespace-nowrap transition-[scale] select-none disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-97 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    defaultVariants: { corners: "block", size: "touch", variant: "default" },
    variants: {
      corners: { block: "rounded-lg", pill: "rounded-full" },
      size: {
        row: "h-13 w-full justify-start gap-3 rounded-none px-1",
        touch: "h-12 px-4",
        "touch-cell": "h-12 min-w-0 flex-col gap-0 px-0 leading-none",
        "touch-icon": "size-12",
        "touch-lg": "h-16 px-4 text-lg font-semibold [&_svg]:size-6",
        "touch-share":
          "h-12 min-w-0 flex-1 basis-0 px-1 max-[22rem]:[&_svg]:hidden",
      },
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/80 active:bg-primary/80",
        destructive:
          "border-destructive/70 bg-destructive/10 text-destructive hover:border-destructive active:border-destructive dark:bg-destructive/20",
        ghost: "hover:bg-muted active:bg-muted",
        outline:
          "border-input bg-background hover:bg-muted active:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:border-primary",
      },
    },
  }
);

interface ButtonLook extends VariantProps<typeof variants> {
  readonly className?: string | undefined;
}

/** The look of a button, for a link. The classes of the caller win. */
const buttonVariants = ({ className, ...look }: ButtonLook = {}) =>
  cn(variants(look), className);

const Button = ({
  className,
  corners,
  size,
  variant,
  ...props
}: ComponentProps<typeof ButtonPrimitive> & ButtonLook) => (
  <ButtonPrimitive
    className={buttonVariants({ className, corners, size, variant })}
    {...props}
  />
);

export { Button, buttonVariants };
