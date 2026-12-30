import { afterEach, describe, expect, it, vi } from "vitest";
import { transcribe } from "./transcribe";

const audio = new Blob(["dane"], { type: "audio/mp4" });

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn<typeof fetch>(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("transcribe", () => {
  it("sends Polish audio with a matching file name and returns trimmed text", async () => {
    const fetchMock = stubFetch(Response.json({ text: " Boli mnie głowa. " }));

    await expect(transcribe(audio, "klucz")).resolves.toBe("Boli mnie głowa.");

    const [url, init] = fetchMock.mock.calls[0];
    const body = init?.body as FormData;
    expect(String(url)).not.toContain("klucz");
    expect(body.get("language")).toBe("pl");
    expect((body.get("file") as File).name).toBe("nagranie.mp4");
  });

  it("reports silence when the text is empty", async () => {
    stubFetch(Response.json({ text: "  " }));
    await expect(transcribe(audio, "k")).rejects.toMatchObject({ code: "noSpeech" });
  });

  it("reports silence when the model invents text for a recording without speech", async () => {
    stubFetch(
      Response.json({ text: "Dziękuję za oglądanie.", segments: [{ no_speech_prob: 0.95 }] }),
    );
    await expect(transcribe(audio, "k")).rejects.toMatchObject({ code: "noSpeech" });
  });

  it.each([
    [401, "invalidKey"],
    [429, "rateLimited"],
    [500, "provider"],
  ])("maps HTTP %i to %s", async (status, code) => {
    stubFetch(new Response("{}", { status }));
    await expect(transcribe(audio, "k")).rejects.toMatchObject({ code });
  });

  it("reports a network failure", async () => {
    stubFetch(new TypeError("Failed to fetch"));
    await expect(transcribe(audio, "k")).rejects.toMatchObject({ code: "network" });
  });

  it("does not turn cancellation into an error message", async () => {
    stubFetch(new DOMException("Aborted", "AbortError"));
    await expect(transcribe(audio, "k")).rejects.toMatchObject({ name: "AbortError" });
  });

  it("rejects a response with an unexpected shape", async () => {
    stubFetch(Response.json({ wynik: 1 }));
    await expect(transcribe(audio, "k")).rejects.toMatchObject({ code: "invalidOutput" });
  });
});
