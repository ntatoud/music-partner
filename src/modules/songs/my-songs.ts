import { Result } from "better-result";
import { useMemo, useSyncExternalStore } from "react";

import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Song } from "#/music/song/song.ts";

const KEY = "music-partner.songs";
const CHANGED = "music-partner.songs-changed";
const EMPTY = "[]";

export const UNTITLED = "Sans titre";

const read = () => {
  const stored = Result.try(() => localStorage.getItem(KEY) ?? EMPTY);

  // WARNING: a browser set to block site data refuses here; there are no songs then.
  return stored.isOk() ? stored.value : EMPTY;
};

const isSong = (value: unknown): value is Song =>
  typeof value === "object" &&
  value !== null &&
  "id" in value &&
  "events" in value &&
  Array.isArray(value.events);

const parse = (stored: string): readonly Song[] => {
  const songs = Result.try(() => {
    const value: unknown = JSON.parse(stored);

    return Array.isArray(value) ? value.filter((song) => isSong(song)) : [];
  });

  return songs.isOk() ? songs.value : [];
};

const write = (songs: readonly Song[]) =>
  Result.try(() => {
    localStorage.setItem(KEY, JSON.stringify(songs));
    dispatchEvent(new Event(CHANGED));
  });

const subscribe = (onChange: () => void) => {
  const watching = new AbortController();

  addEventListener(CHANGED, onChange, { signal: watching.signal });
  addEventListener("storage", onChange, { signal: watching.signal });

  return () => {
    watching.abort();
  };
};

/** For code outside a component. Empty on the server. */
export const mySongs = () => parse(read());

const readOnServer = () => EMPTY;

/** The songs of the user, kept on this device, the newest first. */
export const useMySongs = () => {
  const stored = useSyncExternalStore(subscribe, read, readOnServer);

  return useMemo(() => parse(stored), [stored]);
};

/** Replaces the song with the same id, or adds it. Fails when it is not kept. */
export const saveSong = (song: Song) => {
  const songs = mySongs();
  const index = songs.findIndex(({ id }) => id === song.id);

  return write(index === -1 ? [song, ...songs] : songs.with(index, song));
};

export const deleteSong = (songId: string) =>
  write(mySongs().filter(({ id }) => id !== songId));

export const emptySong = (): Song => ({
  events: [],
  id: crypto.randomUUID(),
  signature: { beats: 4, unit: 4 },
  tempo: 100,
  title: UNTITLED,
  tuning: STANDARD_TUNING,
});
