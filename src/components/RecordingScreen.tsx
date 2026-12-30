"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { MAX_RECORDING_MS } from "@/lib/recorder";

type Props = { onStop: () => void; onCancel: () => void };

/** The whole screen is the stop button, so it can be used with eyes closed. */
export function RecordingScreen({ onStop, onCancel }: Props) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-background">
      <button
        type="button"
        autoFocus
        onClick={onStop}
        className="flex h-full w-full flex-col items-center justify-center gap-10 px-6 text-center -outline-offset-8"
      >
        <span
          aria-hidden
          className="size-40 rounded-full border-2 border-primary bg-surface motion-safe:animate-breathe"
        />
        <span className="flex flex-col gap-3">
          <span className="text-3xl font-semibold">Słucham</span>
          <span className="text-lg text-muted">
            Dotknij ekranu w dowolnym miejscu, aby zakończyć
          </span>
        </span>
        <span aria-hidden className="text-muted tabular-nums">
          {formatTime(seconds)} z {formatTime(MAX_RECORDING_MS / 1000)}
        </span>
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="absolute top-4 right-4 flex min-h-14 items-center gap-2 rounded-2xl px-4 text-muted"
      >
        <X aria-hidden size={20} />
        Anuluj
      </button>
    </div>
  );
}

function formatTime(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}
