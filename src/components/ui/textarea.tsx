import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import { cn } from "cn";
import type { ComponentProps } from "react";

const Textarea = ({
  className,
  ...props
}: ComponentProps<typeof TextareaPrimitive>) => (
  <TextareaPrimitive
    className={cn(
      "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 field-sizing-content min-h-24 w-full rounded-lg border bg-transparent p-3 text-base outline-none focus-visible:ring-3 disabled:opacity-50",
      className
    )}
    {...props}
  />
);

export { Textarea };
