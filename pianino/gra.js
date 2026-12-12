'use strict';

// =====================================================
//   SPADAJĄCE NUTY – gra o pianinie
//   Pomysł: Seweryn
// =====================================================
//
//  Zasady:
//   - Z góry spadają kolorowe kwadraciki.
//   - Każdy kwadracik leci na jeden klawisz pianina.
//   - Nad klawiaturą jest POLE: dwie kreski (góra i dół) i przerywana linia na środku.
//   - Naciśnij klawisz, kiedy kwadracik jest w polu – najlepiej, gdy jest na przerywanej linii!
//       na linii        = „Idealnie!” = 3 punkty
//       blisko linii    = „Dobrze!”   = 2 punkty
//       gdzieś w polu   = „OK”        = 1 punkt
//
//  Dwa tryby:
//   1. Gra na punkty – 3 życia, przepuszczony kwadracik zabiera jedno, gra coraz szybsza.
//   2. Swobodne granie – wybierasz melodię i grasz ją w jej prawdziwym rytmie, bez żyć.


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  zycia: 3,                       // ile żyć na start
  nutNaPoziom: 10,                // co ile trafionych nut gra przyspiesza
  czasSpadaniaNaStart: 3.0,       // ile sekund prostokąt leci z góry na dół, gdy prędkość = 1
  predkoscNaStart: 1.0,           // prędkość na poziomie 1 (2 = dwa razy szybciej)
  wzrostPredkosciNaPoziom: 0.05,  // o ile rośnie prędkość na każdym nowym poziomie
  predkoscNajwieksza: 2.7,        // szybciej już nie będzie
  odstepNaStart: 0.85,            // co ile sekund pojawia się nowy prostokąt na początku
  odstepNajkrotszy: 0.38,         // ...a co ile najczęściej
  skracanieOdstepuNaPoziom: 0.035,

  // ---------- POLE TRAFIEŃ ----------
  // Jak wysokie jest pole – ile razy wyższe od kwadracika (1.6 = trochę wyższe)
  wysokoscPola: 1.6,
  // Jak blisko przerywanej linii musi być środek kwadracika:
  // 0 = dokładnie na linii, 1 = na górnej albo dolnej kresce
  idealnie: 0.3,                  // „Idealnie!”
  dobrze: 0.65,                   // „Dobrze!” (dalej, ale jeszcze w polu = „OK”)
  // Ile wolnego miejsca jest pod polem, nad klawiaturą (ile wysokości kwadracika).
  // Tam spadają przepuszczone kwadraciki.
  miejscePodPolem: 1.2,

  // Od którego poziomu prostokąty spadają też na czarne klawisze (W E R T Y)
  poziomCzarnych: 20,
  // Jak często wtedy pojawia się czarny prostokąt (0.3 = mniej więcej co trzeci)
  szansaCzarnych: 0.3,

  // ---------- SWOBODNE GRANIE ----------
  uderzenNaSpadanie: 4,           // przez ile uderzeń melodii kwadracik leci z góry do linii
  spadanieNajkrocej: 1.8,         // ...ale nie krócej niż tyle sekund
  spadanieNajdluzej: 2.8,         // ...i nie dłużej niż tyle sekund
  // Prędkość melodii w procentach: 100 = prawdziwe tempo melodii, mniej = wolniej
  predkosciMelodii: [40, 50, 60, 70, 80, 90, 100],
  predkoscMelodiiNaStart: 60,     // tak jest, dopóki nie zmienisz
};

// Oceny trafienia
const OCENY = {
  idealnie: { tekst: 'Idealnie!', punkty: 3, kolor: '#ffd23f' },
  dobrze:   { tekst: 'Dobrze!',   punkty: 2, kolor: '#3ddc97' },
  ok:       { tekst: 'OK',        punkty: 1, kolor: '#4cc9f0' },
};


// ---------- KLAWISZE PIANINA ----------
// Białe klawisze – na nie spadają prostokąty.
// "klawisz" to litera na klawiaturze komputera, "czestotliwosc" to wysokość dźwięku.
// W grze na punkty jest 7 klawiszy (C–H). Wyższe (C2 D2 E2 F2) pojawiają się tylko
// w swobodnym graniu, kiedy melodia ich potrzebuje.
const BIALE = [
  { nuta: 'C', klawisz: 'A', kod: 'KeyA', czestotliwosc: 261.63, kolor: '#ff5a5f' },
  { nuta: 'D', klawisz: 'S', kod: 'KeyS', czestotliwosc: 293.66, kolor: '#ff9f1c' },
  { nuta: 'E', klawisz: 'D', kod: 'KeyD', czestotliwosc: 329.63, kolor: '#ffd23f' },
  { nuta: 'F', klawisz: 'F', kod: 'KeyF', czestotliwosc: 349.23, kolor: '#3ddc97' },
  { nuta: 'G', klawisz: 'G', kod: 'KeyG', czestotliwosc: 392.00, kolor: '#4cc9f0' },
  { nuta: 'A', klawisz: 'H', kod: 'KeyH', czestotliwosc: 440.00, kolor: '#6c8cff' },
  { nuta: 'H', klawisz: 'J', kod: 'KeyJ', czestotliwosc: 493.88, kolor: '#c77dff' },
  { nuta: 'C2', klawisz: 'K', kod: 'KeyK', czestotliwosc: 523.25, kolor: '#ff7eb6' },
  { nuta: 'D2', klawisz: 'L', kod: 'KeyL', czestotliwosc: 587.33, kolor: '#ffb86b' },
  { nuta: 'E2', klawisz: ';', kod: 'Semicolon', czestotliwosc: 659.25, kolor: '#fff07a' },
  { nuta: 'F2', klawisz: "'", kod: 'Quote', czestotliwosc: 698.46, kolor: '#7af0b8' },
];
const BIALE_NA_PUNKTY = 7;   // ile białych klawiszy jest w grze na punkty

// Czarne klawisze – można na nich grać dla zabawy, ale prostokąty na nie nie spadają.
// "po" mówi, za którym białym klawiszem leży czarny (0 = za C, 1 = za D, ...).
const CZARNE = [
  { nuta: 'Cis', klawisz: 'W', kod: 'KeyW', czestotliwosc: 277.18, po: 0 },
  { nuta: 'Dis', klawisz: 'E', kod: 'KeyE', czestotliwosc: 311.13, po: 1 },
  { nuta: 'Fis', klawisz: 'R', kod: 'KeyR', czestotliwosc: 369.99, po: 3 },
  { nuta: 'Gis', klawisz: 'T', kod: 'KeyT', czestotliwosc: 415.30, po: 4 },
  { nuta: 'B',   klawisz: 'Y', kod: 'KeyY', czestotliwosc: 466.16, po: 5 },
  { nuta: 'Cis2', klawisz: 'U', kod: 'KeyU', czestotliwosc: 554.37, po: 7 },
  { nuta: 'Dis2', klawisz: 'I', kod: 'KeyI', czestotliwosc: 622.25, po: 8 },
];
const KOLOR_CZARNYCH = '#b9a6ff';   // kolor poświaty czarnych prostokątów
// Litery czarnych klawiszy do napisów, np. "W E R T Y" (zmieniają się same, gdy zmienisz klawisze wyżej)
const LITERY_CZARNYCH = CZARNE.filter((kl) => kl.po + 1 < BIALE_NA_PUNKTY).map((kl) => kl.klawisz).join(' ');


