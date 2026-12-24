import { Suspense } from "react";

import { Input } from "#/components/ui/input.tsx";
import { DeleteSongButton } from "#/modules/editor/late-parts.tsx";
import { TempoSlider } from "#/modules/practice/tempo-slider.tsx";
import { UNTITLED } from "#/modules/songs/my-songs.ts";
import type { Song } from "#/music/song/song.ts";

interface SongPanelProps {
  readonly onChange: (changes: Partial<Song>) => void;
  readonly onDelete: () => void;
  readonly song: Song;
}

/** What belongs to the song and not to one of its notes. */
export const SongPanel = ({ onChange, onDelete, song }: SongPanelProps) => (
  <div className="grid gap-3">
    <label className="grid gap-1">
      <span className="text-muted-foreground text-sm">Titre</span>
      <Input
        className="scroll-mb-20"
        defaultValue={song.title === UNTITLED ? "" : song.title}
        onValueChange={(title) => {
          onChange({ title: title.trim() || UNTITLED });
        }}
        placeholder={UNTITLED}
      />
    </label>
    <div className="grid gap-1">
      <p aria-hidden className="text-muted-foreground text-sm">
        Tempo
      </p>
      <TempoSlider
        onTempoChange={(tempo) => {
          onChange({ tempo });
        }}
        tempo={song.tempo}
      />
    </div>
    <div className="flex min-h-12 justify-end">
      <Suspense>
        <DeleteSongButton onDelete={onDelete} title={song.title} />
      </Suspense>
    </div>
  </div>
);
