import type { z } from "zod";

export type GroqErrorCode =
  | "invalidKey"
  | "rateLimited"
  | "network"
  | "provider"
  | "noSpeech"
  | "invalidOutput";

export class GroqError extends Error {
  constructor(readonly code: GroqErrorCode) {
    super(code);
    this.name = "GroqError";
  }
}

/** The browser calls Groq directly, so the user's key never passes through our server. */
export async function postToGroq<T>(
  path: string,
  apiKey: string,
  body: FormData | object,
  responseSchema: z.ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  let payload: unknown;

  try {
    response = await fetch(`https://api.groq.com/openai/v1/${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(isForm ? {} : { "Content-Type": "application/json" }),
      },
      body: isForm ? body : JSON.stringify(body),
      signal,
    });
    payload = parseJson(await response.text());
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new GroqError("network");
  }

  if (!response.ok) throw new GroqError(errorCode(response.status, payload));

  const result = responseSchema.safeParse(payload);
  if (!result.success) throw new GroqError("invalidOutput");
  return result.data;
}

export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function errorCode(status: number, payload: unknown): GroqErrorCode {
  if (status === 401 || status === 403) return "invalidKey";
  if (status === 429) return "rateLimited";
  if (JSON.stringify(payload)?.includes("json_validate_failed")) return "invalidOutput";
  return "provider";
}
