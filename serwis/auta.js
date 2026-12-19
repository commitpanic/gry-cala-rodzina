'use strict';

// =====================================================
//   SERWIS HELENKI – auta, usterki i narzędzia
//   Pomysł: Hela
//   Tu możesz zmieniać, kto przyjeżdża do serwisu,
//   co się psuje i co mówi gra.
// =====================================================

// Jak liczymy miejsca na aucie:
//   (0, 0) to ziemia pod środkiem auta, x rośnie w stronę przodu (w prawo),
//   a y jest ujemne w górę. Całe auto ma mniej więcej 480 na 290.
//
//   kolor     – kolor lakieru na początku
//   kierowca  – zwierzątko za kierownicą, a glowa mówi, gdzie ma główkę
//   buda      – kształt auta (zapis jak w obrazkach SVG)
//   szyby     – kształty szyb; ostatnia to szyba kierowcy
//   kola      – gdzie są koła
//   lampa, maska, wlew, drzwi, szyba – miejsca, w których coś się psuje
const BUDA_FURGONETKI = 'M-230 -65 L-230 -265 Q-230 -290 -205 -290 L90 -290 Q112 -290 122 -272 L165 -182 L214 -166 Q236 -158 236 -132 L236 -65 Q236 -45 216 -45 L-210 -45 Q-230 -45 -230 -65 Z';
const SZYBA_FURGONETKI = 'M44 -182 L44 -262 Q44 -268 50 -268 L90 -268 Q98 -268 102 -260 L140 -182 Z';

const AUTA = {
  biedronka: {
    nazwa: 'Biedronka', kolor: '#ff5d73', kierowca: 'kotek', glowa: { x: 42, y: -200 },
    buda: 'M-225 -62 C-235 -130 -200 -165 -150 -172 C-125 -235 -60 -262 5 -262 C75 -262 110 -220 135 -172 C195 -168 228 -135 228 -75 Q228 -45 208 -45 L-205 -45 Q-225 -45 -225 -62 Z',
    szyby: ['M-120 -178 C-102 -222 -62 -240 -20 -241 L-20 -178 Z', 'M0 -178 L0 -241 C55 -240 88 -215 106 -178 Z'],
    kola: [-135, 135], lampa: { x: 200, y: -122 }, maska: { x: 165, y: -168 }, wlew: { x: -192, y: -138 },
    drzwi: { x: -8, y: -112 }, szyba: { x: 48, y: -205 },
  },
  taksowka: {
    nazwa: 'Taksówka', kolor: '#ffc933', kierowca: 'piesek', glowa: { x: 36, y: -196 },
    buda: 'M-235 -68 L-232 -135 Q-230 -158 -200 -162 L-140 -168 L-100 -232 Q-90 -246 -70 -246 L45 -246 Q62 -246 74 -233 L124 -168 L205 -155 Q234 -150 236 -120 L238 -65 Q238 -45 218 -45 L-215 -45 Q-235 -45 -235 -68 Z',
    szyby: ['M-114 -172 L-82 -220 Q-77 -227 -67 -227 L-22 -227 L-22 -172 Z', 'M-4 -172 L-4 -227 L42 -227 Q50 -227 56 -220 L98 -172 Z'],
    kola: [-140, 140], lampa: { x: 216, y: -124 }, maska: { x: 168, y: -160 }, wlew: { x: -206, y: -130 },
    drzwi: { x: 12, y: -98 }, szyba: { x: 40, y: -198 },
  },
  lodziarnia: {
    nazwa: 'Auto z lodami', kolor: '#ff9fcf', kierowca: 'panda', glowa: { x: 84, y: -218 },
    buda: BUDA_FURGONETKI, szyby: [SZYBA_FURGONETKI],
    kola: [-140, 140], lampa: { x: 214, y: -126 }, maska: { x: 182, y: -172 }, wlew: { x: -204, y: -112 },
    drzwi: { x: 18, y: -100 }, szyba: { x: 86, y: -222 },
  },
  karetka: {
    nazwa: 'Karetka', kolor: '#f4f6fb', kierowca: 'krolik', glowa: { x: 84, y: -212 },
    buda: BUDA_FURGONETKI, szyby: [SZYBA_FURGONETKI],
    kola: [-140, 140], lampa: { x: 214, y: -126 }, maska: { x: 182, y: -172 }, wlew: { x: -204, y: -96 },
    drzwi: { x: 14, y: -92 }, szyba: { x: 86, y: -222 },
  },
  straz: {
    nazwa: 'Straż pożarna', kolor: '#ef3b36', kierowca: 'mis', glowa: { x: 140, y: -216 },
    buda: 'M-240 -65 L-240 -235 Q-240 -250 -225 -250 L60 -250 L60 -275 Q60 -290 75 -290 L175 -290 Q195 -290 202 -272 L232 -185 Q238 -170 238 -150 L238 -65 Q238 -45 218 -45 L-220 -45 Q-240 -45 -240 -65 Z',
    szyby: ['M88 -180 L88 -258 Q88 -266 96 -266 L172 -266 Q179 -266 182 -258 L210 -180 Z'],
    kola: [-145, 140], lampa: { x: 216, y: -122 }, maska: { x: 206, y: -160 }, wlew: { x: -216, y: -108 },
    drzwi: { x: 42, y: -108 }, szyba: { x: 142, y: -222 },
  },
  wyscigowka: {
    nazwa: 'Wyścigówka', kolor: '#3fa7ff', kierowca: 'zabka', glowa: { x: 20, y: -184 },
    buda: 'M-235 -70 L-230 -140 Q-225 -154 -205 -155 L-125 -160 Q-85 -222 -25 -225 L30 -225 Q80 -216 106 -160 L192 -138 Q240 -120 240 -74 Q240 -45 218 -45 L-215 -45 Q-235 -45 -235 -70 Z',
    szyby: ['M-98 -162 Q-68 -206 -22 -208 L28 -208 Q62 -202 84 -162 Z'],
    kola: [-145, 148], lampa: { x: 206, y: -112 }, maska: { x: 158, y: -148 }, wlew: { x: -208, y: -126 },
    drzwi: { x: 4, y: -100 }, szyba: { x: 22, y: -186 },
  },
};

