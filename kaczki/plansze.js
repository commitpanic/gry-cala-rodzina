'use strict';

// =====================================================
//   KWA! KWA! PUDŁO! – plansze, czyli gdzie latają kaczki
//   Każdy etap to następna plansza z listy PLANSZE.
// =====================================================

const WYSOKOSC_LAKI = 66;       // ile kroków od dołu ekranu zaczyna się ziemia

// ---------- KLOCKI DO BUDOWANIA KRAJOBRAZU ----------
// Każdy klocek dostaje pędzel „p”, miejsce „x” i wysokość ziemi „G”.

// Stawia coś co kawałek, za każdym razem trochę inaczej
function rozstaw(szer, co, ziarno, zrob) {
  for (let i = 0; i * co < szer + co; i++) zrob((i + 0.15 + przypadek(i + ziarno) * 0.7) * co, 0.8 + przypadek(i + ziarno + 50) * 0.45, i);
}

// Pasmo gór: „ostre” ma skalne ściany, zwykłe to łagodne wzgórza
function pasmo(p, szer, G, o) {
  const s = p.s;
  const grzbiet = (x) => {
    let h = fala(x / o.dlugosc, o.ziarno) * 0.7 + fala(x / (o.dlugosc * 0.37), o.ziarno + 3) * 0.22 + fala(x / (o.dlugosc * 0.13), o.ziarno + 5) * 0.08;
    if (o.ostre) h = 1 - Math.abs(h * 2 - 1) * 1.2 + (fala(x / 5, o.ziarno + 8) - 0.5) * 0.09;
    return o.baza + Math.max(0, h) * o.wysokosc;
  };
  const doX = Math.ceil(szer * s);
  const gora = [];
  for (let x = -120; x <= doX + 120; x++) gora.push(grzbiet(x / s));
  const h = (x) => gora[Math.max(0, Math.min(gora.length - 1, Math.round(x) + 120))];
  p.wypelnij(0, (G - o.baza - o.wysokosc - 8) * s, doX, (G + 6) * s, (px, py) => {
    const d = h(px) - (G - py / s);
    if (d < 0) return null;
    if (o.ostre) {
      const q = px - d * s * 0.45;
      const stok = (h(q - 5) - h(q + 5)) * 0.14;
      return Math.max(0, Math.min(0.99, 0.42 + stok - d / 260));
    }
    return Math.max(0, 0.85 - d / 34 + (fala(px / s / 6 + d / 3, o.ziarno + 9) - 0.5) * 0.35);
  }, o.kolory);
  // śnieżne czapy
  if (o.snieg) {
    p.wypelnij(0, (G - o.baza - o.wysokosc - 8) * s, doX, G * s, (px, py) => {
      const d = h(px) - (G - py / s);
      const granica = (h(px) - o.baza - o.wysokosc * 0.42) * 0.62 + (fala(px / s / 4, 77) - 0.5) * 13;
      if (d < 0 || d > granica) return null;
      const q = px - d * s * 0.45;
      return Math.max(0, Math.min(1, 0.55 + (h(q - 5) - h(q + 5)) * 0.2));
    }, o.snieg);
  }
  return (x) => G - h(x * s);
}

// Kępki lasu na wzgórzach
function lasek(p, szer, wys, ziarno, kolory) {
  rozstaw(szer, 7, ziarno, (x, r, i) => {
    if (fala(x / 60, ziarno) > 0.52) p.kolo(x, wys(x) - 1 + przypadek(i) * 2, 5 * r, 5.5 * r, kolory);
  });
}

