import type { ReactNode } from "react";

interface MessagePageProps {
  /** What to do next: never a dead end. */
  readonly actions: ReactNode;
  readonly children: ReactNode;
  readonly title: string;
}

export const MessagePage = ({ actions, children, title }: MessagePageProps) => (
  <main className="pt-safe-6 pr-safe-6 pb-safe-6 pl-safe-6 mx-auto grid min-h-dvh max-w-lg content-center gap-4">
    <h1 className="text-2xl font-semibold">{title}</h1>
    <p className="text-muted-foreground">{children}</p>
    <div className="flex flex-wrap gap-3">{actions}</div>
  </main>
);
