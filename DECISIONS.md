# Decyzje

## Przeglądarka łączy się bezpośrednio z Groq
- **Alternatywa:** pośrednictwo przez backend Next.js.
- **Powód:** klucz i nagranie nie przechodzą przez nasz serwer, a Groq dopuszcza żądania z przeglądarki (CORS sprawdzony).
- **Koszt:** model pasuje tylko do klucza podanego przez użytkownika. Klucz firmowy wymagałby backendu.

## Transkrypcja i ekstrakcja to osobne kroki
- **Alternatywa:** jedno wywołanie modelu obsługującego dźwięk.
- **Powód:** błąd ekstrakcji nie kasuje wypowiedzi. Można ponowić sam ten krok albo uzupełnić wpis ręcznie.

## Modele: `whisper-large-v3` i `openai/gpt-oss-120b`
- **Alternatywy:** `whisper-large-v3-turbo`, `openai/gpt-oss-20b`; oba tańsze.
- **Powód:** przy krótkich nagraniach o zdrowiu dokładność jest ważniejsza niż koszt. Groq podaje WER 10,3% dla v3 i 12% dla turbo. `gpt-oss-120b` obsługuje ścisły schemat JSON.
- **Zastrzeżenie:** nie porównaliśmy modeli na polskich nagraniach.

## Ścisły schemat JSON oraz walidacja Zod
- **Powód:** schemat pilnuje kształtu odpowiedzi, a Zod także zakresu 0–10. Żadne z nich nie wykrywa nieprawdy, dlatego przegląd jest obowiązkowy.

## Klucz tylko w pamięci
- **Alternatywa:** `sessionStorage` lub `localStorage`.
- **Koszt:** trzeba go wklejać po odświeżeniu. Przyjęte, bo to prototyp do recenzji.

## Cały ekran kończy nagrywanie
- **Alternatywa:** mały przycisk stop.
- **Powód:** nie trzeba patrzeć na ekran.
- **Koszt:** przypadkowe dotknięcie kończy nagranie.

## Przegląd pokazuje tylko znalezione pola
- **Alternatywa:** pełny formularz.
- **Koszt:** łatwiej przeoczyć coś, czego AI nie wychwyciło. Łagodzi to lista brakujących pól.

## Prosty reduktor zamiast biblioteki stanów
- **Powód:** kilka stanów i jeden ekran. Reduktor testuje się bez przeglądarki.

## Zmiany w trakcie pracy
- Dodany **wpis ręczny** z ekranu startowego. Formularz i tak był potrzebny po nieudanej ekstrakcji, a pomaga tam, gdzie nie można mówić.
- Dodana **blokada wygaszania ekranu** podczas nagrywania, bo automatyczna blokada telefonu mogłaby przerwać wypowiedź.
- Test w przeglądarce wykrył, że **podwójne dotknięcie zapisywało wpis dwa razy**. Sam stan nie wystarczał, bo drugie dotknięcie wyprzedza odświeżenie widoku.

## Co wycięliśmy
Usuwanie i edycję pojedynczych wpisów, podsumowanie i potwierdzanie głosem oraz wizualizację dźwięku. Nie są potrzebne, żeby sprawdzić hipotezę.
