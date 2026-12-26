import type { ReactNode } from "react";

import { Tabs, TabsList, TabsTab } from "#/components/ui/tabs.tsx";
import { EditorBar } from "#/modules/editor/editor-bar.tsx";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";

interface EditorFrameProps {
  readonly bar: ReactNode;
  readonly chosen?: ReactNode;
  readonly neck?: ReactNode;
  readonly panel: ReactNode;
  readonly strip?: ReactNode;
  readonly title: ReactNode;
}

/** The place of each part of the editor, the same whatever they hold. */
export const EditorFrame = ({
  bar,
  chosen,
  neck,
  panel,
  strip,
  title,
}: EditorFrameProps) => (
  <main className="pt-safe-2 pr-safe-4 pl-safe-4 stacked:h-dvh stacked:grid-rows-[auto_auto_minmax(0,1fr)_auto] beside:h-dvh beside:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] beside:grid-rows-[auto_minmax(0,1fr)] beside:gap-x-6 beside:gap-y-2 beside:pb-safe-2 short:pt-safe-1 grid min-h-dvh grid-cols-1 content-start">
    <header className="flex min-w-0 items-center gap-3">
      <BackToSongs />
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h1>
    </header>
    {bar}
    <section
      aria-label="Notes du morceau"
      className="flex min-h-0 min-w-0 flex-col"
    >
      <div className="short:min-h-7 flex min-h-7 items-baseline gap-3 md:min-h-10">
        {chosen}
      </div>
      <div className="stacked-neck:block beside:block beside:h-auto beside:min-h-0 beside:flex-1 beside:mr-0 -mx-4 hidden h-[clamp(6rem,100dvh-34.5rem,60vw)]">
        {neck}
      </div>
      <div className="h-16 shrink-0 [anchor-name:--toast]">{strip}</div>
    </section>
    {panel}
  </main>
);

interface EditorTabsProps {
  readonly children?: ReactNode;
  readonly disabled?: boolean;
  readonly onPanelChange?: (panel: string) => void;
  readonly panel: string;
  /** Shown on the first tab, such as the sign of an open microphone. */
  readonly sign?: ReactNode;
}

export const EditorTabs = ({
  children,
  disabled = false,
  onPanelChange,
  panel,
  sign,
}: EditorTabsProps) => (
  <Tabs
    className="flex min-h-0 min-w-0 flex-col"
    onValueChange={(value) => {
      onPanelChange?.(value ?? panel);
    }}
    value={panel}
  >
    <TabsList aria-label="Panneaux">
      <TabsTab disabled={disabled} value="add">
        Ajouter
        {sign}
      </TabsTab>
      <TabsTab disabled={disabled} value="change">
        Modifier
      </TabsTab>
      <TabsTab disabled={disabled} value="song">
        Morceau
      </TabsTab>
    </TabsList>
    {children}
  </Tabs>
);

/** What the server can show: the songs of the user are only on their device. Nothing in it answers yet, so it must look so. */
export const EditorPending = ({ songId }: { readonly songId: string }) => (
  <EditorFrame
    bar={<EditorBar listening={false} songId={songId} />}
    panel={<EditorTabs disabled panel="add" />}
    strip={
      <p className="text-muted-foreground flex h-12 items-center">
        Ton morceau arrive…
      </p>
    }
    title="Modifier le morceau"
  />
);
