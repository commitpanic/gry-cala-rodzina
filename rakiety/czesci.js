'use strict';
// =====================================================
//   KOSMODROM – CZĘŚCI RAKIET, DODATKI I MISJE
//   Pomysł: Franek
// =====================================================
//
//  Tu łatwo zmienisz części, ceny i nagrody. Po zmianie odśwież stronę (F5).
//
//  Jednostki:
//   masa i paliwo – w tonach (1 tona = 1000 kg)
//   ciąg          – w kilonewtonach (kN); 10 kN podnosi mniej więcej 1 tonę
//   wydech        – jak szybko gazy wylatują z silnika (m/s);
//                   im więcej, tym oszczędniej silnik pali paliwo
//   wysokosc      – długość części w metrach
//   srednica      – grubość części w metrach
//   cena          – ile monet kosztuje odblokowanie (0 = masz od razu)

// Kapsuła z astronautą jest zawsze na samej górze rakiety
const KAPSULA = {
  nazwa: 'Kapsuła',
  masa: 1.25,               // razem ze spadochronem i nogami
  wysokosc: 2.4,
  srednica: 1.25,
};

const CZESCI = {
  // ---------- ZBIORNIKI ----------
  'zbiornik-maly': {
    rodzaj: 'zbiornik', nazwa: 'Mały zbiornik',
    opis: 'Trochę paliwa na krótki lot.',
    masa: 0.15, paliwo: 0.75, wysokosc: 2, srednica: 1.25, cena: 0,
  },
  'zbiornik-sredni': {
    rodzaj: 'zbiornik', nazwa: 'Średni zbiornik',
    opis: 'Ponad 2 razy więcej paliwa niż mały.',
    masa: 0.3, paliwo: 1.8, wysokosc: 4, srednica: 1.25, cena: 50,
  },
  'zbiornik-duzy': {
    rodzaj: 'zbiornik', nazwa: 'Wielki zbiornik',
    opis: 'Gruby i ciężki. Pasuje do silnika Tytan.',
    masa: 0.8, paliwo: 6, wysokosc: 5.5, srednica: 2.5, cena: 150,
  },

  // ---------- SILNIKI ----------
  'silnik-iskra': {
    rodzaj: 'silnik', nazwa: 'Silnik Iskra',
    opis: 'Mały i słaby, ale na początek wystarczy.',
    masa: 0.3, ciag: 30, wydech: 2000, wysokosc: 1.4, srednica: 1.25, cena: 0,
  },
  'silnik-grom': {
    rodzaj: 'silnik', nazwa: 'Silnik Grom',
    opis: 'Ponad 3 razy mocniejszy od Iskry.',
    masa: 0.7, ciag: 100, wydech: 2200, wysokosc: 1.8, srednica: 1.25, cena: 100,
  },
  'silnik-gwiazda': {
    rodzaj: 'silnik', nazwa: 'Silnik Gwiazda',
    opis: 'Bardzo oszczędny, ale tylko w kosmosie. W powietrzu jest słaby.',
    masa: 0.4, ciag: 40, wydech: 3100, wysokosc: 2.2, srednica: 1.25, cena: 220,
    prozniowy: true,
  },
  'silnik-tytan': {
    rodzaj: 'silnik', nazwa: 'Silnik Tytan',
    opis: 'Potwór! Podniesie nawet bardzo ciężką rakietę.',
    masa: 1.8, ciag: 360, wydech: 2300, wysokosc: 2.8, srednica: 2.5, cena: 320,
  },

  // ---------- INNE ----------
  'statecznik': {
    rodzaj: 'inne', nazwa: 'Stateczniki',
    opis: 'Skrzydełka. Bez nich rakieta się chwieje.',
    masa: 0.08, wysokosc: 1.6, srednica: 1.25, cena: 0,
  },
  'rozdzielacz': {
    rodzaj: 'inne', nazwa: 'Rozdzielacz',
    opis: 'Dzieli rakietę na kawałki. Pusty kawałek sam odpada.',
    masa: 0.08, wysokosc: 0.5, srednica: 1.25, cena: 0,
  },
};

// W tej kolejności części są w warsztacie
const KOLEJNOSC_CZESCI = [
  'zbiornik-maly', 'zbiornik-sredni', 'zbiornik-duzy',
  'silnik-iskra', 'silnik-grom', 'silnik-gwiazda', 'silnik-tytan',
  'statecznik', 'rozdzielacz',
];