// ---------- PIOSENKI ----------
// Prostokąty spadają w kolejności nut z piosenki, więc trafiając – grasz melodię!
// Każdy poziom ma inną piosenkę (po ostatniej wracamy do pierwszej).
// Możesz dopisać własną – wystarczy skopiować jedną piosenkę i zmienić nazwę i nuty.
//
//  nuty  – numery białych klawiszy: 0=C 1=D 2=E 3=F 4=G 5=A 6=H
//          wyższe: 7=C2 8=D2 9=E2 10=F2 (tylko w swobodnym graniu)
//          czarne klawisze piszemy nazwą w cudzysłowie: 'Cis' 'Dis' 'Fis' 'Gis' 'B'
//  rytm  – jak długo trwa każda nuta: 1 = ćwierćnuta (jedno uderzenie), 2 = półnuta,
//          4 = cała nuta, 0.5 = ósemka, 1.5 = ćwierćnuta z kropką
//  tempo – ile uderzeń na minutę (w swobodnym graniu kwadraciki spadają w tym rytmie)
//
//  swieta – true = świąteczna melodia (na liście ma choinkę 🎄)
//  krotko – krótsza nazwa na wąski ekran (niekonieczna)
//
//  W grze na punkty liczą się tylko nuty – kwadraciki spadają równo, jak w marszu.
//  Melodie z wysokimi albo czarnymi klawiszami są tylko w swobodnym graniu.
const PIOSENKI = [
  {
    nazwa: 'Wlazł kotek na płotek',
    krotko: 'Wlazł kotek',
    tempo: 100,
    nuty: [4, 2,   2,   3, 1,   1,   0,   2,   4,   4, 2,   2,   3, 1,   1,   0,   2,   0],
    rytm: [1, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 2,   1, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 2],
  },
  {
    nazwa: 'Panie Janie',
    tempo: 100,
    nuty: [0, 1, 2, 0,   0, 1, 2, 0,   2, 3, 4,   2, 3, 4,
           4,   5,   4,   3,   2, 0,   4,   5,   4,   3,   2, 0],
    rytm: [1, 1, 1, 1,   1, 1, 1, 1,   1, 1, 2,   1, 1, 2,
           0.5, 0.5, 0.5, 0.5, 1, 1,   0.5, 0.5, 0.5, 0.5, 1, 2],
  },
  {
    nazwa: 'Oda do radości',
    tempo: 110,
    nuty: [2, 2, 3, 4,   4, 3, 2, 1,   0, 0, 1, 2,   2,   1,   1,
           2, 2, 3, 4,   4, 3, 2, 1,   0, 0, 1, 2,   1,   0,   0],
    rytm: [1, 1, 1, 1,   1, 1, 1, 1,   1, 1, 1, 1,   1.5, 0.5, 2,
           1, 1, 1, 1,   1, 1, 1, 1,   1, 1, 1, 1,   1.5, 0.5, 2],
  },
  {
    nazwa: 'Twinkle, Twinkle, Little Star',
    krotko: 'Twinkle, Twinkle',
    tempo: 100,
    nuty: [0, 0, 4, 4, 5, 5, 4,   3, 3, 2, 2, 1, 1, 0,
           4, 4, 3, 3, 2, 2, 1,   4, 4, 3, 3, 2, 2, 1,
           0, 0, 4, 4, 5, 5, 4,   3, 3, 2, 2, 1, 1, 0],
    rytm: [1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 1, 1, 2,
           1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 1, 1, 2,
           1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 1, 1, 2],
  },
  {
    nazwa: 'Mary Had a Little Lamb',
    krotko: 'Mary Had a Lamb',
    tempo: 110,
    nuty: [2, 1, 0, 1, 2, 2, 2,   1, 1, 1,   2, 4, 4,
           2, 1, 0, 1, 2, 2, 2, 2,   1, 1, 2, 1, 0],
    rytm: [1, 1, 1, 1, 1, 1, 2,   1, 1, 2,   1, 1, 2,
           1, 1, 1, 1, 1, 1, 1, 1,   1, 1, 1, 1, 4],
  },
  {
    nazwa: 'London Bridge',
    tempo: 100,
    nuty: [4,   5,   4, 3, 2, 3, 4,   1, 2, 3,   2, 3, 4,
           4,   5,   4, 3, 2, 3, 4,   1, 4, 2, 0],
    rytm: [1.5, 0.5, 1, 1, 1, 1, 2,   1, 1, 2,   1, 1, 2,
           1.5, 0.5, 1, 1, 1, 1, 2,   2, 2, 1, 3],
  },
  {
    nazwa: 'Jingle Bells',
    swieta: true,
    tempo: 120,
    nuty: [2, 2, 2,   2, 2, 2,   2, 4, 0,   1,   2,
           3, 3, 3,   3,   3, 2, 2, 2,   2,     2, 1, 1, 2,   1, 4,
           2, 2, 2,   2, 2, 2,   2, 4, 0,   1,   2,
           3, 3, 3,   3,   3, 2, 2, 2,   2,     4, 4, 3, 1,   0],
    rytm: [1, 1, 2,   1, 1, 2,   1, 1, 1.5, 0.5, 4,
           1, 1, 1.5, 0.5, 1, 1, 1, 0.5, 0.5,   1, 1, 1, 1,   2, 2,
           1, 1, 2,   1, 1, 2,   1, 1, 1.5, 0.5, 4,
           1, 1, 1.5, 0.5, 1, 1, 1, 0.5, 0.5,   1, 1, 1, 1,   4],
  },
  {
    nazwa: 'Hot Cross Buns',
    tempo: 100,
    nuty: [2, 1, 0,   2, 1, 0,   0,   0,   0,   0,   1,   1,   1,   1,     2, 1, 0],
    rytm: [1, 1, 2,   1, 1, 2,   0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,   1, 1, 2],
  },
  {
    nazwa: 'Kaczuszki',
    tempo: 110,
    nuty: [0, 1, 2, 3, 4, 4,   5, 5, 5, 5, 4,   5, 5, 5, 5, 4,
           3, 3, 3, 3, 2, 2,   1, 1, 1, 1, 0],
    rytm: [1, 1, 1, 1, 2, 2,   1, 1, 1, 1, 4,   1, 1, 1, 1, 4,
           1, 1, 1, 1, 2, 2,   1, 1, 1, 1, 4],
  },
  {
    nazwa: 'Au clair de la lune',
    tempo: 100,
    nuty: [0, 0, 0, 1, 2, 1,   0, 2, 1, 1, 0,
           0, 0, 0, 1, 2, 1,   0, 2, 1, 1, 0,
           1, 1, 1, 1, 5, 5,   1, 0, 6, 5, 4,
           0, 0, 0, 1, 2, 1,   0, 2, 1, 1, 0],
    rytm: [1, 1, 1, 1, 2, 2,   1, 1, 1, 1, 4,
           1, 1, 1, 1, 2, 2,   1, 1, 1, 1, 4,
           1, 1, 1, 1, 2, 2,   1, 1, 1, 1, 4,
           1, 1, 1, 1, 2, 2,   1, 1, 1, 1, 4],
  },
  {
    nazwa: 'Old MacDonald',
    tempo: 120,
    nuty: [3, 3, 3, 0, 1, 1, 0,   5, 5, 4, 4, 3,
           3, 3, 3, 0, 1, 1, 0,   5, 5, 4, 4, 3,
           0,   0,   3, 3, 3,   0,   0,   3, 3, 3,
           3,   3,   3,   3,   3,   3,   3,   3,   3,   3,   3, 3,
           3, 3, 3, 0, 1, 1, 0,   5, 5, 4, 4, 3],
    rytm: [1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 4,
           1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 4,
           0.5, 0.5, 1, 1, 2,   0.5, 0.5, 1, 1, 2,
           0.5, 0.5, 1,   0.5, 0.5, 1,   0.5, 0.5, 0.5, 0.5, 1, 1,
           1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 4],
  },
  {
    nazwa: 'This Old Man',
    tempo: 110,
    nuty: [4, 2, 4,   4, 2, 4,   5, 4, 3, 2, 1, 2, 3,
           2,   3,   4, 0, 0,   0,   0,   0,   1,   2,   3,   4,
           4, 1, 1, 3, 2, 1, 0],
    rytm: [1, 1, 2,   1, 1, 2,   1, 1, 1, 1, 1, 1, 2,
           0.5, 0.5, 1, 1, 0.5, 0.5, 1,   0.5, 0.5, 0.5, 0.5, 2,
           1, 1, 1, 1, 1, 1, 2],
  },
  {
    nazwa: 'When the Saints',
    tempo: 120,
    nuty: [0, 2, 3, 4,   0, 2, 3, 4,   0, 2, 3, 4, 2, 0, 2, 1,
           2, 2, 1, 0, 0, 2, 4, 4, 3,   2, 3, 4, 2, 0, 1, 0],
    rytm: [1, 1, 1, 4,   1, 1, 1, 4,   1, 1, 1, 2, 2, 2, 2, 4,
           1, 1, 1, 3, 1, 2, 1, 1, 4,   1, 1, 2, 2, 2, 2, 4],
  },
  {
    nazwa: 'Row, Row, Row Your Boat',
    krotko: 'Row Your Boat',
    tempo: 100,
    nuty: [0,   0,   0, 1,   2,     2, 1,   2, 3,   4,
           7,   7,   7,   4,   4,   4,   2,   2,   2,   0,   0,   0,
           4, 3,   2, 1,   0],
    rytm: [1.5, 1.5, 1, 0.5, 1.5,   1, 0.5, 1, 0.5, 3,
           0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
           1, 0.5, 1, 0.5, 3],
  },
  {
    nazwa: 'Happy Birthday',
    tempo: 100,
    nuty: [0,   0,   1, 0, 3, 2,   0,   0,   1, 0, 4, 3,
           0,   0,   7, 5, 3, 2, 1,   'B', 'B', 5, 3, 4, 3],
    rytm: [0.5, 0.5, 1, 1, 1, 2,   0.5, 0.5, 1, 1, 1, 2,
           0.5, 0.5, 1, 1, 1, 1, 2,   0.5, 0.5, 1, 1, 1, 2],
  },

  // ---------- KOLĘDY ----------
  {
    nazwa: 'Lulajże, Jezuniu',
    swieta: true,
    tempo: 96,
    nuty: [2, 2, 2, 4,   3,   2, 3, 1,   1, 3, 5, 4,
           2, 2, 2, 4,   3,   2, 3, 1,   4, 3, 3, 2,
           4, 4, 7, 6,   5,   4,         3, 3, 5, 5, 4,
           2, 2, 2, 4,   3,   2, 3, 1,   4, 3, 3, 2],
    rytm: [1, 1, 1, 1.5, 0.5, 1, 2, 1,   1, 1, 1, 3,
           1, 1, 1, 1.5, 0.5, 1, 2, 1,   1, 1, 1, 3,
           1, 1, 1, 1.5, 0.5, 1,         1, 1, 1, 1, 2,
           1, 1, 1, 1.5, 0.5, 1, 2, 1,   1, 1, 1, 3],
  },
  {
    nazwa: 'Cicha noc',
    swieta: true,
    tempo: 90,
    nuty: [4,   5,   4, 2,   4,   5,   4, 2,   8, 8, 6,   7, 7, 4,
           5, 5, 7,   6,   5,   4,   5,   4, 2,
           5, 5, 7,   6,   5,   4,   5,   4, 2,
           8, 8, 10,  8,   6,   7, 9,
           7, 4, 2,   4,   3,   1,   0],
    rytm: [1.5, 0.5, 1, 3,   1.5, 0.5, 1, 3,   2, 1, 3,   2, 1, 3,
           2, 1, 1.5, 0.5, 1,   1.5, 0.5, 1, 3,
           2, 1, 1.5, 0.5, 1,   1.5, 0.5, 1, 3,
           2, 1, 1.5, 0.5, 1,   3, 3,
           1, 1, 1,   1.5, 0.5, 1,   3],
  },
  {
    nazwa: 'Pójdźmy wszyscy do stajenki',
    krotko: 'Pójdźmy do stajenki',
    swieta: true,
    tempo: 110,
    nuty: [4, 5, 4, 5, 4, 7, 9, 7,   4, 5, 4, 5, 4, 7, 9, 7,
           10, 9, 8, 8, 9, 8, 7, 7,   6, 6, 5, 6, 7, 8, 9, 9,
           10, 9, 8, 8, 9, 8, 7, 7,   6, 6, 5, 6, 7, 8, 9, 9],
    rytm: [1, 1, 1, 1, 1, 1, 1, 2,   1, 1, 1, 1, 1, 1, 1, 2,
           1, 1, 1, 1, 1, 1, 1, 2,    1, 1, 1, 1, 1, 1, 1, 2,
           1, 1, 1, 1, 1, 1, 1, 2,    1, 1, 1, 1, 1, 1, 1, 2],
  },
];

// Nuta z piosenki → kwadracik: numer to biały klawisz, nazwa (np. 'B') to czarny
function kafelNuty(nuta) {
  if (typeof nuta === 'number') return { kolumna: nuta, czarny: false };
  return { kolumna: CZARNE.findIndex((kl) => kl.nuta === nuta), czarny: true };
}

// Ile białych klawiszy potrzebuje melodia (co najmniej 7)
function klawiszeMelodii(piosenka) {
  let ile = BIALE_NA_PUNKTY;
  for (const nuta of piosenka.nuty) {
    const { kolumna, czarny } = kafelNuty(nuta);
    ile = Math.max(ile, czarny ? CZARNE[kolumna].po + 2 : kolumna + 1);
  }
  return ile;
}

// W grze na punkty tylko melodie na 7 białych klawiszy
const PIOSENKI_NA_PUNKTY = PIOSENKI.filter((p) => klawiszeMelodii(p) === BIALE_NA_PUNKTY &&
                                                  p.nuty.every((n) => typeof n === 'number'));

// Jak długo trwa nuta nr i (w uderzeniach). Gdy rytmu brak – 1 uderzenie.
function dlugoscNuty(piosenka, i) {
  return (piosenka.rytm && piosenka.rytm[i]) || 1;
}


// =====================================================
//   STAN GRY
// =====================================================
const plotno = document.getElementById('gra');
const ctx = plotno.getContext('2d');

let stan = 'start';            // 'start' | 'wybor' (lista melodii) | 'gra' | 'pauza' | 'koniec' | 'wynik'
let tryb = 'zycia';            // 'zycia' = gra na punkty, 'swobodny' = swobodne granie jednej melodii
let punkty = 0;
let trafione = 0;              // ile nut trafionych (od tego zależy poziom)
let seria = 0;                 // ile trafień z rzędu
let najdluzszaSeria = 0;
const licznikOcen = { idealnie: 0, dobrze: 0, ok: 0, pudlo: 0 };

// Swobodne granie
let wybranaPiosenka = 0;       // która melodia jest wybrana na liście
let czasPiosenki = 0;          // ile sekund minęło od startu melodii
let nutyDoZagrania = [];       // { kolumna, czas } – czas = kiedy kwadracik ma być na przerywanej linii
let nastepnaNuta = 0;          // która nuta pojawi się jako następna
let spadanieSwobodne = 2.4;    // ile sekund kwadracik leci w tej melodii
let najkrotszyOdstep = 1;      // najkrótszy odstęp (w sekundach) między nutami w tej samej kolumnie
let koniecMelodiiOd = -1;
let najlepszeWyniki = wczytajWyniki();   // najlepszy procent dla każdej melodii
let predkoscMelodii = wczytajPredkosc(); // prędkość swobodnego grania w procentach (100 = prawdziwe tempo)
let zycia = USTAWIENIA.zycia;
let poziom = 1;
let rekord = wczytajRekord();
let nowyRekord = false;

