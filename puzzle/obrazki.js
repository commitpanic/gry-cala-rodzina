'use strict';

// =====================================================
//   PUZZLE HELENKI – obrazki
//   Wszyscy bohaterowie są wymyśleni przez nas.
// =====================================================
//
//  Każdy obrazek ma rozmiar 800 na 600. Funkcja rysuj(t) dostaje czas w sekundach:
//  puzzle wycinamy z obrazka w chwili t = 0, a ułożony obrazek rusza się, bo t rośnie.
//
//  Nowy obrazek? Dopisz go na dole, w liście OBRAZKI.

const OBR_W = 800;
const OBR_H = 600;


// ---------- POMOCNIKI DO OBRAZKÓW ----------
// Tło, które przechodzi z jednego koloru w drugi (z góry na dół)
function niebo(...kolory) {
  const g = ctx.createLinearGradient(0, 0, 0, OBR_H);
  kolory.forEach((k, i) => g.addColorStop(i / (kolory.length - 1), k));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, OBR_W, OBR_H);
}

// Ląd: faliste wzgórze aż do dołu obrazka. punkty = wysokości od lewej do prawej
function wzgorze(punkty, kolor) {
  const dx = OBR_W / (punkty.length - 1);
  ctx.beginPath();
  ctx.moveTo(0, OBR_H);
  ctx.lineTo(0, punkty[0]);
  for (let i = 1; i < punkty.length; i++) {
    const sx = (i - 0.5) * dx;
    ctx.bezierCurveTo(sx, punkty[i - 1], sx, punkty[i], i * dx, punkty[i]);
  }
  ctx.lineTo(OBR_W, OBR_H);
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function chmurka(x, y, s, kolor = '#ffffff') {
  ustawione(x, y, s, 0, () => {
    kolo(-38, 4, 24, kolor);
    kolo(-8, -12, 34, kolor);
    kolo(30, -2, 27, kolor);
    ramka(-62, 2, 118, 26, 13, kolor);
  });
}

function drzewko(x, y, s, kolor) {
  ustawione(x, y, s, 0, () => {
    ramka(-5, -24, 10, 28, 3, '#7a4a2a');
    kolo(0, -46, 27, kolor);
    kolo(-9, -54, 10, mieszaj(kolor, '#ffffff', 0.25));
  });
}

function kwiatek(x, y, s, kolor) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    kolo(x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 4.8 * s, kolor);
  }
  kolo(x, y, 4 * s, '#ffc933');
}

// Uśmiechnięta buzia bez głowy: oczy, policzki i uśmiech
function buzia(rozstaw, r, mruga, kolorOczu = '#2a1f33') {
  for (const sx of [-1, 1]) {
    if (mruga) {
      kreska(sx * rozstaw, 0, r * 0.8, 0.2, Math.PI - 0.2, kolorOczu, r * 0.35);
    } else {
      elipsa(sx * rozstaw, 0, r, r * 1.2, kolorOczu);
      kolo(sx * rozstaw + r * 0.35, -r * 0.45, r * 0.4, '#ffffff');
    }
  }
}

const mrugnij = (t, przesun = 0) => t > 0.5 && (t + przesun) % 3.1 < 0.14;


// ---------- KOTEK ----------
// Głowa kotka ma promień około 60. k = { kolor, lata, oczy }
function glowaKotka(k, t, nr = 0) {
  const ciemny = ciemniej(k.kolor, 0.25);
  for (const sx of [-1, 1]) {
    const ruch = Math.sin(t * 2.2 + nr * 2 + sx) * (t ? 2.5 : 0);
    wielokat([sx * 56, -12, sx * 52 + ruch, -78, sx * 12, -50], k.kolor);
    wielokat([sx * 47, -28, sx * 45 + ruch, -62, sx * 24, -47], '#ffa9b8');
  }
  elipsa(0, 0, 64, 56, k.kolor);
  if (k.lata) {
    ctx.save();
    elipsa(0, 0, 64, 56);
    ctx.clip();
    elipsa(34, -22, 38, 34, k.lata, 0.4);
    ctx.restore();
  } else {
    // paski na czole
    for (const x of [-13, 0, 13]) linia([x, -50, x * 0.8, x ? -38 : -32], ciemny, 6);
  }
  elipsa(0, 22, 30, 20, mieszaj(k.kolor, '#ffffff', 0.65));
  ustawione(0, -2, 1, 0, () => buzia(26, 9.5, mrugnij(t, nr * 1.3), k.oczy || '#2a1f33'));
  for (const sx of [-1, 1]) {
    elipsa(sx * 42, 17, 9, 6, 'rgba(255, 105, 140, 0.55)');
    linia([sx * 36, 23, sx * 72, 17], ciemny, 2.5);
    linia([sx * 36, 29, sx * 71, 32], ciemny, 2.5);
    kreska(sx * 7, 21, 7, 0.2, Math.PI - 0.2, '#2a1f33', 3);
  }
  wielokat([-7, 11, 7, 11, 0, 19], '#f0607f');
}

function lapka(x, y, kolor, s = 1) {
  elipsa(x, y, 15 * s, 12 * s, kolor);
  for (const p of [-5, 5]) linia([x + p * s, y + 2 * s, x + p * s, y + 9 * s], ciemniej(kolor, 0.3), 2.2 * s);
}

const KOTKI = {
  rudy: { kolor: '#ff9d45' },
  szary: { kolor: '#9aa6c4' },
  kremowy: { kolor: '#ffe9c9', lata: '#d98a4e' },
  bialy: { kolor: '#ffffff', lata: '#4d4663' },
  fiolet: { kolor: '#c6a2f0' },
};