function drzewo(p, x, G, r, pien, liscie) {
  const k = odcienie(pien, 0.45, 0.2);
  p.wielokat([[x - 5 * r, G + 10], [x - 3.6 * r, G - 58 * r], [x + 3.6 * r, G - 58 * r], [x + 5 * r, G + 10]], k[1]);
  p.wielokat([[x - 5 * r, G + 10], [x - 3.6 * r, G - 58 * r], [x - 1.4 * r, G - 58 * r], [x - 2 * r, G + 10]], k[0]);
  p.wielokat([[x - 5 * r, G + 4], [x - 11 * r, G + 11], [x + 11 * r, G + 11], [x + 5 * r, G + 4]], k[0]);
  p.linia(x, G - 44 * r, x - 15 * r, G - 62 * r, 2.6 * r, k[0]);
  p.linia(x, G - 48 * r, x + 16 * r, G - 66 * r, 2.6 * r, k[1]);
  for (let i = 0; i < 12; i++) p.prost(x - 3 * r + przypadek(i + x) * 6 * r, G - 50 * r + i * 4.6 * r, 0.7, 3, i % 2 ? k[2] : k[0]);
  // korona: dużo małych kępek, od dołu i tyłu do góry i przodu
  const kepki = [];
  for (let i = 0; i < 46; i++) {
    const kat = i * 2.4;
    const d = Math.sqrt(i / 46);
    kepki.push([x + Math.cos(kat) * d * 30 * r, G - 78 * r + Math.sin(kat) * d * 23 * r, (7 + przypadek(i + x) * 5) * r]);
  }
  kepki.sort((a, b) => b[1] - a[1]);
  for (const [a, b, q] of kepki) p.kolo(a, b, q, q * 0.85, liscie);
  for (let i = 0; i < 60; i++) {
    const kat = przypadek(i + x) * 6.3;
    const d = Math.sqrt(przypadek(i + x + 9));
    p.prost(x + Math.cos(kat) * d * 32 * r, G - 80 * r + Math.sin(kat) * d * 24 * r, 1.4, 1, liscie[i % 3 ? liscie.length - 1 : 0]);
  }
}

function swierk(p, x, G, r, kolory, snieg) {
  p.slupek(x - 2.4 * r, G - 14 * r, 4.8 * r, 14 * r + 9, ['#33211e', '#6b4630']);
  for (let i = 0; i < 6; i++) {
    const y = G - (10 + i * 14) * r;
    const w = (25 - i * 3.6) * r;
    const zabki = [[x, y - 26 * r]];
    for (let j = 0; j <= 8; j++) zabki.push([x + w - (j * w) / 4, y + (j % 2 ? -4 : 2) * r + (1 - Math.abs(j - 4) / 4) * 4 * r]);
    p.wielokat(zabki, kolory);
    p.wielokat([[x, y - 25 * r], [x - w, y + 2 * r], [x - w * 0.35, y + 3 * r]], kolory[0]);
    if (snieg) {
      p.wielokat([[x, y - 26 * r], [x + w * 0.62, y - 8 * r], [x + w * 0.3, y - 11 * r], [x, y - 7 * r], [x - w * 0.3, y - 12 * r], [x - w * 0.55, y - 9 * r]], snieg);
    }
  }
}

function krzak(p, x, G, r, liscie, kropki) {
  for (let i = 0; i < 16; i++) p.kolo(x + (przypadek(i + x) - 0.5) * 40 * r, G + 4 - przypadek(i + x + 5) * 20 * r * (1 - Math.abs(przypadek(i + x) - 0.5)), 8 * r, 7 * r, liscie);
  if (kropki) for (let i = 0; i < 9; i++) p.kolo(x + (przypadek(i + x + 70) - 0.5) * 38 * r, G - przypadek(i + x + 80) * 15 * r, 1.3, 1.3, kropki);
}

function palma(p, x, G, r) {
  let [a, b] = [x, G + 10];
  for (let i = 0; i < 26; i++) {
    a = x + Math.pow(i / 25, 2) * 22 * r;
    b = G + 10 - i * 3.4 * r;
    p.kolo(a, b, (4.2 - i * 0.07) * r, 2.4 * r, i % 2 ? ['#6b4426', '#a87444'] : ['#8a5a34', '#c99560']);
  }
  const zielen = ['#1c6a4a', '#2f9a58', '#7ed070'];
  for (const [kat, dl] of [[-2.9, 34], [-2.35, 32], [-1.75, 26], [-1.2, 28], [-0.6, 33], [-0.05, 35], [0.45, 26], [2.75, 27]]) {
    for (let i = 0; i < 40; i++) {
      const t = i / 39;
      const px = a + Math.cos(kat) * dl * t * r;
      const py = b + Math.sin(kat) * dl * t * r + t * t * 19 * r;
      const w = Math.sin(Math.min(1, t * 1.2 + 0.12) * Math.PI) * 5.5 * r + 1;
      p.wielokat([[px - 1.6 * r, py], [px + 1.6 * r, py], [px + (Math.cos(kat) > 0 ? 2 : -2) * r, py + w]], zielen[i % 5 === 0 ? 0 : 1 + (i % 2)]);
      p.prost(px - 1, py - 0.8, 2, 1.2, zielen[2]);
    }
  }
  for (const [dx, dy] of [[-3, 3], [3, 4], [0, 6]]) p.kolo(a + dx * r, b + dy * r, 3 * r, 3 * r, ['#4a2d20', '#7a4c2b', '#a87444']);
}

