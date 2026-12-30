# Gry całej rodziny

Gry przeglądarkowe, które wymyślają Seweryn, Franek, Hela i Kuba. Kod powstaje razem z Claude (AI).

Zagraj online: **https://gry.kubabuba.pl/**

Nic nie trzeba instalować: możesz też otworzyć plik `index.html` w przeglądarce i wybrać grę. Na stronie głównej przyciski u góry pokazują gry jednej osoby.

## Kto co zrobił

| Gra | Folder | Zrobił(a) |
|---|---|---|
| 🎹 Spadające nuty | `pianino/` | Seweryn |
| 🏎️ Wyścigi | `wyscigi/` | Seweryn |
| 🏀 Koszykówka | `koszykowka/` | Seweryn |
| 🐸 Żabi skok | `zaba/` | Seweryn |
| 🦸 Na ratunek! | `ratunek/` | Seweryn |
| 🍲 Kuchnia Helenki | `kuchnia/` | Seweryn |
| 🦷 Dentystka Helenka | `dentystka/` | Seweryn |
| 🎯 Dart | `dart/` | Seweryn |
| 🛶 Spływ pontonem | `ponton/` | Seweryn |
| 🚀 Gwiezdny Oddział | `gwiezdny-oddzial/` | Franek |
| 🛰️ Kosmodrom | `rakiety/` | Franek |
| 🏗️ Wieżowiec | `wiezowiec/` | Kuba |
| 🔧 Serwis Helenki | `serwis/` | Hela |
| 🎄 Choinka Helenki | `choinka/` | Hela |
| 🧩 Puzzle Helenki | `puzzle/` | Hela |
| 🛷 Jazda Helenki | `jazda/` | Hela |
| 🥔 Fry! Fry! Fryteczki! | `ziemniaki/` | Kuba |

### Jak dodać nową grę

1. Gra dostaje własny folder (np. `nazwa-gry/`) z `index.html`, `gra.js` i `style.css`.
2. Na górze `gra.js` wpisz, kto ją wymyślił, np. `// Pomysł: Franek`.
3. W głównym `index.html` dodaj kartę gry z autorem: `<a class="gra" data-autor="Franek" href="nazwa-gry/index.html" ...>`. Kilka osób: `data-autor="Franek, Hela"`.
4. Dopisz grę do tabeli wyżej i dodaj jej opis niżej.

Nowa osoba? Dopisz ją w `index.html` w `AUTORZY` (imię, kolor i „zrobił” albo „zrobiła”).

## 🎹 Spadające nuty

Z góry spadają kolorowe kwadraciki. Nad klawiaturą jest pole: dwie kreski (góra i dół) i przerywana linia na środku. Naciśnij właściwy klawisz, kiedy kwadracik jest w polu, a najlepiej wtedy, gdy jest na przerywanej linii. Kiedy trafiasz, grasz melodię.

| Trafienie | Punkty |
|---|---|
| na przerywanej linii: **Idealnie!** | 3 |
| blisko linii: **Dobrze!** | 2 |
| gdzieś w polu: **OK** | 1 |

Na starcie wybierasz tryb:

- **1 · Gra na punkty**: 3 życia, przepuszczony kwadracik zabiera jedno. Co 10 trafionych nut nowy poziom, nowa piosenka i prędkość rośnie o 0,05.
- **2 · Swobodne granie**: wybierasz jedną z 18 melodii (są też kolędy 🎄) i grasz ją w jej rytmie, bez żyć. Prędkość ustawiasz od 40% do 100%, gdzie 100% to prawdziwe tempo melodii (na start jest 60%, gra pamięta twój wybór). Na końcu dostajesz wynik w procentach i gwiazdki, a gra pamięta najlepszy wynik każdej melodii.
- Niektóre melodie potrzebują wyższych dźwięków: wtedy pianino samo dokłada klawisze `K L ; '` (C2 D2 E2 F2), a czasem trzeba też nacisnąć czarny klawisz.

| Klawisze | Co robią |
|---|---|
| `A S D F G H J` | białe klawisze (C D E F G A H) |
| `W E R T Y` | czarne klawisze (od poziomu 20) |
| `K L ; '` i `U I` | wysokie klawisze w niektórych melodiach |
| `1` / `2` | wybór trybu na starcie |
| `1`–`9`, strzałki | wybór melodii w swobodnym graniu |
| `-` / `+` | wolniej / szybciej (lista melodii i wynik) |
| `Spacja` | start / graj dalej / jeszcze raz |
| `P` / `Esc` | pauza |
| `M` | wycisz dźwięk |

Piosenki są w `pianino/gra.js` w `PIOSENKI`: `nuty` to klawisze (0–6 to C–H, 7–10 to C2–F2, czarne jako nazwa, np. `'B'`), `rytm` to długość każdej nuty (1 = ćwierćnuta, 2 = półnuta, 0.5 = ósemka), a `tempo` to uderzenia na minutę.

## 🏎️ Wyścigi

Jedziesz czerwonym autem i omijasz inne auta. Każde wyprzedzone auto to punkt.

| Klawisze | Co robią |
|---|---|
| `←` `→` albo `A` `D` | zmiana pasa |
| `Spacja` | start / jedź dalej |
| `P` / `Esc` | pauza |
| `M` | wycisz dźwięk |

- 3 życia: zderzenie zabiera jedno.
- Co 10 punktów nowy poziom i jedziesz szybciej.

## 🏀 Koszykówka

Rzucasz piłką do kosza. Na starcie wybierasz tryb gry:

- **Na czas**: masz 60 sekund, żeby zdobyć jak najwięcej punktów. Każdy nowy poziom daje +5 sekund.
- **Bez czasu**: nie ma zegara, ale masz 3 serca. Każde pudło zabiera jedno.

Każdy tryb ma swój własny rekord.

| Sterowanie | Co robi |
|---|---|
| `←` `→` na starcie | wybór trybu: na czas / bez czasu |
| myszka / palec | pociągnij do tyłu i puść, jak z procy |
| `↑` `↓` albo `W` `S` | kąt rzutu |
| `Spacja` (trzymaj i puść) | rzut; siła rośnie i maleje |
| `P` / `Esc` | pauza |
| `M` | wycisz dźwięk |

- Kosz = 2 pkt, czysty rzut (bez dotykania obręczy i tablicy) = 3 pkt.
- 3 trafienia z rzędu: piłka w ogniu i punkty ×2, aż spudłujesz.
- Kiedy rzucasz, kosz stoi w miejscu. Po każdym trafieniu przenosi się w nowe miejsce: bliżej albo dalej, wyżej albo niżej.
- Co 10 punktów nowy poziom: kosz może stać jeszcze dalej, wyżej i niżej.

## 🐸 Żabi skok

Żabka zaczyna na dole, na chodniku, a na górze jest staw. Po drodze są ulice pełne aut. Skacz pole po polu i nie daj się potrącić!

| Sterowanie | Co robi |
|---|---|
| `←` `↑` `→` `↓` albo `W` `A` `S` `D` | skok o jedno pole |
| palec | przesuń w stronę skoku albo stuknij obok żabki |
| `Spacja` | start / skacz dalej |
| `P` / `Esc` | pauza |
| `M` | wycisz dźwięk |

- Skok do przodu na nowy rząd = 1 pkt, mucha = 5 pkt, wskoczenie do stawu = 10 pkt.
- Złota mucha daje dodatkowe serce (najwięcej 5).
- 3 życia: potrącenie zabiera jedno i żabka wraca na start.
- Na trawie jest bezpiecznie.
- Każdy staw to nowy poziom: nowe ulice i szybsze auta. Od poziomu 2 jeżdżą motory i ciężarówki, a od poziomu 3 autobusy.

## 🦸 Na ratunek!

Przygoda w stylu pixel art. Zły czarodziej Gburek porywa przyjaciół i zamyka ich w klatkach. W każdym z 6 etapów porwany jest ktoś inny, a ty wybierasz, kto z pozostałej dwójki idzie na ratunek. Dobiegnij do klatki i otwórz ją!

| Bohater | Supermoc |
|---|---|
| Helenka | podwójny skok: w powietrzu może skoczyć jeszcze raz |
| Seweryn | biega najszybciej, a rozpędzony biegnie nawet po wodzie |
| Franek | skacze najwyżej i rozbija cegły głową |

Krainy: Słoneczna Łąka, Grzybowy Las, Gorąca Pustynia, Lodowa Kraina (ślisko!), Ognisty Wulkan i Zamek Gburka, gdzie na końcu czeka sam Gburek. Trzeba mu 3 razy skoczyć na głowę.

| Klawisze | Co robią |
|---|---|
| `←` `→` albo `A` `D` | bieg |
| `↑` / `W` / `Spacja` | skok (przytrzymaj, żeby skoczyć wyżej) |
| `↓` | zeskok z cienkiej półki |
| `X` | strzał z bańkomiotacza |
| `P` / `Esc` | pauza |
| `M` | wycisz dźwięk |

- Znajdźki: 🚀 **plecak rakietowy** (trzymaj skok w powietrzu i leć, aż skończy się paliwo), 🫧 **bańkomiotacz** (bańka zamyka wroga, a Gburka na chwilę zatrzymuje) i 🧲 **magnes** (monety same przylatują).
- 3 serca. Upadek do wody, lawy albo przepaści zabiera jedno serce. Bez serc wracasz do ostatniej flagi.
- Na glutki i bzyki można skakać, na jeżyki nie, bo mają kolce!
- W każdym etapie są 3 gwiazdki. Niektóre zdobędzie tylko jeden bohater, więc zagraj każdym!
- Gra zapamiętuje otwarte etapy i zdobyte gwiazdki.

## 🍲 Kuchnia Helenki

Gra dla Helenki. Wybierasz przepis z książki kucharskiej i gotujesz krok po kroku, a na końcu częstujesz przyjaciół: pandę, jeżyka, małpkę, kotka i pieska. Nie ma pośpiechu i nie da się przegrać. Gra mówi, co trzeba zrobić, a jak długo nic się nie dzieje, rączka pokazuje, gdzie stuknąć.

Przepisy:
- **Zupy** (5 najpopularniejszych w Polsce): pomidorowa, rosół, ogórkowa, barszcz czerwony i żurek,
- **naleśniki**: na koniec wybierasz, czym je posmarować: dżem, krem czekoladowy, cukier puder (można wszystko po kolei),
- **sałatka owocowa**, **pizza**, **spaghetti** z sosem, parmezanem i klopsikami, **sok pomarańczowy**,
- **lody**: wybierasz do 3 gałek (6 smaków), a potem dekorujesz posypką, sosem, wisienką i wafelkiem,
- **pierniki** 🎄: robisz ciasto z miodem i przyprawą do piernika, wałkujesz je, a potem wybierasz foremki (Pan Piernik, Pani Piernikowa, choinka, śnieżynka, gwiazdka, serduszko, dzwonek, bombka) i wycinasz 6 pierników. Po upieczeniu ozdabiasz je po kolei: każdy piernik jest duży na środku, a na dole są małe pierniki (stuknij, żeby wybrać inny) i strzałka do następnego. Malujesz palcem białym, różowym i zielonym lukrem, stukasz oczka, uśmiechy, cukrowe kulki i posypkę. Każdy przyjaciel dostaje jeden z Twoich pierników,
- **gofry**: robisz ciasto, wylewasz je do gofrownicy, zamykasz ją, a kiedy zadzwoni, otwierasz. Potem wybierasz dodatki: bitą śmietanę, truskawki, jagody, krem czekoladowy, cukier puder (można kilka).

