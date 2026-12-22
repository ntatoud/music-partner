import { Link, useHydrated } from "@tanstack/react-router";
import {
  BookOpenIcon,
  ChartNoAxesColumnIcon,
  MicIcon,
  MusicIcon,
  SettingsIcon,
} from "lucide-react";
import type { ReactNode } from "react";

const TABS = [
  { Icon: MusicIcon, label: "Morceaux", to: "/" },
  { Icon: BookOpenIcon, label: "Dictionnaire", to: "/dictionary" },
  { Icon: ChartNoAxesColumnIcon, label: "Progrès", to: "/progress" },
  { Icon: MicIcon, label: "Micro", to: "/tuner" },
  { Icon: SettingsIcon, label: "Réglages", to: "/settings" },
] as const;

export const TabsLayout = ({ children }: { readonly children: ReactNode }) => (
  <div className="flex min-h-dvh flex-col-reverse sm:flex-row">
    <nav
      aria-label="Principale"
      data-hydrated={useHydrated()}
      className="bg-background sticky bottom-0 flex border-t sm:top-0 sm:h-dvh sm:flex-col sm:border-t-0 sm:border-r sm:p-2"
    >
      {TABS.map(({ Icon, label, to }) => (
        <Link
          activeOptions={{ exact: true }}
          className="text-muted-foreground aria-[current=page]:text-foreground aria-[current=page]:bg-muted flex flex-1 flex-col items-center gap-1 py-2 max-sm:text-xs sm:flex-none sm:rounded-lg sm:px-3"
          key={to}
          to={to}
        >
          <Icon aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
    <div className="flex min-w-0 flex-1 flex-col">{children}</div>
  </div>
);
