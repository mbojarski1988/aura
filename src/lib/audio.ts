const PREFERRED_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

export function pickMimeType(isSupported: (type: string) => boolean): string | undefined {
  return PREFERRED_TYPES.find(isSupported);
}

/** Groq recognises the format by file extension, so it has to match the recorded type. */
export function audioFileName(mimeType: string): string {
  if (mimeType.startsWith("audio/mp4")) return "nagranie.mp4";
  if (mimeType.startsWith("audio/ogg")) return "nagranie.ogg";
  return "nagranie.webm";
}
