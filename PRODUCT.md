# Aura: produkt

## Problem

Dziennik migreny przydaje się, gdy wpisy powstają blisko ataku. Wtedy jednak formularz jest najtrudniejszy: ekran razi, a koncentracja spada.

## Użytkownik

Dorosła osoba z nawracającymi bólami głowy, która chce pamiętać przebieg ataków, na przykład przed wizytą u lekarza.

## Jobs to be Done

- Gdy boli mnie głowa, chcę zapisać, co się dzieje, bez wypełniania formularza, żeby jak najszybciej odłożyć telefon.
- Gdy atak minie, chcę szybko odtworzyć jego przebieg, zanim zapomnę szczegóły.

## Hipoteza

Jedna wypowiedź i jeden ekran przeglądu kosztują mniej wysiłku niż formularz, więc wpisów powstaje więcej i są pełniejsze.

**To hipoteza, nie wynik badań.** Nie rozmawialiśmy z użytkownikami.

## Dlaczego głos

Mówić można z zamkniętymi oczami. Dlatego podczas nagrywania cały ekran jest przyciskiem zakończenia, a telefon nie powinien się sam zablokować.

Głos bywa gorszy: w miejscu publicznym, w hałasie, przy zaburzeniach mowy w aurze, przy nazwach leków i przy drobnych poprawkach. Dlatego poprawiamy dotykiem, a wpis można też dodać ręcznie.

## Największe ryzyka

1. **Przegląd zjada zysk z głosu.** Pokazujemy tylko pola znalezione w wypowiedzi, resztę można dodać jednym dotknięciem.
2. **Cichy błąd AI.** Nic nie zapisuje się bez zatwierdzenia, a cała wypowiedź jest pod ręką.
3. **Atak uniemożliwia nawet mówienie.** Wpis po ataku jest równie dobrym zastosowaniem.

## Miary sukcesu

Aplikacja niczego nie mierzy. W badaniu z użytkownikami sprawdzilibyśmy:

- czas od otwarcia do zapisu,
- odsetek rozpoczętych nagrań zakończonych zapisem,
- liczbę poprawek na wpis (miara jakości AI i kosztu przeglądu),
- czy użytkownik wraca przy kolejnym ataku.

Hipotezę podważyłoby to, że większość wpisów wymaga poprawek albo że ludzie wolą wpis ręczny.

## Rozważone alternatywy

- **Formularz z dużymi przyciskami:** przewidywalny, ale wymaga patrzenia na ekran.
- **Sama notatka głosowa:** najprostsza, ale trudno ją później przejrzeć.
- **Rozmowa z asystentem:** więcej szczegółów kosztem większego wysiłku w trakcie bólu.

## Zakres

W wersji: nagranie, transkrypcja, ekstrakcja, przegląd, zapis, historia, wpis ręczny.

Świadomie poza nią: diagnozy i porady, konta i chmura, wykresy, powiadomienia, eksport, podsumowanie i potwierdzanie głosem, wizualizacja dźwięku.