let prostokaty = [];           // spadające prostokąty: { kolumna, poz, czarny }
let efekty = [];               // błyski, iskry i napisy
let licznikPojawiania = 0;     // odlicza czas do następnego prostokąta
let piosenkaNr = 0;
let nutaNr = 0;
let przerwa = 0;               // ile pustych miejsc zostało do następnej nuty (przerwa między piosenkami)
let nazwaPiosenki = '';

let czas = 0;                  // ile sekund minęło od włączenia strony
let koniecOd = 0;              // kiedy skończyła się gra
let napisPoziomu = 0;          // jak długo jeszcze pokazywać „Poziom X!”
let trzesienie = 0;            // trzęsienie ekranu po pudle
let wyciszone = false;

let bialeWGrze = BIALE_NA_PUNKTY;   // ile białych klawiszy widać teraz na pianinie

// Ile czarnych klawiszy widać (tylko te, które leżą między widocznymi białymi)
function czarneWGrze() {
  return CZARNE.filter((kl) => kl.po + 1 < bialeWGrze).length;
}

// Zmiana liczby klawiszy – pianino i plansza układają się od nowa
function ustawKlawisze(ile) {
  if (ile === bialeWGrze) return;
  bialeWGrze = ile;
  dopasujRozmiar();
}

const wcisnieteBiale = new Array(BIALE.length).fill(-10);   // kiedy naciśnięto klawisz
const wcisnieteCzarne = new Array(CZARNE.length).fill(-10);

// Rozmiary planszy – liczone od nowa, gdy zmienia się okno
const L = {};


// =====================================================
//   ROZMIARY EKRANU
// =====================================================
function ogranicz(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dopasujRozmiar() {
  const dpr = window.devicePixelRatio || 1;
  L.W = window.innerWidth;
  L.H = window.innerHeight;
  plotno.width = Math.round(L.W * dpr);
  plotno.height = Math.round(L.H * dpr);
  plotno.style.width = L.W + 'px';
  plotno.style.height = L.H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  L.gameW = Math.min(L.W, 108 * bialeWGrze);    // szerokość pianina (więcej klawiszy = szersze)
  L.offX = (L.W - L.gameW) / 2;                 // odstęp z lewej (żeby było na środku)
  L.hudH = 60;                                  // górny pasek z sercami i punktami
  L.kbH = ogranicz(L.H * 0.24, 110, 220);       // wysokość klawiatury
  L.kbTop = L.H - L.kbH;                        // gdzie zaczyna się klawiatura
  L.playTop = L.hudH;
  L.playH = Math.max(100, L.kbTop - L.playTop); // wysokość planszy, po której spadają prostokąty
  L.laneW = L.gameW / bialeWGrze;               // szerokość jednej kolumny
  L.kafelBazowy = ogranicz(Math.min(L.laneW * 0.8, L.playH * 0.12), 30, 90); // zwykła wysokość kwadracika
  L.czarnyW = L.laneW * 0.58;                   // szerokość czarnego klawisza
  L.czarnyH = (L.kbH - 6) * 0.56;               // wysokość czarnego klawisza
  L.fs = ogranicz(Math.min(L.gameW / 30, L.playH / 20), 11, 20); // wielkość napisów
  ustawPole();
}

// Wysokość kwadracika i miejsce pola trafień.
// W swobodnym graniu kwadraciki bywają niższe, żeby szybkie nuty (ósemki) na siebie nie wjeżdżały.
function ustawPole() {
  let h = L.kafelBazowy;
  if (tryb === 'swobodny') {
    const droga = L.playH - h;                                 // mniej więcej tyle pikseli leci kwadracik
    const odstepPx = (najkrotszyOdstep / spadanieSwobodne) * droga;
    h = Math.max(22, Math.min(h, odstepPx * 0.8));
  }
  L.tileH = h;
  L.polePol = (h * USTAWIENIA.wysokoscPola) / 2;  // połowa wysokości pola
  L.podPolem = Math.max(16, h * USTAWIENIA.miejscePodPolem);   // wolne miejsce między polem a klawiaturą
  L.liniaY = L.kbTop - L.podPolem - L.polePol;    // przerywana linia na środku pola
  L.startY = L.playTop - h / 2;                   // tu jest środek kwadracika, kiedy dopiero wylatuje (poz = 0)
}


// =====================================================
//   DŹWIĘK (pianino zrobione z fal dźwiękowych)
// =====================================================
let audio = null;
let wzmacniacz = null;

function przygotujDzwiek() {
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio = new AC();
    wzmacniacz = audio.createGain();
    wzmacniacz.gain.value = 0.45;
    const kompresor = audio.createDynamicsCompressor();
    wzmacniacz.connect(kompresor);
    kompresor.connect(audio.destination);
  }
  if (audio.state !== 'running') {
    audio.resume();
    // iPhone włącza dźwięk dopiero wtedy, gdy coś zagra zaraz po dotknięciu – gramy chwilkę ciszy
    const cisza = audio.createBufferSource();
    cisza.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    cisza.connect(audio.destination);
    cisza.start(0);
  }
  return true;
}

// iPhone: dźwięk gra nawet wtedy, gdy telefon jest wyciszony przełącznikiem z boku
try {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
} catch (e) {
  // starszy iPhone – trudno
}
// iPhone pozwala włączyć dźwięk dopiero po puszczeniu palca (samo dotknięcie nie wystarcza)
for (const zdarzenie of ['touchend', 'click']) window.addEventListener(zdarzenie, () => przygotujDzwiek());

function grajNute(czestotliwosc, opoznienie = 0, glosnosc = 1) {
  if (wyciszone || !przygotujDzwiek()) return;
  const t = audio.currentTime + opoznienie;

  // Obwiednia: dźwięk szybko się zaczyna i powoli cichnie – jak w pianinie
  const obwiednia = audio.createGain();
  obwiednia.gain.setValueAtTime(0.0001, t);
  obwiednia.gain.exponentialRampToValueAtTime(0.5 * glosnosc, t + 0.01);
  obwiednia.gain.exponentialRampToValueAtTime(0.18 * glosnosc, t + 0.3);
  obwiednia.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);

  // Filtr: z czasem dźwięk robi się bardziej miękki
  const filtr = audio.createBiquadFilter();
  filtr.type = 'lowpass';
  filtr.frequency.setValueAtTime(czestotliwosc * 10, t);
  filtr.frequency.exponentialRampToValueAtTime(czestotliwosc * 2.5, t + 0.8);

  obwiednia.connect(filtr);
  filtr.connect(wzmacniacz);

  // Kilka fal naraz (podstawowa + wyższe tony) brzmi bogaciej niż jedna
  const tony = [[1, 1, 'triangle'], [2, 0.4, 'sine'], [3, 0.18, 'sine'], [4, 0.08, 'sine']];
  for (const [mnoznik, sila, typ] of tony) {
    const osc = audio.createOscillator();
    osc.type = typ;
    osc.frequency.value = czestotliwosc * mnoznik;
    const g = audio.createGain();
    g.gain.value = sila;
    osc.connect(g);
    g.connect(obwiednia);
    osc.start(t);
    osc.stop(t + 1.7);
  }
}

