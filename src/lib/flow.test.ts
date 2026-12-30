import { describe, expect, it } from "vitest";
import { emptyDraft, type JournalEntry } from "./entry";
import { flowReducer, initialFlow, type FlowEvent, type FlowState } from "./flow";

const audio = new Blob(["x"]);
const run = (events: FlowEvent[], from: FlowState = initialFlow) =>
  events.reduce(flowReducer, from);

const toExtracting: FlowEvent[] = [
  { type: "start" },
  { type: "recordingStarted" },
  { type: "recorded", audio },
  { type: "transcribed", transcript: "Boli." },
];

describe("flowReducer", () => {
  it("walks from recording to review and never saves on its own", () => {
    const state = run([...toExtracting, { type: "extracted", draft: emptyDraft }]);
    expect(state).toEqual({
      status: "reviewing",
      transcript: "Boli.",
      draft: emptyDraft,
      saveFailed: false,
    });
  });

  it("keeps the audio when transcription fails so it can be retried", () => {
    const failed = run([...toExtracting.slice(0, 3), { type: "failed", code: "network" }]);
    expect(failed).toMatchObject({ status: "error", code: "network" });
    expect(run([{ type: "retry" }], failed)).toEqual({ status: "transcribing", audio });
  });

  it("keeps the transcript when extraction fails and allows a retry", () => {
    const failed = run([...toExtracting, { type: "failed", code: "invalidOutput" }]);
    expect(run([{ type: "retry" }], failed)).toEqual({
      status: "extracting",
      transcript: "Boli.",
    });
  });

  it("lets the user fill the entry in by hand after a failed extraction", () => {
    const state = run([
      ...toExtracting,
      { type: "failed", code: "invalidOutput" },
      { type: "writeManually" },
    ]);
    expect(state).toMatchObject({ status: "reviewing", transcript: "Boli.", draft: emptyDraft });
  });

  it("asks for a new recording when there was no speech", () => {
    const failed = run([...toExtracting.slice(0, 3), { type: "failed", code: "noSpeech" }]);
    expect(run([{ type: "retry" }], failed)).toEqual({ status: "requestingPermission" });
  });

  it("ignores a second confirmation while saving", () => {
    const reviewing = run([...toExtracting, { type: "extracted", draft: emptyDraft }]);
    const saving = run([{ type: "confirm", draft: emptyDraft }], reviewing);
    expect(saving.status).toBe("saving");
    expect(run([{ type: "confirm", draft: emptyDraft }], saving)).toBe(saving);
  });

  it("returns to review with the user's corrections when saving fails", () => {
    const corrected = { ...emptyDraft, painIntensity: 4 };
    const state = run([
      ...toExtracting,
      { type: "extracted", draft: emptyDraft },
      { type: "confirm", draft: corrected },
      { type: "saveFailed" },
    ]);
    expect(state).toMatchObject({ status: "reviewing", draft: corrected, saveFailed: true });
  });

  it("ignores a late result after cancellation", () => {
    const state = run([
      ...toExtracting,
      { type: "reset" },
      { type: "extracted", draft: emptyDraft },
    ]);
    expect(state).toEqual({ status: "idle" });
  });

  it("finishes with the saved entry", () => {
    const entry: JournalEntry = {
      ...emptyDraft,
      id: "1",
      createdAt: "2026-01-02T10:00:00.000Z",
      transcript: "Boli.",
    };
    const state = run([
      ...toExtracting,
      { type: "extracted", draft: emptyDraft },
      { type: "confirm", draft: emptyDraft },
      { type: "saved", entry },
    ]);
    expect(state).toEqual({ status: "success", entry });
  });
});
