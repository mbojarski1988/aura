import { describe, expect, it } from "vitest";
import { audioFileName, pickMimeType } from "./audio";

describe("pickMimeType", () => {
  it("prefers webm/opus when the browser supports it", () => {
    expect(pickMimeType(() => true)).toBe("audio/webm;codecs=opus");
  });

  it("falls back to mp4 for Safari", () => {
    expect(pickMimeType((type) => type.startsWith("audio/mp4"))).toBe("audio/mp4");
  });

  it("leaves the choice to the browser when nothing matches", () => {
    expect(pickMimeType(() => false)).toBeUndefined();
  });
});

describe("audioFileName", () => {
  it.each([
    ["audio/webm;codecs=opus", "nagranie.webm"],
    ["audio/mp4;codecs=mp4a.40.2", "nagranie.mp4"],
    ["audio/ogg;codecs=opus", "nagranie.ogg"],
  ])("gives %s the extension Groq expects", (mimeType, name) => {
    expect(audioFileName(mimeType)).toBe(name);
  });
});
