import { useMemo, useSyncExternalStore } from "react";

import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import type { Song } from "#/music/song/song.ts";

const KEY = "music-partner.songs";
const CHANGED = "music-partner.songs-changed";
const EMPTY = "[]";

export const UNTITLED = "Sans titre";

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    // WARNING: a browser set to block site data throws here; there are no songs then.
    return EMPTY;
  }
};

const isSong = (value: unknown): value is Song =>
  typeof value === "object" &&
  value !== null &&
  "id" in value &&
  "events" in value &&
  Array.isArray(value.events);

const parse = (stored: string): readonly Song[] => {
  try {
    const songs: unknown = JSON.parse(stored);

    return Array.isArray(songs) ? songs.filter((song) => isSong(song)) : [];
  } catch {
    return [];
  }
};

const write = (songs: readonly Song[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(songs));
    dispatchEvent(new Event(CHANGED));

    return true;
  } catch {
    return false;
  }
};

const subscribe = (onChange: () => void) => {
  const watching = new AbortController();

  addEventListener(CHANGED, onChange, { signal: watching.signal });
  addEventListener("storage", onChange, { signal: watching.signal });

  return () => {
    watching.abort();
  };
};

const readOnServer = () => EMPTY;

/** The songs of the user, kept on this device, the newest first. */
export const useMySongs = () => {
  const stored = useSyncExternalStore(subscribe, read, readOnServer);

  return useMemo(() => parse(stored), [stored]);
};

/** Replaces the song with the same id, or adds it. False when it is not kept. */
export const saveSong = (song: Song) => {
  const songs = parse(read());
  const index = songs.findIndex(({ id }) => id === song.id);

  return write(index === -1 ? [song, ...songs] : songs.with(index, song));
};

export const deleteSong = (songId: string) =>
  write(parse(read()).filter(({ id }) => id !== songId));

export const emptySong = (): Song => ({
  events: [],
  id: crypto.randomUUID(),
  signature: { beats: 4, unit: 4 },
  tempo: 100,
  title: UNTITLED,
  tuning: STANDARD_TUNING,
});
