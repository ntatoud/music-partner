import {
  SegmentedControlItem as SegmentedControlItemPrimitive,
  SegmentedControl as SegmentedControlRoot,
} from "@ui-sdk/react/segmented-control";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";

const SegmentedControl = ({
  className,
  ...props
}: ComponentProps<typeof SegmentedControlRoot>) => (
  <SegmentedControlRoot className={cn("flex", className)} {...props} />
);

const itemVariants = cva(
  "text-foreground data-checked:bg-primary data-checked:text-primary-foreground focus-visible:ring-ring inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-1.5 text-base font-medium whitespace-nowrap outline-none focus-visible:ring-3 disabled:opacity-50",
  {
    defaultVariants: { variant: "card" },
    variants: {
      variant: {
        card: "bg-muted border-muted-foreground/60 data-checked:border-primary rounded-md border-2",
        ghost: "text-muted-foreground rounded-full",
        pill: "bg-muted rounded-full",
        tab: "bg-muted rounded-full px-4",
      },
    },
  }
);

const SegmentedControlItem = ({
  className,
  variant,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlItemPrimitive>, "style"> & {
  readonly style?: CSSProperties & Record<`--${string}`, string>;
} & VariantProps<typeof itemVariants>) => (
  <SegmentedControlItemPrimitive
    className={cn(itemVariants({ variant }), className)}
    {...props}
  />
);

export { SegmentedControl, SegmentedControlItem };