// =====================================================
//   1. SUPERŚWIETLIK BŁYSK – świeci nad miastem
// =====================================================
function obrazSwietlik(t) {
  niebo('#1a1450', '#3b2a86', '#a1488f');
  const los = losowaZNasiona(71);
  for (let i = 0; i < 42; i++) {
    const moc = 0.6 + 0.4 * Math.sin(t * 2 + i);
    kolo(los() * 800, los() * 330, (1.5 + los() * 2) * (t ? 0.6 + moc * 0.5 : 1), '#fff3c2');
  }
  kolo(118, 112, 66, '#ffe7a0');
  kolo(98, 94, 13, '#f2cd78');
  kolo(138, 128, 17, '#f2cd78');
  kolo(136, 78, 8, '#f2cd78');

  // miasto: każdy dom ma inny kolor
  const domy = [
    [0, 420, 110, '#e0567a'], [104, 350, 96, '#3fa7c9'], [194, 452, 120, '#f09a3e'], [308, 486, 104, '#57b36f'],
    [406, 462, 110, '#8f6be0'], [510, 400, 96, '#e9c344'], [600, 440, 104, '#d9576a'], [698, 340, 102, '#4a86d9'],
  ];
  domy.forEach(([x, y, w, kolor], nr) => {
    if (nr % 3 === 0) wielokat([x - 6, y, x + w / 2, y - 46, x + w + 6, y], ciemniej(kolor, 0.35));
    else ramka(x - 4, y - 12, w + 8, 16, 4, ciemniej(kolor, 0.35));
    ctx.fillStyle = kolor;
    ctx.fillRect(x, y, w, OBR_H - y);
    for (let r = 0; y + 22 + r * 46 < 560; r++) {
      for (let c = 0; c < 3; c++) {
        const swieci = (nr * 5 + r * 3 + c * 2) % 4 !== 0;
        ramka(x + 13 + c * (w - 26) / 3 + 3, y + 20 + r * 46, (w - 26) / 3 - 7, 28, 4, swieci ? '#ffe98a' : ciemniej(kolor, 0.5));
      }
    }
  });
  ctx.fillStyle = '#231b4d';
  ctx.fillRect(0, 568, 800, 32);
  for (let x = 20; x < 800; x += 80) ramka(x, 581, 42, 6, 3, '#ffd257');

  // mała ćma Puszka leci z tyłu
  ustawione(650 + Math.sin(t * 1.3) * 12, 168 + Math.cos(t * 1.7) * 14, 1, -0.1, () => {
    const s = Math.sin(t * 14) * (t ? 0.25 : 0);
    for (const sx of [-1, 1]) {
      elipsa(sx * 38, -16, 34, 24, '#ffb3d4', sx * (-0.4 + s));
      elipsa(sx * 30, 18, 22, 16, '#ff8fbf', sx * (0.4 + s));
      kolo(sx * 40, -18, 9, '#fff4e2');
      linia([sx * 7, -28, sx * 18, -52], '#6d5a8c', 4);
      kolo(sx * 18, -53, 6, '#ffc933');
    }
    elipsa(0, 4, 20, 34, '#e7dcff');
    ustawione(0, -8, 1, 0, () => buzia(8, 4.5, mrugnij(t, 1)));
    kreska(0, 0, 7, 0.3, Math.PI - 0.3, '#2a1f33', 3);
  });

  // Błysk: leci do góry, a jego brzuszek świeci
  const y = Math.sin(t * 1.8) * 14;
  rysujPoswiate(352, 356 + y, 190 + Math.sin(t * 4) * 16, '#d8ff5a', 0.85);
  ustawione(400, 250 + y, 1, 0.22, () => {
    const fala = (n) => Math.sin(t * 5 + n) * (t ? 9 : 0);
    // pelerynka
    ctx.beginPath();
    ctx.moveTo(-34, -10);
    ctx.bezierCurveTo(-120, 30, -150, 80 + fala(0), -196, 100 + fala(1));
    ctx.quadraticCurveTo(-160, 134, -128, 146 + fala(2));
    ctx.quadraticCurveTo(-100, 160, -74, 176 + fala(3));
    ctx.bezierCurveTo(-40, 130, 10, 60, 34, 0);
    ctx.closePath();
    ctx.fillStyle = '#f2552c';
    ctx.fill();
    linia([-50, 30, -130, 108 + fala(1)], '#c83c1c', 6);
    linia([-28, 50, -86, 142 + fala(2)], '#c83c1c', 6);
    // skrzydełka
    const s = Math.sin(t * 22) * (t ? 0.2 : 0);
    elipsa(64, 18, 62, 24, 'rgba(200, 240, 255, 0.75)', 0.5 + s);
    elipsa(58, 52, 46, 18, 'rgba(170, 225, 255, 0.75)', 0.9 + s);
    // świecący odwłok
    elipsa(-14, 106, 47, 60, '#b5e62f', 0.15);
    elipsa(-14, 112, 34, 44, '#f3ff9c', 0.15);
    linia([-56, 88, 30, 98], '#7fb31c', 5);
    linia([-58, 116, 24, 126], '#7fb31c', 5);
    // nogi i tułów
    linia([-30, 142, -52, 180], '#15706f', 12);
    linia([4, 148, -6, 190], '#15706f', 12);
    elipsa(-57, 184, 17, 11, '#ffc933', 0.4);
    elipsa(-9, 196, 17, 11, '#ffc933', 0.1);
    elipsa(0, 42, 45, 48, '#1fa39b');
    // znaczek: iskra
    kolo(2, 44, 23, '#ffc933');
    wielokat([2, 25, 8, 38, 21, 44, 8, 50, 2, 63, -4, 50, -17, 44, -4, 38], '#ffffff');
    // ręce: jedna w górę, druga na biodrze
    linia([36, 24, 76, -34, 92, -92], '#1fa39b', 19);
    kolo(94, -100, 16, '#ffc933');
    linia([-38, 28, -68, 52, -42, 72], '#1fa39b', 17);
    kolo(-42, 72, 13, '#ffc933');
    // głowa z czułkami i goglami
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 18, -92);
      ctx.quadraticCurveTo(sx * 22, -134, sx * 48, -140 + fala(sx) * 0.4);
      obrys('#15706f', 7);
      kolo(sx * 50, -141 + fala(sx) * 0.4, 10, '#e7ff6b');
    }
    elipsa(0, -46, 60, 54, '#8a5a3c');
    ramka(-62, -68, 124, 17, 6, '#f2552c');
    for (const sx of [-1, 1]) {
      kolo(sx * 25, -54, 26, '#f2552c');
      kolo(sx * 25, -54, 20, '#e8fbff');
      elipsa(sx * 41, -26, 8, 5.5, 'rgba(255, 130, 110, 0.7)');
    }
    ustawione(0, -53, 1, 0, () => buzia(23, 9, mrugnij(t)));
    ctx.beginPath();
    ctx.arc(0, -28, 16, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fillStyle = '#5a1f2c';
    ctx.fill();
    elipsa(0, -18, 8, 4, '#ff8fa0');
  });
}