function dzwiekPudla(glosnosc = 1) {
  if (wyciszone || !przygotujDzwiek()) return;
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(180, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.35);
  const filtr = audio.createBiquadFilter();
  filtr.type = 'lowpass';
  filtr.frequency.value = 700;
  const g = audio.createGain();
  g.gain.setValueAtTime(0.35 * glosnosc, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  osc.connect(filtr);
  filtr.connect(g);
  g.connect(wzmacniacz);
  osc.start(t);
  osc.stop(t + 0.42);
}

function dzwiekPoziomu() {
  [261.63, 329.63, 392.0, 523.25].forEach((f, i) => grajNute(f, 0.15 + i * 0.08, 0.6));
}

function dzwiekKonca() {
  [392.0, 329.63, 261.63, 196.0].forEach((f, i) => grajNute(f, 0.2 + i * 0.3, 0.8));
}


// =====================================================
//   REKORD (zapamiętywany w przeglądarce)
// =====================================================
function wczytajRekord() {
  try {
    return parseInt(localStorage.getItem('spadajace-nuty-rekord'), 10) || 0;
  } catch (e) {
    return 0;
  }
}

function zapiszRekord(wynik) {
  try {
    localStorage.setItem('spadajace-nuty-rekord', String(wynik));
  } catch (e) {
    // nic się nie stało – rekord po prostu nie zostanie zapamiętany
  }
}

// Swobodne granie: wybrana prędkość
function wczytajPredkosc() {
  try {
    const p = parseInt(localStorage.getItem('spadajace-nuty-predkosc'), 10);
    if (USTAWIENIA.predkosciMelodii.includes(p)) return p;
  } catch (e) {
    // trudno
  }
  return USTAWIENIA.predkoscMelodiiNaStart;
}

function zapiszPredkosc() {
  try {
    localStorage.setItem('spadajace-nuty-predkosc', String(predkoscMelodii));
  } catch (e) {
    // trudno
  }
}

// Swobodne granie: najlepszy procent dla każdej melodii, np. { "Panie Janie": 87 }
function wczytajWyniki() {
  try {
    return JSON.parse(localStorage.getItem('spadajace-nuty-melodie')) || {};
  } catch (e) {
    return {};
  }
}

function zapiszWyniki() {
  try {
    localStorage.setItem('spadajace-nuty-melodie', JSON.stringify(najlepszeWyniki));
  } catch (e) {
    // trudno
  }
}


// =====================================================
//   PRZEBIEG GRY
// =====================================================
// Wspólne zerowanie przed każdą grą (w obu trybach)
function wyzeruj() {
  przygotujDzwiek();
  punkty = 0;
  trafione = 0;
  seria = 0;
  najdluzszaSeria = 0;
  for (const k in licznikOcen) licznikOcen[k] = 0;
  zycia = USTAWIENIA.zycia;
  poziom = 1;
  nowyRekord = false;
  prostokaty = [];
  efekty = [];
  napisPoziomu = 0;
}

// Tryb 1: gra na punkty
function nowaGra() {
  wyzeruj();
  tryb = 'zycia';
  ustawKlawisze(BIALE_NA_PUNKTY);
  licznikPojawiania = 0.6;
  piosenkaNr = 0;
  nutaNr = 0;
  przerwa = 0;
  nazwaPiosenki = '';
  ustawPole();
  stan = 'gra';
}

// Tryb 2: swobodne granie wybranej melodii
function zacznijMelodie(nr) {
  wyzeruj();
  tryb = 'swobodny';
  wybranaPiosenka = nr;
  const piosenka = PIOSENKI[nr];
  nazwaPiosenki = piosenka.nazwa;
  ustawKlawisze(klawiszeMelodii(piosenka));   // pianino dokłada wysokie klawisze, jeśli trzeba
  // Prędkość: 100% = prawdziwe tempo melodii, 60% = wolniej
  const sekNaUderzenie = 60 / tempoGry(piosenka);

  // Jak długo kwadracik leci – zależy od tempa melodii
  spadanieSwobodne = ogranicz(
    USTAWIENIA.uderzenNaSpadanie * sekNaUderzenie,
    USTAWIENIA.spadanieNajkrocej,
    USTAWIENIA.spadanieNajdluzej
  );

  // Kiedy każda nuta ma być na przerywanej linii
  nutyDoZagrania = [];
  najkrotszyOdstep = Infinity;
  const ostatniaWKolumnie = {};
  let t = spadanieSwobodne + 0.8;   // chwila na przygotowanie
  piosenka.nuty.forEach((nuta, i) => {
    const { kolumna, czarny } = kafelNuty(nuta);
    nutyDoZagrania.push({ kolumna, czarny, czas: t });
    const klucz = (czarny ? 'c' : 'b') + kolumna;
    if (ostatniaWKolumnie[klucz] !== undefined) {
      najkrotszyOdstep = Math.min(najkrotszyOdstep, t - ostatniaWKolumnie[klucz]);
    }
    ostatniaWKolumnie[klucz] = t;
    t += dlugoscNuty(piosenka, i) * sekNaUderzenie;
  });
  if (!isFinite(najkrotszyOdstep)) najkrotszyOdstep = 1;

  czasPiosenki = 0;
  nastepnaNuta = 0;
  koniecMelodiiOd = -1;
  napisPoziomu = 2.2;   // na początku pokazujemy nazwę melodii
  ustawPole();
  stan = 'gra';
}

function pokazStart() {
  stan = 'start';
  prostokaty = [];
  efekty = [];
  ustawKlawisze(BIALE_NA_PUNKTY);
}

function pokazListe() {
  stan = 'wybor';
  prostokaty = [];
  efekty = [];
  ustawKlawisze(BIALE_NA_PUNKTY);
}

// ---------- Prędkość swobodnego grania ----------
// Tempo, w jakim naprawdę gramy (uderzenia na minutę)
function tempoGry(piosenka) {
  return ((piosenka.tempo || 100) * predkoscMelodii) / 100;
}

// kierunek: -1 = wolniej, +1 = szybciej
function zmienPredkosc(kierunek) {
  const lista = USTAWIENIA.predkosciMelodii;
  let i = lista.indexOf(predkoscMelodii);
  if (i < 0) i = lista.indexOf(USTAWIENIA.predkoscMelodiiNaStart);
  i = ogranicz(i + kierunek, 0, lista.length - 1);
  predkoscMelodii = lista[i];
  zapiszPredkosc();
}

function tekstPredkosciMelodii() {
  return predkoscMelodii >= 100 ? `${predkoscMelodii}% – prawdziwe tempo` : `${predkoscMelodii}%`;
}

// Prędkość na obecnym poziomie: 1,00 → 1,05 → 1,10 → ...
function predkosc() {
  return Math.min(
    USTAWIENIA.predkoscNajwieksza,
    USTAWIENIA.predkoscNaStart + (poziom - 1) * USTAWIENIA.wzrostPredkosciNaPoziom
  );
}

// Prędkość zapisana po polsku, z przecinkiem, np. "1,05"
function tekstPredkosci() {
  return predkosc().toFixed(2).replace('.', ',');
}

// Ile sekund prostokąt leci z góry na dół (im większa prędkość, tym krócej)
function czasSpadania() {
  return USTAWIENIA.czasSpadaniaNaStart / predkosc();
}

function odstepMiedzyProstokatami() {
  return Math.max(
    USTAWIENIA.odstepNajkrotszy,
    USTAWIENIA.odstepNaStart - (poziom - 1) * USTAWIENIA.skracanieOdstepuNaPoziom
  );
}

// Gdzie jest środek kwadracika (w pikselach od góry ekranu).
// poz = 0 → kwadracik dopiero wylatuje nad planszą, poz = 1 → jest dokładnie na przerywanej linii
function yKafla(p) {
  return L.startY + p.poz * (L.liniaY - L.startY);
}

// Jak daleko kwadracik jest od przerywanej linii:
// 0 = na linii, -1 = na górnej kresce, 1 = na dolnej kresce (więcej niż 1 = przeleciał)
function odleglosc(p) {
  return (yKafla(p) - L.liniaY) / L.polePol;
}

// Najniższy kwadracik w tej kolumnie, który jest teraz w polu (albo null, jeśli żadnego nie ma).
// czarny = true → szukamy w kolumnach czarnych klawiszy
function najnizszyDoTrafienia(k, czarny = false) {
  let najlepszy = null;
  for (const p of prostokaty) {
    if (p.pudlo || p.kolumna !== k || p.czarny !== czarny || Math.abs(odleglosc(p)) > 1) continue;
    if (!najlepszy || p.poz > najlepszy.poz) najlepszy = p;
  }
  return najlepszy;
}

// Czy w tej kolumnie kwadracik jest już blisko pola, ale jeszcze nad nim?
function zaWczesnie(k, czarny = false) {
  return prostokaty.some((p) => {
    if (p.pudlo || p.kolumna !== k || p.czarny !== czarny) return false;
    const d = odleglosc(p);
    return d < -1 && d > -2.5;
  });
}

function ocenaTrafienia(p) {
  const d = Math.abs(odleglosc(p));
  if (d <= USTAWIENIA.idealnie) return 'idealnie';
  if (d <= USTAWIENIA.dobrze) return 'dobrze';
  return 'ok';
}

// Gdzie leży prostokąt i jak wygląda (czarne leżą między białymi i są węższe)
function wygladProstokata(p) {
  if (p.czarny) {
    const kl = CZARNE[p.kolumna];
    return {
      x: L.offX + (kl.po + 1) * L.laneW - L.czarnyW / 2,
      w: L.czarnyW,
      kolor: KOLOR_CZARNYCH,
      napis: kl.klawisz,
    };
  }
  const kl = BIALE[p.kolumna];
  const pad = Math.max(3, L.laneW * 0.07);
  return { x: L.offX + p.kolumna * L.laneW + pad, w: L.laneW - 2 * pad, kolor: kl.kolor, napis: kl.nuta };
}

// Nad którym czarnym klawiszem jest palec / myszka (albo -1)
function czarnyPodPalcem(x) {
  for (let c = 0; c < czarneWGrze(); c++) {
    const srodek = L.offX + (CZARNE[c].po + 1) * L.laneW;
    if (Math.abs(x - srodek) < L.czarnyW / 2) return c;
  }
  return -1;
}

function pojawNastepnyProstokat() {
  // Przerwa między piosenkami – tym razem nic nie spada
  if (przerwa > 0) {
    przerwa--;
    return;
  }

  // Od wysokiego poziomu czasem zamiast nuty z piosenki spada prostokąt na czarny klawisz
  if (poziom >= USTAWIENIA.poziomCzarnych && Math.random() < USTAWIENIA.szansaCzarnych) {
    prostokaty.push({ kolumna: Math.floor(Math.random() * czarneWGrze()), poz: 0, czarny: true });
    return;
  }

  const piosenka = PIOSENKI_NA_PUNKTY[piosenkaNr];
  if (nutaNr === 0) nazwaPiosenki = piosenka.nazwa;
  prostokaty.push({ kolumna: piosenka.nuty[nutaNr], poz: 0, czarny: false });
  nutaNr++;

  // Koniec piosenki: krótka przerwa i gramy ją jeszcze raz.
  // Inna piosenka przyjdzie razem z nowym poziomem.
  if (nutaNr >= piosenka.nuty.length) {
    nutaNr = 0;
    przerwa = 2;
  }
}

// Nowy poziom = nowa piosenka (zaczynamy ją od początku, po krótkiej przerwie)
function zmienPiosenke() {
  piosenkaNr = (poziom - 1) % PIOSENKI_NA_PUNKTY.length;
  nutaNr = 0;
  przerwa = 2;
  nazwaPiosenki = PIOSENKI_NA_PUNKTY[piosenkaNr].nazwa;
}

function aktualizujGre(dt) {
  if (tryb === 'swobodny') {
    aktualizujMelodie(dt);
  } else {
    // Czas na nowy prostokąt?
    licznikPojawiania -= dt;
    if (licznikPojawiania <= 0) {
      licznikPojawiania += odstepMiedzyProstokatami();
      pojawNastepnyProstokat();
    }

    // Prostokąty spadają
    const predkosc = 1 / czasSpadania();
    for (const p of prostokaty) p.poz += predkosc * dt;
  }

  for (let i = prostokaty.length - 1; i >= 0; i--) {
    const p = prostokaty[i];
    // Przepuszczony kwadracik spada dalej pod polem i znika w klawiaturze
    if (p.pudlo) {
      if (yKafla(p) - L.tileH / 2 > L.kbTop) prostokaty.splice(i, 1);
      continue;
    }
    // Kwadracik przeleciał przez dolną kreskę pola – pudło!
    if (odleglosc(p) > 1) {
      p.pudlo = true;
      pudlo(p);
      if (stan !== 'gra') return;
    }
  }
}

// Swobodne granie: kwadraciki spadają dokładnie w rytmie melodii
function aktualizujMelodie(dt) {
  czasPiosenki += dt;

  // Nowy kwadracik pojawia się, kiedy do jego nuty zostało tyle czasu, ile trwa spadanie
  while (nastepnaNuta < nutyDoZagrania.length &&
         nutyDoZagrania[nastepnaNuta].czas - czasPiosenki <= spadanieSwobodne) {
    const n = nutyDoZagrania[nastepnaNuta++];
    prostokaty.push({ kolumna: n.kolumna, poz: 0, czarny: n.czarny, czas: n.czas });
  }

  // Miejsce każdego kwadracika wynika z czasu – dzięki temu rytm zawsze się zgadza
  for (const p of prostokaty) p.poz = 1 - (p.czas - czasPiosenki) / spadanieSwobodne;

  // Wszystkie nuty zagrane? Chwila ciszy i pokazujemy wynik
  if (nastepnaNuta >= nutyDoZagrania.length && prostokaty.length === 0) {
    if (koniecMelodiiOd < 0) koniecMelodiiOd = czasPiosenki;
    else if (czasPiosenki - koniecMelodiiOd > 1.2) koniecMelodii();
  }
}

function nacisnijBialy(k) {
  grajNute(BIALE[k].czestotliwosc);
  wcisnieteBiale[k] = czas;
  if (stan === 'gra') sprobujTrafic(k, false);
}

function nacisnijCzarny(c) {
  grajNute(CZARNE[c].czestotliwosc);
  wcisnieteCzarne[c] = czas;
  if (stan === 'gra') sprobujTrafic(c, true);
}

function sprobujTrafic(k, czarny) {
  // Trafiamy najniższy kwadracik, który jest w polu
  const p = najnizszyDoTrafienia(k, czarny);
  if (p) {
    prostokaty.splice(prostokaty.indexOf(p), 1);
    trafienie(p, ocenaTrafienia(p));
    return;
  }
  // Kwadracik jeszcze nie doleciał do pola – za wcześnie! (seria się przerywa, ale życia nie tracisz)
  if (zaWczesnie(k, czarny)) {
    seria = 0;
    const { x, w } = wygladProstokata({ kolumna: k, czarny });
    efekty.push({
      typ: 'napis', tekst: 'Za wcześnie!', rozmiar: L.fs * 0.9,
      x: x + w / 2, y: L.liniaY - L.polePol - 12, kolor: '#ff9f1c', t: 0, dlugosc: 0.6,
    });
  }
}

function trafienie(p, ocena) {
  const o = OCENY[ocena];
  punkty += o.punkty;
  trafione++;
  licznikOcen[ocena]++;
  seria++;
  najdluzszaSeria = Math.max(najdluzszaSeria, seria);

  // Efekty: błysk, podświetlone pole, ocena i iskry
  const { x, w, kolor } = wygladProstokata(p);
  const y = yKafla(p) - L.tileH / 2;
  efekty.push({ typ: 'blysk', x, y, w, h: L.tileH, kolor, t: 0, dlugosc: 0.35 });
  efekty.push({ typ: 'pole', x, w, kolor: o.kolor, t: 0, dlugosc: 0.35 });
  efekty.push({
    typ: 'napis', tekst: o.tekst, rozmiar: L.fs * (ocena === 'idealnie' ? 1.25 : 1.05),
    x: x + w / 2, y: L.liniaY - L.polePol - 14, kolor: o.kolor, t: 0, dlugosc: 0.8,
  });
  const ileIskier = { idealnie: 16, dobrze: 9, ok: 4 }[ocena];
  for (let i = 0; i < ileIskier; i++) {
    efekty.push({
      typ: 'iskra', x: x + w / 2, y: L.liniaY,
      vx: (Math.random() - 0.5) * 320, vy: -160 - Math.random() * 260,
      kolor, t: 0, dlugosc: 0.6,
    });
  }

  // Nowy poziom? (tylko w grze na punkty)
  if (tryb !== 'zycia') return;
  const nowyPoziom = 1 + Math.floor(trafione / USTAWIENIA.nutNaPoziom);
  if (nowyPoziom > poziom) {
    poziom = nowyPoziom;
    // na poziomie z czarnymi klawiszami napis wisi dłużej, żeby zdążyć przeczytać
    napisPoziomu = poziom === USTAWIENIA.poziomCzarnych ? 3.5 : 1.8;
    zmienPiosenke();
    dzwiekPoziomu();
  }
}

function pudlo(p) {
  seria = 0;
  licznikOcen.pudlo++;
  const { x, w } = wygladProstokata(p);
  efekty.push({ typ: 'blad', x, w, t: 0, dlugosc: 0.6 });   // czerwony błysk w kolumnie
  efekty.push({
    typ: 'napis', tekst: 'Pudło!',
    x: x + w / 2, y: L.liniaY - L.polePol - 14,
    kolor: '#ff4d6d', t: 0, dlugosc: 0.9,
  });

  if (tryb === 'swobodny') {
    dzwiekPudla(0.35);   // w swobodnym graniu cichutko – żeby nie zagłuszać melodii
    return;
  }
  zycia--;
  trzesienie = 0.3;
  dzwiekPudla();
  if (zycia <= 0) koniecGry();
}

// ---------- Koniec melodii w swobodnym graniu ----------
function procentMelodii() {
  const najwiecej = nutyDoZagrania.length * OCENY.idealnie.punkty;
  return najwiecej ? Math.round((100 * punkty) / najwiecej) : 0;
}

function gwiazdki(procent) {
  if (procent >= 85) return 3;
  if (procent >= 60) return 2;
  if (procent >= 30) return 1;
  return 0;
}

function tekstGwiazdek(n) {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

function koniecMelodii() {
  stan = 'wynik';
  koniecOd = czas;
  const procent = procentMelodii();
  const nazwa = PIOSENKI[wybranaPiosenka].nazwa;
  nowyRekord = procent > (najlepszeWyniki[nazwa] || 0);
  if (nowyRekord) {
    najlepszeWyniki[nazwa] = procent;
    zapiszWyniki();
  }
  dzwiekPoziomu();
}

function koniecGry() {
  stan = 'koniec';
  koniecOd = czas;
  if (punkty > rekord) {
    rekord = punkty;
    nowyRekord = true;
    zapiszRekord(rekord);
  }
  dzwiekKonca();
}

function aktualizujEfekty(dt) {
  for (const e of efekty) {
    e.t += dt;
    if (e.typ === 'iskra') {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += 700 * dt; // grawitacja
    }
  }
  efekty = efekty.filter((e) => e.t < e.dlugosc);
  trzesienie = Math.max(0, trzesienie - dt);
  napisPoziomu = Math.max(0, napisPoziomu - dt);
}


// =====================================================
//   STEROWANIE
// =====================================================
// ---------- Przyciski w okienkach ----------
// Okienko zapisuje tu, gdzie narysowało przyciski, żeby dało się je kliknąć
let przyciski = [];   // { x, y, w, h, akcja, nr }

function idzDoMenu() {
  window.location.href = '../index.html';
}

function przyciskPod(x, y) {
  return przyciski.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) || null;
}

function elementMenu(fs) {
  return { przycisk: true, akcja: idzDoMenu, tekst: '← Menu gier (Q)', rozmiar: fs * 0.9, gruba: true, kolor: '#e4ddff' };
}

// Sekunda przerwy po końcu gry, żeby nie zacząć od nowa przez przypadek
function moznaZnowu() {
  return czas - koniecOd > 1;
}

function grajZnowu() {
  if (!moznaZnowu()) return;
  if (tryb === 'swobodny') zacznijMelodie(wybranaPiosenka);
  else nowaGra();
}

function przelaczPauze() {
  if (stan === 'gra') stan = 'pauza';
  else if (stan === 'pauza') stan = 'gra';
}

// Klawisze „-” i „+” zmieniają prędkość melodii
function klawiszWolniej(kod) {
  return kod === 'Minus' || kod === 'NumpadSubtract';
}

function klawiszSzybciej(kod) {
  return kod === 'Equal' || kod === 'NumpadAdd';
}

// Klawisze 1–9 → numer 0–8 (albo -1)
function numerZKlawisza(kod) {
  const m = /^(Digit|Numpad)([1-9])$/.exec(kod);
  return m ? Number(m[2]) - 1 : -1;
}

// Klawisze, które robią coś innego niż granie (zależnie od tego, co jest na ekranie).
// Zwraca true, jeśli klawisz został użyty.
function klawiszSterowania(e) {
  const kod = e.code;
  const zatwierdz = kod === 'Space' || kod === 'Enter';
  const wstecz = kod === 'Escape' || kod === 'Backspace';

  if (kod === 'KeyM') {
    wyciszone = !wyciszone;
    return true;
  }
  if (kod === 'KeyQ' && stan !== 'gra') {
    idzDoMenu();
    return true;
  }

  if (stan === 'start') {
    if (zatwierdz || numerZKlawisza(kod) === 0) nowaGra();
    else if (numerZKlawisza(kod) === 1) pokazListe();
    else return false;
    return true;
  }

  if (stan === 'wybor') {
    const n = PIOSENKI.length;
    const nr = numerZKlawisza(kod);
    if (nr >= 0 && nr < n) zacznijMelodie(nr);
    else if (kod === 'ArrowUp') wybranaPiosenka = (wybranaPiosenka - 1 + n) % n;
    else if (kod === 'ArrowDown') wybranaPiosenka = (wybranaPiosenka + 1) % n;
    else if (kod === 'ArrowLeft' || kod === 'ArrowRight') {
      // skok do drugiej kolumny (o tyle, ile melodii jest w jednej kolumnie)
      const skok = kod === 'ArrowRight' ? wierszeListy() : -wierszeListy();
      const nowa = wybranaPiosenka + skok;
      if (nowa >= 0 && nowa < n) wybranaPiosenka = nowa;
    }
    else if (zatwierdz) zacznijMelodie(wybranaPiosenka);
    else if (wstecz) pokazStart();
    else if (klawiszWolniej(kod)) zmienPredkosc(-1);
    else if (klawiszSzybciej(kod)) zmienPredkosc(1);
    else return false;
    return true;
  }

  if (stan === 'gra' || stan === 'pauza') {
    if (kod === 'Escape' || kod === 'KeyP') przelaczPauze();
    else if (zatwierdz) {
      if (stan === 'pauza') stan = 'gra';
    } else return false;
    return true;
  }

  if (stan === 'wynik' && (klawiszWolniej(kod) || klawiszSzybciej(kod))) {
    zmienPredkosc(klawiszWolniej(kod) ? -1 : 1);
    return true;
  }
  if (stan === 'koniec' || stan === 'wynik') {
    if (zatwierdz) grajZnowu();
    else if (wstecz) {
      if (stan === 'wynik') pokazListe();
      else pokazStart();
    } else return false;
    return true;
  }
  return false;
}

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const sterowanie = ['Space', 'Enter', 'Escape', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code);
  if (sterowanie) e.preventDefault();
  if (sterowanie && e.repeat) return;
  if (klawiszSterowania(e)) return;
  if (e.repeat) return;

  const b = BIALE.findIndex((kl) => kl.kod === e.code);
  if (b >= 0 && b < bialeWGrze) {
    e.preventDefault();
    nacisnijBialy(b);
    return;
  }
  const c = CZARNE.findIndex((kl) => kl.kod === e.code);
  if (c >= 0 && c < czarneWGrze()) {
    e.preventDefault();
    nacisnijCzarny(c);
  }
});