| Co robisz | Jak |
|---|---|
| kroisz | stukasz w warzywo albo owoc |
| wrzucasz, nalewasz, sypiesz | przeciągasz palcem do garnka albo miski |
| mieszasz, wyciskasz sok | kręcisz palcem w kółko |
| wałkujesz ciasto | jeździsz palcem tam i z powrotem |
| smarujesz sosem, serem, dżemem | malujesz palcem |
| gotujesz, pieczesz, smażysz | stukasz w kuchenkę, piekarnik albo patelnię (a w garnku można łapać bąbelki!) |

| Klawisze | Co robią |
|---|---|
| `1` – `9` | wybór karty w książce (`1` to Zupy) |
| `Esc` / `Q` | powrót do książki / do menu gier |
| `M` | wycisz dźwięk i mowę |

**Moja potrawa** (ostatnia karta w książce): wybierasz, co gotujesz (zupę, pizzę, naleśniki, sałatkę, gofry, spaghetti, sok albo lody), a potem bierzesz ze spiżarni, co tylko chcesz, i stukasz **Gotowe**. Spiżarnia ma zakładki: 🥕 warzywa, 🍎 owoce, 🧀 inne (ser, kiełbasa, klopsiki, makaron…), 🍰 słodkie (krem czekoladowy, miód, cukier puder, bita śmietana, posypka, wisienka) i 🧦 śmieszne rzeczy (skarpetka, but, szalik, kartka papieru, kredka, miś, piłka). Ale uwaga: jak smaki do siebie nie pasują, przyjaciele się krzywią i mówią „bleee!”. Dziwne jest na przykład:
  - owoce w zupie albo na pizzy („Banan na pizzy? Dziwne!”),
  - słone rzeczy w soku (ale sok marchewkowy i pomidorowy jest OK),
  - słodkie razem ze słonym („Truskawka i salami? Dziwne połączenie!”),
  - lód gdzie indziej niż w soku i lodach,
  - i oczywiście śmieszne rzeczy: wtedy przyjaciele mówią w dymkach na przykład „Fuuu! To smakuje jak stara skarpeta!”. Co mówią o każdej rzeczy, jest w `kuchnia/przepisy.js` (pole `fuj`).

- Jak wrzucisz do garnka coś, czego się nie je (np. but albo skarpetkę), to odbije się z powrotem.
- Każde ugotowanie dodaje gwiazdkę w książce kucharskiej.
- Każdy przyjaciel ma ulubione jedzenie (lista `ulubione` w `kuchnia/przepisy.js`). Jak jest w potrawie, przyjaciel pokazuje je w chmurce, a po jedzeniu skacze z radości i mówi „Moje ulubione!”.
- Przyjaciół można głaskać: przesuń palcem po głowie. Kotek mruczy, a reszta chichocze.
- Kiedy coś ładnie pachnie, ktoś z przyjaciół zagląda przez okno do kuchni. Stuknij w niego!
- Mowa działa, kiedy w telefonie albo komputerze jest polski głos (iPhone i Windows go mają).

## 🦷 Dentystka Helenka

Druga gra dla Helenki. W poczekalni siedzą zwierzątka i bolą je ząbki: panda, jeżyk, małpka, kotek, piesek i króliczek. Stuknij w jedno, a usiądzie na fotelu dentystycznym. Nie ma pośpiechu i nie da się przegrać. Gra mówi, co trzeba zrobić, a jak długo nic się nie dzieje, rączka pokazuje, gdzie stuknąć.

Narzędzia leżą na tacy i trzeba ich używać **po kolei**. Na górze ekranu pasek z obrazkami pokazuje, które narzędzie teraz, a które później:

| Krok | Narzędzie | Co robisz |
|---|---|---|
| 1 | – | stukasz w buzię, a pacjent mówi „aaa” i ją otwiera |
| 2 | 🪞 lusterko | oglądasz każdy ząbek (lusterko powiększa!) i znajdujesz dziurki |
| 3 | 🪥 szczoteczka | szorujesz ząbki, aż będą białe; resztki jedzenia odpadają |
| 4 | 💧 woda | spłukujesz pianę |
| 5 | ssak | wysysasz wodę z buzi |
| 6 | wiertło | czyścisz czarną dziurkę (bzzz!) |
| 7 | plomba | zalepiasz dziurkę kolorową plombą |
| 8 | lampka | świecisz niebieskim światłem, żeby plomba stwardniała |
| 9 | kleszcze | łapiesz ruszający się ząbek i ciągniesz, aż wyskoczy do pudełeczka |
| 10 | ⭐ naklejka | dzielny pacjent wybiera naklejkę |

- Kroki 6–8 są tylko wtedy, gdy pacjent ma dziurkę, a krok 9 tylko wtedy, gdy ząbek się rusza. Każda wizyta jest trochę inna.
- Jak weźmiesz złe narzędzie, to ono drży, a dobre podskakuje.
- Myszką wystarczy jeździć narzędziem po ząbkach. Palcem trzymasz narzędzie i przesuwasz.
- Jak wszyscy będą mieć zdrowe ząbki, stuknij **Nowy dzień**, a zwierzątka przyjdą jeszcze raz.
- W poczekalni zwierzątka można głaskać.

