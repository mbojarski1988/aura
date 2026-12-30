import { z } from "zod";
import { audioFileName } from "../audio";
import { GroqError, postToGroq } from "./client";

const NO_SPEECH_THRESHOLD = 0.8;

const responseSchema = z.object({
  text: z.string(),
  segments: z.array(z.object({ no_speech_prob: z.number() })).optional(),
});

export async function transcribe(
  audio: Blob,
  apiKey: string,
  signal?: AbortSignal,
): Promise<string> {
  const form = new FormData();
  form.append("file", audio, audioFileName(audio.type));
  form.append("model", "whisper-large-v3");
  form.append("language", "pl");
  form.append("temperature", "0");
  form.append("response_format", "verbose_json");

  const { text, segments = [] } = await postToGroq(
    "audio/transcriptions",
    apiKey,
    form,
    responseSchema,
    signal,
  );

  // Whisper tends to invent sentences for silent recordings.
  const isSilent =
    segments.length > 0 && segments.every((s) => s.no_speech_prob > NO_SPEECH_THRESHOLD);
  if (!text.trim() || isSilent) throw new GroqError("noSpeech");

  return text.trim();
}
