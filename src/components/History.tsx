"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { JournalEntry } from "@/lib/entry";
import { clearEntries, parseEntries, readRawEntries, subscribeToEntries } from "@/lib/storage";
import { Button } from "./Button";
import { fieldLabels, fieldOrder } from "./fields";

const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export function History() {
  const raw = useSyncExternalStore(subscribeToEntries, readRawEntries, () => null);
  const entries = useMemo(() => parseEntries(raw), [raw]);
  const [isConfirming, setIsConfirming] = useState(false);

  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="history" className="flex flex-col gap-2">
      <h2 id="history" className="text-xl font-semibold">
        Zapisane wpisy
      </h2>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id} className="border-b border-line">
            <HistoryEntry entry={entry} />
          </li>
        ))}
      </ul>
      {isConfirming ? (
        <div className="flex flex-col gap-3 pt-4">
          <p role="alert">Usunąć wszystkie wpisy z tej przeglądarki? Nie da się tego cofnąć.</p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setIsConfirming(false)}>
              Zostaw
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                clearEntries();
                setIsConfirming(false);
              }}
            >
              Usuń wpisy
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="quiet" className="self-start" onClick={() => setIsConfirming(true)}>
          Usuń wszystkie wpisy
        </Button>
      )}
    </section>
  );
}

function HistoryEntry({ entry }: { entry: JournalEntry }) {
  const summary = [
    entry.painIntensity !== null && `Ból ${entry.painIntensity}/10`,
    ...entry.symptoms,
  ].filter(Boolean);

  return (
    <details>
      <summary className="flex min-h-14 cursor-pointer list-none flex-col gap-1 py-4">
        <time dateTime={entry.createdAt} className="text-muted">
          {dateFormat.format(new Date(entry.createdAt))}
        </time>
        <span className="line-clamp-2 text-lg">
          {summary.join(", ") || entry.note || entry.transcript || "Wpis bez objawów"}
        </span>
      </summary>
      <dl className="flex flex-col gap-3 pb-5">
        {fieldOrder.map((field) => {
          const value = entry[field];
          const text = Array.isArray(value) ? value.join("\n") : value;
          if (text === null || text === "") return null;
          return (
            <div key={field}>
              <dt className="text-muted">{fieldLabels[field]}</dt>
              <dd className="whitespace-pre-line">{field === "painIntensity" ? `${text}/10` : text}</dd>
            </div>
          );
        })}
        {entry.transcript && (
          <div>
            <dt className="text-muted">Wypowiedź</dt>
            <dd className="whitespace-pre-wrap">{entry.transcript}</dd>
          </div>
        )}
      </dl>
    </details>
  );
}