| Klawisze | Co robią |
|---|---|
| `1` – `6` | w poczekalni: wybór pacjenta |
| `1` – `8` | na fotelu: narzędzie z tacy (po kolei od lewej) |
| `Spacja` | „aaa” / następny pacjent |
| `Esc` / `Q` | powrót do poczekalni / do menu gier |
| `M` | wycisz dźwięk i mowę |

## 🎯 Dart

Rzucasz lotkami do tarczy z korka. Złap lotkę palcem albo myszką i pociągnij w górę: na tarczy pojawi się żółty celownik. Im wyżej pociągniesz, tym wyżej jest celownik, a w bok ruszasz palcem w bok.

Wokół celownika jest **kółko**, a lotka wpada gdzieś w nie. Na początku kółko jest duże i czerwone. Kiedy trzymasz palec spokojnie, maleje i robi się zielone, bo się skupiasz. Jak ruszasz palcem, kółko rośnie. A jak trzymasz za długo, ręka się męczy i kółko znowu rośnie. Puść, kiedy kółko jest małe i zielone!

Łatwiejszy sposób z początku (lotka leci dokładnie w celownik) też jest: w `dart/gra.js` wpisz `sposobCelowania: 'celownik'`. Cała wersja gry sprzed tej zmiany jest zapisana w git pod nazwą `dart-celownik`.

Na starcie wybierasz grę i liczbę graczy (1 albo 2 na zmianę). **501** i **301** to prawdziwe zasady darta:

- Zaczynasz od 501 (albo 301) i odejmujesz wszystko, co trafisz. W swojej kolejce rzucasz 3 lotki.
- Trzeba zejść dokładnie do zera, a ostatnia lotka musi trafić w **pole podwójne** (wąski pierścień na brzegu) albo w sam środek (50).
- **Za dużo!** Jeśli zejdziesz poniżej zera, zostanie ci 1 albo dojdziesz do zera nie na podwójnym, cała kolejka się nie liczy i wracasz do tego, co było.
- Kto pierwszy zejdzie do zera, wygrywa.
- Kiedy da się już skończyć (od 170 w dół), gra podpowiada jak, np. „Zamknij: 3×20, 3×20, środek”, a pole, w które warto teraz celować, świeci na tarczy.

**Dookoła tarczy**: trafiasz po kolei w 1, 2, 3… aż do 20, a na koniec w środek. Podwójne przeskakuje o 2 liczby, a potrójne o 3. Pole, w które teraz celujesz, świeci, a na tablicy zaliczone liczby są skreślone. Kto pierwszy obejdzie całą tarczę, wygrywa.

| Pole na tarczy | Punkty |
|---|---|
| zwykłe pole | tyle, ile pokazuje liczba (od 1 do 20) |
| wąski pierścień na brzegu | liczba ×2 |
| wąski pierścień w środku | liczba ×3 |
| zielone kółko w środku | 25 |
| czerwona kropka w samym środku | 50 |

| Sterowanie | Co robi |
|---|---|
| myszka / palec | złap lotkę, pociągnij w górę, trzymaj spokojnie i puść |
| `←` `→` albo `A` `D` | przesuwa rękę |
| `Spacja` (trzymaj i puść) | celownik jeździ po tarczy w górę i w dół; puść, kiedy jest tam, gdzie chcesz |
| `←` `→` i `1` `2` | na starcie, w pauzie i na końcu: wybór gry i liczby graczy |
| `P` / `Esc` albo stuknięcie w górny pasek | pauza; tam możesz też wybrać inną grę i zacząć od nowa (`N`) |
| `M` | wycisz dźwięk i mowę |

- Każda gra (501, 301 i Dookoła tarczy) ma osobny rekord: jak najmniej lotek, żeby skończyć.
- Grę możesz zmienić bez wychodzenia do menu gier: w pauzie albo na końcu gry są przyciski 501 / 301 / Dookoła tarczy i 1 / 2 graczy.
- Po każdej kolejce sędzia mówi, ile rzuciłeś (jeśli jest polski głos). Trzy razy potrójne 20 to 180, najwięcej, ile się da!
- Na szerokim ekranie obok tarczy wisi tablica: jak w prawdziwym darcie kredą skreśla się stary wynik i pisze, ile zostało.
- W `dart/gra.js` w USTAWIENIACH możesz wpisać imiona graczy i zmienić kolory lotek. Możesz też ustawić, jak duże jest kółko (`kolkoNaPoczatku`, `kolkoNajmniejsze`), jak szybko się zmniejsza (`czasSkupienia`) i kiedy ręka się męczy (`zmeczenieReki`). Da się też dopisać inną grę (np. 101 albo 701) albo wyłączyć kończenie na podwójnym (`koncowkaNaPodwojnym: false`).

## 🛶 Spływ pontonem

Gra w stylu pixel art. Płyniesz pontonem w dół rzeki i łapiesz kulki. Omijaj kamienie, kłody i wiry!

| Sterowanie | Co robi |
|---|---|
| `←` `→` albo `A` `D` | skręt w lewo i w prawo |
| `Spacja`, `↑` albo `W` (trzymaj) | turbo: mocne wiosłowanie, pasek turbo się zużywa |
| palec / myszka (trzymaj) | ponton płynie tam, gdzie jest palec |
| przycisk `TURBO` w rogu | turbo na telefonie |
| `P` / `Esc` | pauza |
| `N` | wyłącz / włącz muzykę |
| `M` | wycisz wszystkie dźwięki |