function plotek(p, x, G, ile, kolor) {
  const k = odcienie(kolor, 0.3, 0.3);
  p.prost(x - 3, G - 9, ile * 11, 2.4, k);
  p.prost(x - 3, G - 2, ile * 11, 2.4, k);
  for (let i = 0; i < ile; i++) {
    p.slupek(x + i * 11, G - 14, 4, 22, k);
    p.wielokat([[x + i * 11, G - 14], [x + i * 11 + 4, G - 14], [x + i * 11 + 2, G - 17]], k[2]);
  }
}

function stodola(p, x, G) {
  p.wielokat([[x - 28, G + 8], [x - 28, G - 26], [x, G - 46], [x + 28, G - 26], [x + 28, G + 8]], ['#8f1f2c', '#b8322f', '#d1493c']);
  for (let i = -24; i < 28; i += 5) p.prost(x + i, G - 26, 0.7, 34, '#8f1f2c');
  p.linia(x - 32, G - 23, x, G - 47, 3, '#5a3a44');
  p.linia(x, G - 47, x + 32, G - 23, 3, '#7a525c');
  p.prost(x - 11, G - 18, 22, 26, '#6b1824');
  p.linia(x - 11, G - 18, x + 11, G + 8, 1.6, '#f4e8dc');
  p.linia(x + 11, G - 18, x - 11, G + 8, 1.6, '#f4e8dc');
  for (const [a, b, w, h] of [[-12, -19, 24, 1.8], [-12, -19, 1.8, 27], [10.4, -19, 1.8, 27]]) p.prost(x + a, G + b, w, h, '#f4e8dc');
  p.prost(x - 5, G - 35, 10, 8, '#f4e8dc');
  p.prost(x - 3.6, G - 33.6, 7.2, 5.4, '#3a2030');
}

function belaSiana(p, x, G, r) {
  p.kolo(x, G - 3 * r, 13 * r, 12 * r, ['#a8741a', '#dba53a', '#ffdc7a']);
  for (let i = 1; i < 5; i++) for (let j = 0; j < 24; j++) p.prost(x + Math.cos(j / 3.8) * i * 2.6 * r, G - 3 * r + Math.sin(j / 3.8) * i * 2.4 * r, 1, 1, j % 3 ? '#b8841f' : '#fff0b0');
}

function domek(p, x, G) {
  p.prost(x - 22, G - 22, 44, 30, ['#5a3622', '#8a5a34']);
  for (let y = 0; y < 5; y++) p.prost(x - 22, G - 20 + y * 6, 44, 1, '#432818');
  p.prost(x + 10, G - 52, 7, 18, ['#6d6580', '#9a93ad']);
  p.wielokat([[x - 30, G - 19], [x, G - 47], [x + 30, G - 19], [x + 26, G - 16], [x - 26, G - 16]], ['#b4cbe6', '#ffffff']);
  for (const a of [-16, 6]) {
    p.prost(x + a, G - 13, 10, 9, '#432818');
    p.prost(x + a + 1, G - 12, 8, 7, ['#ff9d2e', '#ffe27a']);
    p.prost(x + a + 4.6, G - 12, 0.9, 7, '#432818');
  }
  p.slupek(x - 4, G - 8, 8, 16, ['#6b1824', '#b8322f']);
}

function piramida(p, x, G, r) {
  p.wielokat([[x, G - 74 * r], [x - 70 * r, G + 4], [x + 18 * r, G + 4]], ['#a86a34', '#b87a3e', '#c98c4a']);
  p.wielokat([[x, G - 74 * r], [x + 18 * r, G + 4], [x + 62 * r, G + 4]], ['#e8b462', '#f5cd80', '#ffe2a0']);
  for (let i = 1; i < 15; i++) {
    const y = G - 74 * r + i * 5.3 * r;
    const f = (i * 5.3) / 78;
    for (let j = 0; j < i * 2; j++) if (przypadek(i * 31 + j) > 0.35) p.prost(x - 70 * r * f + (j / (i * 2)) * 88 * r * f, y, 4 * r, 0.7, '#8a5228');
    p.linia(x + 18 * r * f, y, x + 62 * r * f, y, 0.6, '#d19a4c');
  }
}

