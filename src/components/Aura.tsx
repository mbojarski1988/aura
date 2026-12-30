"use client";

import { useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { Mic } from "lucide-react";
import type { EntryDraft, JournalEntry } from "@/lib/entry";
import { flowReducer, initialFlow, type FlowErrorCode } from "@/lib/flow";
import { GroqError } from "@/lib/groq/client";
import { extractEntry } from "@/lib/groq/extract";
import { transcribe } from "@/lib/groq/transcribe";
import { RecorderError, startRecording, type Recording } from "@/lib/recorder";
import { saveEntry } from "@/lib/storage";
import { Button } from "./Button";
import { errorMessages } from "./errorMessages";
import { History } from "./History";
import { KeyForm } from "./KeyForm";
import { RecordingScreen } from "./RecordingScreen";
import { ReviewForm } from "./ReviewForm";

export function Aura() {
  const [state, dispatch] = useReducer(flowReducer, initialFlow);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const recording = useRef<Recording | null>(null);
  /** Aborting it cancels everything that belongs to the current attempt. */
  const attempt = useRef<AbortController | null>(null);
  /** A double tap fires before React re-renders, so state alone cannot stop a second save. */
  const isSaveHandled = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStatus = useRef(state.status);

  useEffect(() => {
    if (previousStatus.current === state.status) return;
    previousStatus.current = state.status;
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, [state.status]);

  useEffect(
    () => () => {
      attempt.current?.abort();
      recording.current?.cancel();
    },
    [],
  );

  function newAttempt(): AbortSignal {
    attempt.current?.abort();
    attempt.current = new AbortController();
    return attempt.current.signal;
  }

  function reset() {
    attempt.current?.abort();
    recording.current?.cancel();
    recording.current = null;
    isSaveHandled.current = false;
    dispatch({ type: "reset" });
  }

  function fail(error: unknown, signal: AbortSignal) {
    if (signal.aborted) return;
    dispatch({ type: "failed", code: errorCode(error) });
  }

  async function record(key: string) {
    const signal = newAttempt();
    try {
      const started = await startRecording((audio) => {
        recording.current = null;
        if (!audio) {
          dispatch({ type: "failed", code: "emptyRecording" });
          return;
        }
        dispatch({ type: "recorded", audio });
        void processAudio(audio, key);
      });
      if (signal.aborted) {
        started.cancel();
        return;
      }
      recording.current = started;
      navigator.vibrate?.(40);
      dispatch({ type: "recordingStarted" });
    } catch (error) {
      fail(error, signal);
    }
  }

  async function processAudio(audio: Blob, key: string) {
    const signal = newAttempt();
    try {
      const transcript = await transcribe(audio, key, signal);
      if (signal.aborted) return;
      dispatch({ type: "transcribed", transcript });
      await processTranscript(transcript, key);
    } catch (error) {
      fail(error, signal);
    }
  }

  async function processTranscript(transcript: string, key: string) {
    const signal = newAttempt();
    try {
      const draft = await extractEntry(transcript, key, signal);
      if (!signal.aborted) dispatch({ type: "extracted", draft });
    } catch (error) {
      fail(error, signal);
    }
  }

  function start(key: string) {
    if (state.status !== "idle") return;
    dispatch({ type: "start" });
    void record(key);
  }

  function retry(key: string) {
    if (state.status !== "error") return;
    dispatch({ type: "retry" });
    if (state.transcript !== undefined) void processTranscript(state.transcript, key);
    else if (state.audio) void processAudio(state.audio, key);
    else void record(key);
  }

  function confirm(draft: EntryDraft) {
    if (state.status !== "reviewing" || isSaveHandled.current) return;
    isSaveHandled.current = true;
    dispatch({ type: "confirm", draft });
    const entry: JournalEntry = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      transcript: state.transcript,
    };
    try {
      saveEntry(entry);
      dispatch({ type: "saved", entry });
    } catch {
      isSaveHandled.current = false;
      dispatch({ type: "saveFailed" });
    }
  }

  function renderStep(): ReactNode {
    const title = (text: string) => (
      <h1 ref={heading} tabIndex={-1} className="text-3xl leading-tight font-semibold text-balance">
        {text}
      </h1>
    );

    switch (state.status) {
      case "idle":
        return (
          <>
            <div className="flex flex-col gap-3">
              {title("Opowiedz, jak się czujesz")}
              <p className="text-lg text-muted">
                Kiedy się zaczęło, gdzie i jak mocno boli, jakie leki były już przyjęte. Możesz
                mówić z zamkniętymi oczami.
              </p>
            </div>
            {apiKey ? (
              <div className="flex flex-col items-center gap-6 py-6">
                <button
                  type="button"
                  onClick={() => start(apiKey)}
                  className="flex size-44 flex-col items-center justify-center gap-3 rounded-full bg-primary text-xl font-semibold text-background"
                >
                  <Mic aria-hidden size={52} strokeWidth={1.75} />
                  Nagraj
                </button>
              </div>
            ) : (
              <KeyForm submitLabel="Zapamiętaj klucz" onSubmit={setApiKey} />
            )}
            <div className="flex flex-col gap-2">
              <p className="text-muted">
                Nagranie i jego treść przetwarza Groq, zewnętrzna usługa AI. Aura nie przechowuje
                nagrań, a wpisy zapisuje tylko w tej przeglądarce.
              </p>
              <div className="flex flex-wrap gap-x-6">
                <Button variant="quiet" onClick={() => dispatch({ type: "writeManually" })}>
                  Wpisz ręcznie
                </Button>
                {apiKey && (
                  <Button variant="quiet" onClick={() => setApiKey(null)}>
                    Zmień klucz
                  </Button>
                )}
              </div>
            </div>
            <History />
          </>
        );

      case "requestingPermission":
        return (
          <Waiting title={title("Zezwól na mikrofon")} onCancel={reset}>
            Przeglądarka zapyta o zgodę. Nagrywanie zacznie się od razu po niej.
          </Waiting>
        );

      case "recording":
        return <RecordingScreen onStop={() => recording.current?.stop()} onCancel={reset} />;

      case "transcribing":
        return (
          <Waiting title={title("Zamieniam głos na tekst")} onCancel={reset}>
            To potrwa chwilę. Możesz zamknąć oczy.
          </Waiting>
        );

      case "extracting":
        return (
          <Waiting title={title("Porządkuję wpis")} onCancel={reset}>
            {state.transcript}
          </Waiting>
        );

      case "reviewing":
      case "saving":
        return (
          <>
            <div className="flex flex-col gap-3">
              {title(state.transcript ? "Czy wszystko się zgadza?" : "Nowy wpis")}
              {state.transcript && (
                <p className="text-lg text-muted">
                  AI może się mylić. Sprawdź zwłaszcza leki i nasilenie bólu.
                </p>
              )}
            </div>
            <ReviewForm
              transcript={state.transcript}
              draft={state.draft}
              isSaving={state.status === "saving"}
              saveFailed={state.status === "reviewing" && state.saveFailed}
              onConfirm={confirm}
              onDiscard={reset}
            />
          </>
        );

      case "success":
        return (
          <>
            <div className="flex flex-col gap-3">
              {title("Wpis zapisany")}
              <p className="text-lg text-muted">Możesz odłożyć telefon.</p>
            </div>
            <Button variant="secondary" onClick={reset}>
              Wróć na początek
            </Button>
            <History />
          </>
        );

      case "error": {
        const message = errorMessages[state.code];
        return (
          <>
            <div className="flex flex-col gap-3">
              {title(message.title)}
              <p className="text-lg text-muted">{message.hint}</p>
            </div>
            {state.transcript && <p className="text-lg leading-relaxed">{state.transcript}</p>}
            {state.code === "invalidKey" || !apiKey ? (
              <KeyForm
                submitLabel="Spróbuj z tym kluczem"
                onSubmit={(key) => {
                  setApiKey(key);
                  retry(key);
                }}
              />
            ) : (
              <Button onClick={() => retry(apiKey)}>
                {state.audio || state.transcript ? "Spróbuj ponownie" : "Nagraj jeszcze raz"}
              </Button>
            )}
            <div className="flex flex-col">
              <Button variant="quiet" onClick={() => dispatch({ type: "writeManually" })}>
                Uzupełnij ręcznie
              </Button>
              <Button variant="quiet" onClick={reset}>
                Porzuć i wróć na początek
              </Button>
            </div>
          </>
        );
      }
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-10 px-6 pt-6 pb-12">
      <p className="text-lg font-semibold text-primary">Aura</p>
      {renderStep()}
    </main>
  );
}

function Waiting({
  title,
  children,
  onCancel,
}: {
  title: ReactNode;
  children: ReactNode;
  onCancel: () => void;
}) {
  return (
    <>
      <div className="flex flex-col gap-4 pt-16">
        <span
          aria-hidden
          className="mb-4 size-14 rounded-full border-2 border-primary motion-safe:animate-breathe"
        />
        {title}
        <p className="text-lg text-muted">{children}</p>
      </div>
      <Button variant="quiet" className="self-start" onClick={onCancel}>
        Anuluj
      </Button>
    </>
  );
}

function errorCode(error: unknown): FlowErrorCode {
  if (error instanceof GroqError || error instanceof RecorderError) return error.code;
  return "provider";
}