- Każda kraina ma swoją melodię. Muzykę i dźwięk można też wyłączyć przyciskami na ekranie startowym i w pauzie (na telefonie stuknij w górny pasek). Gra zapamiętuje, co wybrałeś.
- Na iPhonie dźwięk włącza się po pierwszym stuknięciu i gra nawet wtedy, gdy telefon jest wyciszony przełącznikiem z boku.
- Melodie są w `ponton/gra.js` w `MELODIE`: nuty zapisane literami (np. `C5:2` to C trwające 2 ósemki). Możesz napisać własną!
- Czerwona kulka = 1 pkt, żółta kulka = 3 pkt, dopłynięcie do mety = 10 pkt.
- **Kombo**: kulki złapane jedna po drugiej. Od 5 kulek punkty ×2, od 10 ×3, od 20 ×4. Przepuszczona kulka albo zderzenie psuje kombo.
- 3 serca: zderzenie z kamieniem, kłodą albo środkiem wiru zabiera jedno. Brzeg nie boli, ponton się od niego odbija.
- Znajdźki: 🧲 **magnes** przez 10 sekund przyciąga kulki, 🫧 **bańka** chroni przed jednym zderzeniem, 💛 **złote serce** daje dodatkowe życie (najwięcej 5).
- Za metą zaczyna się nowy poziom i nowa kraina: Las, Kanion, Dżungla, Kraina lodu (zamiast kłód pływają kry) i Cukierkowa kraina. Potem krainy wracają od początku. Poziomów jest bez końca: rzeka płynie coraz szybciej i robi się trochę węższa. Od poziomu 2 są wiry, a od poziomu 3 slalomy między kamieniami.

Na telefonie we wszystkich grach steruje się palcem.

## 🚀 Gwiezdny Oddział

Gra Franka. Biegniesz przez planety, strzelasz do szturmowców i droidów, a co kawałek czeka boss. Po pokonaniu bossa lecisz na następną planetę: pustynną, leśny księżyc, lodową, wulkaniczną i stację bojową. Za zebrane kredyty kupujesz w zbrojowni ulepszenia i barwy pancerza.

Na start wybierasz jedną z 4 jednostek: **Zwiadowca**, **Żołnierz**, **Ciężkozbrojny** albo **Technik**. Każda ma inną broń, umiejętność i trzy moce specjalne.

| Sterowanie | Co robi |
|---|---|
| `A` `D` albo `←` `→` | chodzenie |
| `Spacja`, `W` albo `↑` | skok |
| `J` albo lewy przycisk myszy | strzał (myszką celujesz) |
| `S` albo `↓` | kucnięcie / szybkie spadanie |
| `K`, `E` albo prawy przycisk myszy | umiejętność jednostki |
| `1` `2` `3` | moce specjalne |
| `P` / `Esc` | pauza |
| `M` | wycisz dźwięk |

- Skacz wrogom na głowy, to też ich rani!
- Balans (jednostki, broń, ceny, wrogowie, planety) zmienisz w `gwiezdny-oddzial/config.js`.

## Jak zmieniać gry

Na samej górze każdego pliku `gra.js` jest sekcja **USTAWIENIA**: liczba żyć, prędkość, co ile punktów jest nowy poziom i tak dalej. Zmień liczbę, zapisz plik i odśwież stronę (`F5`).

```
index.html        ← strona startowa z grami
pianino/gra.js    ← Spadające nuty
wyscigi/gra.js    ← Wyścigi
koszykowka/gra.js ← Koszykówka
zaba/gra.js       ← Żabi skok
ratunek/gra.js       ← Na ratunek! (ustawienia, bohaterowie, zasady)
ratunek/poziomy.js   ← mapy etapów narysowane literkami
ratunek/piksele.js   ← postacie narysowane piksel po pikselu
ratunek/rysowanie.js ← kolory krain i rysowanie
kuchnia/gra.js       ← Kuchnia Helenki (ustawienia i zasady)
kuchnia/przepisy.js  ← przepisy, składniki i przyjaciele
kuchnia/rysowanie.js ← garnki, zwierzaki i kuchnia
dentystka/gra.js       ← Dentystka Helenka (ustawienia i zasady)
dentystka/dane.js      ← pacjenci, narzędzia, naklejki i co mówi gra
dentystka/rysowanie.js ← zwierzaki, ząbki, narzędzia i gabinet
dart/gra.js            ← Dart (ustawienia, tarcza, lotki i zasady)
ponton/gra.js          ← Spływ pontonem (ustawienia, krainy i zasady)
ponton/piksele.js      ← ponton, kulki i drzewa narysowane literkami
wiezowiec/gra.js       ← Wieżowiec (ustawienia i zasady)
wiezowiec/etapy.js     ← budynki: ile pięter, jak szybko buja się dźwig, kolory
wiezowiec/rysowanie.js ← piętra, dachy, mieszkańcy i miasto
serwis/gra.js          ← Serwis Helenki (ustawienia i zasady)
serwis/auta.js         ← auta, kierowcy, usterki, narzędzia i co mówi gra
serwis/rysowanie.js    ← auta, narzędzia i garaż
serwis/dzwieki.js      ← dźwięki i mowa
choinka/gra.js         ← Choinka Helenki (ustawienia i zasady)
choinka/ozdoby.js      ← kształty, kolory, naklejki, łańcuchy i melodia
choinka/rysowanie.js   ← bombki, ozdoby, choinka i pokój
choinka/dzwieki.js     ← dźwięki i mowa
jazda/gra.js           ← Jazda Helenki (ustawienia, garaż i zasady)
jazda/wyposazenie.js   ← pojazdy, przeszkody, prędkości, ozdoby i ceny
jazda/trasa.js         ← układanie i rysowanie drogi
jazda/rysowanie.js     ← auto, sanki, ozdoby, meble i krople
jazda/dzwieki.js       ← dźwięki i mowa
jazda/muzyka.js        ← melodie zapisane literkami
ziemniaki/gra.js       ← Fry! Fry! Fryteczki! (ustawienia, punkty i zasady)
ziemniaki/rysowanie.js ← ziemniaki, pies i niespodzianki
ziemniaki/plansze.js   ← krajobrazy i kolejność etapów
ziemniaki/dzwieki.js   ← dźwięki jak ze starej konsoli
```

