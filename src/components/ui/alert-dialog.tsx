import {
  AlertDialogBackdrop,
  AlertDialogClose as AlertDialogClosePrimitive,
  AlertDialogContent as AlertDialogContentPrimitive,
  AlertDialogDescription as AlertDialogDescriptionPrimitive,
  AlertDialogTitle as AlertDialogTitlePrimitive,
} from "@ui-sdk/react/alert-dialog";
import { cn } from "cn";
import type { ComponentProps } from "react";

import { Button } from "#/components/ui/button.tsx";

const AlertDialogContent = ({
  className,
  ...props
}: ComponentProps<typeof AlertDialogContentPrimitive>) => (
  <>
    <AlertDialogBackdrop className="fixed inset-0 isolate z-50 bg-black/30" />
    <AlertDialogContentPrimitive
      className={cn(
        "bg-popover text-popover-foreground ring-foreground/10 fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl p-4 ring-1 outline-none",
        className
      )}
      {...props}
    />
  </>
);

const AlertDialogFooter = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    className={cn("flex flex-wrap justify-end gap-3", className)}
    data-slot="alert-dialog-footer"
    {...props}
  />
);

const AlertDialogTitle = ({
  className,
  ...props
}: ComponentProps<typeof AlertDialogTitlePrimitive>) => (
  <AlertDialogTitlePrimitive
    className={cn("text-lg font-semibold", className)}
    {...props}
  />
);

const AlertDialogDescription = ({
  className,
  ...props
}: ComponentProps<typeof AlertDialogDescriptionPrimitive>) => (
  <AlertDialogDescriptionPrimitive
    className={cn("text-muted-foreground", className)}
    {...props}
  />
);

const AlertDialogClose = ({
  size,
  variant,
  ...props
}: ComponentProps<typeof AlertDialogClosePrimitive> &
  Pick<ComponentProps<typeof Button>, "size" | "variant">) => (
  <AlertDialogClosePrimitive
    render={<Button size={size} variant={variant} />}
    {...props}
  />
);

export { AlertDialog, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";

export {
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
};
