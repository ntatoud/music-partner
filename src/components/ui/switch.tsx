import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch";
import { cn } from "cn";
import type { ComponentProps } from "react";

/** On or off. The track is 28 px high, and the finger gets 48. */
const Switch = ({
  className,
  ...props
}: ComponentProps<typeof SwitchPrimitive>) => (
  <SwitchPrimitive
    className={cn(
      "before:bg-input data-checked:before:bg-primary relative inline-flex h-12 w-13 shrink-0 items-center before:absolute before:inset-x-0 before:h-7 before:rounded-full disabled:opacity-50",
      className
    )}
    {...props}
  >
    <SwitchThumb className="bg-background relative size-5 translate-x-1 rounded-full data-checked:translate-x-7 motion-safe:transition-[translate]" />
  </SwitchPrimitive>
);

export { Switch };
