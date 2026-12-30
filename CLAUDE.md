# Gry całej rodziny

Rodzinna kolekcja gier przeglądarkowych (czysty HTML/CSS/JS, bez budowania). Publikowana na GitHub Pages z gałęzi `main`: https://gry.kubabuba.pl/

## Autorzy gier – zawsze zaznaczaj, kto zrobił grę

Autorzy: **Seweryn, Franek, Hela, Kuba**. Przy każdej nowej grze zapytaj, kto ją wymyślił (jeśli nie wiadomo), i zaznacz to w trzech miejscach:

1. `index.html`: karta gry ma `data-autor="Imię"` (kilka osób: `data-autor="Franek, Hela"`). Plakietkę i filtr robi skrypt na dole strony, lista osób i kolorów jest w `AUTORZY`.
2. `README.md`: wiersz w tabeli „Kto co zrobił”.
3. Komentarz na górze `gra.js`: `// Pomysł: Imię`.

Gry przeniesione z repo `commitpanic/seweryn` (9 pierwszych) zrobił Seweryn. „Gwiezdny Oddział” (`gwiezdny-oddzial/`, z folderu `D:\DEV\Franek`) zrobił Franek. „Kosmodrom” (`rakiety/`, budowanie rakiet, dla 5-latków – z autopilotem i lotami na planety Układu Słonecznego) też zrobił Franek. „Serwis Helenki” (`serwis/`, naprawianie aut) to pierwsza gra Heli. „Choinka Helenki” (`choinka/`, robienie bombek i ubieranie choinki) to druga gra Heli. „Puzzle Helenki” (`puzzle/`, superbohaterowie i kotki, sami wymyśleni bohaterowie) to trzecia gra Heli. „Jazda Helenki” (`jazda/`, auto albo sanki, omijanie kropel albo mebli, ozdoby za gwiazdki) to czwarta gra Heli. „Fry! Fry! Fryteczki!” (`ziemniaki/`, strzelanie do latających ziemniaków jak na Pegasusie, trafione opadają na spadochronach) zrobił Kuba.

## Zasady

- Każda gra w osobnym folderze, wszystko po polsku (także nazwy w kodzie i komentarze), prosto, żeby dzieci mogły czytać kod.
- Klucze rekordów w `localStorage` nie mogą się zmieniać, bo gracze straciliby rekordy.
- Adres strony jest w pliku `CNAME` (nie usuwać). Same gry Seweryna są też w osobnym repo `commitpanic/seweryn` na https://seweryn.kubabuba.pl/ – to kopie, więc poprawki w jego grach wgrywaj do obu.
- Podgląd lokalny: `python -m http.server 8131` w tym folderze.