// =====================================================
//   2. SUPERLAMA POMPON – leci nad górami
// =====================================================
function obrazLama(t) {
  niebo('#2f9fd8', '#8fd8ea', '#ffe6b0');
  // słońce z promykami
  ustawione(690, 102, 1, t * 0.12, () => {
    for (let i = 0; i < 12; i++) ustawione(0, 0, 1, (i / 12) * Math.PI * 2, () => ramka(62, -6, 28, 12, 6, '#ffb52e'));
    kolo(0, 0, 54, '#ffd23f');
  });
  chmurka(140 + Math.sin(t * 0.4) * 22, 96, 1.2);
  chmurka(486 + Math.sin(t * 0.5 + 2) * 18, 66, 0.8);
  // góry ze śniegiem
  for (const [x, y, w, kolor] of [[60, 260, 210, '#7d6fc4'], [735, 250, 220, '#6a62b8'], [270, 330, 190, '#9a82d6'], [540, 310, 200, '#8474cb']]) {
    wielokat([x - w, 600, x, y, x + w, 600], kolor);
    const d = w / (600 - y);
    wielokat([x, y, x + 62 * d, y + 62, x + 24 * d, y + 48, x, y + 72, x - 26 * d, y + 48, x - 62 * d, y + 62], '#ffffff');
  }
  wzgorze([470, 430, 480, 500, 440, 480], '#57b45e');
  wzgorze([520, 545, 500, 540, 545, 510], '#3f9a56');
  // domki i drzewa na dole
  for (const [x, y, kolor] of [[96, 500, '#ff8f5a'], [616, 506, '#ffd257'], [716, 486, '#ff7fa8']]) {
    ramka(x - 30, y - 34, 60, 44, 4, '#fff4e2');
    wielokat([x - 40, y - 32, x, y - 68, x + 40, y - 32], kolor);
    ramka(x - 9, y - 16, 18, 26, 3, '#8a5233');
    ramka(x + 13, y - 24, 12, 12, 2, '#5cc0f5');
  }
  drzewko(30, 560, 1.2, '#2c7f46');
  drzewko(186, 566, 1, '#4fbf6a');
  drzewko(520, 568, 1.1, '#2c7f46');
  drzewko(776, 572, 1.1, '#4fbf6a');
  for (const [x, y, k] of [[110, 572, '#ff7fb2'], [270, 552, '#ffffff'], [330, 580, '#ffc933'], [430, 566, '#ff7fb2'], [610, 566, '#ffffff'], [690, 578, '#ff7fb2']]) kwiatek(x, y, 1.1, k);

  // ptaszki
  [[245, 180], [610, 222], [80, 190]].forEach(([x, y], i) => {
    const s = Math.sin(t * 7 + i) * (t ? 8 : 0);
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 8 + s);
    ctx.quadraticCurveTo(x - 8, y - 12, x, y);
    ctx.quadraticCurveTo(x + 8, y - 12, x + 20, y - 8 + s);
    obrys('#2b3c6b', 5);
  });

  // lama
  ustawione(390, 330 + Math.sin(t * 1.9) * 13, 1.08, -0.1, () => {
    const f = (n) => Math.sin(t * 5 + n) * (t ? 10 : 0);
    const welna = '#fff1dc';
    const cien = '#efd3ad';
    // nogi w locie
    for (const [x1, x2, y2] of [[-84, -146, 62], [-58, -116, 86], [52, 118, 62], [74, 146, 36]]) {
      linia([x1, 34, x2, y2], cien, 20);
      linia([x2, y2, x2 + (x2 < 0 ? -10 : 10), y2 + 2], '#7a4a3a', 21);
    }
    // brzuch z wełny
    for (const [x, y, r] of [[-86, 4, 42], [-50, -18, 46], [0, -20, 46], [44, -8, 46], [-30, 22, 44], [26, 24, 42], [-104, 20, 22]]) kolo(x, y, r, welna);
    for (const [x, y] of [[-70, 22], [-28, 40], [16, 34], [-96, -4]]) kreska(x, y, 13, 0.3, 2.6, cien, 5);
    // pelerynka
    ctx.beginPath();
    ctx.moveTo(62, -54);
    ctx.bezierCurveTo(0, -92, -70, -84 + f(0), -128, -62 + f(1));
    ctx.quadraticCurveTo(-166, -50 + f(2), -212, -72 + f(3));
    ctx.quadraticCurveTo(-196, -30 + f(3), -206, 6 + f(2));
    ctx.bezierCurveTo(-130, 10 + f(1), -50, 0, 50, -14);
    ctx.closePath();
    ctx.fillStyle = '#1f9e8f';
    ctx.fill();
    for (const [x, y, n] of [[-30, -44, 0], [-84, -36, 1], [-142, -28, 2], [-182, -32, 3]]) rysujGwiazdke(x, y + f(n) * 0.8, 15, '#ffd23f', 0.3 * n);
    // szyja i głowa
    for (const [x, y, r] of [[72, -38, 34], [86, -72, 31], [94, -104, 30]]) kolo(x, y, r, welna);
    linia([54, -42, 100, -28], '#ff5f8f', 17);
    kolo(78, -26, 14, '#ffc933');
    for (const [x, n] of [[84, 0], [122, 1]]) {
      const r = Math.sin(t * 3 + n) * (t ? 0.12 : 0);
      ustawione(x, -164, 1, (n ? 0.35 : -0.25) + r, () => {
        elipsa(0, -22, 12, 30, welna);
        elipsa(0, -20, 6, 20, '#ffb3bd');
        kolo(0, -54, 13, n ? '#ff5f8f' : '#5cc0f5');
        kolo(-4, -58, 4, '#ffffff');
      });
    }
    elipsa(106, -134, 42, 40, welna);
    elipsa(134, -118, 32, 24, cien);
    elipsa(146, -126, 5, 3.5, '#7a4a3a');
    kreska(136, -118, 14, 0.4, 2.3, '#7a4a3a', 4);
    for (const x of [86, 106, 124]) kolo(x, -168, 15, welna);
    // żółte okularki lotnika
    linia([66, -146, 108, -144], '#b2452f', 8);
    kolo(112, -142, 20, '#b2452f');
    kolo(112, -142, 14, '#ffffff');
    if (mrugnij(t)) linia([103, -140, 121, -140], '#2a1f33', 5);
    else { elipsa(115, -141, 7, 9, '#2a1f33'); kolo(117, -145, 3, '#ffffff'); }
    elipsa(112, -112, 9, 5.5, 'rgba(255, 110, 130, 0.55)');
  });
}


