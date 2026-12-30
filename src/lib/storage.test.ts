import { beforeEach, describe, expect, it, vi } from "vitest";
import type { JournalEntry } from "./entry";
import { clearEntries, loadEntries, saveEntry } from "./storage";

const entry = (id: string): JournalEntry => ({
  id,
  createdAt: "2026-01-02T10:00:00.000Z",
  transcript: "Boli mnie głowa.",
  painIntensity: null,
  onset: null,
  symptoms: ["ból głowy"],
  medications: [],
  triggers: [],
  note: null,
});

let data: Map<string, string>;

beforeEach(() => {
  data = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  });
});

describe("storage", () => {
  it("returns saved entries, newest first", () => {
    saveEntry(entry("a"));
    saveEntry(entry("b"));
    expect(loadEntries().map((e) => e.id)).toEqual(["b", "a"]);
  });

  it("skips damaged entries and keeps the valid ones", () => {
    saveEntry(entry("a"));
    const key = [...data.keys()][0];
    data.set(key, JSON.stringify([{ id: "zepsuty" }, entry("a")]));
    expect(loadEntries().map((e) => e.id)).toEqual(["a"]);
  });

  it("treats unreadable data as an empty history", () => {
    saveEntry(entry("a"));
    data.set([...data.keys()][0], "{");
    expect(loadEntries()).toEqual([]);
  });

  it("clears the history", () => {
    saveEntry(entry("a"));
    clearEntries();
    expect(loadEntries()).toEqual([]);
  });
});
