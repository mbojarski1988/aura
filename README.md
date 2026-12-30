# Aura

Głosowy dziennik bólu głowy i migreny. Mówisz raz, sprawdzasz jeden ekran, zapisujesz.

Dlaczego taki produkt: [PRODUCT.md](PRODUCT.md). Dlaczego tak zbudowany: [DECISIONS.md](DECISIONS.md).

## Uruchomienie

Wymagany Node.js 22.13 lub nowszy (z linii LTS: 22, 24 lub 26).

```bash
npm install
npm run dev
```

Otwórz adres wypisany w terminalu, domyślnie http://localhost:3000. Pierwsze uruchomienie pobiera font z Google Fonts, więc wymaga internetu.

Mikrofon działa tylko pod `localhost` lub `https`. Telefon nie nagra dźwięku przez adres typu `http://192.168.x.x`; potrzebny jest tunel HTTPS lub wdrożenie.

## Klucz API

1. Utwórz klucz na https://console.groq.com/keys.
2. Wklej go na ekranie startowym.

Klucz jest tylko w pamięci karty. Znika po odświeżeniu i trzeba go wtedy wkleić ponownie. Trafia wyłącznie do Groq, w nagłówku żądania.

## Główny przepływ

1. **Nagraj** i opowiedz po polsku o epizodzie.
2. Dotknij ekranu w dowolnym miejscu, aby zakończyć.
3. Groq zamienia nagranie na tekst, a potem na uporządkowany wpis.
4. Sprawdź wpis, popraw dotykiem i wybierz **Zapisz wpis**.
5. Wpis jest w historii, także po odświeżeniu strony.

Przykładowa wypowiedź (dane zmyślone):

> Od rana boli mnie głowa po prawej stronie, siedem, nie, raczej pięć na dziesięć. Nie mam nudności, ale przeszkadza mi światło. Godzinę temu ibuprofen 400. Chyba po nieprzespanej nocy.

Oczekiwany wynik: nasilenie 5, brak nudności w objawach, zachowana niepewność przy przyczynie.

## Architektura

Przeglądarka łączy się bezpośrednio z Groq. Aplikacja nie ma własnego backendu.

```
mikrofon → lib/recorder → lib/groq/transcribe → lib/groq/extract → przegląd → lib/storage
                          whisper-large-v3      gpt-oss-120b + Zod            localStorage
```

- `src/lib/flow.ts`: wszystkie stany i przejścia aplikacji. Zdarzenia niepasujące do stanu są ignorowane.
- `src/lib/groq/`: jedyne miejsce, które zna API Groq.
- `src/lib/entry.ts`: schemat wpisu, wspólny dla odpowiedzi AI, formularza i zapisu.
- `src/components/Aura.tsx`: łączy stany z ekranami.

## Testy

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Pojedynczy plik: `npx vitest run src/lib/flow.test.ts`

### Co zostało sprawdzone

**Automatycznie:** przejścia stanów i ponawianie, mapowanie błędów Groq, odrzucanie błędnych odpowiedzi modelu, zapis i odczyt historii, dobór formatu nagrania. Odpowiedzi Groq są w testach podstawione.

**W przeglądarce, ze sztucznym dźwiękiem i podstawionymi odpowiedziami Groq:** cały przepływ, trwałość po odświeżeniu, odmowa mikrofonu, za krótkie nagranie, brak sieci, odrzucony klucz, błędny wynik modelu, anulowanie, pełna pamięć przeglądarki, podwójne dotknięcie zapisu.

**Ręcznie, na prawdziwym API Groq:** przykładowa wypowiedź z sekcji „Główny przepływ", od nagrania do wpisu w historii. Wynik był zgodny z oczekiwanym, łącznie z poprawką nasilenia, zaprzeczeniem i niepewnością. To jedna wypowiedź, a nie pomiar jakości.

**Jeszcze niesprawdzone:** Safari i telefony, inne głosy, hałas, dłuższe wypowiedzi, wykrywanie ciszy na prawdziwych nagraniach.

## Znane ograniczenia

- Klucz trzeba wklejać po każdym odświeżeniu.
- Odświeżenie w trakcie przeglądu traci niezapisany wpis.
- Nagranie ma limit 5 minut.
- Zapisanych wpisów nie da się edytować ani usuwać pojedynczo, tylko wszystkie naraz.
- Wpisy leżą niezaszyfrowane w jednej przeglądarce, bez kopii zapasowej.
- Próg wykrywania ciszy (`no_speech_prob` > 0,8) jest przyjęty z góry, a nie dobrany na nagraniach.
- To prototyp rekrutacyjny, a nie wyrób medyczny. Używaj zmyślonych danych.