// =====================================================
//   3. KOCIA LATARNIA – w każdym oknie mieszka kotek
// =====================================================
function obrazLatarnia(t) {
  niebo('#3a2f7d', '#d9688f', '#ffc37a');
  kolo(610, 330, 72, '#fff0a8');
  chmurka(130 + Math.sin(t * 0.4) * 20, 110, 1.1, '#ffb3b8');
  chmurka(660 + Math.sin(t * 0.3 + 1) * 20, 90, 1, '#e58bb5');
  chmurka(90 + Math.sin(t * 0.35 + 3) * 16, 270, 0.8, '#ffd2a8');
  // światło latarni
  const r = Math.sin(t * 0.9) * 0.16;
  ctx.globalAlpha = 0.45;
  ustawione(400, 88, 1, r, () => {
    wielokat([0, -10, 460, -80, 460, 70, 0, 14], '#fff6bd');
    wielokat([0, -10, -460, -70, -460, 80, 0, 14], '#fff6bd');
  });
  ctx.globalAlpha = 1;
  // morze
  ctx.fillStyle = '#2b6cb8';
  ctx.fillRect(0, 372, 800, 228);
  for (let i = 0; i < 6; i++) {
    const y = 388 + i * 38;
    for (let x = -60; x < 840; x += 74) kreska(x + (i % 2) * 37 + Math.sin(t + i) * 12, y, 20, 0.5, 2.64, i % 2 ? '#5aa9e6' : '#3f8ad2', 5);
  }
  // łódeczka z rybą na żaglu
  ustawione(128, 438 + Math.sin(t * 1.6) * 5, 1, Math.sin(t * 1.2) * 0.05, () => {
    ramka(-3, -112, 7, 112, 3, '#7a4a2a');
    wielokat([8, -108, 8, -18, 74, -18], '#fff4e2');
    wielokat([-6, -92, -6, -18, -52, -18], '#ff7f7f');
    elipsa(30, -38, 13, 8, '#3fb5c9');
    wielokat([42, -38, 54, -46, 54, -30], '#3fb5c9');
    wielokat([-76, -8, 86, -8, 62, 34, -52, 34], '#c9503f');
    linia([-70, 4, 79, 4], '#ffd23f', 6);
  });
  // rybka, która wyskakuje z wody
  ustawione(680, 462 - Math.abs(Math.sin(t * 1.5)) * 46, 1, -0.5 + Math.sin(t * 1.5) * 0.3, () => {
    elipsa(0, 0, 38, 23, '#ffa62b');
    wielokat([-32, 0, -62, -22, -62, 22], '#f07f1d');
    linia([-4, -18, -4, 18], '#ffffff', 7);
    kolo(20, -5, 6, '#ffffff');
    kolo(21, -5, 3.5, '#2a1f33');
  });
  kreska(680, 492, 40, 0.3, 2.84, '#bfe4ff', 5);

  // wyspa
  elipsa(400, 590, 290, 84, '#8a6fa8');
  elipsa(400, 562, 262, 58, '#4fa862');
  for (const [x, y, k] of [[196, 566, '#ffffff'], [250, 590, '#ffc933'], [570, 584, '#ff9ec4'], [612, 560, '#ffffff'], [524, 592, '#ffffff']]) kwiatek(x, y, 1.1, k);

  // wieża w paski
  const bok = (y) => 64 + (y - 130) * 0.13;
  const paski = ['#fff4e2', '#2f9c95', '#fff4e2', '#2f9c95', '#fff4e2'];
  paski.forEach((kolor, i) => {
    const y1 = 138 + i * 84;
    const y2 = y1 + 84;
    wielokat([400 - bok(y1), y1, 400 + bok(y1), y1, 400 + bok(y2), y2, 400 - bok(y2), y2], kolor);
  });
  ctx.globalAlpha = 0.12;
  wielokat([400 + 22, 138, 400 + bok(138), 138, 400 + bok(558), 558, 400 + 44, 558], '#1a1030');
  ctx.globalAlpha = 1;
  // światło, daszek i balkon
  ramka(358, 64, 84, 60, 6, '#ffe98a');
  rysujPoswiate(400, 92, 70, '#ffffff', 0.8);
  for (const x of [358, 386, 414, 442]) linia([x, 64, x, 124], '#3b3566', 5);
  wielokat([342, 68, 400, 14, 458, 68], '#e8743b');
  kolo(400, 13, 9, '#ffc933');
  ramka(318, 120, 164, 20, 8, '#3b3566');

  // okna z kotkami
  const okno = (x, y, rr, kotek, nr) => {
    const ys = Math.sin(t * 2.4 + nr * 2) * (t ? 4 : 0);
    kolo(x, y, rr + 9, '#e8743b');
    kolo(x, y, rr, '#4a3a86');
    ctx.save();
    kolo(x, y, rr);
    ctx.clip();
    ustawione(x, y + 10 + ys, rr / 64, 0, () => glowaKotka(KOTKI[kotek], t, nr));
    ctx.restore();
    ramka(x - rr, y + rr - 7, rr * 2, 13, 6, '#ffc933');
    for (const sx of [-1, 1]) lapka(x + sx * rr * 0.45, y + rr - 7, KOTKI[kotek].kolor, 0.75);
  };
  okno(400, 200, 40, 'fiolet', 0);
  okno(374, 312, 44, 'rudy', 1);
  okno(428, 420, 46, 'bialy', 2);
  // drzwi i kotek na trawie
  ramka(344, 486, 60, 76, 28, '#7a4a2a');
  ramka(350, 493, 48, 69, 23, '#b0713a');
  kolo(389, 530, 4, '#ffc933');
  ustawione(512, 506, 1, 0, () => {
    const o = Math.sin(t * 3) * (t ? 10 : 0);
    ctx.beginPath();
    ctx.moveTo(30, 44);
    ctx.bezierCurveTo(78, 48, 76, 4, 62 + o, -14);
    obrys(KOTKI.szary.kolor, 13);
    elipsa(0, 26, 36, 38, KOTKI.szary.kolor);
    elipsa(0, 34, 20, 24, '#dfe4f2');
    lapka(-16, 60, KOTKI.szary.kolor);
    lapka(16, 60, KOTKI.szary.kolor);
    ustawione(0, -30, 0.72, 0, () => glowaKotka(KOTKI.szary, t, 3));
  });
}


