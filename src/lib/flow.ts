import { emptyDraft, type EntryDraft, type JournalEntry } from "./entry";
import type { GroqErrorCode } from "./groq/client";

export type FlowErrorCode =
  | GroqErrorCode
  | "micDenied"
  | "micMissing"
  | "micUnavailable"
  | "emptyRecording";

type Review = { transcript: string; draft: EntryDraft };

export type FlowState =
  | { status: "idle" }
  | { status: "requestingPermission" }
  | { status: "recording" }
  | { status: "transcribing"; audio: Blob }
  | { status: "extracting"; transcript: string }
  | ({ status: "reviewing"; saveFailed: boolean } & Review)
  | ({ status: "saving" } & Review)
  | { status: "success"; entry: JournalEntry }
  /** Keeps whatever was already produced, so a retry never starts from scratch. */
  | { status: "error"; code: FlowErrorCode; audio?: Blob; transcript?: string };

export type FlowEvent =
  | { type: "start" }
  | { type: "recordingStarted" }
  | { type: "recorded"; audio: Blob }
  | { type: "transcribed"; transcript: string }
  | { type: "extracted"; draft: EntryDraft }
  | { type: "failed"; code: FlowErrorCode }
  | { type: "retry" }
  | { type: "writeManually" }
  | { type: "confirm"; draft: EntryDraft }
  | { type: "saved"; entry: JournalEntry }
  | { type: "saveFailed" }
  | { type: "reset" };

export const initialFlow: FlowState = { status: "idle" };

/** Events that do not fit the current state are ignored (double taps, late responses). */
export function flowReducer(state: FlowState, event: FlowEvent): FlowState {
  if (event.type === "reset") return initialFlow;

  switch (state.status) {
    case "idle":
      if (event.type === "start") return { status: "requestingPermission" };
      if (event.type === "writeManually") return review("", emptyDraft);
      return state;

    case "requestingPermission":
      if (event.type === "recordingStarted") return { status: "recording" };
      if (event.type === "failed") return { status: "error", code: event.code };
      return state;

    case "recording":
      if (event.type === "recorded") return { status: "transcribing", audio: event.audio };
      if (event.type === "failed") return { status: "error", code: event.code };
      return state;

    case "transcribing":
      if (event.type === "transcribed") {
        return { status: "extracting", transcript: event.transcript };
      }
      if (event.type === "failed") {
        // Sending silence again would give the same result, so ask for a new recording.
        return event.code === "noSpeech"
          ? { status: "error", code: event.code }
          : { status: "error", code: event.code, audio: state.audio };
      }
      return state;

    case "extracting":
      if (event.type === "extracted") return review(state.transcript, event.draft);
      if (event.type === "failed") {
        return { status: "error", code: event.code, transcript: state.transcript };
      }
      return state;

    case "reviewing":
      if (event.type === "confirm") {
        return { status: "saving", transcript: state.transcript, draft: event.draft };
      }
      return state;

    case "saving":
      if (event.type === "saved") return { status: "success", entry: event.entry };
      if (event.type === "saveFailed") return { ...state, status: "reviewing", saveFailed: true };
      return state;

    case "error":
      if (event.type === "retry") {
        if (state.transcript !== undefined) {
          return { status: "extracting", transcript: state.transcript };
        }
        if (state.audio) return { status: "transcribing", audio: state.audio };
        return { status: "requestingPermission" };
      }
      if (event.type === "writeManually") return review(state.transcript ?? "", emptyDraft);
      return state;

    case "success":
      return state;
  }
}

function review(transcript: string, draft: EntryDraft): FlowState {
  return { status: "reviewing", transcript, draft, saveFailed: false };
}
