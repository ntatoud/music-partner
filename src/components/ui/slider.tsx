import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { cn } from "cn";
import type { ComponentProps } from "react";

const Slider = <Value extends number | number[]>({
  "aria-label": label,
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: ComponentProps<typeof SliderRoot<Value>>) => {
  const thumbs = [value ?? defaultValue ?? min].flat();

  return (
    <SliderRoot
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      defaultValue={defaultValue}
      max={max}
      min={min}
      thumbAlignment="edge"
      value={value}
      {...props}
    >
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-horizontal:h-12 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderTrack className="bg-input relative grow overflow-hidden rounded-full select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5">
          <SliderIndicator className="bg-primary select-none data-horizontal:h-full data-vertical:w-full" />
        </SliderTrack>
        {Array.from(thumbs.keys(), (index) => (
          <SliderThumb
            aria-label={label}
            className="border-primary bg-background outline-ring relative block size-6 shrink-0 rounded-full border-2 select-none after:absolute after:-inset-3.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
            index={index}
            key={index}
          />
        ))}
      </SliderControl>
    </SliderRoot>
  );
};

export { Slider };