// Klawisz pod palcem / myszką: stukasz w kolumnę albo w sam klawisz
function nacisnijPod(x, y) {
  // Czarny klawisz: kiedy stukasz w sam czarny klawisz
  // albo nad nim, gdy czeka tam czarny kwadracik do trafienia
  const c = czarnyPodPalcem(x);
  if (c >= 0) {
    const naCzarnymKlawiszu = y >= L.kbTop && y < L.kbTop + 6 + L.czarnyH;
    if (naCzarnymKlawiszu || najnizszyDoTrafienia(c, true)) {
      nacisnijCzarny(c);
      return;
    }
  }
  const k = Math.floor((x - L.offX) / L.laneW);
  if (k >= 0 && k < bialeWGrze) nacisnijBialy(k);
}

plotno.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  przygotujDzwiek();
  const x = e.clientX;
  const y = e.clientY;

  if (stan !== 'gra') {
    const przycisk = przyciskPod(x, y);
    if (przycisk) przycisk.akcja();
    else if (y >= L.kbTop) nacisnijPod(x, y);     // na klawiaturze można grać zawsze
    else if (stan === 'pauza') stan = 'gra';
    else if (stan === 'koniec') grajZnowu();
    return;
  }
  if (y < L.hudH) {   // stuknięcie w górny pasek = pauza
    przelaczPauze();
    return;
  }
  nacisnijPod(x, y);
});

// Na liście melodii: najechanie myszką podświetla melodię
plotno.addEventListener('pointermove', (e) => {
  if (stan !== 'wybor') return;
  const przycisk = przyciskPod(e.clientX, e.clientY);
  if (przycisk && przycisk.nr !== undefined) wybranaPiosenka = przycisk.nr;
});

plotno.addEventListener('contextmenu', (e) => e.preventDefault());

// Gdy przełączysz kartę albo okno – gra sama się pauzuje
document.addEventListener('visibilitychange', () => {
  if (document.hidden && stan === 'gra') stan = 'pauza';
});
window.addEventListener('blur', () => {
  if (stan === 'gra') stan = 'pauza';
});

window.addEventListener('resize', dopasujRozmiar);


// =====================================================
//   RYSOWANIE – narzędzia
// =====================================================
function kolorAlfa(hex, alfa) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
}

// Prostokąt z zaokrąglonymi rogami.
// r to liczba albo [lewy górny, prawy górny, prawy dolny, lewy dolny]
function sciezkaZaokraglona(x, y, w, h, r) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  ctx.beginPath();
  ctx.moveTo(x + a, y);
  ctx.lineTo(x + w - b, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + b);
  ctx.lineTo(x + w, y + h - c);
  ctx.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
  ctx.lineTo(x + d, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - d);
  ctx.lineTo(x, y + a);
  ctx.quadraticCurveTo(x, y, x + a, y);
  ctx.closePath();
}

function czcionka(rozmiar, gruba) {
  return `${gruba ? '700 ' : ''}${Math.round(rozmiar)}px "Segoe UI", system-ui, -apple-system, sans-serif`;
}

