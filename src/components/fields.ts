import type { EntryDraft } from "@/lib/entry";

export type Field = keyof EntryDraft;

export const fieldOrder: Field[] = [
  "painIntensity",
  "onset",
  "symptoms",
  "medications",
  "triggers",
  "note",
];

export const listFields: ReadonlySet<Field> = new Set(["symptoms", "medications", "triggers"]);

export const fieldLabels: Record<Field, string> = {
  painIntensity: "Nasilenie bólu",
  onset: "Początek",
  symptoms: "Objawy",
  medications: "Przyjęte leki",
  triggers: "Możliwe przyczyny",
  note: "Notatka",
};
