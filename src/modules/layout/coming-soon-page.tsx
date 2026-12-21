import type { ReactNode } from "react";

interface ComingSoonPageProps {
  readonly children: ReactNode;
  readonly title: string;
}

export const ComingSoonPage = ({ children, title }: ComingSoonPageProps) => (
  <main className="grid gap-4 p-6">
    <h1 className="text-2xl font-semibold">{title}</h1>
    <p className="text-muted-foreground">{children}</p>
  </main>
);
