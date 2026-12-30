import { z } from "zod";
import { journalEntrySchema, type JournalEntry } from "./entry";

const STORAGE_KEY = "aura.entries.v1";
const listeners = new Set<() => void>();

export function readRawEntries(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function parseEntries(raw: string | null): JournalEntry[] {
  try {
    return z
      .array(z.unknown())
      .parse(JSON.parse(raw ?? "[]"))
      .flatMap((item) => {
        const result = journalEntrySchema.safeParse(item);
        return result.success ? [result.data] : [];
      });
  } catch {
    return [];
  }
}

export function loadEntries(): JournalEntry[] {
  return parseEntries(readRawEntries());
}

/** Throws when the browser refuses to write, so the caller can keep the draft on screen. */
export function saveEntry(entry: JournalEntry): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...loadEntries()]));
  listeners.forEach((notify) => notify());
}

export function clearEntries(): void {
  localStorage.removeItem(STORAGE_KEY);
  listeners.forEach((notify) => notify());
}

export function subscribeToEntries(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}
