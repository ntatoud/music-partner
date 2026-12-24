import {
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsTab as TabsTabPrimitive,
} from "@ui-sdk/react/tabs";
import { cn } from "cn";
import type { ComponentProps } from "react";

const TabsList = ({
  className,
  ...props
}: ComponentProps<typeof TabsListPrimitive>) => (
  <TabsListPrimitive
    className={cn("flex h-12 shrink-0 border-b", className)}
    {...props}
  />
);

const TabsTab = ({
  className,
  ...props
}: ComponentProps<typeof TabsTabPrimitive>) => (
  <TabsTabPrimitive
    className={cn(
      "text-muted-foreground hover:text-foreground active:bg-muted aria-selected:border-foreground aria-selected:text-foreground -mb-px inline-flex min-w-12 flex-1 basis-0 items-center justify-center gap-2 border-b-2 border-transparent text-base font-medium whitespace-nowrap -outline-offset-2 aria-disabled:opacity-50 [&_svg]:size-4",
      className
    )}
    {...props}
  />
);

const TabsPanel = ({
  className,
  ...props
}: ComponentProps<typeof TabsPanelPrimitive>) => (
  <TabsPanelPrimitive
    className={cn("-mx-1 px-1 pt-2 pb-1 -outline-offset-2", className)}
    {...props}
  />
);

export { Tabs } from "@ui-sdk/react/tabs";

export { TabsList, TabsPanel, TabsTab };