W grze „Na ratunek!” możesz sam narysować etap: otwórz `ratunek/poziomy.js`, zmień literki na mapie (na górze pliku jest legenda: `#` ziemia, `o` moneta, `g` glutek…) i odśwież stronę.

W „Kuchni Helenki” możesz też zmienić, co pasuje do czego: w `kuchnia/przepisy.js` lista `SMAKI` mówi, co jest słodkie, a co słone, a `ZAKLADKI_SPIZARNI` – co stoi w spiżarni.

W „Kuchni Helenki” możesz dopisać własny przepis: otwórz `kuchnia/przepisy.js`, skopiuj jeden przepis z listy `PRZEPISY` i zmień kroki (na górze pliku jest opis każdego rodzaju kroku).

## 🛰️ Kosmodrom

Budowanie rakiet i lot w kosmos – dla małych pilotów (od 5 lat). Pomysł: Franek.

- W warsztacie klikasz części (zbiorniki, silniki, skrzydełka, rozdzielacze), a one doklejają się do rakiety.
- Buźka mówi, czy rakieta się uniesie, a drabinka ☁️ ✨ 🛰️ 🌙 pokazuje, dokąd doleci.
- Pod drabinką świecą się planety, do których rakieta doleci.
- **START** – rakieta leci sama (autopilot). Puste kawałki odpadają same, spadochron otwiera się sam.
- Na orbicie wybierasz: 🌙 Księżyc, 🏠 do domu albo 🪐 planety.
- Cały Układ Słoneczny: autopilot czeka na dobry moment, leci wokół Słońca i poprawia kurs. Na Merkurym, Wenus i Marsie ląduje, a wokół Jowisza, Saturna, Urana i Neptuna krąży (to planety z gazu – nie da się na nich stanąć).
- Przycisk ⏩ przyspiesza czas (w drodze między planetami nawet 200 000 razy).
- Za misje i wysokość są monety 🪙, a za monety lepsze części.
- Starsi piloci: strzałki sterują (autopilot się wyłącza), Spacja odrzuca stopień, Q włącza autopilota, T przyspiesza czas.

Pliki: `czesci.js` (części i misje), `fizyka.js` (lot), `autopilot.js`, `rysowanie.js`, `dzwieki.js`, `gra.js`. Zapis: `localStorage` pod kluczem `kosmodrom-zapis`.

## 🏗️ Wieżowiec

Stawiasz budynki w swoim mieście. Na linie dźwigu buja się piętro. Puść je w dobrym momencie, żeby spadło prosto na wieżę. Pomysł: Kuba.

| Sterowanie | Co robi |
|---|---|
| stuknięcie / kliknięcie, `Spacja` albo `↓` | puszcza piętro |
| strzałki i `Spacja` | w mieście: wybór placu budowy |
| `P` / `Esc` | pauza |
| `R` | w pauzie i na końcu: budowa od nowa |
| `Q` | powrót do miasta / do menu gier |
| `M` | wycisz dźwięk |

- Im równiej stoi piętro, tym więcej mieszkańców przylatuje na parasolkach i zapala światła w oknach:

| Trafienie | Mieszkańcy w piętrze | Mieszkańcy za dach |
|---|---|---|
| **Idealnie!** | 6 | 10 |
| **Dobrze!** | 4 | 6 |
| **Może być** | 2 | 4 |
| **Krzywo!** | 1 | 2 |

- „Idealnie!” kilka razy z rzędu daje dodatkowych mieszkańców: +1, +2, a potem zawsze +3.
- Na samym końcu dźwig przywozi dach.
- Masz 3 serca. Zabiera je piętro, które spadnie obok, i zawalenie się wieży.
- Trzy razy „Idealnie!” z rzędu oddaje jedno stracone serce.
- Wieża zawala się, kiedy jest za bardzo przechylona w jedną stronę. Najpierw mocno się chwieje: wtedy ustaw następne piętro trochę w drugą stronę!
- W mieście jest 8 placów budowy: od małego bloku (4 piętra) do Wieży do gwiazd (25 pięter). Następne place otwierają mieszkańcy całego miasta. Jak ich brakuje, postaw któryś budynek jeszcze raz, tylko równiej. Liczy się zawsze twój najlepszy.
- W trzech pierwszych budynkach promień pokazuje, gdzie spadnie piętro. Zielony znaczy: puszczaj! W wyższych budynkach wieżę kołysze wiatr.
- Budynki stoją w mieście dokładnie tak krzywo, jak je ułożysz.

Własny budynek dopiszesz w `wiezowiec/etapy.js` (na górze pliku jest opis wszystkich pól). Zapis: `localStorage` pod kluczem `wiezowiec-zapis`.

