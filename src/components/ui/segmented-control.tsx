import {
  SegmentedControlItem as SegmentedControlItemPrimitive,
  SegmentedControl as SegmentedControlRoot,
} from "@ui-sdk/react/segmented-control";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";

interface WithVariables {
  readonly style?: CSSProperties & Record<`--${string}`, string>;
}

const rootVariants = cva("relative flex", {
  defaultVariants: { variant: "joined" },
  variants: {
    variant: {
      apart: "",
      joined:
        "bg-background ring-input h-12 [scrollbar-width:none] overflow-x-auto rounded-lg ring ring-inset",
    },
  },
});

const SegmentedControl = ({
  className,
  variant,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlRoot>, "style"> &
  VariantProps<typeof rootVariants> &
  WithVariables) => (
  <SegmentedControlRoot
    className={cn(rootVariants({ variant }), className)}
    {...props}
  />
);

const itemVariants = cva(
  "hover:bg-muted active:bg-muted data-checked:bg-primary data-checked:text-primary-foreground inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 text-base font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50",
  {
    defaultVariants: { variant: "segment" },
    variants: {
      variant: {
        block:
          "border-input bg-background data-checked:border-primary shrink-0 rounded-lg border",
        pill: "border-input bg-background data-checked:border-primary shrink-0 rounded-full border",
        plain: "text-muted-foreground shrink-0 rounded-full",
        segment:
          "not-first:border-input data-checked:focus-visible:outline-primary-foreground shrink-0 grow px-0.5 -outline-offset-4 not-first:border-l",
      },
    },
  }
);

const SegmentedControlItem = ({
  className,
  variant,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlItemPrimitive>, "style"> &
  VariantProps<typeof itemVariants> &
  WithVariables) => (
  <SegmentedControlItemPrimitive
    className={cn(itemVariants({ variant }), className)}
    {...props}
  />
);

export { SegmentedControl, SegmentedControlItem };
