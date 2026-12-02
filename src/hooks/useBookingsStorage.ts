"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  STORAGE_KEY,
  type BookingRecord,
  createInitialBookings,
} from "@/lib/arena-data";

const SERVER_SNAPSHOT: BookingRecord[] = [];

let cachedRaw: string | null | undefined = undefined;
let cachedParsed: BookingRecord[] = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      emitChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createInitialBookings();
      const serialized = JSON.stringify(seeded);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedParsed = seeded;
      return cachedParsed;
    }

    if (raw === cachedRaw) {
      return cachedParsed;
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedRaw = raw;
      cachedParsed = parsed as BookingRecord[];
      return cachedParsed;
    }
  } catch {
    // Fallback to cached snapshot if storage is unavailable
  }

  return cachedParsed;
}

function getServerSnapshot(): BookingRecord[] {
  return SERVER_SNAPSHOT;
}

function persistBookings(next: BookingRecord[]) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  emitChange();
}

export function useBookingsStorage() {
  const bookings = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const setBookings = useCallback(
    (updater: (prev: BookingRecord[]) => BookingRecord[]) => {
      const current = getSnapshot();
      const next = updater(current);
      persistBookings(next);
    },
    []
  );

  return { bookings, setBookings };
}