// Spadochron i nogi do lądowania kapsuła ma zawsze (dla małych pilotów – nic nie trzeba pamiętać).
// Tu można dopisać dodatki do kupienia: { nazwa, ikona, masa, cena, opis }
const DODATKI = {};

// Bezpieczna prędkość lądowania (m/s)
const LADOWANIE = {
  zSpadochronem: 12,
  zNogami: 9,
  bezNiczego: 5,
};

// Dokąd doleci rakieta – ile „zapasu prędkości” (m/s) trzeba, gdy leci autopilot.
// Warsztat pokazuje to jako drabinkę z obrazkami.
const CELE = [
  { ikona: '☁️', nazwa: 'Chmury', dv: 700 },
  { ikona: '✨', nazwa: 'Kosmos', dv: 1500 },
  { ikona: '🛰️', nazwa: 'Orbita', dv: 3000 },
  { ikona: '🌙', nazwa: 'Księżyc', dv: 4400 },
];

// ---------- MISJE ----------
// Każdą misję można wykonać raz – wtedy dostajesz nagrodę.
// Gra sprawdza wszystkie misje w każdym locie.
const MISJE = [
  { id: 'start',     ikona: '🚀', nazwa: 'Pierwszy start',        opis: 'Wznieś się na 500 m.',                                    nagroda: 40 },
  { id: 'chmury',    ikona: '☁️', nazwa: 'Ponad chmury',          opis: 'Wleć na 4 km, wyżej niż chmury.',                         nagroda: 60 },
  { id: 'kosmos',    ikona: '✨', nazwa: 'Kosmos!',               opis: 'Przekrocz granicę kosmosu: 50 km.',                       nagroda: 120 },
  { id: 'powrot',    ikona: '🪂', nazwa: 'Bezpieczny powrót',     opis: 'Wróć z kosmosu na spadochronie.',                         nagroda: 120 },
  { id: 'orbita',    ikona: '🛰️', nazwa: 'Orbita',                opis: 'Krąż wokół Ziemi jak satelita.',                          nagroda: 200 },
  { id: 'ksiezyc',   ikona: '🌙', nazwa: 'Przelot obok Księżyca', opis: 'Zbliż się do Księżyca na 200 km.',                        nagroda: 250 },
  { id: 'ladowanie', ikona: '👨‍🚀', nazwa: 'Lądowanie na Księżycu', opis: 'Wyląduj delikatnie na Księżycu.',                       nagroda: 400 },
  { id: 'daleko',    ikona: '🌌', nazwa: 'Głęboki kosmos',        opis: 'Odleć 4000 km od Ziemi.',                                 nagroda: 300 },
  { id: 'wenus',     ikona: '🟡', nazwa: 'Na Wenus',              opis: 'Wyląduj na Wenus – w gęstych, żółtych chmurach.',          nagroda: 300 },
  { id: 'jowisz',    ikona: '🟠', nazwa: 'Wokół Jowisza',         opis: 'Okrąż Jowisza – największą planetę.',                     nagroda: 350 },
  { id: 'saturn',    ikona: '🪐', nazwa: 'Wokół Saturna',         opis: 'Okrąż Saturna z pierścieniami.',                          nagroda: 400 },
  { id: 'mars',      ikona: '🔴', nazwa: 'Na Marsie',             opis: 'Wyląduj na czerwonym Marsie.',                            nagroda: 450 },
  { id: 'uran',      ikona: '🟢', nazwa: 'Wokół Urana',           opis: 'Okrąż zielononiebieskiego Urana.',                        nagroda: 450 },
  { id: 'neptun',    ikona: '🔵', nazwa: 'Wokół Neptuna',         opis: 'Okrąż Neptuna – najdalszą planetę.',                      nagroda: 500 },
  { id: 'merkury',   ikona: '🟤', nazwa: 'Na Merkurym',           opis: 'Wyląduj na Merkurym, najbliżej Słońca. Najtrudniejsze!',  nagroda: 700 },
];

// Za każdy kilometr najwyższej wysokości w locie dostajesz monetę (ale nie więcej niż tyle)
const MONETY_ZA_KM_NAJWIECEJ = 50;