// Serce: (x, y) to środek górnej krawędzi
function serce(x, y, szer, wys, kolor) {
  const gora = wys * 0.3;
  ctx.beginPath();
  ctx.moveTo(x, y + gora);
  ctx.bezierCurveTo(x, y, x - szer / 2, y, x - szer / 2, y + gora);
  ctx.bezierCurveTo(x - szer / 2, y + (wys + gora) / 2, x, y + (wys + gora) / 2, x, y + wys);
  ctx.bezierCurveTo(x, y + (wys + gora) / 2, x + szer / 2, y + (wys + gora) / 2, x + szer / 2, y + gora);
  ctx.bezierCurveTo(x + szer / 2, y, x, y, x, y + gora);
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function zawijajTekst(tekst, maxSzer) {
  const slowa = tekst.split(' ');
  const linie = [];
  let linia = '';
  for (const s of slowa) {
    const proba = linia ? linia + ' ' + s : s;
    if (linia && ctx.measureText(proba).width > maxSzer) {
      linie.push(linia);
      linia = s;
    } else {
      linia = proba;
    }
  }
  if (linia) linie.push(linia);
  return linie;
}

function migotanie() {
  return 0.45 + 0.55 * Math.abs(Math.sin(czas * 3));
}

function slowoZycia(n) {
  if (n === 1) return 'życie';
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'życia';
  return 'żyć';
}


// =====================================================
//   RYSOWANIE – części gry
// =====================================================
function rysujTlo() {
  const g = ctx.createLinearGradient(0, 0, 0, L.H);
  g.addColorStop(0, '#0b1026');
  g.addColorStop(1, '#1d1245');
  ctx.fillStyle = g;
  ctx.fillRect(-20, -20, L.W + 40, L.H + 40);
}

function rysujKolumny() {
  const { offX, playTop, playH, laneW, kbTop } = L;
  for (let k = 0; k < bialeWGrze; k++) {
    const x = offX + k * laneW;
    ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.045)';
    ctx.fillRect(x, playTop, laneW, playH);

    // Kolorowe światło nad naciśniętym klawiszem
    const sila = 1 - (czas - wcisnieteBiale[k]) / 0.3;
    if (sila > 0) {
      const wys = playH * 0.6;
      const g = ctx.createLinearGradient(0, kbTop, 0, kbTop - wys);
      g.addColorStop(0, kolorAlfa(BIALE[k].kolor, 0.35 * sila));
      g.addColorStop(1, kolorAlfa(BIALE[k].kolor, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x, kbTop - wys, laneW, wys);
    }

  }

  // Światło nad naciśniętym czarnym klawiszem
  for (let c = 0; c < czarneWGrze(); c++) {
    const sila = 1 - (czas - wcisnieteCzarne[c]) / 0.3;
    if (sila <= 0) continue;
    const wys = playH * 0.6;
    const x = offX + (CZARNE[c].po + 1) * laneW - L.czarnyW / 2;
    const g = ctx.createLinearGradient(0, kbTop, 0, kbTop - wys);
    g.addColorStop(0, kolorAlfa(KOLOR_CZARNYCH, 0.35 * sila));
    g.addColorStop(1, kolorAlfa(KOLOR_CZARNYCH, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, kbTop - wys, L.czarnyW, wys);
  }

  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let k = 1; k < bialeWGrze; k++) ctx.fillRect(offX + k * laneW - 0.5, playTop, 1, playH);
}

// Pole trafień nad klawiaturą: dwie kreski (góra i dół) i przerywana linia na środku.
// Kwadracik można trafić, kiedy jego środek jest między kreskami – najlepiej na przerywanej linii.
function rysujPoleTrafien() {
  const { offX, gameW, liniaY, polePol } = L;
  const gora = liniaY - polePol;
  const dol = liniaY + polePol;

  // Jaśniejsze tło pola – najjaśniejsze przy linii
  const g = ctx.createLinearGradient(0, gora, 0, dol);
  g.addColorStop(0, 'rgba(180,160,255,0.05)');
  g.addColorStop(0.5, 'rgba(180,160,255,0.16)');
  g.addColorStop(1, 'rgba(180,160,255,0.05)');
  ctx.fillStyle = g;
  ctx.fillRect(offX, gora, gameW, dol - gora);

  // Górna i dolna kreska
  ctx.save();
  ctx.shadowColor = '#b9a6ff';
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(215,205,255,0.85)';
  ctx.fillRect(offX, gora - 1, gameW, 2);
  ctx.fillRect(offX, dol - 1, gameW, 2);
  ctx.restore();

  // Przerywana linia na środku – tu trafienie jest „Idealnie!”
  ctx.save();
  ctx.setLineDash([12, 9]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,210,63,0.9)';
  ctx.beginPath();
  ctx.moveTo(offX, liniaY);
  ctx.lineTo(offX + gameW, liniaY);
  ctx.stroke();
  ctx.restore();
}

function rysujProstokaty() {
  const { offX, playTop, playH, tileH, gameW, H } = L;

  // W każdej kolumnie zaznaczymy ten prostokąt, który zostanie trafiony po naciśnięciu klawisza
  const doTrafienia = new Set();
  for (let k = 0; k < bialeWGrze; k++) {
    const p = najnizszyDoTrafienia(k);
    if (p) doTrafienia.add(p);
  }
  for (let c = 0; c < czarneWGrze(); c++) {
    const p = najnizszyDoTrafienia(c, true);
    if (p) doTrafienia.add(p);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(offX, playTop, gameW, H - playTop); // nie rysuj na górnym pasku
  ctx.clip();

  // Najpierw białe, potem czarne – żeby czarne były na wierzchu
  const kolejnosc = [...prostokaty.filter((p) => !p.czarny), ...prostokaty.filter((p) => p.czarny)];
  for (const p of kolejnosc) {
    const { x, w, kolor, napis } = wygladProstokata(p);
    const y = yKafla(p) - tileH / 2;
    const r = Math.min(10, w * 0.2, tileH * 0.3);
    ctx.globalAlpha = p.pudlo ? 0.3 : 1;   // przepuszczone kwadraciki są blade

    const g = ctx.createLinearGradient(0, y, 0, y + tileH);
    if (p.czarny) {
      g.addColorStop(0, '#2c2744');
      g.addColorStop(1, '#0f0d18');
    } else {
      g.addColorStop(0, kolorAlfa(kolor, 0.45));
      g.addColorStop(1, kolor);
    }
    ctx.save();
    ctx.shadowColor = kolor;
    ctx.shadowBlur = 14;
    sciezkaZaokraglona(x, y, w, tileH, r);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();

    // Czarne prostokąty mają jasną obwódkę, żeby było je widać na ciemnym tle
    if (p.czarny) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = kolorAlfa(kolor, 0.85);
      sciezkaZaokraglona(x, y, w, tileH, r);
      ctx.stroke();
    }

    // Biała ramka = „ten prostokąt trafisz, jak teraz naciśniesz”
    if (stan === 'gra' && doTrafienia.has(p)) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      sciezkaZaokraglona(x, y, w, tileH, r);
      ctx.stroke();
    }

    // Kreseczki po bokach pokazują środek kwadracika – ten ma trafić na przerywaną linię
    const srodekY = y + tileH / 2;
    ctx.fillStyle = p.czarny ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.85)';
    ctx.fillRect(x + 2, srodekY - 1, Math.min(10, w * 0.14), 2);
    ctx.fillRect(x + w - 2 - Math.min(10, w * 0.14), srodekY - 1, Math.min(10, w * 0.14), 2);

    const fsNuty = ogranicz(Math.min(w * 0.35, tileH * 0.6), 10, 26);
    ctx.font = czcionka(fsNuty, true);
    ctx.fillStyle = p.czarny ? 'rgba(255,255,255,0.85)' : 'rgba(20,10,40,0.6)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(napis, x + w / 2, srodekY + 1);
  }
  ctx.restore();
}

function rysujKlawiature() {
  const { offX, gameW, kbTop, kbH, laneW, W } = L;

  // Obudowa pianina i czerwony filc
  ctx.fillStyle = '#140d26';
  ctx.fillRect(0, kbTop, W, kbH);
  const filc = 6;
  ctx.fillStyle = '#8a1538';
  ctx.fillRect(offX, kbTop, gameW, filc);

  const yK = kbTop + filc;
  const hK = kbH - filc;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Białe klawisze
  for (let k = 0; k < bialeWGrze; k++) {
    const kl = BIALE[k];
    const wcis = czas - wcisnieteBiale[k] < 0.15;
    const x = offX + k * laneW + 1.5;
    const w = laneW - 3;
    const cx = x + w / 2;

    const g = ctx.createLinearGradient(0, yK, 0, yK + hK);
    if (wcis) {
      g.addColorStop(0, kolorAlfa(kl.kolor, 0.6));
      g.addColorStop(1, kl.kolor);
    } else {
      g.addColorStop(0, '#f1ede4');
      g.addColorStop(0.85, '#ffffff');
      g.addColorStop(1, '#d6cfbf');
    }
    sciezkaZaokraglona(x, yK, w, hK - (wcis ? 2 : 5), [0, 0, 8, 8]);
    ctx.fillStyle = g;
    ctx.fill();

    // Kolorowa kropka z nazwą nuty
    const r = ogranicz(laneW * 0.15, 8, 15);
    const yKropki = yK + hK * 0.66;
    ctx.beginPath();
    ctx.arc(cx, yKropki, r, 0, Math.PI * 2);
    ctx.fillStyle = wcis ? '#ffffff' : kl.kolor;
    ctx.fill();
    ctx.font = czcionka(r * 1.1, true);
    ctx.fillStyle = wcis ? kl.kolor : '#1b1530';
    ctx.fillText(kl.nuta, cx, yKropki + 1);

    // Litera z klawiatury komputera
    ctx.font = czcionka(ogranicz(laneW * 0.3, 14, 30), true);
    ctx.fillStyle = wcis ? '#ffffff' : '#2b2840';
    ctx.fillText(kl.klawisz, cx, yK + hK * 0.85);
  }

  // Czarne klawisze
  const bw = L.czarnyW;
  const bh = L.czarnyH;
  const fsCzarne = ogranicz(laneW * 0.17, 10, 16);
  for (let c = 0; c < czarneWGrze(); c++) {
    const kl = CZARNE[c];
    const wcis = czas - wcisnieteCzarne[c] < 0.15;
    const x = offX + (kl.po + 1) * laneW - bw / 2;

    const g = ctx.createLinearGradient(0, yK, 0, yK + bh);
    g.addColorStop(0, wcis ? '#6b6585' : '#2e2b3d');
    g.addColorStop(1, wcis ? '#3d3852' : '#0c0b12');
    sciezkaZaokraglona(x, yK, bw, bh, [0, 0, 5, 5]);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.08)';   // połysk
    ctx.fillRect(x + bw * 0.15, yK, bw * 0.12, bh * 0.85);

    ctx.font = czcionka(fsCzarne, true);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText(kl.klawisz, x + bw / 2, yK + bh - fsCzarne);
  }
}

function rysujEfekty() {
  for (const e of efekty) {
    const f = e.t / e.dlugosc; // od 0 do 1
    ctx.globalAlpha = Math.max(0, 1 - f);
    if (e.typ === 'blysk') {
      const roz = 1 + f * 0.35;
      const w = e.w * roz;
      const h = e.h * roz;
      sciezkaZaokraglona(e.x + e.w / 2 - w / 2, e.y + e.h / 2 - h / 2, w, h, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = e.kolor;
      ctx.stroke();
    } else if (e.typ === 'blad') {
      ctx.fillStyle = 'rgba(255, 40, 70, 0.35)';
      ctx.fillRect(e.x, L.playTop, e.w, L.playH);
    } else if (e.typ === 'pole') {
      // Pole trafień świeci w kolorze oceny
      ctx.fillStyle = kolorAlfa(e.kolor, 0.5);
      ctx.fillRect(e.x, L.liniaY - L.polePol, e.w, 2 * L.polePol);
    } else if (e.typ === 'iskra') {
      ctx.fillStyle = e.kolor;
      ctx.fillRect(e.x - 3, e.y - 3, 6, 6);
    } else if (e.typ === 'napis') {
      ctx.font = czcionka(e.rozmiar || L.fs * 1.3, true);
      ctx.fillStyle = e.kolor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.tekst, e.x, e.y - f * 40);
    }
  }
  ctx.globalAlpha = 1;
}

