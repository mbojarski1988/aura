import { pickMimeType } from "./audio";

export const MAX_RECORDING_MS = 5 * 60 * 1000;
const MIN_RECORDING_MS = 1000;

export type RecorderErrorCode = "micDenied" | "micMissing" | "micUnavailable";

export class RecorderError extends Error {
  constructor(readonly code: RecorderErrorCode) {
    super(code);
    this.name = "RecorderError";
  }
}

export type Recording = { stop: () => void; cancel: () => void };

/**
 * Starts recording. `onFinish` runs once: after stop(), at the time limit, or when the
 * system takes the microphone away. It gets null when there is nothing worth sending.
 */
export async function startRecording(onFinish: (audio: Blob | null) => void): Promise<Recording> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    throw new RecorderError("micUnavailable");
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    throw new RecorderError(microphoneErrorCode(error));
  }
  const releaseMicrophone = () => stream.getTracks().forEach((track) => track.stop());

  let recorder: MediaRecorder;
  try {
    const mimeType = pickMimeType((type) => MediaRecorder.isTypeSupported(type));
    recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorder.start();
  } catch {
    releaseMicrophone();
    throw new RecorderError("micUnavailable");
  }

  const chunks: Blob[] = [];
  const startedAt = Date.now();
  let cancelled = false;
  const releaseScreen = keepScreenAwake();
  const stop = () => {
    if (recorder.state !== "inactive") recorder.stop();
  };
  const limit = setTimeout(stop, MAX_RECORDING_MS);

  recorder.ondataavailable = (event) => chunks.push(event.data);
  recorder.onstop = () => {
    clearTimeout(limit);
    releaseMicrophone();
    releaseScreen();
    if (cancelled) return;
    const audio = new Blob(chunks, { type: recorder.mimeType });
    const isEmpty = audio.size === 0 || Date.now() - startedAt < MIN_RECORDING_MS;
    onFinish(isEmpty ? null : audio);
  };

  return {
    stop,
    cancel: () => {
      cancelled = true;
      stop();
    },
  };
}

function microphoneErrorCode(error: unknown): RecorderErrorCode {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "micDenied";
  if (name === "NotFoundError") return "micMissing";
  return "micUnavailable";
}

/** A phone that locks itself mid-sentence would cut the recording. Best effort only. */
function keepScreenAwake(): () => void {
  const lock = navigator.wakeLock?.request("screen").catch(() => null);
  return () => void lock?.then((sentinel) => sentinel?.release());
}