// =====================================================
//   4. KOTKA PIANKA – kąpiel z bąbelkami
// =====================================================
function obrazKapiel(t) {
  // kafelki
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 6; j++) {
      ramka(i * 80 + 2, j * 80 + 2, 76, 76, 8, (i + j) % 2 ? '#58b7c4' : '#6cc8d0');
      if ((i * 3 + j * 5) % 7 === 0) kwiatek(i * 80 + 40, j * 80 + 40, 2, '#c5f1ef');
    }
  }
  ctx.fillStyle = '#8a5a86';
  ctx.fillRect(0, 470, 800, 130);
  for (let i = 0; i < 6; i++) linia([i * 160 - 40, 600, i * 160 + 40, 470], '#764a74', 5);
  ctx.fillStyle = '#fff4e2';
  ctx.fillRect(0, 462, 800, 13);

  // okno z księżycem
  ramka(48, 46, 168, 190, 20, '#fff4e2');
  ramka(62, 60, 140, 162, 12, '#2d2a6e');
  kolo(152, 112, 28, '#ffe7a0');
  kolo(164, 104, 25, '#2d2a6e');
  for (const [x, y] of [[86, 92], [102, 148], [170, 180], [84, 196]]) rysujGwiazdke(x, y, 8, '#ffe7a0');
  ramka(128, 60, 8, 162, 0, '#fff4e2');
  // półka z kolorowymi butelkami
  ramka(566, 188, 196, 16, 6, '#b0713a');
  ramka(584, 124, 36, 64, 9, '#ff7f9f');
  ramka(593, 108, 18, 18, 4, '#fff4e2');
  ramka(634, 100, 44, 88, 12, '#ffc933');
  ramka(646, 86, 20, 16, 4, '#e8743b');
  rysujSerce(656, 146, 14, '#e8743b');
  ramka(694, 138, 50, 50, 14, '#9a7be8');
  kolo(719, 136, 17, '#d7c8ff');
  // ręcznik
  ramka(608, 262, 128, 9, 4, '#fff4e2');
  ramka(624, 264, 92, 142, 8, '#f0793f');
  ramka(624, 364, 92, 12, 0, '#ffd23f');
  ramka(624, 384, 92, 7, 0, '#ffd23f');

  // dywanik
  elipsa(400, 566, 300, 36, '#ffd23f');
  elipsa(400, 566, 264, 27, '#ff9d45');

  // kotka
  const y = Math.sin(t * 2) * (t ? 5 : 0);
  const ogon = Math.sin(t * 2.6) * (t ? 14 : 0);
  ctx.beginPath();
  ctx.moveTo(556, 370);
  ctx.bezierCurveTo(590, 310, 520, 276, 560 + ogon, 226);
  obrys(KOTKI.kremowy.lata, 26);
  ustawione(380, 236 + y, 1.75, Math.sin(t * 1.4) * 0.04, () => {
    elipsa(0, 74, 46, 50, KOTKI.kremowy.kolor);
    glowaKotka(KOTKI.kremowy, t, 0);
    // czepek z piany
    for (const [x, yy, r] of [[-24, -50, 16], [0, -60, 21], [24, -50, 16], [-6, -80, 13], [10, -92, 8]]) kolo(x, yy, r, '#ffffff');
    for (const [x, yy] of [[-28, -46], [4, -54], [26, -44]]) kreska(x, yy, 7, 0.3, 2.4, '#bfe4ee', 2.5);
  });

  // piana i wanna
  for (let i = 0; i < 13; i++) kolo(170 + i * 39, 374 - (i % 3) * 13, 31 + (i % 2) * 8, i % 2 ? '#ffffff' : '#e4f7fb');
  ramka(140, 378, 530, 152, 74, '#e6507a');
  ramka(140, 378, 530, 56, 10, '#e6507a');
  ramka(122, 364, 566, 34, 17, '#ff86a6');
  for (let i = 0; i < 6; i++) kolo(202 + i * 81, 462, 15, '#ffd0de');
  for (const sx of [-1, 1]) {
    kolo(405 + sx * 176, 538, 20, '#ffc933');
    lapka(380 + sx * 72, 370, KOTKI.kremowy.kolor, 1.8);
  }
  // kaczuszka na brzegu
  ustawione(602, 338, 1, Math.sin(t * 3) * 0.09, () => {
    elipsa(0, 6, 40, 25, '#ffd23f');
    wielokat([30, 4, 54, -14, 44, 16], '#ffd23f');
    kolo(-22, -24, 23, '#ffd23f');
    elipsa(-46, -20, 13, 7, '#f07f1d');
    kolo(-28, -29, 4.5, '#2a1f33');
    kreska(8, 2, 13, 0.2, 2.8, '#e0a92f', 5);
  });
  // bąbelki lecą do góry
  const los = losowaZNasiona(17);
  for (let i = 0; i < 17; i++) {
    const r = 10 + los() * 21;
    const x = 60 + los() * 690 + Math.sin(t * 1.4 + i) * 10;
    const yy = ((los() * 430 - t * (24 + i * 2)) % 470 + 470) % 470 - 20;
    kolo(x, yy, r, 'rgba(255, 255, 255, 0.22)');
    obrys(i % 3 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 190, 230, 0.95)', 3.5);
    kolo(x - r * 0.35, yy - r * 0.35, r * 0.2, '#ffffff');
  }
}