function rysujNapisPoziomu() {
  if (napisPoziomu <= 0) return;
  const y = L.playTop + L.playH * 0.35;
  ctx.globalAlpha = Math.min(1, napisPoziomu / 0.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Swobodne granie: na początku nazwa melodii
  if (tryb === 'swobodny') {
    ctx.font = czcionka(L.fs * 1.8, true);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(`♪ ${nazwaPiosenki}`, L.W / 2, y);
    ctx.font = czcionka(L.fs * 1.1, true);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Graj w rytmie – trafiaj w przerywaną linię!', L.W / 2, y + L.fs * 2.2);
    const nowe = klawiszeDoPodpowiedzi();
    if (nowe) {
      ctx.font = czcionka(L.fs, true);
      ctx.fillStyle = '#ff7eb6';
      ctx.fillText(nowe, L.W / 2, y + L.fs * 4);
    }
    ctx.globalAlpha = 1;
    return;
  }

  ctx.font = czcionka(L.fs * 2.2, true);
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(`Poziom ${poziom}!`, L.W / 2, y);
  ctx.font = czcionka(L.fs * 1.2, true);
  ctx.fillStyle = '#ffffff';
  const podpis = poziom === USTAWIENIA.poziomCzarnych
    ? `Teraz także czarne klawisze: ${LITERY_CZARNYCH}!`
    : `Szybciej! Prędkość: ${tekstPredkosci()}`;
  ctx.fillText(podpis, L.W / 2, y + L.fs * 2.2);
  if (nazwaPiosenki) {
    ctx.font = czcionka(L.fs, false);
    ctx.fillStyle = '#cfc8ff';
    ctx.fillText(`Nowa melodia: ♪ ${nazwaPiosenki}`, L.W / 2, y + L.fs * 4);
  }
  ctx.globalAlpha = 1;
}

// Napis o dodatkowych klawiszach w tej melodii, np. „Tu grasz też klawiszami: K L Y”
function klawiszeDoPodpowiedzi() {
  const litery = BIALE.slice(BIALE_NA_PUNKTY, bialeWGrze).map((kl) => kl.klawisz);
  for (const n of nutyDoZagrania) {
    if (n.czarny && !litery.includes(CZARNE[n.kolumna].klawisz)) litery.push(CZARNE[n.kolumna].klawisz);
  }
  return litery.length ? `Tu grasz też klawiszami: ${litery.join(' ')}` : '';
}

function rysujPasek() {
  const { W, hudH, offX, gameW, fs } = L;
  const g = ctx.createLinearGradient(0, 0, 0, hudH);
  g.addColorStop(0, '#16143a');
  g.addColorStop(1, '#0e0d28');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, hudH);
  ctx.fillStyle = 'rgba(180,160,255,0.25)';
  ctx.fillRect(0, hudH - 1, W, 1);

  const wMenu = stan === 'start' || stan === 'wybor';
  const wMelodii = tryb === 'swobodny' && !wMenu;
  ctx.textBaseline = 'middle';

  // Po lewej: serca (życia) albo, w swobodnym graniu, ile nut już minęło
  let lewaSzer = 16;
  if (wMelodii) {
    const minelo = Math.min(nutyDoZagrania.length, trafione + licznikOcen.pudlo);
    const tekst = `♪ ${minelo}/${nutyDoZagrania.length}`;
    ctx.textAlign = 'left';
    ctx.font = czcionka(fs * 1.1, true);
    ctx.fillStyle = '#cfc8ff';
    ctx.fillText(tekst, offX + 16, hudH / 2);
    lewaSzer += ctx.measureText(tekst).width;
  } else if (stan !== 'wybor') {
    const s = 24;
    for (let i = 0; i < USTAWIENIA.zycia; i++) {
      const cx = offX + 16 + s / 2 + i * (s + 8);
      serce(cx, hudH / 2 - s / 2 + 1, s, s, i < zycia ? '#ff4d6d' : 'rgba(255,255,255,0.15)');
    }
    lewaSzer += USTAWIENIA.zycia * (s + 8);
  }

  // Punkty i ikona pauzy po prawej
  let prawaSzer = 16;
  if (!wMenu) {
    const prawy = offX + gameW - 16;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(prawy - 12, hudH / 2 - 8, 4, 16);
    ctx.fillRect(prawy - 4, hudH / 2 - 8, 4, 16);
    ctx.textAlign = 'right';
    ctx.font = czcionka(fs * 1.25, true);
    ctx.fillStyle = '#ffd23f';
    const tekstPunktow = `${punkty} pkt`;
    ctx.fillText(tekstPunktow, prawy - 24, hudH / 2);
    prawaSzer = 24 + 16 + ctx.measureText(tekstPunktow).width;
  }

  // Na środku: piosenka i poziom
  const miejsce = gameW - 2 * Math.max(lewaSzer, prawaSzer) - 12;
  ctx.textAlign = 'center';
  if (miejsce > 40) {
    let glowny = nazwaPiosenki ? '♪ ' + nazwaPiosenki : '';
    if (stan === 'start') glowny = 'Spadające nuty';
    if (stan === 'wybor') glowny = 'Swobodne granie';
    if (glowny) {
      let rozmiar = fs * 0.95;
      ctx.font = czcionka(rozmiar, true);
      const szer = ctx.measureText(glowny).width;
      if (szer > miejsce) rozmiar = Math.max(9, (rozmiar * miejsce) / szer);
      ctx.font = czcionka(rozmiar, true);
      ctx.fillStyle = '#e4ddff';
      ctx.fillText(glowny, W / 2, hudH * 0.36);
    }
    let drugi;
    if (wMenu) drugi = 'wybierz, jak chcesz grać';
    else if (wMelodii) drugi = `tempo ${Math.round(tempoGry(PIOSENKI[wybranaPiosenka]))} · prędkość ${predkoscMelodii}%`;
    else drugi = `Poziom ${poziom} · prędkość ${tekstPredkosci()}`;
    if (!wMenu && seria >= 3) drugi += ` · seria ${seria}`;
    if (wyciszone) drugi += ' · dźwięk wył. (M)';
    const rozmiar2 = fs * 0.75;
    ctx.font = czcionka(rozmiar2, false);
    const szer2 = ctx.measureText(drugi).width;
    if (szer2 > miejsce) ctx.font = czcionka(Math.max(8, (rozmiar2 * miejsce) / szer2), false);
    ctx.fillStyle = '#9b93cf';
    ctx.fillText(drugi, W / 2, hudH * 0.7);
  }
}

// Przycisk w kształcie pigułki – zapamiętujemy, gdzie jest, żeby dało się go kliknąć
function rysujPrzycisk(w, bx, by, bw, bh) {
  sciezkaZaokraglona(bx, by, bw, bh, bh / 2);
  ctx.fillStyle = w.wybrany ? 'rgba(255,210,63,0.2)' : 'rgba(180,160,255,0.15)';
  ctx.fill();
  ctx.lineWidth = w.wybrany ? 2.5 : 1.5;
  ctx.strokeStyle = w.wybrany ? '#ffd23f' : 'rgba(180,160,255,0.55)';
  ctx.stroke();
  przyciski.push({ x: bx, y: by, w: bw, h: bh, akcja: w.akcja, nr: w.nr });
}

// Wysokość wiersza z przyciskiem – nie może być za mała, żeby dało się trafić palcem
function wysokoscPrzycisku(el) {
  return Math.max(el.rozmiar * (el.ciasny ? 2.15 : 2.6), 38);
}