## 🔧 Serwis Helenki

Pierwsza gra Heli. Przed serwisem czekają trzy zepsute auta. Stuknij w jedno, a wjedzie na podnośnik. Nie ma pośpiechu i nie da się przegrać. Helenka mówi, co trzeba zrobić, a jak długo nic się nie dzieje, rączka pokazuje, gdzie przeciągnąć narzędzie. Pomysł: Hela.

Nad zepsutym miejscem jest kółko z obrazkiem narzędzia. Weź takie samo z różowej szafki. Usterki można naprawiać w dowolnej kolejności:

| Co się zepsuło | Co robisz |
|---|---|
| przebite koło | odkręcasz śruby kluczem, zdejmujesz stare koło, zakładasz nowe i przykręcasz |
| wgniecenie | stukasz młotkiem, aż blacha będzie równa |
| stary akumulator | otwierasz maskę, wyjmujesz stary akumulator i wkładasz nowy |
| brak oleju | otwierasz maskę i lejesz olej |
| lampa | wkładasz nową żarówkę |
| pęknięta szyba | wstawiasz nową szybę |
| brak paliwa | tankujesz do pełna |
| błoto | szorujesz gąbką i spłukujesz wodą |
| zardzewiały lakier | wybierasz kolor i malujesz całe auto |

- Na koniec przyklejasz naklejki. Naklejkę można przesunąć albo zdjąć z auta.
- Serwis pamięta kolor i naklejki każdego auta, więc kiedy wróci, będzie wyglądać tak, jak je ozdobisz.
- Przyjeżdżają: Biedronka, taksówka, auto z lodami, karetka, straż pożarna i wyścigówka.

| Sterowanie | Co robi |
|---|---|
| palec / myszka | bierze narzędzie i pracuje nim |
| `1` – `3` | na placu: wybór auta |
| `1` – `7` | w garażu: narzędzie, kolor albo naklejka z szafki |
| `Spacja` | przy naklejkach: Gotowe! |
| `Esc` / `Q` | powrót na plac / do menu gier |
| `M` | wycisz dźwięk i mowę |

Auta, kolory i naklejki zmienisz w `serwis/auta.js`. Zapis: `localStorage` pod kluczem `serwis-helenki-zapis`.

## 🎄 Choinka Helenki

Robisz własne bombki, a potem ubierasz nimi choinkę. Nie ma pośpiechu i nie da się przegrać. Helenka mówi, co można zrobić, a jak długo nic się nie dzieje, pokazuje to rączka. Pomysł: Hela.

**Pracownia bombek** (zielony plusik):

1. Wybierasz kształt: kula, serce, gwiazda, łezka, dzwonek albo sopel.
2. Dmuchasz szkło: trzymaj palec na bombce. Im dłużej, tym większa bombka.
3. Ozdabiasz: wiaderko zalewa całą bombkę farbą, gruby i cienki pędzel malują, a do tego są brokat i naklejki. Strzałka u góry cofa ostatnią rzecz.

**Choinka:**

- Przeciągnij ozdobę z półki na choinkę albo tylko w nią stuknij, a zawiśnie sama. Tę samą bombkę można powiesić wiele razy.
- Zakładki: bombki, światełka, łańcuchy, czubek (gwiazda, śnieżynka, aniołek, kokarda) i inne ozdoby (pierniczek, laska cukrowa, skarpeta...).
- Każdą ozdobę można przesunąć. Przeciągnięta poza choinkę wraca na półkę.
- **Pokaz!** gasi światło w pokoju. Choinka świeci, a pozytywka gra „Cichą noc”.
- Choinka z czerwonym minusem zdejmuje wszystkie ozdoby (gra najpierw pyta).
- Bombki, której już nie chcesz, pozbędziesz się, przeciągając ją z półki do kosza.
- Gra pamięta bombki i ubraną choinkę.

| Sterowanie | Co robi |
|---|---|
| palec / myszka | maluje, przeciąga i wiesza |
| `1` – `9`, `0` | rzecz z półki |
| `↑` `↓` | następna zakładka albo narzędzie |
| `N` | nowa bombka |
| `Spacja` | dmuchanie (trzymaj), Gotowe! albo Pokaz! |
| `Esc` / `Q` | powrót / do menu gier |
| `M` | wycisz dźwięk i mowę |

Kształty, kolory, łańcuchy i melodię zmienisz w `choinka/ozdoby.js`. Zapis: `localStorage` pod kluczem `choinka-helenki-zapis`.

## 🧩 Puzzle Helenki

Układasz puzzle z superbohaterami i kotkami. Kiedy obrazek jest gotowy, ożywa! Nie ma pośpiechu i nie da się przegrać. Wszyscy bohaterowie są wymyśleni przez nas. Pomysł: Hela.

**Obrazki:** Superświetlik Błysk, Kocia latarnia, Superlama Pompon, Kotka Pianka, Koci balon i Kotek Kometek.

1. Wybierasz obrazek, a potem liczbę kawałków: 4, 6, 12, 20 albo 30. Za każdą liczbę jest osobna gwiazdka.
2. Przeciągasz kawałki na planszę. Dobry kawałek sam wskakuje na miejsce, a zły wraca na tacę.
3. Nie wiesz, gdzie pasuje? Stuknij w kawałek, a jego miejsce zaświeci. Oko u góry pokazuje na chwilę cały obrazek.

