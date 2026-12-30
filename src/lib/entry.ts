import { z } from "zod";

const optionalText = z
  .string()
  .nullable()
  .transform((text) => text?.trim() || null);

const textList = z
  .array(z.string())
  .transform((items) => items.map((item) => item.trim()).filter(Boolean));

/** What the model extracts and the user corrects. null / [] means "not mentioned". */
export const entryDraftSchema = z.object({
  painIntensity: z.number().int().min(0).max(10).nullable(),
  onset: optionalText,
  symptoms: textList,
  medications: textList,
  triggers: textList,
  note: optionalText,
});

export const journalEntrySchema = entryDraftSchema.extend({
  id: z.string().min(1),
  createdAt: z.iso.datetime(),
  transcript: z.string(),
});

export type EntryDraft = z.infer<typeof entryDraftSchema>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;

export const emptyDraft: EntryDraft = {
  painIntensity: null,
  onset: null,
  symptoms: [],
  medications: [],
  triggers: [],
  note: null,
};
