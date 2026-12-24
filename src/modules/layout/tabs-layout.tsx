import { Link, useHydrated } from "@tanstack/react-router";
import { BookOpenIcon, MicIcon, MusicIcon, SettingsIcon } from "lucide-react";
import type { ReactNode } from "react";

const TABS = [
  { Icon: MusicIcon, label: "Morceaux", to: "/" },
  {
    Icon: BookOpenIcon,
    label: "Dictionnaire",
    to: "/dictionary/{-$kind}/{-$entry}",
  },
  { Icon: MicIcon, label: "Micro", to: "/tuner" },
  { Icon: SettingsIcon, label: "Réglages", to: "/settings" },
] as const;

/** A page marked `data-fills-screen` gets the height of the window, and scrolls inside. */
export const TabsLayout = ({ children }: { readonly children: ReactNode }) => (
  <div className="rail:flex-row flex min-h-dvh flex-col-reverse has-data-fills-screen:h-dvh">
    <nav
      aria-label="Principale"
      data-hydrated={useHydrated()}
      className="bg-background pr-safe-0 pb-safe-0 pl-safe-0 rail:top-0 rail:h-dvh rail:flex-col rail:border-t-0 rail:border-r rail:pt-safe-2 rail:pr-2 rail:pb-safe-2 rail:pl-safe-2 sticky bottom-0 flex shrink-0 border-t"
    >
      {TABS.map(({ Icon, label, to }) => (
        <Link
          activeOptions={{ exact: to === "/" }}
          className="text-muted-foreground aria-[current=page]:text-foreground aria-[current=page]:bg-muted active:bg-muted rail:flex-none rail:flex-col rail:rounded-lg rail:px-3 rail:py-2 rail:text-base tap-highlight-none flex min-h-12 flex-1 flex-col items-center justify-center gap-1 py-1 text-xs min-[30rem]:flex-row min-[30rem]:gap-2 min-[30rem]:text-sm"
          key={to}
          params={{ entry: undefined, kind: undefined }}
          to={to}
        >
          <Icon aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
    <div className="pt-safe-0 pr-safe-0 pl-safe-0 rail:pl-0 flex min-h-0 min-w-0 flex-1 flex-col">
      {children}
    </div>
  </div>
);
