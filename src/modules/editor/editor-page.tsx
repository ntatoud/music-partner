import { Link, useNavigate } from "@tanstack/react-router";
import { PlayIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "#/components/ui/input.tsx";
import { DeleteSongButton } from "#/modules/editor/delete-song-button.tsx";
import { EventPanel } from "#/modules/editor/event-panel.tsx";
import { NotePalette } from "#/modules/editor/note-palette.tsx";
import { usePreview } from "#/modules/editor/use-preview.ts";
import { BackToSongs } from "#/modules/practice/back-to-songs.tsx";
import { SongStrip } from "#/modules/practice/song-strip.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import { deleteSong, saveSong, UNTITLED } from "#/modules/songs/my-songs.ts";
import { QUARTER } from "#/music/song/duration.ts";
import { nearestMidi, noteAt } from "#/music/song/edit.ts";
import { measuresOf, midisOf } from "#/music/song/song.ts";
import type { Song, SongEvent } from "#/music/song/song.ts";
import { rest } from "#/music/song/write.ts";

const NONE_RIGHT: ReadonlySet<number> = new Set();
const MIDDLE_C = 60;

const eventAfter = (
  { events, tuning }: Song,
  index: number,
  pitch: number | undefined
): SongEvent => {
  const duration = events[index]?.duration ?? QUARTER;

  const before = events
    .slice(0, index + 1)
    .findLast(({ kind }) => kind !== "rest");

  const midi =
    pitch === undefined
      ? undefined
      : nearestMidi(
          tuning,
          pitch,
          before === undefined
            ? MIDDLE_C
            : (midisOf(tuning, before).at(-1) ?? MIDDLE_C)
        );

  return (
    (midi === undefined ? undefined : noteAt(tuning, midi, duration)) ??
    rest(duration)
  );
};

/** Every change is saved at once: there is nothing to confirm before leaving. */
export const EditorPage = ({ song }: { readonly song: Song }) => {
  const navigate = useNavigate();
  const preview = usePreview(song);
  const [refused, setRefused] = useState(false);
  const [chosen, setChosen] = useState(0);
  const measures = useMemo(() => measuresOf(song), [song]);
  const index = Math.min(chosen, song.events.length - 1);
  const event = song.events[index];

  const change = (changes: Partial<Song>) => {
    setRefused(saveSong({ ...song, ...changes }).isErr());
  };

  const choose = (at: number) => {
    const now = song.events[at];

    setChosen(at);

    if (now !== undefined) {
      preview(now);
    }
  };

  const add = (pitch: number | undefined) => {
    const added = eventAfter(song, index, pitch);

    change({ events: song.events.toSpliced(index + 1, 0, added) });
    setChosen(index + 1);
    preview(added);
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-4 px-4 pt-2 pb-4">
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
          Ce changement n’est pas gardé : l’espace de cet appareil est plein ou
          bloqué.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <TempoSlider
          onTempoChange={(tempo) => {
            change({ tempo });
          }}
          tempo={song.tempo}
        />
        <Link
          className="bg-primary text-primary-foreground flex h-12 items-center gap-2 rounded-lg px-4 font-medium"
          params={{ songId: song.id }}
          to="/songs/$songId"
        >
          <PlayIcon aria-hidden className="size-5" />
          Jouer ce morceau
        </Link>
      </div>
      {event !== undefined && (
        <>
          <SongStrip
            disabled={false}
            index={index}
            measures={measures}
            onIndexChange={choose}
            right={NONE_RIGHT}
            song={song}
          />
          <EventPanel
            event={event}
            index={index}
            onDelete={() => {
              change({ events: song.events.toSpliced(index, 1) });
              setChosen(index);
            }}
            onEventChange={(changed) => {
              change({ events: song.events.with(index, changed) });
              preview(changed);
            }}
            onMove={(to) => {
              change({
                events: song.events.toSpliced(index, 1).toSpliced(to, 0, event),
              });
              setChosen(to);
            }}
            song={song}
          />
        </>
      )}
      <NotePalette onAdd={add} />
    </main>
  );
};