// =====================================================
//   5. KOCI BALON – trzy kotki w podróży
// =====================================================
function obrazBalon(t) {
  niebo('#3fb0e8', '#a9e4f2', '#e9f8d8');
  // tęcza
  ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((k, i) => kreska(190, 520, 350 - i * 17, Math.PI, Math.PI * 2, k, 18));
  chmurka(112 + Math.sin(t * 0.4) * 20, 92, 1.25);
  chmurka(690 + Math.sin(t * 0.4 + 2) * 20, 226, 1.1);
  chmurka(640 + Math.sin(t * 0.3 + 1) * 14, 62, 0.8);
  wzgorze([470, 440, 490, 470, 410, 450], '#8ad06a');
  wzgorze([540, 500, 530, 545, 500, 520], '#5fb850');
  // rzeka, wiatrak i drzewa
  ctx.beginPath();
  ctx.moveTo(560, 600);
  ctx.bezierCurveTo(520, 560, 680, 540, 640, 492);
  ctx.bezierCurveTo(632, 478, 650, 468, 644, 452);
  obrys('#4aa8e6', 30);
  ustawione(92, 486, 1, 0, () => {
    wielokat([-32, 44, -20, -56, 20, -56, 32, 44], '#fff4e2');
    wielokat([-27, -54, 0, -88, 27, -54], '#e8563f');
    ramka(-10, 12, 20, 32, 9, '#8a5233');
    kolo(0, -24, 8, '#5cc0f5');
    ustawione(0, -56, 1, 0.5 + t * 1.2, () => {
      for (let i = 0; i < 4; i++) ustawione(0, 0, 1, (i * Math.PI) / 2, () => { linia([0, 0, 0, -68], '#7a4a2a', 5); ramka(2, -68, 17, 46, 3, '#ffd23f'); });
      kolo(0, 0, 8, '#7a4a2a');
    });
  });
  drzewko(200, 560, 1.1, '#2f8f4a');
  drzewko(706, 520, 1.3, '#2f8f4a');
  drzewko(764, 560, 1.1, '#49ab4c');
  drzewko(30, 588, 1, '#49ab4c');
  for (const [x, y, k] of [[130, 574, '#ff7fb2'], [270, 570, '#ffffff'], [340, 584, '#ffc933'], [420, 574, '#ff7fb2'], [494, 584, '#ffffff'], [660, 580, '#ff7fb2']]) kwiatek(x, y, 1.1, k);

  // balon
  ustawione(410 + Math.sin(t * 0.8) * 10, Math.sin(t * 1.3) * 11, 1, Math.sin(t * 0.8) * 0.025, () => {
    const ksztalt = () => {
      ctx.beginPath();
      ctx.moveTo(-46, 330);
      ctx.bezierCurveTo(-100, 264, -168, 236, -168, 158);
      ctx.bezierCurveTo(-168, -24, 168, -24, 168, 158);
      ctx.bezierCurveTo(168, 236, 100, 264, 46, 330);
      ctx.closePath();
    };
    ctx.save();
    ksztalt();
    ctx.clip();
    ctx.fillStyle = '#7b4fd6';
    ctx.fillRect(-180, 0, 360, 340);
    elipsa(0, 160, 118, 190, '#ff8a3c');
    elipsa(0, 160, 64, 190, '#ffd23f');
    ctx.fillStyle = '#2ea69b';
    ctx.fillRect(-180, 168, 360, 44);
    for (let i = -4; i <= 4; i++) rysujGwiazdke(i * 40, 190, 14, '#fff4e2');
    ctx.globalAlpha = 0.2;
    elipsa(-86, 84, 34, 58, '#ffffff', 0.5);
    ctx.restore();
    ctx.globalAlpha = 1;
    for (const x of [-46, -16, 16, 46]) linia([x, 328, x * 1.6, 400], '#6b4426', 4);
    ramka(-50, 322, 100, 14, 6, '#2ea69b');
    wielokat([-10, 372, 0, 338 - Math.abs(Math.sin(t * 9)) * 8, 10, 372], '#ff6a2b');
    // kotki
    [['szary', -56, 0], ['bialy', 56, 1], ['rudy', 0, 2]].forEach(([k, x, nr]) => {
      const y = 408 + (nr === 2 ? 6 : 0) + Math.sin(t * 2.5 + nr * 2) * (t ? 4 : 0);
      ustawione(x, y, nr === 2 ? 0.66 : 0.58, 0, () => glowaKotka(KOTKI[k], t, nr));
    });
    // kosz
    wielokat([-92, 436, 92, 436, 76, 526, -76, 526], '#c98445');
    for (let r = 0; r < 4; r++) for (let i = -4 + (r % 2) * 0.5; i <= 4; i++) if (Math.abs(i * 19) < 74) ramka(i * 19 - 8, 456 + r * 18, 16, 8, 4, '#a5662f');
    ramka(-100, 428, 200, 18, 9, '#8a5233');
    for (const x of [-72, -42, -14, 14, 42, 72]) lapka(x, 432, KOTKI[x < -30 ? 'szary' : x > 30 ? 'bialy' : 'rudy'].kolor, 0.66);
    // macha chorągiewką
    ustawione(104, 440, 1, 0.35 + Math.sin(t * 4) * (t ? 0.16 : 0), () => {
      ramka(-3, -86, 6, 90, 3, '#6b4426');
      wielokat([3, -86, 56, -70, 3, -52], '#e6507a');
    });
  });
}