// Okienko na środku (start, pauza, koniec gry).
// Element { siatka: [przyciski], kolumny } układa przyciski w kolumnach (np. lista melodii).
function rysujOkienko(elementy, najwiekszaSzer = 520) {
  ctx.fillStyle = 'rgba(5, 6, 18, 0.72)';
  ctx.fillRect(0, 0, L.W, L.kbTop);   // klawiatura zostaje odsłonięta – można na niej grać!

  // zwykłe okienko mieści się nad pianinem, szersze (lista melodii) może zająć cały ekran
  const szer = Math.min((najwiekszaSzer > 520 ? L.W : L.gameW) - 32, najwiekszaSzer);
  const wewn = szer - 48;
  const wiersze = [];
  let wys = 0;
  for (const el of elementy) {
    if (el.odstep) {
      wiersze.push(el);
      wys += el.odstep;
      continue;
    }
    if (el.siatka) {
      const ileWierszy = Math.ceil(el.siatka.length / el.kolumny);
      const wysWiersza = wysokoscPrzycisku(el.siatka[0]);
      wiersze.push({ ...el, ileWierszy, wysWiersza, h: ileWierszy * wysWiersza });
      wys += ileWierszy * wysWiersza;
      continue;
    }
    ctx.font = czcionka(el.rozmiar, el.gruba);
    for (const linia of zawijajTekst(el.tekst, wewn)) {
      const h = el.przycisk ? wysokoscPrzycisku(el) : el.rozmiar * 1.35;
      wiersze.push({ ...el, tekst: linia, h });
      wys += h;
    }
  }

  const panelH = wys + 48;
  const x = (L.W - szer) / 2;
  const y = Math.max(L.hudH + 8, L.playTop + (L.playH - panelH) / 2);

  ctx.save();
  ctx.shadowColor = 'rgba(140, 100, 255, 0.45)';
  ctx.shadowBlur = 30;
  sciezkaZaokraglona(x, y, szer, panelH, 18);
  ctx.fillStyle = 'rgba(24, 21, 56, 0.97)';
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(180, 160, 255, 0.35)';
  sciezkaZaokraglona(x, y, szer, panelH, 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let yy = y + 24;
  for (const w of wiersze) {
    if (w.odstep) {
      yy += w.odstep;
      continue;
    }
    if (w.siatka) {
      // Przyciski w kolumnach: najpierw w dół pierwszej kolumny, potem następnej
      const szerSiatki = Math.min(wewn, w.najwiekszaSzer || wewn);
      const szerKolumny = szerSiatki / w.kolumny;
      w.siatka.forEach((b, i) => {
        const kol = Math.floor(i / w.ileWierszy);
        const wiersz = i % w.ileWierszy;
        const bw = szerKolumny - (w.kolumny > 1 ? 10 : 0);
        const bh = Math.max(b.rozmiar * 1.75, 32);
        const bx = x + 24 + (wewn - szerSiatki) / 2 + kol * szerKolumny + (szerKolumny - bw) / 2;
        const by = yy + wiersz * w.wysWiersza + (w.wysWiersza - bh) / 2;
        rysujPrzycisk(b, bx, by, bw, bh);
        // Za długi napis robimy trochę mniejszy, żeby zmieścił się w przycisku
        let rozmiar = b.rozmiar;
        ctx.font = czcionka(rozmiar, b.gruba);
        const szerTekstu = ctx.measureText(b.tekst).width;
        if (szerTekstu > bw - 16) rozmiar = Math.max(9, (rozmiar * (bw - 16)) / szerTekstu);
        ctx.font = czcionka(rozmiar, b.gruba);
        ctx.fillStyle = b.kolor || '#e8e6ff';
        ctx.fillText(b.tekst, bx + bw / 2, by + bh / 2);
      });
      yy += w.h;
      continue;
    }
    ctx.font = czcionka(w.rozmiar, w.gruba);
    ctx.globalAlpha = w.alfa ?? 1;
    if (w.przycisk) {
      const bw = w.szeroki ? wewn : ctx.measureText(w.tekst).width + w.rozmiar * 2;
      const bh = Math.max(w.rozmiar * (w.ciasny ? 1.75 : 2), 32);
      rysujPrzycisk(w, L.W / 2 - bw / 2, yy + (w.h - bh) / 2, bw, bh);
    }
    ctx.fillStyle = w.kolor || '#e8e6ff';
    ctx.fillText(w.tekst, L.W / 2, yy + w.h / 2);
    yy += w.h;
  }
  ctx.globalAlpha = 1;
}

function rysujEkranStartowy() {
  const fs = L.fs;
  const n = USTAWIENIA.zycia;
  rysujOkienko([
    { tekst: 'Spadające nuty', rozmiar: fs * 2.1, gruba: true, kolor: '#ffd23f' },
    { odstep: fs * 0.5 },
    { tekst: 'Kwadraciki spadają na klawisze pianina.', rozmiar: fs },
    { tekst: 'Naciśnij klawisz, kiedy kwadracik jest w polu – najlepiej na przerywanej linii!', rozmiar: fs },
    { odstep: fs * 0.4 },
    { tekst: 'Klawisze: A S D F G H J', rozmiar: fs * 1.1, gruba: true, kolor: '#4cc9f0' },
    { tekst: 'albo klikaj myszką / stukaj palcem w kolumny', rozmiar: fs * 0.85, kolor: '#a9a3d9' },
    { odstep: fs * 0.8 },
    { przycisk: true, akcja: nowaGra, tekst: '1 · Gra na punkty (SPACJA)', rozmiar: fs * 1.05, gruba: true, kolor: '#ffd23f' },
    { tekst: `${n} ${slowoZycia(n)} · coraz szybciej · od poziomu ${USTAWIENIA.poziomCzarnych} także ${LITERY_CZARNYCH}`, rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    ...(rekord > 0 ? [{ tekst: `Twój rekord: ${rekord} pkt`, rozmiar: fs * 0.85, gruba: true, kolor: '#3ddc97' }] : []),
    { odstep: fs * 0.5 },
    { przycisk: true, akcja: pokazListe, tekst: '2 · Swobodne granie', rozmiar: fs * 1.05, gruba: true, kolor: '#4cc9f0' },
    { tekst: 'wybierz melodię (są też kolędy!) i graj ją w jej rytmie – wolniej albo szybciej', rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    { odstep: fs * 0.6 },
    elementMenu(fs),
  ]);
}

// Lista melodii do swobodnego grania
// Przyciski „wolniej / szybciej” (na liście melodii i po zagraniu)
function elementyPredkosci(fs) {
  return [
    { tekst: `Prędkość: ${tekstPredkosciMelodii()}`, rozmiar: fs * 0.95, gruba: true, kolor: '#3ddc97' },
    {
      siatka: [
        { ciasny: true, akcja: () => zmienPredkosc(-1), tekst: '🐢 Wolniej (−)', rozmiar: fs * 0.85, gruba: true, kolor: '#e4ddff' },
        { ciasny: true, akcja: () => zmienPredkosc(1), tekst: 'Szybciej (+) 🐇', rozmiar: fs * 0.85, gruba: true, kolor: '#e4ddff' },
      ],
      kolumny: 2, najwiekszaSzer: 380,
    },
  ];
}

function rysujListe() {
  const fs = L.fs;
  const kolumny = kolumnyListy();
  const waskie = (Math.min(L.W - 32, SZEROKOSC_LISTY) - 48) / kolumny < 260;   // mało miejsca → krótsze nazwy
  const melodie = PIOSENKI.map((piosenka, nr) => {
    const najlepszy = najlepszeWyniki[piosenka.nazwa];
    // na liście tylko zdobyte gwiazdki (puste ☆ w małym napisie wyglądają prawie jak pełne)
    const gw = najlepszy ? '  ' + '★'.repeat(gwiazdki(najlepszy)) : '';
    return {
      ciasny: true, nr, wybrany: nr === wybranaPiosenka,
      akcja: () => zacznijMelodie(nr),
      tekst: `${nr + 1}. ${piosenka.swieta ? '🎄 ' : ''}${(waskie && piosenka.krotko) || piosenka.nazwa}${gw}`,
      rozmiar: fs * 0.92, gruba: true, kolor: nr === wybranaPiosenka ? '#ffd23f' : '#e4ddff',
    };
  });
  rysujOkienko([
    { tekst: 'Wybierz melodię', rozmiar: fs * 1.7, gruba: true, kolor: '#4cc9f0' },
    { tekst: 'kliknij albo strzałki + SPACJA (pierwsze 9: klawisze 1–9)', rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    { odstep: fs * 0.5 },
    { siatka: melodie, kolumny },
    { odstep: fs * 0.5 },
    ...elementyPredkosci(fs),
    { odstep: fs * 0.3 },
    { przycisk: true, akcja: pokazStart, tekst: '← Wróć (Esc)', rozmiar: fs * 0.85, gruba: true, kolor: '#e4ddff' },
  ], SZEROKOSC_LISTY);
}

// Lista melodii jest szersza od innych okienek – na dużym ekranie mieści trzy kolumny
const SZEROKOSC_LISTY = 920;

function kolumnyListy() {
  const wewn = Math.min(L.W - 32, SZEROKOSC_LISTY) - 48;
  return wewn >= 660 ? 3 : 2;
}

function wierszeListy() {
  return Math.ceil(PIOSENKI.length / kolumnyListy());
}

function rysujPauze() {
  const fs = L.fs;
  const wroc = tryb === 'swobodny'
    ? { przycisk: true, akcja: pokazListe, tekst: '♪ Inna melodia', rozmiar: fs * 0.9, gruba: true, kolor: '#4cc9f0' }
    : { przycisk: true, akcja: pokazStart, tekst: 'Zmień tryb gry', rozmiar: fs * 0.9, gruba: true, kolor: '#4cc9f0' };
  rysujOkienko([
    { tekst: 'Pauza', rozmiar: fs * 2.1, gruba: true, kolor: '#4cc9f0' },
    { odstep: fs * 0.6 },
    { tekst: 'Kliknij albo naciśnij SPACJĘ, żeby grać dalej', rozmiar: fs, gruba: true, kolor: '#ffffff', alfa: migotanie() },
    { odstep: fs * 0.4 },
    { tekst: 'M – wycisz / włącz dźwięk', rozmiar: fs * 0.85, kolor: '#a9a3d9' },
    { odstep: fs * 0.4 },
    wroc,
    elementMenu(fs),
  ]);
}

// Ile razy jaka ocena – np. „Idealnie: 12 · Dobrze: 5 · OK: 2 · Pudła: 1”
function tekstOcen() {
  return `Idealnie: ${licznikOcen.idealnie} · Dobrze: ${licznikOcen.dobrze} · OK: ${licznikOcen.ok} · Pudła: ${licznikOcen.pudlo}`;
}

function rysujKoniec() {
  const fs = L.fs;
  const mozna = moznaZnowu();
  rysujOkienko([
    { tekst: 'Koniec gry!', rozmiar: fs * 2.1, gruba: true, kolor: '#ff5a5f' },
    { odstep: fs * 0.5 },
    { tekst: `Punkty: ${punkty}`, rozmiar: fs * 1.7, gruba: true, kolor: '#ffd23f' },
    nowyRekord
      ? { tekst: 'Nowy rekord!', rozmiar: fs * 1.2, gruba: true, kolor: '#3ddc97' }
      : { tekst: `Rekord: ${rekord} pkt`, rozmiar: fs, kolor: '#a9a3d9' },
    { tekst: `Poziom: ${poziom} · najdłuższa seria: ${najdluzszaSeria}`, rozmiar: fs, kolor: '#a9a3d9' },
    { tekst: tekstOcen(), rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    { odstep: fs * 0.9 },
    mozna
      ? { tekst: 'Kliknij albo naciśnij SPACJĘ, żeby zagrać znowu', rozmiar: fs * 1.05, gruba: true, kolor: '#ffffff', alfa: migotanie() }
      : { odstep: fs * 1.4 },
    { odstep: fs * 0.4 },
    { przycisk: true, akcja: pokazStart, tekst: 'Zmień tryb gry (Esc)', rozmiar: fs * 0.9, gruba: true, kolor: '#4cc9f0' },
    elementMenu(fs),
  ]);
}

// Wynik po zagraniu melodii w swobodnym graniu
function rysujWynik() {
  const fs = L.fs;
  const procent = procentMelodii();
  const ileGwiazdek = gwiazdki(procent);
  const tytul = ['Spróbuj jeszcze raz!', 'Nieźle!', 'Super!', 'Mistrz pianina!'][ileGwiazdek];
  const najlepszy = najlepszeWyniki[PIOSENKI[wybranaPiosenka].nazwa] || 0;
  rysujOkienko([
    { tekst: tytul, rozmiar: fs * 2, gruba: true, kolor: '#ffd23f' },
    { tekst: `♪ ${nazwaPiosenki}`, rozmiar: fs, kolor: '#cfc8ff' },
    { odstep: fs * 0.3 },
    { tekst: tekstGwiazdek(ileGwiazdek), rozmiar: fs * 2.4, gruba: true, kolor: '#ffd23f' },
    { tekst: `Wynik: ${procent}% (${punkty} pkt)`, rozmiar: fs * 1.3, gruba: true, kolor: '#ffffff' },
    nowyRekord
      ? { tekst: 'Twój najlepszy wynik w tej melodii!', rozmiar: fs, gruba: true, kolor: '#3ddc97' }
      : { tekst: `Najlepszy: ${najlepszy}%`, rozmiar: fs * 0.9, kolor: '#a9a3d9' },
    { odstep: fs * 0.3 },
    { tekst: tekstOcen(), rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    { tekst: `Najdłuższa seria: ${najdluzszaSeria}`, rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    { odstep: fs * 0.4 },
    ...elementyPredkosci(fs),
    { odstep: fs * 0.6 },
    { przycisk: true, akcja: grajZnowu, tekst: '▶ Jeszcze raz (SPACJA)', rozmiar: fs, gruba: true, kolor: '#ffd23f' },
    { przycisk: true, akcja: pokazListe, tekst: '♪ Inna melodia (Esc)', rozmiar: fs * 0.9, gruba: true, kolor: '#4cc9f0' },
    elementMenu(fs),
  ]);
}

function rysuj() {
  przyciski = [];   // przyciski istnieją tylko wtedy, gdy narysuje je okienko
  ctx.save();
  if (trzesienie > 0) {
    const m = (trzesienie / 0.3) * 6;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  rysujTlo();
  rysujKolumny();
  rysujPoleTrafien();
  rysujProstokaty();
  rysujKlawiature();
  rysujEfekty();
  rysujNapisPoziomu();
  ctx.restore();

  rysujPasek();
  if (stan === 'start') rysujEkranStartowy();
  else if (stan === 'wybor') rysujListe();
  else if (stan === 'pauza') rysujPauze();
  else if (stan === 'koniec') rysujKoniec();
  else if (stan === 'wynik') rysujWynik();
}


// =====================================================
//   GŁÓWNA PĘTLA – działa około 60 razy na sekundę
// =====================================================
let poprzedniaKlatka = performance.now();

function petla(teraz) {
  const dt = Math.min((teraz - poprzedniaKlatka) / 1000, 0.05);
  poprzedniaKlatka = teraz;
  czas += dt;

  if (stan === 'gra') aktualizujGre(dt);
  if (stan !== 'pauza') aktualizujEfekty(dt);
  rysuj();

  requestAnimationFrame(petla);
}

dopasujRozmiar();
requestAnimationFrame(petla);