- **Moje zdjęcie** (aparat): puzzle z własnego zdjęcia albo rysunku. Zdjęcie zostaje w przeglądarce na tym urządzeniu, gra nigdzie go nie wysyła.
- Gra pamięta ostatnią niedokończoną układankę: wybierz ten sam obrazek i tyle samo kawałków, żeby układać dalej.

| Sterowanie | Co robi |
|---|---|
| palec / myszka | przeciąga kawałki |
| `1` – `7` | wybór obrazka albo liczby kawałków |
| `Spacja` / `Enter` | pokaż cały obrazek, a na końcu: następny |
| `Esc` / `Q` | powrót / do menu gier |
| `M` | wycisz dźwięk i mowę |

Nowy obrazek dopiszesz w `puzzle/obrazki.js`, a liczby kawałków zmienisz w `PODZIALY` w `puzzle/gra.js`. Zapis: `localStorage` pod kluczami `puzzle-helenki-zapis` i `puzzle-helenki-zdjecie`.

## 🛷 Jazda Helenki

Jedziesz autem po torze wyścigowym albo sankami z ośnieżonej górki, a pojazd widać od tyłu. Zderzenie tylko na chwilę spowalnia: gwiazdek nikt nie zabiera i nie da się przegrać. Pomysł: Hela.

1. W garażu wybierasz pojazd (auto albo sanki), co omijasz (krople wody albo meble) i jak szybko jedziesz (żółw albo zając).
2. Pojazd jedzie sam, a ty przesuwasz go w lewo i w prawo. Gwiazdki pokazują wolną drogę.
3. Na mecie jest nagroda: 15 gwiazdek za jazdę bez zderzeń, 10 za najwyżej 4 zderzenia, a 5 za każdą inną.
4. Za gwiazdki ozdabiasz pojazd: kolor, naklejka, coś na górę (np. korona), pasażer i ślad (np. tęcza). Kupione rzeczy pasują do auta i do sanek.

Przy sankach gra „Jingle Bells” z dzwoneczkami, a przy aucie skoczna wyścigowa melodia. Nuty i głośność zmienisz w `jazda/muzyka.js`.

| Sterowanie | Co robi |
|---|---|
| palec / myszka | pojazd jedzie tam, gdzie pokazujesz |
| `←` `→` albo `A` `D` | skręcanie |
| `Spacja` / `Enter` | start / jedź dalej / jeszcze raz |
| `P` / `Esc` | pauza (w garażu `Esc` wraca do menu gier) |
| `M` | wycisz dźwięk, muzykę i mowę |

Ozdoby, ceny, przeszkody i prędkości zmienisz w `jazda/wyposazenie.js`. Zapis: `localStorage` pod kluczem `jazda-helenki-zapis`.

## 🥔 Fry! Fry! Fryteczki!

Strzelanie do latających ziemniaków w stylu gier z Pegasusa. Ziemniakom nic się nie dzieje: trafione robią zdziwioną minę i opadają na spadochronach, a pies Łatek je łapie. Jak spudłujesz, Łatek się śmieje! Pomysł: Kuba.

| Tryb | Zasady |
|---|---|
| **Wyprawa** | dużo ziemniaków naraz na szerokiej łące, trzeba przeładowywać; traf tyle, ile trzeba, w 60 sekund, a przejdziesz na następną planszę |
| **Klasyka** | ziemniaki wylatują falami, a po każdej fali zjawia się Łatek |
| **Rzutki** | talerze lecą w dal i maleją; trafione daleko dają 2 razy więcej punktów |

**Plansze:** Wiejska łąka, Jezioro o zachodzie, Góry zimą, Pustynia, Nocny las, Złota jesień i Rajska wyspa. Potem zaczynają się od początku, ale jest coraz trudniej: więcej ziemniaków, szybszy lot i większy cel.

- **Normalny** od razu jest żwawy: w wyprawie lecą około 4 ziemniaki naraz i trzeba trafić 12, a w klasyce wylatują po 2 (później nawet po 4). **Łatwy**: mniej ziemniaków i wolniejszy lot, większe pole trafienia i samo ładowanie. Każdy tryb i poziom ma osobny rekord.
- W wyprawie małe ziemniaki w oddali są więcej warte, a na każdej planszy są 3 ukryte niespodzianki. Strzel na przykład w krowę!
- Każda sekunda, która zostanie na koniec etapu, to 20 punktów.
- Może grać dwóch graczy na zmianę.
- Seria bez pudła mnoży punkty: od 3 trafień ×2, od 6 trafień ×3.
- Ziemniaki są zwykłe (100 punktów), obrane (150) i pieczone ze śmietaną (200).
- Specjalne ziemniaki: **złoty** (szybki, 500 punktów), mała zwinna **frytka** i ziemniak **w garnku** na głowie (trzeba trafić 2 razy).
- Baloniki: czerwony daje 3 naboje, niebieski zwalnia ziemniaki.

| Sterowanie | Co robi |
|---|---|
| myszka / palec | celowanie i strzał |
| strzałki albo `W` `A` `S` `D`, `Spacja` | celowanie i strzał z klawiatury |
| `R`, prawy przycisk myszy albo pole z nabojami | przeładowanie (wyprawa) |
| celownik przy brzegu / przeciągnięcie palcem | przesuwa łąkę (wyprawa) |
| `1` – `3` | w menu: wybór trybu |
| `P` / `Esc` | pauza |
| `Q` | powrót do menu / do strony z grami |
| `M` | wycisz dźwięk |

Trudność zmienisz w `POZIOMY` w `ziemniaki/gra.js`, a krajobrazy w `ziemniaki/plansze.js`. Zapis: `localStorage` pod kluczem `kwa-pudlo-zapis`.