function statek(p, x, y) {
  p.wielokat([[x - 26, y - 8], [x + 28, y - 10], [x + 20, y + 3], [x - 20, y + 3]], ['#4a2d20', '#7a4c2b', '#a87444']);
  p.prost(x - 24, y - 6, 48, 1.4, '#ffd23f');
  p.prost(x - 9, y - 48, 1.8, 42, '#4a2d20');
  p.prost(x + 11, y - 40, 1.8, 34, '#4a2d20');
  p.wielokat([[x - 22, y - 13], [x - 19, y - 44], [x + 3, y - 44], [x + 6, y - 13]], ['#cfc4b0', '#fff8ea']);
  p.wielokat([[x + 4, y - 13], [x + 6, y - 36], [x + 20, y - 36], [x + 23, y - 13]], ['#cfc4b0', '#fff8ea']);
  p.prost(x - 20, y - 32, 24, 4, '#e03e3a');
  p.wielokat([[x - 8, y - 53], [x - 8, y - 46], [x + 4, y - 49.5]], '#e03e3a');
}

function woda(p, szer, gora, dol, kolory, blask) {
  p.prost(0, gora, szer, dol - gora, [...kolory].reverse());
  for (let i = 0; i < szer / 2.2; i++) {
    const t = przypadek(i + 300);
    p.prost(przypadek(i) * szer, gora + 1 + t * (dol - gora), 3 + t * 9, 0.8, przypadek(i + 600) > 0.4 ? blask : kolory[0]);
  }
}

function trzciny(p, x, G, ile) {
  for (let i = 0; i < ile; i++) {
    const a = x + (przypadek(i + x) - 0.5) * 34;
    const h = 24 + przypadek(i + x + 4) * 22;
    const nach = (przypadek(i + x + 8) - 0.5) * 8;
    p.linia(a, G + 14, a + nach, G + 14 - h, 0.9, i % 2 ? '#4a5a2c' : '#7a8038');
    if (i % 2) p.kolo(a + nach, G + 12 - h, 1.5, 4.6, ['#3a2018', '#7a4426']);
  }
}

function kamien(p, x, G, r, kolor = '#8a86a0') {
  p.kolo(x, G + 7, 9 * r, 6 * r, odcienie(kolor, 0.45, 0.35));
}

// Pierwszy plan, za którym chowają się pies i kaczki
function przod(p, szer, G, H, o) {
  const ziemia = odcienie(o.ziemia, 0.45, 0.18);
  if (o.rodzaj !== 'trawa') {
    // piasek albo śnieg: miękkie zaspy
    const s = p.s;
    const wys = (x) => G + 14 - fala(x / 34, 21) * 9 - fala(x / 9, 22) * 2;
    p.wypelnij(0, (G - 2) * s, szer * s, H * s, (x, y) => {
      const d = y / s - wys(x / s);
      return d < 0 ? null : Math.max(0, 1 - d / 46 + (fala(x / s / 13 + d / 5, 23) - 0.5) * 0.4);
    }, o.kolory);
    for (let i = 0; i < szer / 7; i++) p.prost(przypadek(i + 40) * szer, G + 18 + przypadek(i + 41) * 44, 1 + przypadek(i) * 2, 0.8, o.kolory[i % 2 ? 0 : o.kolory.length - 1]);
    rozstaw(szer, 58, 31, (x, r) => {
      for (let j = 0; j < 7; j++) p.linia(x + j * 1.6, G + 17, x + j * 1.6 + (j - 3) * 2.2 * r, G + 17 - (7 + przypadek(x + j) * 9) * r, 0.8, o.zdzblo[j % 2]);
    });
    return;
  }
  p.prost(0, G + 15, szer, 24, [...o.kolory].slice(0, 3));
  p.prost(0, G + 38, szer, H - G - 38, ziemia);
  for (let i = 0; i < szer / 9; i++) p.kolo(przypadek(i + 90) * szer, G + 44 + przypadek(i + 91) * 24, 1.5 + przypadek(i) * 2.5, 1.2 + przypadek(i) * 1.2, i % 2 ? ziemia[0] : ziemia[2]);
  // źdźbła w czterech rzędach, od ciemnych z tyłu do jasnych z przodu
  o.kolory.forEach((kolor, rzad) => {
    const ile = szer * (rzad === 3 ? 0.35 : 1.1);
    for (let i = 0; i < ile; i++) {
      const n = i + rzad * 5000;
      const x = przypadek(n) * szer;
      const h = 9 + przypadek(n + 1) * 13 - rzad;
      const nach = (przypadek(n + 2) - 0.5) * 9;
      const y = G + 17 + rzad * 3;
      for (let t = 0; t <= 1; t += 0.6 / h) p.prost(x + nach * t * t, y - h * t, t < 0.5 ? 1.2 : 0.6, 0.8, kolor);
    }
  });
  for (let i = 0; i < szer / 14; i++) {
    const x = przypadek(i + 800) * szer;
    for (let j = 0; j < 8; j++) p.linia(x + j, G + 37, x + j - 1, G + 40 + przypadek(i * 9 + j) * 7, 1, o.kolory[j % 2]);
  }
  if (o.kwiaty) {
    for (let i = 0; i < szer / 13; i++) {
      const x = przypadek(i + 700) * szer;
      const y = G + 7 + przypadek(i + 701) * 24;
      const k = o.kwiaty[i % o.kwiaty.length];
      p.linia(x, y, x, y + 6, 0.7, o.kolory[1]);
      for (const [a, b] of [[-1.7, 0], [1.7, 0], [0, -1.7], [0, 1.7]]) p.kolo(x + a, y + b, 1.3, 1.3, k);
      p.prost(x - 0.6, y - 0.6, 1.3, 1.3, '#ffd23f');
    }
  }
}


