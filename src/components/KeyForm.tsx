"use client";

import { useState, type FormEvent } from "react";
import { Button } from "./Button";

type Props = { submitLabel: string; onSubmit: (apiKey: string) => void };

export function KeyForm({ submitLabel, onSubmit }: Props) {
  const [value, setValue] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const apiKey = value.trim();
    if (/^gsk_[A-Za-z0-9_-]+$/.test(apiKey)) onSubmit(apiKey);
    else setIsInvalid(true);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="api-key" className="text-muted">
          Klucz API Groq
        </label>
        <input
          id="api-key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="gsk_…"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setIsInvalid(false);
          }}
          aria-invalid={isInvalid}
          aria-describedby="api-key-hint"
          className="min-h-14 rounded-2xl border border-line bg-surface px-4 text-lg placeholder:text-muted"
        />
        <p id="api-key-hint" role={isInvalid ? "alert" : undefined} className="text-muted">
          {isInvalid
            ? "To nie wygląda na klucz Groq. Skopiuj go w całości, zaczyna się od gsk_."
            : "Klucz zostaje w pamięci tej karty i znika po jej odświeżeniu."}
        </p>
      </div>
      <Button type="submit">{submitLabel}</Button>
      <a
        href="https://console.groq.com/keys"
        target="_blank"
        rel="noreferrer"
        className="flex min-h-12 items-center justify-center text-muted underline decoration-line underline-offset-4"
      >
        Utwórz klucz w konsoli Groq
      </a>
    </form>
  );
}
