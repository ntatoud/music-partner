import { Link, useNavigate } from "@tanstack/react-router";
import {
  PlayIcon,
  Redo2Icon,
  SquareIcon,
  Undo2Icon,
  Volume2Icon,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import { AddPanel } from "#/modules/editor/add-panel.tsx";
import { DeleteSongButton } from "#/modules/editor/delete-song-button.tsx";
import { EventPanel } from "#/modules/editor/event-panel.tsx";
import { usePlayer } from "#/modules/editor/use-player.ts";
import { useRecorder } from "#/modules/editor/use-recorder.ts";
import { useShortcuts } from "#/modules/editor/use-shortcuts.ts";
import { useUndo } from "#/modules/editor/use-undo.ts";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import { SongStrip } from "#/modules/practice/song-strip.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import { deleteSong, saveSong, UNTITLED } from "#/modules/songs/my-songs.ts";
import { measuresOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";

const NONE_RIGHT: ReadonlySet<number> = new Set();

type Settings = Partial<Pick<Song, "signature" | "tempo">>;

interface Moment {
  readonly events: readonly SongEvent[];
  readonly index: number;
  readonly settings: Settings;
}

/** Every change is saved at once: there is nothing to confirm before leaving. */
export const EditorPage = ({ song }: { readonly song: Song }) => {
  const navigate = useNavigate();
  const recorder = useRecorder();
  const { listen, listening, stop, ...player } = usePlayer(song);
  const [refused, setRefused] = useState(false);
  const [chosen, setChosen] = useState(0);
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
    change({ ...moment.settings, events: moment.events });
    setChosen(moment.index);
  });

  const edit = (
    changed: readonly SongEvent[],
    at: number,
    settings: Settings = {}
  ) => {
    stop();
    remember(nowLike({ settings }));
    change({ ...settings, events: changed });
    setChosen(at);
  };

  const remove = () => {
    edit(events.toSpliced(index, 1), index);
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
    onDelete: event === undefined ? undefined : remove,
    onRedo: redo,
    onUndo: undo,
  });

  return (
    <main className="pt-safe-2 pr-safe-4 pb-safe-4 pl-safe-4 mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-4">
      <header className="flex items-center gap-3">
        <BackToSongs />
        <h1 className="sr-only">Modifier le morceau</h1>
        <Input
          aria-label="Titre"
          className="flex-1"
          defaultValue={song.title === UNTITLED ? "" : song.title}
          onValueChange={(title) => {
            change({ title: title.trim() || UNTITLED });
          }}
          placeholder={UNTITLED}
        />
        <DeleteSongButton
          onDelete={() => {
            if (deleteSong(song.id).isOk()) {
              void navigate({ replace: true, to: "/" });
            } else {
              setRefused(true);
            }
          }}
          title={song.title}
        />
      </header>
      {refused && (
        <p className="text-destructive" role="alert">
          Ce changement n’est pas gardé&nbsp;: l’espace de cet appareil est
          plein ou bloqué.
        </p>
      )}
      <div className="flex">
        <TempoSlider
          onTempoChange={(tempo) => {
            change({ tempo });
          }}
          tempo={song.tempo}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          aria-label="Annuler la modification"
          disabled={undo === undefined}
          onClick={undo}
          size="touch-icon"
          variant="outline"
        >
          <Undo2Icon />
        </Button>
        <Button
          aria-label="Rétablir la modification"
          disabled={redo === undefined}
          onClick={redo}
          size="touch-icon"
          variant="outline"
        >
          <Redo2Icon />
        </Button>
        <Button
          disabled={event === undefined || recording}
          onClick={() => {
            if (listening) {
              stop();
            } else {
              void listen(index === events.length - 1 ? 0 : index, setChosen);
            }
          }}
          size="touch"
          variant="outline"
        >
          {listening ? <SquareIcon /> : <Volume2Icon />}
          {listening ? "Arrêter" : "Écouter"}
        </Button>
        <Link
          aria-label="Jouer ce morceau"
          className="bg-primary text-primary-foreground flex h-12 items-center gap-2 rounded-lg px-4 font-medium"
          params={{ songId: song.id }}
          to="/songs/$songId"
        >
          <PlayIcon aria-hidden className="size-5" />
          Jouer
        </Link>
      </div>
      {event !== undefined && (
        <>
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
          <EventPanel
            event={event}
            index={index}
            onDelete={remove}
            onEventChange={(changed) => {
              edit(events.with(index, changed), index);
              preview(changed);
            }}
            onMove={(to) => {
              edit(events.toSpliced(index, 1).toSpliced(to, 0, event), to);
            }}
            song={song}
          />
        </>
      )}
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
    </main>
  );
};
