import type { FlowErrorCode } from "@/lib/flow";

type ErrorMessage = { title: string; hint: string };

export const errorMessages: Record<FlowErrorCode, ErrorMessage> = {
  micDenied: {
    title: "Brak dostępu do mikrofonu",
    hint: "Zezwól na mikrofon w ustawieniach strony w przeglądarce i spróbuj ponownie.",
  },
  micMissing: {
    title: "Nie znaleziono mikrofonu",
    hint: "Podłącz mikrofon i spróbuj ponownie.",
  },
  micUnavailable: {
    title: "Nie można uruchomić mikrofonu",
    hint: "Zamknij inne aplikacje, które go używają. Aura musi działać pod adresem https lub localhost.",
  },
  emptyRecording: {
    title: "Nagranie jest za krótkie",
    hint: "Nagraj co najmniej jedno zdanie.",
  },
  noSpeech: {
    title: "Nie słychać wypowiedzi",
    hint: "Przysuń telefon bliżej i nagraj jeszcze raz.",
  },
  invalidKey: {
    title: "Groq odrzucił klucz API",
    hint: "Wklej działający klucz. To, co już powiedziane, nie przepadło.",
  },
  rateLimited: {
    title: "Limit zapytań Groq został wyczerpany",
    hint: "Odczekaj chwilę i spróbuj ponownie. To, co już powiedziane, nie przepadło.",
  },
  network: {
    title: "Brak połączenia z Groq",
    hint: "Sprawdź internet i spróbuj ponownie. To, co już powiedziane, nie przepadło.",
  },
  provider: {
    title: "Groq nie przetworzył danych",
    hint: "Spróbuj ponownie za chwilę. To, co już powiedziane, nie przepadło.",
  },
  invalidOutput: {
    title: "Nie udało się uporządkować wypowiedzi",
    hint: "Spróbuj ponownie albo uzupełnij wpis ręcznie.",
  },
};
