"use client";

import { useState, type FormEvent } from "react";
import { emptyDraft, entryDraftSchema, type EntryDraft } from "@/lib/entry";
import { Button } from "./Button";
import { fieldLabels, fieldOrder, listFields, type Field } from "./fields";

type TextField = Exclude<Field, "painIntensity">;

type Props = {
  transcript: string;
  draft: EntryDraft;
  isSaving: boolean;
  saveFailed: boolean;
  onConfirm: (draft: EntryDraft) => void;
  onDiscard: () => void;
};

export function ReviewForm({
  transcript,
  draft,
  isSaving,
  saveFailed,
  onConfirm,
  onDiscard,
}: Props) {
  const [painIntensity, setPainIntensity] = useState(draft.painIntensity);
  const [texts, setTexts] = useState(() => toTexts(draft));
  const [visible, setVisible] = useState<Field[]>(() => {
    const mentioned = fieldOrder.filter((field) => hasValue(draft, field));
    return mentioned.length > 0 || transcript ? mentioned : ["painIntensity", "symptoms"];
  });
  const [isEmpty, setIsEmpty] = useState(false);
  const missing = fieldOrder.filter((field) => !visible.includes(field));

  function submit(event: FormEvent) {
    event.preventDefault();
    const confirmed = toDraft(painIntensity, texts);
    if (!transcript && !fieldOrder.some((field) => hasValue(confirmed, field))) {
      setIsEmpty(true);
      return;
    }
    onConfirm(confirmed);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      {fieldOrder
        .filter((field) => visible.includes(field))
        .map((field) =>
          field === "painIntensity" ? (
            <PainScale key={field} value={painIntensity} onChange={setPainIntensity} />
          ) : (
            <div key={field} className="flex flex-col gap-2">
              <label htmlFor={field} className="text-muted">
                {fieldLabels[field]}
                {listFields.has(field) && ", po jednym w linii"}
              </label>
              <textarea
                id={field}
                rows={Math.max(1, texts[field].split("\n").length)}
                value={texts[field]}
                onChange={(event) => setTexts({ ...texts, [field]: event.target.value })}
                className="rounded-2xl border border-line bg-surface px-4 py-3.5 text-lg"
              />
            </div>
          ),
        )}

      {missing.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-muted">
            {transcript ? "Nie znaleziono w wypowiedzi. Możesz dodać:" : "Możesz też dodać:"}
          </p>
          <div className="flex flex-wrap gap-2">
            {missing.map((field) => (
              <button
                key={field}
                type="button"
                onClick={() => setVisible([...visible, field])}
                className="min-h-12 rounded-xl border border-line px-4"
              >
                {fieldLabels[field]}
              </button>
            ))}
          </div>
        </div>
      )}

      {transcript && (
        <details>
          <summary className="flex min-h-12 cursor-pointer items-center text-muted underline decoration-line underline-offset-4">
            Pokaż całą wypowiedź
          </summary>
          <p className="pt-2 leading-relaxed whitespace-pre-wrap">{transcript}</p>
        </details>
      )}

      <div className="flex flex-col gap-2">
        {(saveFailed || isEmpty) && (
          <p role="alert" className="pb-2">
            {isEmpty
              ? "Wpis jest pusty. Uzupełnij przynajmniej jedno pole."
              : "Przeglądarka nie pozwoliła zapisać wpisu. Zwolnij miejsce lub wyłącz tryb prywatny i spróbuj ponownie."}
          </p>
        )}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Zapisuję…" : "Zapisz wpis"}
        </Button>
        <Button variant="quiet" onClick={onDiscard} disabled={isSaving}>
          Odrzuć
        </Button>
      </div>
    </form>
  );
}

function PainScale({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-muted">
        {fieldLabels.painIntensity} od 0 do 10{value === null && ", nie podano"}
      </legend>
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 11 }, (_, level) => (
          <button
            key={level}
            type="button"
            aria-pressed={value === level}
            onClick={() => onChange(value === level ? null : level)}
            className="min-h-12 rounded-xl border border-line text-lg aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-background"
          >
            {level}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function hasValue(draft: EntryDraft, field: Field): boolean {
  const value = draft[field];
  return Array.isArray(value) ? value.length > 0 : value !== null;
}

function toTexts(draft: EntryDraft): Record<TextField, string> {
  return {
    onset: draft.onset ?? "",
    symptoms: draft.symptoms.join("\n"),
    medications: draft.medications.join("\n"),
    triggers: draft.triggers.join("\n"),
    note: draft.note ?? "",
  };
}

function toDraft(painIntensity: number | null, texts: Record<TextField, string>): EntryDraft {
  return entryDraftSchema.parse({
    ...emptyDraft,
    painIntensity,
    onset: texts.onset,
    symptoms: texts.symptoms.split("\n"),
    medications: texts.medications.split("\n"),
    triggers: texts.triggers.split("\n"),
    note: texts.note,
  });
}
