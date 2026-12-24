import { Input as InputPrimitive } from "@ui-sdk/react/input";
import { cn } from "cn";
import type { ComponentProps } from "react";

const Input = ({
  className,
  ...props
}: ComponentProps<typeof InputPrimitive>) => (
  <InputPrimitive
    className={cn(
      "border-input placeholder:text-muted-foreground aria-invalid:border-destructive h-12 w-full min-w-0 rounded-lg border bg-transparent px-3 text-base disabled:opacity-50",
      className
    )}
    {...props}
  />
);

export { Input };