// Narzędzia w szafce
//   mow  – co mówi gra, kiedy weźmiesz narzędzie
//   brak – co mówi gra, kiedy próbujesz innym narzędziem
const NARZEDZIA = {
  klucz:      { mow: 'Kręć kluczem przy kole!',          brak: 'Tu potrzebny jest klucz.' },
  kolo:       { mow: 'Załóż nowe koło!',                 brak: 'Tu potrzebne jest nowe koło.' },
  mlotek:     { mow: 'Stukaj młotkiem w wgniecenie!',    brak: 'Tu potrzebny jest młotek.' },
  akumulator: { mow: 'Włóż nowy akumulator!',            brak: 'Tu potrzebny jest akumulator.' },
  olej:       { mow: 'Nalej oleju do silnika!',          brak: 'Tu potrzebny jest olej.' },
  zarowka:    { mow: 'Włóż nową żarówkę do lampy!',      brak: 'Tu potrzebna jest żarówka.' },
  szyba:      { mow: 'Wstaw nową szybę!',                brak: 'Tu potrzebna jest szyba.' },
  paliwo:     { mow: 'Zatankuj auto do pełna!',          brak: 'Tu trzeba zatankować.' },
  gabka:      { mow: 'Szoruj błoto gąbką!',              brak: 'Tu potrzebna jest gąbka.' },
  woda:       { mow: 'Spłucz pianę wodą!',               brak: 'Tu potrzebna jest woda.' },
  spray:      { mow: 'Wybierz kolor i pomaluj auto!',    brak: 'Tu trzeba pomalować.' },
};

// Usterki, czyli co może się zepsuć.
//   kroki    – czego potrzeba po kolei ('reka' to sama ręka, bez narzędzia)
//   mow      – co mówi gra przy krokach z ręką, numer kroku liczymy od 0
//              (dla reszty bierze napis z narzędzia)
//   powitanie – co mówi Helenka, kiedy auto wjedzie
//   niezTym  – czego nie może być w tym samym aucie
const USTERKI = {
  kolo:       { kroki: ['klucz', 'reka', 'kolo', 'klucz'], mow: { 1: 'Złap stare koło i je zdejmij!' }, ikona: 'kolo', powitanie: 'Ojej, przebite koło!' },
  wgniecenie: { kroki: ['mlotek'], ikona: 'mlotek', powitanie: 'Ojej, wgniecione drzwi!' },
  akumulator: { kroki: ['reka', 'reka', 'akumulator'], mow: { 0: 'Stuknij w maskę, żeby ją otworzyć!', 1: 'Wyjmij stary akumulator!' }, ikona: 'akumulator', powitanie: 'Silnik nie chce zapalić!', niezTym: ['olej'] },
  olej:       { kroki: ['reka', 'olej'], mow: { 0: 'Stuknij w maskę, żeby ją otworzyć!' }, ikona: 'olej', powitanie: 'Ojej, silnik dymi!', niezTym: ['akumulator'] },
  lampa:      { kroki: ['zarowka'], ikona: 'zarowka', powitanie: 'Ojej, lampa nie świeci!' },
  szyba:      { kroki: ['szyba'], ikona: 'szyba', powitanie: 'Ojej, pękła szyba!' },
  paliwo:     { kroki: ['paliwo'], ikona: 'paliwo', powitanie: 'Skończyło się paliwo!' },
  bloto:      { kroki: ['gabka', 'woda'], ikona: 'gabka', powitanie: 'Ale to auto jest brudne!', niezTym: ['lakier'] },
  lakier:     { kroki: ['spray'], ikona: 'spray', powitanie: 'To auto chce nowy kolor!', niezTym: ['bloto', 'wgniecenie'] },
};

// Kolory lakieru do wyboru
const LAKIERY = ['#ff5d73', '#ffc933', '#4fd18b', '#3fa7ff', '#b07cff', '#ff8fd0'];

// Naklejki, którymi na koniec ozdabiasz auto
const NAKLEJKI = ['⭐', '💖', '🌸', '🦋', '🌈', '🦄'];
const NAJWIECEJ_NAKLEJEK = 10;

const POCHWALY = ['Super!', 'Brawo!', 'Świetnie!', 'Pięknie!', 'Działa!', 'Jak nowe!'];
