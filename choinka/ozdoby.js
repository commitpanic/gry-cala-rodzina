'use strict';

// =====================================================
//   CHOINKA HELENKI – z czego robimy bombki i co wieszamy
//   Chcesz nowy kolor albo łańcuch? Dopisz go tutaj!
// =====================================================

// ---------- KSZTAŁTY BOMBEK ----------
// Środek bombki to punkt (0, 0), a bombka ma około 200 na 200.
// gora = na jakiej wysokości jest złoty kapturek
function sciezkaGwiazdy(r1, r2, zaokraglenie) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? r2 : r1;
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const miedzy = (a, b, t) => `${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t}`;
  let d = '';
  p.forEach((q, i) => {
    const przed = p[(i + 9) % 10];
    const po = p[(i + 1) % 10];
    d += `${i ? 'L' : 'M'}${miedzy(q, przed, zaokraglenie)} Q${q[0]} ${q[1]} ${miedzy(q, po, zaokraglenie)} `;
  });
  return d + 'Z';
}

const KSZTALTY = {
  kula: { gora: -100, d: 'M0 -100 A100 100 0 0 1 0 100 A100 100 0 0 1 0 -100 Z' },
  serce: { gora: -74, d: 'M0 -62 C18 -106 106 -106 106 -28 C106 34 40 74 0 112 C-40 74 -106 34 -106 -28 C-106 -106 -18 -106 0 -62 Z' },
  gwiazda: { gora: -102, d: sciezkaGwiazdy(122, 66, 0.3) },
  lezka: { gora: -110, d: 'M0 -120 C16 -70 88 -40 88 32 A88 88 0 0 1 -88 32 C-88 -40 -16 -70 0 -120 Z' },
  dzwonek: { gora: -100, serce: true, d: 'M0 -100 C50 -100 58 -50 62 -5 C66 40 84 52 96 70 Q102 88 84 88 H-84 Q-102 88 -96 70 C-84 52 -66 40 -62 -5 C-58 -50 -50 -100 0 -100 Z' },
  sopel: { gora: -100, d: 'M0 -100 C52 -100 70 -62 62 -22 C52 30 20 84 0 128 C-20 84 -52 30 -62 -22 C-70 -62 -52 -100 0 -100 Z' },
};
for (const k of Object.values(KSZTALTY)) k.sciezka = new Path2D(k.d);

// ---------- KOLORY FARB I BROKATU ----------
const KOLORY = ['#e5263f', '#ff7fb2', '#9a55e8', '#2f7de0', '#3fcbdc', '#2fae5b', '#ffc933', '#ff8a2b', '#ffffff', '#b9c3d6', '#2a2036'];

// ---------- NARZĘDZIA W PRACOWNI ----------
const NARZEDZIA = {
  wiadro: { mow: 'Wybierz kolor i polej całą bombkę!' },
  pedzel: { mow: 'Maluj palcem po bombce!', grubosc: 22 },
  cienki: { mow: 'Cienki pędzelek jest do małych rysunków!', grubosc: 7 },
  brokat: { mow: 'Posyp bombkę brokatem!' },
  naklejki: { mow: 'Przeciągnij naklejkę na bombkę!' },
};

// Naklejki. Dwie ostatnie to paski dookoła całej bombki.
const NAKLEJKI = ['gwiazdka', 'serce', 'sniezynka', 'choinka', 'balwanek', 'kotek', 'kwiatek', 'ksiezyc', 'zygzak', 'kropki'];

// ---------- OZDOBY NA CHOINKĘ ----------
const SWIATELKA = {
  kolorowe: { kolory: ['#ff4d5e', '#ffd04a', '#4fdc7d', '#4aa8ff', '#ff7fd0'] },
  zlote: { kolory: ['#ffd67a'] },
  gwiazdki: { kolory: ['#fff0b0', '#ffb84a'], gwiazdki: true },
  rozowe: { kolory: ['#ff7fb2', '#c98aff'] },
  mrozne: { kolory: ['#8fd8ff', '#ffffff'] },
};

const LANCUCHY = {
  zloty: { rodzaj: 'puchaty', kolory: ['#b87a12', '#ffd257'] },
  czerwony: { rodzaj: 'puchaty', kolory: ['#96142c', '#ff4b62'] },
  srebrny: { rodzaj: 'puchaty', kolory: ['#7f8ba3', '#f2f6ff'] },
  papierowy: { rodzaj: 'kolka', kolory: ['#ff5d73', '#ffc933', '#4fc3f7', '#8fdc5a', '#c98aff'] },
  koraliki: { rodzaj: 'koraliki', kolory: ['#fff4e2', '#ff9cc4'] },
};

const CZUBKI = ['gwiazda', 'rozowa', 'sniezynka', 'aniolek', 'kokarda'];
const OZDOBY = ['laska', 'piernik', 'skarpeta', 'cukierek', 'kokarda', 'dzwoneczek', 'sniezynka'];

// Zakładki obok choinki
const ZAKLADKI = {
  bombki: { mow: 'Powieś swoje bombki!' },
  swiatelka: { mow: 'Załóż światełka!' },
  lancuchy: { mow: 'Załóż łańcuch!' },
  czubek: { mow: 'Co damy na czubek?' },
  ozdoby: { mow: 'Powieś, co chcesz!' },
};

// ---------- MELODIA POKAZU: „Cicha noc” ----------
// [nuta, ile trwa]
const MELODIA = [
  ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3], ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['D5', 2], ['D5', 1], ['B4', 3], ['C5', 2], ['C5', 1], ['G4', 3],
  ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1], ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1], ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['D5', 2], ['D5', 1], ['F5', 1.5], ['D5', 0.5], ['B4', 1], ['C5', 3], ['E5', 3],
  ['C5', 1.5], ['G4', 0.5], ['E4', 1], ['G4', 1.5], ['F4', 0.5], ['D4', 1], ['C4', 6],
];
const NUTY = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698 };
