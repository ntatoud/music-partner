import { useNavigate } from "@tanstack/react-router";
import { MicIcon } from "lucide-react";
import { Suspense, useMemo, useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { TabsPanel } from "#/components/ui/tabs.tsx";
import { AddPanel } from "#/modules/editor/add-panel.tsx";
import { ChosenEvent } from "#/modules/editor/chosen-event.tsx";
import type { Deleted } from "#/modules/editor/deleted-toast.tsx";
import { EditorBar } from "#/modules/editor/editor-bar.tsx";
import { EditorFrame, EditorTabs } from "#/modules/editor/editor-frame.tsx";
import { EditorNeck } from "#/modules/editor/editor-neck.tsx";
import { EventPanel } from "#/modules/editor/event-panel.tsx";
import { DeletedToast } from "#/modules/editor/late-parts.tsx";
import { SongPanel } from "#/modules/editor/song-panel.tsx";
import { usePlayer } from "#/modules/editor/use-player.ts";
import { useRecorder } from "#/modules/editor/use-recorder.ts";
import { useShortcuts } from "#/modules/editor/use-shortcuts.ts";
import { useUndo } from "#/modules/editor/use-undo.ts";
import { eventName } from "#/modules/practice/labels.ts";
import { SongStrip } from "#/modules/practice/song-strip.tsx";
import { deleteSong, saveSong } from "#/modules/songs/my-songs.ts";
import { measuresOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

const NONE_RIGHT: ReadonlySet<number> = new Set();

const PANEL =
  "stacked:min-h-0 stacked:flex-1 stacked:overflow-y-auto beside:min-h-0 beside:flex-1 beside:overflow-y-auto overscroll-contain";

type Settings = Partial<Pick<Song, "signature" | "tempo">>;

interface Moment {
  readonly events: readonly SongEvent[];
  readonly index: number;
  readonly settings: Settings;
}

const deletedText = (song: Song, event: SongEvent) => {
  const name = eventName(song, event);

  if (event.kind === "rest") {
    return `${name} supprimé`;
  }

  return event.kind === "note"
    ? `Note ${name} supprimée`
    : `Accord ${name} supprimé`;
};

/** Every change is saved at once: there is nothing to confirm before leaving. */
export const EditorPage = ({ song }: { readonly song: Song }) => {
  const navigate = useNavigate();
  const recorder = useRecorder();
  const { listen, listening, stop, ...player } = usePlayer(song);
  const [refused, setRefused] = useState(false);
  const [chosen, setChosen] = useState(0);
  const [panel, setPanel] = useState("add");
  const [deleted, setDeleted] = useState<Deleted>();
  const measures = useMemo(() => measuresOf(song), [song]);
  const { events } = song;
  const index = Math.min(chosen, events.length - 1);
  const event = events[index];

  const recording =
    recorder.status === "opening" || recorder.status === "recording";

  const preview = (sounding: SongEvent) => {
    // WARNING: the microphone would write down what the app plays.
    if (!recording) {
      player.preview(sounding);
    }
  };

  const change = (changes: Partial<Song>) => {
    setRefused(saveSong({ ...song, ...changes }).isErr());
  };

  // WARNING: undo only the settings the change replaced, not a tempo chosen since.
  const nowLike = ({ settings }: Pick<Moment, "settings">): Moment => ({
    events,
    index,
    settings: {
      ...(settings.signature !== undefined && { signature: song.signature }),
      ...(settings.tempo !== undefined && { tempo: song.tempo }),
    },
  });

  const { redo, remember, undo } = useUndo(nowLike, (moment: Moment) => {
    stop();
    setDeleted(undefined);
    change({ ...moment.settings, events: moment.events });
    setChosen(moment.index);
  });

  const edit = (
    changed: readonly SongEvent[],
    at: number,
    settings: Settings = {}
  ) => {
    stop();
    setDeleted(undefined);
    remember(nowLike({ settings }));
    change({ ...settings, events: changed });
    setChosen(at);
  };

  const remove = (removed: SongEvent) => {
    edit(events.toSpliced(index, 1), index);
    setDeleted({ text: deletedText(song, removed) });
  };

  const add = (added: readonly SongEvent[], settings?: Settings) => {
    const [only] = added;

    edit(
      events.toSpliced(index + 1, 0, ...added),
      index + added.length,
      settings
    );

    if (only !== undefined && added.length === 1) {
      preview(only);
    }
  };

  useShortcuts({
    onDelete:
      event === undefined
        ? undefined
        : () => {
            remove(event);
          },
    onRedo: redo,
    onUndo: undo,
  });

  return (
    <EditorFrame
      bar={
        <EditorBar
          listening={listening}
          onListen={
            event === undefined || recording
              ? undefined
              : () => {
                  void listen(
                    index === events.length - 1 ? 0 : index,
                    setChosen
                  );
                }
          }
          onRedo={redo}
          onStop={stop}
          onUndo={undo}
          songId={song.id}
        />
      }
      chosen={event !== undefined && <ChosenEvent event={event} song={song} />}
      neck={<EditorNeck event={event} events={events} ringing={listening} />}
      panel={
        <EditorTabs
          onPanelChange={setPanel}
          panel={panel}
          sign={recording && <MicIcon aria-label="micro ouvert" />}
        >
          {refused && (
            <p className="text-destructive pt-2" role="alert">
              Ce changement n’est pas gardé&nbsp;: l’espace de cet appareil est
              plein ou bloqué.
            </p>
          )}
          <TabsPanel className={PANEL} keepMounted value="add">
            <AddPanel
              index={index}
              onAdd={add}
              recorder={{
                ...recorder,
                start: async () => {
                  stop();
                  await recorder.start();
                },
              }}
              song={song}
            />
          </TabsPanel>
          <TabsPanel className={PANEL} value="change">
            {event === undefined ? (
              <div className="grid justify-items-start gap-3">
                <p>Il n’y a pas encore de note à modifier.</p>
                <Button
                  onClick={() => {
                    setPanel("add");
                  }}
                  variant="outline"
                >
                  Ajouter une note
                </Button>
              </div>
            ) : (
              <EventPanel
                event={event}
                index={index}
                onDelete={() => {
                  remove(event);
                }}
                onEventChange={(changed) => {
                  edit(events.with(index, changed), index);
                  preview(changed);
                }}
                onMove={(to) => {
                  edit(events.toSpliced(index, 1).toSpliced(to, 0, event), to);
                }}
                song={song}
              />
            )}
          </TabsPanel>
          <TabsPanel className={PANEL} value="song">
            <SongPanel
              onChange={change}
              onDelete={() => {
                if (deleteSong(song.id).isOk()) {
                  void navigate({ replace: true, to: "/" });
                } else {
                  setRefused(true);
                }
              }}
              song={song}
            />
          </TabsPanel>
        </EditorTabs>
      }
      strip={
        <>
          {event === undefined ? (
            <p className="text-muted-foreground flex h-12 items-center">
              Pas encore de notes. Ajoute la première.
            </p>
          ) : (
            <SongStrip
              disabled={false}
              index={index}
              measures={measures}
              onIndexChange={(at) => {
                const now = events[at];

                setChosen(at);

                if (now !== undefined) {
                  preview(now);
                }
              }}
              right={NONE_RIGHT}
              song={song}
            />
          )}
          <Suspense>
            <DeletedToast deleted={deleted} onUndo={undo} />
          </Suspense>
        </>
      }
      title={
        <>
          <span className="sr-only">Modifier </span>
          {song.title}
        </>
      }
    />
  );
};