// =====================================================
//   6. KOTEK KOMETEK – spacer po serowym księżycu
// =====================================================
function obrazKosmos(t) {
  niebo('#14123f', '#2c2472', '#5a3394');
  const los = losowaZNasiona(33);
  for (let i = 0; i < 60; i++) kolo(los() * 800, los() * 440, (1.2 + los() * 2.2) * (t ? 0.75 + 0.35 * Math.sin(t * 2.4 + i) : 1), i % 4 ? '#ffffff' : '#ffd9f0');
  // mgławica
  rysujPoswiate(210, 150, 230, '#d94f9f', 0.4);
  rysujPoswiate(640, 330, 220, '#3f9fe0', 0.4);
  // planety
  ustawione(128, 128, 1, -0.3, () => {
    kolo(0, 0, 58, '#ff8a4a');
    ctx.save();
    kolo(0, 0, 58);
    ctx.clip();
    for (const [y, k] of [[-34, '#ffb37a'], [-4, '#e8663a'], [26, '#ffb37a']]) ramka(-60, y, 120, 14, 0, k);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, 4, 96, 24, 0, -0.35, Math.PI + 0.35);
    obrys('#ffe08a', 11);
  });
  kolo(676, 110, 50, '#3fb5a9');
  elipsa(660, 94, 19, 12, '#8fe6c8', 0.4);
  elipsa(694, 126, 22, 13, '#8fe6c8', -0.3);
  kolo(676, 72, 7, '#8fe6c8');
  kolo(408, 56, 22, '#ff8fbf');
  kolo(401, 50, 6, '#ffc9e0');
  // kometa
  const kx = ((t * 130 + 530) % 1300) - 200;
  ustawione(560 - kx * 0.6 + 100, 130 + kx * 0.25, 1, -0.4, () => {
    wielokat([0, -11, 130, -26, 96, 0, 130, 22, 0, 11], 'rgba(255, 224, 130, 0.65)');
    rysujGwiazdke(0, 0, 25, '#ffd23f', t);
  });

  // serowy księżyc
  elipsa(400, 628, 560, 168, '#ffc93f');
  elipsa(400, 648, 560, 168, '#f2ae2b');
  for (const [x, y, rx] of [[84, 542, 34], [222, 502, 25], [300, 568, 42], [566, 506, 28], [636, 566, 40], [750, 544, 26], [470, 580, 22]]) {
    elipsa(x, y, rx, rx * 0.5, '#d18a17');
    elipsa(x, y + 4, rx * 0.86, rx * 0.38, '#b87410');
  }
  // rakieta z rybią płetwą
  ustawione(656, 392, 1.02, 0.1, () => {
    for (const sx of [-1, 1]) wielokat([sx * 30, 40, sx * 70, 104, sx * 26, 88], '#e8563f');
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.bezierCurveTo(62, -62, 54, 40, 32, 92);
    ctx.lineTo(-32, 92);
    ctx.bezierCurveTo(-54, 40, -62, -62, 0, -118);
    ctx.fillStyle = '#eef0ff';
    ctx.fill();
    wielokat([0, -120, 31, -78, -31, -78], '#e8563f');
    kolo(0, -24, 25, '#e8563f');
    kolo(0, -24, 18, '#7fd4ff');
    kolo(-6, -30, 5, '#ffffff');
    rysujSerce(0, 36, 17, '#ff8fbf');
    ramka(-28, 88, 56, 13, 4, '#6d688f');
  });
  // myszka z flagą
  ustawione(140, 468 - Math.abs(Math.sin(t * 3)) * 16, 1, 0, () => {
    ramka(38, -88, 6, 126, 3, '#eef0ff');
    const f = Math.sin(t * 4) * 5;
    ctx.beginPath();
    ctx.moveTo(44, -86);
    ctx.quadraticCurveTo(70, -96 + f, 98, -82 + f);
    ctx.lineTo(98, -38 + f);
    ctx.quadraticCurveTo(70, -52 + f, 44, -42);
    ctx.closePath();
    ctx.fillStyle = '#35c97b';
    ctx.fill();
    rysujGwiazdke(70, -66 + f * 0.6, 13, '#ffd23f');
    elipsa(0, 14, 26, 29, '#eef0ff');
    linia([20, 6, 40, -4], '#eef0ff', 11);
    elipsa(-12, 42, 13, 8, '#e8563f');
    elipsa(12, 42, 13, 8, '#e8563f');
    for (const sx of [-1, 1]) { kolo(sx * 23, -42, 16, '#b7a8c9'); kolo(sx * 23, -42, 9, '#ffb3c4'); }
    elipsa(0, -22, 27, 24, '#b7a8c9');
    ustawione(0, -25, 1, 0, () => buzia(10, 4.6, mrugnij(t, 2)));
    kolo(0, -14, 4.5, '#f0607f');
    kreska(0, -13, 8, 0.4, 2.74, '#2a1f33', 2.5);
  });

  // Kometek
  ustawione(394, 322 - Math.abs(Math.sin(t * 1.8)) * 34, 1.1, Math.sin(t * 1.8) * 0.07, () => {
    const kombinezon = '#f3f4ff';
    const ogon = Math.sin(t * 3) * (t ? 14 : 0);
    ctx.beginPath();
    ctx.moveTo(34, 118);
    ctx.bezierCurveTo(96, 124, 78, 66, 106 + ogon, 48);
    obrys(KOTKI.fiolet.kolor, 17);
    ramka(-58, 40, 116, 84, 22, '#3f8ae0');
    linia([-24, 122, -28, 158], kombinezon, 34);
    linia([24, 122, 28, 158], kombinezon, 34);
    elipsa(-33, 172, 27, 15, '#ff8a3c');
    elipsa(33, 172, 27, 15, '#ff8a3c');
    linia([-42, 62, -84, 92], kombinezon, 27);
    kolo(-90, 96, 17, '#ff8a3c');
    const m = Math.sin(t * 6) * (t ? 10 : 0);
    linia([42, 62, 88, 18 + m], kombinezon, 27);
    kolo(95, 10 + m, 17, '#ff8a3c');
    elipsa(0, 86, 50, 52, kombinezon);
    ramka(-27, 72, 54, 35, 9, '#4a4480');
    kolo(-13, 89, 7, '#ff5f6f');
    kolo(4, 89, 5, '#ffd23f');
    kolo(17, 89, 5, '#35c97b');
    // hełm
    kolo(0, -24, 89, '#f3f4ff');
    kolo(0, -24, 78, '#3a4f9e');
    ustawione(0, -8, 0.98, 0, () => glowaKotka(KOTKI.fiolet, t, 0));
    kolo(0, -24, 78, 'rgba(160, 215, 255, 0.16)');
    kreska(0, -24, 66, 3.5, 4.3, 'rgba(255, 255, 255, 0.85)', 8);
    ramka(-38, 48, 76, 15, 7, '#ffc933');
    linia([0, -112, 0, -136], '#b9b8d6', 6);
    kolo(0, -140, 10, '#ff5f6f');
  });
}


// =====================================================
//   LISTA OBRAZKÓW
//   mow = co mówi Helenka, kiedy obrazek jest ułożony
// =====================================================
const OBRAZKI = [
  { id: 'swietlik', nazwa: 'Superświetlik Błysk', rysuj: obrazSwietlik, mow: 'Superświetlik Błysk świeci nad miastem!' },
  { id: 'latarnia', nazwa: 'Kocia latarnia', rysuj: obrazLatarnia, mow: 'W latarni mieszkają kotki!', miauczy: true },
  { id: 'lama', nazwa: 'Superlama Pompon', rysuj: obrazLama, mow: 'Superlama Pompon leci na pomoc!' },
  { id: 'kapiel', nazwa: 'Kotka Pianka', rysuj: obrazKapiel, mow: 'Kotka Pianka bierze kąpiel!', miauczy: true },
  { id: 'balon', nazwa: 'Koci balon', rysuj: obrazBalon, mow: 'Kotki lecą balonem!', miauczy: true },
  { id: 'kosmos', nazwa: 'Kotek Kometek', rysuj: obrazKosmos, mow: 'Kotek Kometek jest na księżycu!', miauczy: true },
];