// ---------- PLANSZE ----------
// dal, srodek, laka: co narysować daleko, bliżej i na łące. niespodzianki: gdzie stoją (0 = lewy brzeg, 1 = prawy).
const PLANSZE = [
  {
    nazwa: 'Wiejska łąka',
    niebo: ['#2f7fd6', '#56a5ec', '#8cc9f6', '#d4effb'],
    slonce: { x: 0.8, y: 44, r: 15, kolor: '#fff6c8', blask: '#a8dcfa' },
    chmura: ['#a9c6e8', '#e8f3fd', '#ffffff'],
    dal(p, w, G) { pasmo(p, w, G, { baza: 24, wysokosc: 48, dlugosc: 90, ziarno: 2, ostre: true, kolory: ['#6f9cc8', '#8fb8da', '#b4d5ea'] }); },
    srodek(p, w, G) {
      lasek(p, w, pasmo(p, w, G, { baza: 14, wysokosc: 38, dlugosc: 80, ziarno: 4, kolory: ['#3f8a68', '#5cab74', '#86c884'] }), 5, ['#2c6e58', '#478f62', '#72b573']);
      lasek(p, w, pasmo(p, w, G, { baza: 4, wysokosc: 26, dlugosc: 60, ziarno: 7, kolory: ['#2f7d48', '#4c9e4e', '#83c65c'] }), 9, ['#1f5f40', '#357f48', '#5fa852']);
    },
    laka(p, w, G) {
      rozstaw(w, 210, 3, (x, r) => drzewo(p, x, G, r, '#80532f', ['#1d5c35', '#2f8440', '#58ab48', '#a2d65e']));
      rozstaw(w, 260, 14, (x) => plotek(p, x + 60, G, 6, '#d8c4a0'));
      rozstaw(w, 190, 8, (x, r) => krzak(p, x + 90, G, r, ['#1f6a3c', '#3d9446', '#7cc455'], '#ff5f7a'));
    },
    ziemia: ['#4a9a42', '#6cb84c'],
    przod: { rodzaj: 'trawa', kolory: ['#1f6636', '#35883c', '#56aa44', '#a6dc5c'], ziemia: '#80502f', kwiaty: ['#ffffff', '#ff86ba', '#e8483f', '#8fb4ff'] },
    niespodzianki: [['strach', 0.2], ['wiatrak', 0.5], ['krowa', 0.78]],
  },
  {
    nazwa: 'Jezioro o zachodzie',
    niebo: ['#4a2a78', '#8f3f86', '#d85a72', '#ff9a5c', '#ffd98a'],
    slonce: { x: 0.62, y: -34, r: 21, kolor: '#fff2b0', blask: '#ffc070' },
    chmura: ['#a84a7e', '#f0887a', '#ffc79a'],
    dal(p, w, G) { pasmo(p, w, G, { baza: 20, wysokosc: 52, dlugosc: 105, ziarno: 12, ostre: true, kolory: ['#6b3a78', '#8f4a80', '#c06882'] }); },
    srodek(p, w, G) { lasek(p, w, pasmo(p, w, G, { baza: 18, wysokosc: 18, dlugosc: 70, ziarno: 15, kolory: ['#3f2452', '#5a2f5e', '#83445f'] }), 17, ['#33204a', '#4d2a55', '#7a3d5c']); },
    laka(p, w, G) {
      woda(p, w, G - 20, G + 18, ['#5a2f70', '#a8507c', '#ee8a6c', '#ffc88a'], '#ffe9b0');
      rozstaw(w, 330, 25, (x, r) => drzewo(p, x, G, r * 0.95, '#5a3238', ['#40203c', '#6b2f42', '#a34a42', '#e88848']));
      rozstaw(w, 120, 33, (x) => trzciny(p, x, G, 13));
      rozstaw(w, 240, 37, (x, r) => kamien(p, x, G, r, '#7a5670'));
    },
    przod: { rodzaj: 'trawa', kolory: ['#3a2a3c', '#5a4538', '#84683a', '#d8a04a'], ziemia: '#5a3434', kwiaty: ['#ffd98a', '#ff9d7a'] },
    niespodzianki: [['ryba', 0.26], ['chmurka', 0.5], ['ryba', 0.76]],
  },
  {
    nazwa: 'Góry zimą',
    niebo: ['#3f74b8', '#6ca2d8', '#a4cdec', '#e4f2fa'],
    slonce: { x: 0.2, y: 40, r: 13, kolor: '#ffffff', blask: '#c8e4f6' },
    chmura: ['#a4bedc', '#dce9f6', '#ffffff'],
    dal(p, w, G) { pasmo(p, w, G, { baza: 26, wysokosc: 98, dlugosc: 95, ziarno: 41, ostre: true, kolory: ['#4f6a9c', '#7290bc', '#9ab4d4'], snieg: ['#a9c4e6', '#e2eefa', '#ffffff'] }); },
    srodek(p, w, G) {
      const wys = pasmo(p, w, G, { baza: 10, wysokosc: 32, dlugosc: 75, ziarno: 44, kolory: ['#a2bddd', '#cbddef', '#f0f7fd'] });
      rozstaw(w, 13, 46, (x, r) => { if (fala(x / 50, 48) > 0.42) swierk(p, x, wys(x) + 2, r * 0.24, ['#2f5a70', '#47788a', '#6a9aa4']); });
    },
    laka(p, w, G) {
      rozstaw(w, 105, 51, (x, r) => swierk(p, x, G, r, ['#17453f', '#246152', '#3d8268'], ['#c4d9f0', '#ffffff']));
      rozstaw(w, 420, 54, (x) => domek(p, x + 40, G));
      rozstaw(w, 170, 57, (x, r) => kamien(p, x, G, r, '#8c98b4'));
    },
    ziemia: ['#c9dcf0', '#eef6fd'],
    przod: { rodzaj: 'snieg', kolory: ['#8fb0d8', '#bdd3ec', '#e6f0fa', '#ffffff'], ziemia: '#8fb0d8', zdzblo: ['#8a7460', '#b89c78'] },
    niespodzianki: [['balwan', 0.27], ['chmurka', 0.52], ['kret', 0.75]],
    opad: 'snieg',
  },
  {
    nazwa: 'Pustynia',
    niebo: ['#2a8fc4', '#5cbad2', '#a8dcd0', '#ffe9b8'],
    slonce: { x: 0.72, y: 42, r: 18, kolor: '#fffbe0', blask: '#e8f0c8' },
    chmura: ['#d8d0b0', '#f7efd8', '#ffffff'],
    dal(p, w, G) { rozstaw(w, 210, 62, (x, r) => piramida(p, x, G - 8, r * 0.95)); },
    srodek(p, w, G) {
      pasmo(p, w, G, { baza: 8, wysokosc: 30, dlugosc: 105, ziarno: 64, kolory: ['#c47e3c', '#e0a050', '#f7c878'] });
      pasmo(p, w, G, { baza: 0, wysokosc: 24, dlugosc: 80, ziarno: 67, kolory: ['#d08c42', '#ecb05c', '#ffd88c'] });
    },
    laka(p, w, G) {
      rozstaw(w, 330, 71, (x, r) => palma(p, x, G, r));
      rozstaw(w, 150, 74, (x, r) => kamien(p, x, G, r * 1.1, '#b8804c'));
    },
    ziemia: ['#e0a452', '#f7cc80'],
    przod: { rodzaj: 'piasek', kolory: ['#b87434', '#d99648', '#f2be6c', '#ffe2a0'], ziemia: '#b87434', zdzblo: ['#7a8a3c', '#b0b458'] },
    niespodzianki: [['kaktus', 0.24], ['mumia', 0.52], ['kaktus', 0.8]],
  },
  {
    nazwa: 'Nocny las',
    niebo: ['#0c1030', '#141c4a', '#22316c', '#3f5490'],
    slonce: { x: 0.74, y: 48, r: 18, kolor: '#fbf4d4', blask: '#2c3c78', ksiezyc: true },
    gwiazdy: true,
    chmura: ['#26346a', '#3c4f8c', '#5c70a8'],
    dal(p, w, G) { pasmo(p, w, G, { baza: 26, wysokosc: 58, dlugosc: 85, ziarno: 81, ostre: true, kolory: ['#1f2c5e', '#2b3b74', '#40538c'] }); },
    srodek(p, w, G) {
      const wys = pasmo(p, w, G, { baza: 10, wysokosc: 26, dlugosc: 70, ziarno: 84, kolory: ['#142448', '#1d3458', '#2c4a68'] });
      rozstaw(w, 11, 86, (x, r) => swierk(p, x, wys(x) + 3, r * 0.38, ['#101f40', '#183150', '#28495f']));
    },
    laka(p, w, G) {
      rozstaw(w, 82, 91, (x, r) => swierk(p, x, G, r * 1.05, ['#0d2536', '#143a46', '#235a58']));
      rozstaw(w, 150, 94, (x, r) => krzak(p, x, G, r * 0.8, ['#0f2c38', '#1a4648', '#32705c'], '#8f7ae0'));
      drzewo(p, w * 0.3, G, 1.05, '#4a3a4c', ['#0f2c3a', '#184048', '#285e56', '#4a8a68']);
    },
    ziemia: ['#143a3e', '#1f5048'],
    przod: { rodzaj: 'trawa', kolory: ['#0b2430', '#12383c', '#1f5448', '#4a8f68'], ziemia: '#2f2a40', kwiaty: ['#8fb4ff', '#c9a8ff'] },
    niespodzianki: [['sowa', 0.3], ['duch', 0.55], ['kret', 0.8]],
    opad: 'swietliki',
  },
  {
    nazwa: 'Złota jesień',
    niebo: ['#5a86b8', '#8fb0cc', '#cfd2c4', '#f7e2b4'],
    slonce: { x: 0.24, y: 56, r: 16, kolor: '#fff4cc', blask: '#e8e0c0' },
    chmura: ['#b0a8b0', '#e8dccc', '#fffaf0'],
    dal(p, w, G) { pasmo(p, w, G, { baza: 24, wysokosc: 44, dlugosc: 100, ziarno: 101, ostre: true, kolory: ['#8a8fa8', '#a8a8b4', '#c8c4bc'] }); },
    srodek(p, w, G) {
      lasek(p, w, pasmo(p, w, G, { baza: 14, wysokosc: 34, dlugosc: 75, ziarno: 104, kolory: ['#a8743c', '#c9944a', '#e4b860'] }), 106, ['#8f3f2a', '#c4602c', '#ee9640']);
      lasek(p, w, pasmo(p, w, G, { baza: 4, wysokosc: 22, dlugosc: 60, ziarno: 107, kolory: ['#b8862c', '#d8a83c', '#f5d066'] }), 109, ['#7a2f2a', '#b84a28', '#e88434']);
    },
    laka(p, w, G) {
      rozstaw(w, 400, 111, (x) => stodola(p, x + 110, G));
      rozstaw(w, 190, 113, (x, r, i) => drzewo(p, x, G, r * 0.95, '#6b4030', i % 2 ? ['#7a2430', '#b83a2c', '#e8662e', '#ffae4a'] : ['#a8541c', '#d98426', '#f7b53a', '#ffe27a']));
      rozstaw(w, 130, 117, (x, r) => belaSiana(p, x + 50, G, r * 0.9));
    },
    ziemia: ['#c08a30', '#e0b04a'],
    przod: { rodzaj: 'trawa', kolory: ['#7a4a1c', '#a8702a', '#d19a38', '#ffdc7a'], ziemia: '#6b3f2c', kwiaty: ['#e8483f', '#ff9d2e'] },
    niespodzianki: [['krowa', 0.2], ['strach', 0.48], ['duch', 0.78]],
    opad: 'liscie',
  },
  {
    nazwa: 'Rajska wyspa',
    niebo: ['#1a7fd0', '#36a8ea', '#7cd4f5', '#cdf4f7'],
    slonce: { x: 0.3, y: 44, r: 16, kolor: '#fffbd0', blask: '#9ce0f8' },
    chmura: ['#9ccbe8', '#e6f6fd', '#ffffff'],
    dal(p, w, G) {
      woda(p, w, G - 34, G + 8, ['#0f5fa8', '#1a84c4', '#38a8d8'], '#a8ecf7');
      rozstaw(w, 260, 121, (x) => statek(p, x, G - 28));
    },
    srodek(p, w, G) {
      rozstaw(w, 230, 124, (x, r) => {
        p.kolo(x, G - 12, 48 * r, 7, ['#c9a05c', '#f7dc9c']);
        p.kolo(x, G - 17, 34 * r, 14 * r, ['#1f7a58', '#37a065', '#7ccc78']);
        for (const d of [-18, 0, 15]) palma(p, x + d, G - 26, 0.3 * r);
      });
    },
    laka(p, w, G) {
      woda(p, w, G - 10, G + 16, ['#1a84c4', '#38b4d8', '#7ce4e0'], '#eaffff');
      rozstaw(w, 165, 127, (x, r) => palma(p, x, G, r * 1.05));
      rozstaw(w, 210, 131, (x, r) => kamien(p, x, G, r, '#8c8494'));
    },
    przod: { rodzaj: 'piasek', kolory: ['#c99a5c', '#e6be7c', '#f9dfa4', '#fff4cc'], ziemia: '#c99a5c', zdzblo: ['#3a9a5c', '#7ccc6c'] },
    niespodzianki: [['krab', 0.22], ['ryba', 0.5], ['krab', 0.78]],
  },
];

// Pięć warstw: im dalej, tym wolniej się przesuwają (to daje wrażenie głębi)
const RUCH_WARSTW = { niebo: 0, dal: 0.2, srodek: 0.45, laka: 1, przod: 1 };

function zrobTlo(m, W, H, swiatW) {
  const G = H - WYSOKOSC_LAKI;
  const s = GESTOSC;
  const warstwa = (nazwa, rysuj) => {
    const w = Math.ceil(W + (swiatW - W) * RUCH_WARSTW[nazwa]);
    const b = nowyBufor(w * s, H * s);
    rysuj(pedzel(b, s, true), w);
    return naPlotno(b);
  };
  return {
    niebo: warstwa('niebo', (p, w) => {
      p.prost(0, 0, w, G + 10, [...m.niebo].reverse());
      p.prost(0, G + 10, w, H, m.niebo[m.niebo.length - 1]);
      if (m.gwiazdy) {
        for (let i = 0; i < 130; i++) p.prost(przypadek(i) * w, przypadek(i + 200) * G * 0.85, i % 9 ? 0.5 : 1, i % 9 ? 0.5 : 1, i % 3 ? '#8fa2dc' : '#ffffff');
      }
      const o = m.slonce;
      const [x, y] = [o.x * w, o.y < 0 ? G + o.y : o.y];
      // poświata: coraz rzadsze kropki dookoła
      p.wypelnij((x - o.r * 3) * s, (y - o.r * 3) * s, (x + o.r * 3) * s, (y + o.r * 3) * s, (a, b) => {
        const d = Math.hypot(a / s - x, b / s - y) / o.r;
        return d < 3 && 1.25 - d / 2.4 > KROPKI[((b | 0) & 3) * 4 + ((a | 0) & 3)] ? 0 : null;
      }, o.blask);
      p.kolo(x, y, o.r, o.r, o.kolor);
      if (o.ksiezyc) for (const [a, b, r] of [[-6, -5, 4], [5, 3, 5], [-4, 8, 2.6], [7, -8, 2.2]]) p.kolo(x + a, y + b, r, r * 0.9, '#d8cfa8');
    }),
    dal: warstwa('dal', (p, w) => m.dal(p, w, G)),
    srodek: warstwa('srodek', (p, w) => m.srodek(p, w, G)),
    laka: warstwa('laka', (p, w) => {
      if (m.ziemia) p.prost(0, G - 1, w, 40, [...m.ziemia]);
      m.laka(p, w, G);
    }),
    przod: warstwa('przod', (p, w) => przod(p, w, G, H, m.przod)),
  };
}

const obrazekChmury = (nr, i) => zapamietaj(`chmura-${nr}-${i}`, () => obrazek(90, 40, (p) => {
  const k = PLANSZE[nr].chmura;
  for (let j = 0; j < 13; j++) {
    const t = przypadek(j + i * 40);
    const r = (0.45 + Math.sin(t * Math.PI) * 0.8) * (8 + przypadek(j + i * 40 + 20) * 4);
    p.kolo(14 + t * 62, 28 - r * 0.55, r * 1.25, r, k);
  }
}, 0.75 + (i % 3) * 0.2, false));
