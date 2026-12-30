'use strict';

// =====================================================
//   FRY! FRY! FRYTECZKI! – plansze, czyli gdzie latają ziemniaki
//   Każdy etap to następna plansza z listy PLANSZE (na dole pliku).
// =====================================================

const WYSOKOSC_LAKI = 66;       // ile kroków od dołu ekranu zaczyna się ziemia

// ---------- NARZĘDZIA ----------
// Stawia coś co kawałek, za każdym razem trochę inaczej
function rozstaw(szer, co, ziarno, zrob) {
  for (let i = 0; i * co < szer + co; i++) zrob((i + 0.15 + przypadek(i + ziarno) * 0.7) * co, 0.8 + przypadek(i + ziarno + 50) * 0.45, i);
}

// Pionowe przejście kolorów: pierwszy kolor na górze, ostatni na dole
function pion(p, gora, dol, kolory) {
  const g = p.c.createLinearGradient(0, gora, 0, dol);
  kolory.forEach((k, i) => g.addColorStop(i / (kolory.length - 1), k));
  return g;
}

// Kilka kół zlanych w jeden kształt, np. chmura albo korona drzewa
function kepa(p, kola, farba) {
  const c = p.c;
  c.fillStyle = farba;
  c.beginPath();
  for (const [x, y, r] of kola) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, Math.PI * 2);
  }
  c.fill();
}

// Rysuje kształt krzywymi: tablica [x, y] to prosta, [ax, ay, x, y] to łuk
function ksztalt(p, punkty, farba) {
  const c = p.c;
  c.fillStyle = farba;
  c.beginPath();
  for (const q of punkty) {
    if (q.length === 2) c.lineTo(q[0], q[1]);
    else c.quadraticCurveTo(q[0], q[1], q[2], q[3]);
  }
  c.closePath();
  c.fill();
}

function luk(p, x1, y1, ax, ay, x2, y2, grubosc, kolor) {
  const c = p.c;
  c.strokeStyle = kolor;
  c.lineWidth = grubosc;
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(ax, ay, x2, y2);
  c.stroke();
}

// Miękka plama światła albo cienia
function plama(p, x, y, rx, ry, kolor) {
  const c = p.c;
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, kolor);
  g.addColorStop(1, `${kolor.slice(0, 7)}00`);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Mgiełka: zabarwia dół tego, co już jest narysowane na tej warstwie. Dzięki niej dalekie rzeczy są bledsze.
function mgielka(p, szer, gora, dol, kolor) {
  const c = p.c;
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = pion(p, gora, dol, [`${kolor.slice(0, 7)}00`, kolor]);
  c.fillRect(0, gora, szer, dol - gora + 40);
  c.restore();
}


// ---------- GÓRY I WZGÓRZA ----------
// Krawędź skały: z a do b, ale nierówno
function skala(a, b, ile, ziarno, jak) {
  const wynik = [];
  for (let i = 1; i <= ile; i++) {
    const t = i / ile;
    const j = i === ile ? 0 : (przypadek(ziarno + i) - 0.5) * jak;
    wynik.push([a[0] + (b[0] - a[0]) * t + j, a[1] + (b[1] - a[1]) * t + j * 0.5]);
  }
  return wynik;
}

function szczyt(p, x, G, w, h, ziarno, o) {
  const czubek = [x, G - h];
  const lewy = [x - w, G + 6];
  const prawy = [x + w * 0.9, G + 6];
  const lewaKrawedz = skala(lewy, czubek, 7, ziarno, w * 0.13);
  const prawaKrawedz = skala(czubek, prawy, 7, ziarno + 20, w * 0.13);
  const c = p.c;
  ksztalt(p, [lewy, ...lewaKrawedz, ...prawaKrawedz], pion(p, G - h, G, o.jasne));
  // strona w cieniu
  const gran = skala([x + w * 0.12, G + 6], czubek, 6, ziarno + 40, w * 0.26);
  ksztalt(p, [czubek, ...prawaKrawedz, [x + w * 0.12, G + 6], ...gran], pion(p, G - h, G, o.ciemne));
  // mniejsze granie
  for (const [t, dl] of [[2, 0.3], [4, 0.22]]) {
    const [a, b] = lewaKrawedz[t];
    ksztalt(p, [[a, b], [a + w * dl * 0.5, b + h * dl], [a + w * dl * 0.2, b + h * dl * 1.7], [a + w * dl * 0.05, b + h * dl]], `${o.ciemne[0]}66`);
  }
  if (!o.snieg) return;
  // śnieżna czapa z postrzępionym dołem
  c.save();
  c.beginPath();
  for (const [a, b] of [lewy, ...lewaKrawedz, ...prawaKrawedz]) c.lineTo(a, b);
  c.closePath();
  c.clip();
  const dol = (dx) => G - h * 0.56 + przypadek(ziarno + 70 + dx) * h * 0.16;
  const zabki = [];
  for (let i = 0; i <= 10; i++) zabki.push([x + w * 0.6 - (i / 10) * w * 1.2, dol(i) + (i % 2 ? h * 0.09 : -h * 0.05)]);
  ksztalt(p, [[x - w, G - h * 1.1], [x + w, G - h * 1.1], ...zabki], o.snieg[0]);
  c.beginPath();
  for (const [a, b] of [czubek, ...prawaKrawedz, [x + w * 0.12, G + 6], ...gran]) c.lineTo(a, b);
  c.closePath();
  c.clip();
  ksztalt(p, [[x - w, G - h * 1.1], [x + w, G - h * 1.1], ...zabki], o.snieg[1]);
  c.restore();
}

function gory(p, szer, G, o) {
  // najpierw niższe z tyłu, potem wyższe z przodu
  rozstaw(szer, o.co * 0.8, o.ziarno, (x, r, i) => szczyt(p, x, G, o.co * 0.75 * r, o.wysokosc * 0.62 * r, o.ziarno + i * 7, { ...o, jasne: o.dalsze, ciemne: o.dalsze.map((k) => zmieszaj(k, o.ciemne[0], 0.3)) }));
  rozstaw(szer, o.co, o.ziarno + 300, (x, r, i) => szczyt(p, x, G, o.co * 0.72 * r, o.wysokosc * 0.92 * r, o.ziarno + 500 + i * 9, o));
  mgielka(p, szer, G - o.wysokosc * 0.7, G, `${o.mgla}dd`);
}

// Łagodne wzgórza. Zwraca funkcję, która mówi, jak wysoko jest grunt w miejscu x.
function wzgorza(p, szer, G, o) {
  const wys = (x) => G - o.baza - (0.5 + 0.5 * Math.sin(x / o.dlugosc + o.ziarno)) * o.wysokosc * 0.7 - fala(x / (o.dlugosc * 0.8), o.ziarno) * o.wysokosc * 0.3;
  const c = p.c;
  c.save();
  c.beginPath();
  c.moveTo(0, G + 12);
  for (let x = 0; x <= szer + 4; x += 3) c.lineTo(x, wys(x));
  c.lineTo(szer + 4, G + 12);
  c.closePath();
  c.fillStyle = pion(p, G - o.baza - o.wysokosc, G + 8, o.kolory);
  c.fill();
  c.clip();
  // plamy światła i cienia na zboczach
  rozstaw(szer, 55, o.ziarno + 7, (x, r, i) => plama(p, x, wys(x) + 8 + r * 6, 34 * r, 11 * r, i % 2 ? `${o.kolory[0]}aa` : `${o.kolory[o.kolory.length - 1]}77`));
  if (o.pola) {
    // zaorane pola w paski
    rozstaw(szer, 130, o.ziarno + 11, (x, r, i) => {
      const y = wys(x) + 5;
      const k = o.pola[i % o.pola.length];
      ksztalt(p, [[x - 26 * r, y + 13], [x - 14 * r, y], [x, y - 3, x + 17 * r, y + 1], [x + 32 * r, y + 14], [x, y + 9, x - 26 * r, y + 13]], k);
      for (let j = 0; j < 6; j++) luk(p, x - 12 * r + j * 5.4 * r, y, x - 15 * r + j * 7 * r, y + 6, x - 21 * r + j * 9.6 * r, y + 13, 0.6, '#3a5a2038');
    });
  }
  c.restore();
  // jasny brzeg wzgórza
  c.strokeStyle = `${zmieszaj(o.kolory[0], '#ffffff', 0.35)}99`;
  c.lineWidth = 0.8;
  c.beginPath();
  for (let x = 0; x <= szer + 4; x += 3) c.lineTo(x, wys(x) + 0.4);
  c.stroke();
  return wys;
}

// Las w oddali: drzewa różnej wielkości, każde z ciemnym spodem i jasnym czubkiem
function lasek(p, szer, wys, o) {
  const [ciemny, sredni, jasny] = o.kolory;
  rozstaw(szer, 5.2, o.ziarno, (x, r, i) => {
    const gestosc = fala(x / 46, o.ziarno);
    const los = przypadek(i + o.ziarno + 500);
    if (gestosc + (los - 0.5) * 0.2 < 0.48) return;
    const q = (2.6 + r * 1.6 + los * 3) * (o.r || 1);
    const y = wys(x) + 1.5 + przypadek(i + o.ziarno) * 3;
    const odcien = zmieszaj(sredni, los > 0.5 ? jasny : ciemny, Math.abs(los - 0.5) * 0.9);
    if (i % 6 === 4) {
      // wysmukła topola
      ksztalt(p, [[x, y - q * 3.4], [x + q * 1.1, y - q, x + q * 0.4, y], [x - q * 0.4, y], [x - q * 1.1, y - q, x, y - q * 3.4]], pion(p, y - q * 3.2, y, [zmieszaj(odcien, jasny, 0.4), odcien, ciemny]));
      return;
    }
    const kola = [[x, y - q * 1.15, q * 0.75]];
    for (let j = 0; j < 7; j++) kola.push([x + Math.cos(j * 0.9) * q * 0.62, y - q * (0.95 + Math.sin(j * 0.9) * 0.5), q * (0.36 + przypadek(i * 7 + j) * 0.2)]);
    p.prost(x - q * 0.12, y - q * 0.5, q * 0.24, q * 0.7, ciemny);
    kepa(p, kola, pion(p, y - q * 2, y - q * 0.2, [zmieszaj(odcien, jasny, 0.75), odcien, ciemny]));
  });
}

function wioska(p, x, y, dach) {
  for (const [dx, dy, w] of [[-20, 1, 8], [-7, -1, 9], [16, 1, 8.5]]) {
    p.prost(x + dx, y + dy - 6, w, 7, ['#d8c8b0', '#fff6e4']);
    p.wielokat([[x + dx - 1.4, y + dy - 5.6], [x + dx + w * 0.5, y + dy - 11], [x + dx + w + 1.4, y + dy - 5.6]], [zmieszaj(dach, '#3a1030', 0.3), dach]);
    p.prost(x + dx + w * 0.25, y + dy - 3.8, 1.6, 2, '#5a6a8a');
    p.prost(x + dx + w * 0.62, y + dy - 3.8, 1.6, 2, '#5a6a8a');
  }
  // kościółek
  p.prost(x + 5, y - 8, 9, 9, ['#d8c8b0', '#fff6e4']);
  p.prost(x + 5, y - 15, 4.4, 15, ['#e4d6c0', '#fffaf0']);
  p.wielokat([[x + 4.2, y - 15], [x + 7.2, y - 23], [x + 10.2, y - 15]], [zmieszaj(dach, '#3a1030', 0.3), dach]);
  p.wielokat([[x + 9.4, y - 8], [x + 11, y - 12], [x + 15.4, y - 8]], dach);
}


// ---------- DRZEWA I KRZAKI ----------
// Kępka liści: kilka kół dookoła środka
const kepkaLisci = (x, y, r, ziarno) => {
  const kola = [[x, y, r * 0.72]];
  for (let i = 0; i < 9; i++) {
    const kat = (i / 9) * Math.PI * 2 + przypadek(ziarno + i);
    kola.push([x + Math.cos(kat) * r * 0.62, y + Math.sin(kat) * r * 0.5, r * (0.3 + przypadek(ziarno + i + 20) * 0.16)]);
  }
  return kola;
};

// Pojedyncze listki, żeby korona nie była gładka
function listki(p, ile, x, y, rx, ry, r, ziarno, kolory) {
  const c = p.c;
  for (let i = 0; i < ile; i++) {
    const kat = przypadek(ziarno + i) * Math.PI * 2;
    const d = Math.sqrt(przypadek(ziarno + i + 700));
    c.fillStyle = kolory[i % kolory.length];
    c.beginPath();
    c.ellipse(x + Math.cos(kat) * d * rx, y + Math.sin(kat) * d * ry, r, r * 0.5, przypadek(ziarno + i + 90) * 3, 0, Math.PI * 2);
    c.fill();
  }
}

function drzewo(p, x, G, r, pien, liscie) {
  const ziarno = Math.round(x) + 1000;
  const [ciemny, , jasny] = odcienie(pien, 0.45, 0.25);
  plama(p, x + 4 * r, G + 9, 34 * r, 7, '#1a203a66');
  // pień rozszerza się przy ziemi i rozgałęzia u góry
  const c = p.c;
  const kora = c.createLinearGradient(x - 6 * r, 0, x + 6 * r, 0);
  [ciemny, pien, jasny].forEach((k, i) => kora.addColorStop(i / 2, k));
  ksztalt(p, [[x - 11 * r, G + 12], [x - 5 * r, G + 4, x - 4.6 * r, G - 14 * r], [x - 4 * r, G - 36 * r, x - 6 * r, G - 48 * r], [x - 9 * r, G - 58 * r, x - 17 * r, G - 66 * r], [x - 13 * r, G - 66 * r], [x - 5 * r, G - 60 * r, x - 1 * r, G - 52 * r],
    [x, G - 60 * r, x + 1 * r, G - 70 * r], [x + 4 * r, G - 70 * r], [x + 4 * r, G - 60 * r, x + 5 * r, G - 52 * r], [x + 9 * r, G - 60 * r, x + 16 * r, G - 66 * r], [x + 19 * r, G - 64 * r], [x + 9 * r, G - 54 * r, x + 5.4 * r, G - 40 * r], [x + 4 * r, G - 14 * r, x + 5 * r, G], [x + 6 * r, G + 6, x + 12 * r, G + 12]], kora);
  for (let i = 0; i < 6; i++) luk(p, x + (i - 2.6) * 1.5 * r, G + 4, x + (i - 2) * 1.2 * r, G - 20 * r, x + (i - 2.6) * 1.4 * r, G - (26 + przypadek(ziarno + i) * 16) * r, 0.6, i % 2 ? `${ciemny}aa` : `${jasny}88`);

  // korona: ciemne tło, potem kępki od dołu do góry i na końcu listki
  const Y = G - 82 * r;
  const tlo = [[x, Y, 22 * r]];
  for (let i = 0; i < 14; i++) {
    const kat = (i / 14) * Math.PI * 2;
    tlo.push([x + Math.cos(kat) * 25 * r, Y + Math.sin(kat) * 18 * r, (8 + przypadek(ziarno + i) * 4) * r]);
  }
  kepa(p, tlo, pion(p, Y - 28 * r, Y + 28 * r, [liscie[1], liscie[0]]));
  const kepki = [];
  for (let i = 0; i < 17; i++) {
    const kat = i * 2.4;
    const d = Math.sqrt((i + 0.4) / 17);
    kepki.push([x + Math.cos(kat) * d * 26 * r, Y - 2 * r + Math.sin(kat) * d * 20 * r, (8 + przypadek(ziarno + i + 40) * 3.5) * r, i]);
  }
  kepki.sort((a, b) => b[1] - a[1]);
  for (const [a, b, q, i] of kepki) {
    kepa(p, kepkaLisci(a, b + q * 0.22, q, ziarno + i * 30), `${liscie[0]}99`);
    kepa(p, kepkaLisci(a, b, q, ziarno + i * 30), pion(p, b - q, b + q, [liscie[2], liscie[1]]));
    kepa(p, kepkaLisci(a + q * 0.2, b - q * 0.38, q * 0.5, ziarno + i * 30 + 9), `${liscie[3]}77`);
  }
  listki(p, 90, x, Y, 33 * r, 26 * r, 1.7 * r, ziarno, [`${liscie[3]}cc`, `${liscie[2]}cc`, `${liscie[0]}88`]);
  c.save();
  c.globalAlpha = 0.5;
  plama(p, x + 12 * r, Y - 14 * r, 20 * r, 14 * r, `${liscie[3]}88`);
  c.restore();
}

function krzak(p, x, G, r, liscie, kwiatki) {
  const ziarno = Math.round(x) + 3000;
  plama(p, x, G + 9, 30 * r, 6, '#1a203a55');
  const kepki = [[-15, 0, 10], [15, 1, 10], [0, 1, 12], [-8, -8, 10], [9, -7, 10], [0, -13, 9]];
  kepa(p, kepki.map(([a, b, q]) => [x + a * r, G + 2 + b * r, q * 1.05 * r]), liscie[0]);
  kepki.forEach(([a, b, q], i) => {
    kepa(p, kepkaLisci(x + a * r, G + b * r, q * r, ziarno + i * 25), pion(p, G + (b - q) * r, G + (b + q) * r, [liscie[2], liscie[1]]));
  });
  listki(p, 40, x, G - 3 * r, 24 * r, 15 * r, 1.6 * r, ziarno, [liscie[3] || liscie[2], `${liscie[0]}99`]);
  if (kwiatki) for (let i = 0; i < 10; i++) kwiat(p, x + (przypadek(ziarno + i) - 0.5) * 40 * r, G + 2 - przypadek(ziarno + i + 30) * 16 * r, 1.7, kwiatki);
}

function kwiat(p, x, y, r, kolor) {
  const c = p.c;
  c.fillStyle = kolor;
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - 1.57;
    c.moveTo(x, y);
    c.ellipse(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.8, r * 0.58, a, 0, Math.PI * 2);
  }
  c.fill();
  p.kolo(x, y, r * 0.5, r * 0.5, '#ffd23f');
}

// Świerk: piętra gałęzi, które wyginają się w dół
function swierk(p, x, G, r, kolory, snieg) {
  plama(p, x, G + 8, 26 * r, 6 * r, '#101a3a55');
  p.slupek(x - 2.6 * r, G - 14 * r, 5.2 * r, 14 * r + 9 * Math.min(1, r), ['#33211e', '#7a5236']);
  for (let i = 0; i < 7; i++) {
    const dol = G - (8 + i * 12.4) * r;
    const w = (27 - i * 3.5) * r;
    const gora = dol - 25 * r;
    // dolny brzeg z obwisłych gałązek
    const brzeg = [];
    for (let j = 0; j < 6; j++) {
      const a = x + w - ((j + 1) * w * 2) / 6;
      const srodek = a + w / 6;
      const wyzej = (Math.abs(srodek - x) / w) * 3 * r;
      brzeg.push([srodek, dol + 7 * r - wyzej, a, dol - (j === 5 ? 0 : 2.5 * r - wyzej * 0.5)]);
    }
    const pietro = [[x, gora], [x + w * 0.3, dol - 8 * r, x + w, dol], ...brzeg, [x - w * 0.3, dol - 8 * r, x, gora]];
    ksztalt(p, pietro, pion(p, gora, dol + 4 * r, [kolory[2], kolory[1], kolory[0]]));
    ksztalt(p, [[x, gora], [x - w * 0.3, dol - 8 * r, x - w, dol], [x - w * 0.5, dol + 4 * r, x - w * 0.1, dol + 3 * r], [x - w * 0.12, dol - 8 * r, x, gora]], `${kolory[0]}88`);
    for (let j = -2; j <= 2; j++) luk(p, x + j * w * 0.1, dol - 12 * r, x + j * w * 0.2, dol - 6 * r, x + j * w * 0.34, dol - 0.5 * r, 0.7 * r, j > 0 ? `${kolory[2]}aa` : `${kolory[0]}aa`);
    if (snieg) {
      ksztalt(p, [[x, gora - r], [x + w * 0.28, dol - 10 * r, x + w * 0.96, dol - r], [x + w * 0.66, dol - 1.5 * r, x + w * 0.52, dol - 5 * r], [x + w * 0.36, dol - 3 * r, x + w * 0.2, dol - 9 * r], [x, dol - 5 * r, x - w * 0.16, dol - 10 * r], [x - w * 0.36, dol - 4 * r, x - w * 0.5, dol - 6 * r], [x - w * 0.7, dol - 2 * r, x - w * 0.96, dol - r], [x - w * 0.28, dol - 10 * r, x, gora - r]], pion(p, gora, dol, [snieg[1], snieg[0]]));
    }
  }
}

// Palma: wygięty pień i długie liście z wielu wąskich listków
function palma(p, x, G, r) {
  const c = p.c;
  plama(p, x + 6 * r, G + 10, 26 * r, 5 * r, '#5a3a2a55');
  const pien = (t) => [x + t * t * 24 * r, G + 12 - t * (84 * r + 12)];
  for (let i = 0; i < 30; i++) {
    const [a, b] = pien(i / 29);
    const w = (5.2 - i * 0.08) * r;
    ksztalt(p, [[a - w, b - 2 * r], [a, b + 0.4 * r, a + w, b - 2 * r], [a + w * 0.84, b + 2.6 * r], [a, b + 4.2 * r, a - w * 0.84, b + 2.6 * r]], (() => {
      const g = c.createLinearGradient(a - w, 0, a + w, 0);
      g.addColorStop(0, '#6b4426');
      g.addColorStop(0.6, '#b07c4a');
      g.addColorStop(1, '#dcae74');
      return g;
    })());
  }
  const [a, b] = pien(1);
  const lisc = (kat, dl, ciemny) => {
    const kx = a + Math.cos(kat) * dl * r;
    const ky = b + Math.sin(kat) * dl * r + 20 * r;
    const ax = a + Math.cos(kat) * dl * 0.55 * r;
    const ay = b + Math.sin(kat) * dl * 0.9 * r - 7 * r;
    for (let i = 1; i <= 26; i++) {
      const t = i / 26;
      const px = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * ax + t * t * kx;
      const py = (1 - t) * (1 - t) * b + 2 * (1 - t) * t * ay + t * t * ky;
      const dlug = (4 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 11) * r;
      const bok = Math.cos(kat) > 0 ? 1 : -1;
      luk(p, px, py, px + bok * dlug * 0.5, py + dlug * 0.2, px + bok * dlug * 0.55, py + dlug, 1.7 * r, ciemny ? '#1c6a4a' : i % 2 ? '#2f9a58' : '#46b45e');
      luk(p, px, py, px + bok * dlug * 0.6, py - dlug * 0.24, px + bok * dlug, py + dlug * 0.16, 1.5 * r, ciemny ? '#23785080' : i % 2 ? '#58c266' : '#8ddc74');
    }
    luk(p, a, b, ax, ay, kx, ky, 1 * r, ciemny ? '#2c8a5a' : '#c8ec8c');
  };
  for (const [kat, dl] of [[-2.5, 34], [-0.7, 34], [-1.6, 24]]) lisc(kat, dl, true);
  for (const [dx, dy] of [[-4, 4], [4, 5], [0, 7]]) p.kolo(a + dx * r, b + dy * r, 3.6 * r, 3.6 * r, ['#4a2d20', '#7a4c2b', '#c08a5a']);
  for (const [kat, dl] of [[-2.95, 38], [-0.2, 38], [-2.1, 30], [-1.1, 30]]) lisc(kat, dl, false);
}

function trzciny(p, x, G, ile) {
  for (let i = 0; i < ile; i++) {
    const a = x + (przypadek(i + Math.round(x)) - 0.5) * 38;
    const h = 24 + przypadek(i + Math.round(x) + 4) * 26;
    const nach = (przypadek(i + Math.round(x) + 8) - 0.5) * 12;
    if (i % 3) p.zdzblo(a, G + 16, nach * 1.6, h * 0.95, 2, i % 2 ? '#5a5a30' : '#8a7c3c');
    else {
      luk(p, a, G + 16, a, G - h * 0.4, a + nach, G + 14 - h, 0.9, '#6a5a30');
      const c = p.c;
      c.save();
      c.translate(a + nach, G + 11 - h);
      c.rotate(nach * 0.03);
      p.kolo(0, 0, 1.8, 5.4, ['#3a2018', '#7a4426', '#b8743e']);
      c.restore();
    }
  }
}


// ---------- RÓŻNE RZECZY ----------
function plotek(p, x, G, ile, kolor) {
  const k = odcienie(kolor, 0.3, 0.4);
  for (const y of [-9, -1]) p.prost(x - 3, G + y, ile * 11, 2.6, k);
  for (let i = 0; i < ile; i++) {
    const a = x + i * 11 + (przypadek(i + Math.round(x)) - 0.5);
    ksztalt(p, [[a, G + 9], [a, G - 14], [a + 2.2, G - 18], [a + 4.4, G - 14], [a + 4.4, G + 9]], (() => {
      const g = p.c.createLinearGradient(a, 0, a + 4.4, 0);
      k.forEach((q, j) => g.addColorStop(j / 2, q));
      return g;
    })());
    p.kolo(a + 2.2, G - 7.6, 0.5, 0.5, '#7a6248');
  }
}

function stodola(p, x, G) {
  plama(p, x, G + 8, 48, 8, '#3a1a2a66');
  p.wielokat([[x - 28, G + 8], [x - 28, G - 26], [x - 16, G - 40], [x, G - 48], [x + 16, G - 40], [x + 28, G - 26], [x + 28, G + 8]], ['#8f1f2c', '#c8372f', '#de5a44']);
  for (let i = -24; i < 28; i += 4.5) p.prost(x + i, G - 26, 0.6, 34, '#8a1c2a88');
  const dach = [[x - 33, G - 22], [x - 19, G - 41], [x, G - 51], [x + 19, G - 41], [x + 33, G - 22]];
  for (let i = 0; i < 4; i++) p.linia(...dach[i], ...dach[i + 1], 4, i < 2 ? '#5a3a44' : '#8a6470');
  for (let i = 0; i < 4; i++) p.linia(dach[i][0], dach[i][1] - 1.4, dach[i + 1][0], dach[i + 1][1] - 1.4, 0.8, '#c89aa0');
  p.prost(x - 11, G - 18, 22, 26, ['#4a101c', '#7a1c2a']);
  for (const [a, b, d, e] of [[-11, -18, 11, 8], [11, -18, -11, 8], [-11, -18, 11, -18], [-11, -18, -11, 8], [11, -18, 11, 8]]) p.linia(x + a, G + b, x + d, G + e, 1.8, '#fff4e4');
  p.prost(x - 5, G - 37, 10, 8, '#fff4e4');
  p.prost(x - 3.6, G - 35.6, 7.2, 5.2, '#3a2030');
  p.wielokat([[x - 3.6, G - 30.4], [x - 2, G - 33.5], [x + 1, G - 32.6], [x + 3.6, G - 30.4]], '#f2c24a');
}

function belaSiana(p, x, G, r) {
  plama(p, x, G + 8, 18 * r, 4, '#4a2a1a66');
  p.kolo(x + 5 * r, G - 3 * r, 13 * r, 12 * r, ['#8f5f14', '#b98424', '#dca83e']);
  p.kolo(x, G - 3 * r, 13 * r, 12 * r, ['#b8801f', '#e6b548', '#ffe08a']);
  const c = p.c;
  c.lineWidth = 0.8;
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = i % 2 ? '#fff0b088' : '#94651688';
    c.beginPath();
    c.ellipse(x, G - 3 * r, (2.6 + i * 2.8) * r, (2.4 + i * 2.5) * r, 0, i, i + 5.2);
    c.stroke();
  }
  for (let i = 0; i < 9; i++) p.linia(x - 12 * r + i * 3 * r, G + 7 * r, x - 14 * r + i * 3.4 * r, G + 10 * r, 0.7, '#e6b548');
}

function domek(p, x, G) {
  plama(p, x, G + 6, 60, 12, '#ffd98a66');
  p.prost(x - 22, G - 22, 44, 30, ['#5a3622', '#9a683c']);
  for (let y = 0; y < 5; y++) p.prost(x - 22, G - 20 + y * 6, 44, 0.9, '#43281888');
  p.prost(x + 10, G - 52, 7, 20, ['#6d6580', '#a8a0ba']);
  ksztalt(p, [[x + 8.6, G - 51], [x + 13, G - 57, x + 18.6, G - 51]], '#ffffff');
  for (const [dx, y, q] of [[14, 60, 4], [18, 68, 5], [15, 78, 6]]) p.kolo(x + dx, G - y, q, q * 0.8, '#ffffff66');
  ksztalt(p, [[x - 32, G - 17], [x - 16, G - 34, x, G - 49], [x + 16, G - 34, x + 32, G - 17], [x + 28, G - 11, x + 22, G - 16], [x + 15, G - 10, x + 9, G - 16], [x, G - 10, x - 8, G - 16], [x - 16, G - 10, x - 22, G - 16], [x - 28, G - 11, x - 32, G - 17]], pion(p, G - 49, G - 12, ['#ffffff', '#c4daf2']));
  for (const a of [-16, 6]) {
    plama(p, x + a + 5, G - 8, 13, 11, '#ffd98a88');
    p.prost(x + a, G - 13, 10, 9.6, '#432818');
    p.prost(x + a + 1, G - 12, 8, 7.6, ['#ffa83e', '#ffec9a']);
    p.linia(x + a + 5, G - 12, x + a + 5, G - 4.6, 0.9, '#432818');
    p.linia(x + a + 1, G - 8.2, x + a + 9, G - 8.2, 0.9, '#432818');
  }
  p.slupek(x - 4.4, G - 9, 8.8, 17, ['#6b1824', '#c8372f']);
  p.kolo(x + 2.4, G, 0.8, 0.8, '#ffd23f');
}

function piramida(p, x, G, r) {
  const c = p.c;
  const bok = (punkty, kolory) => ksztalt(p, punkty, pion(p, G - 74 * r, G + 4, kolory));
  bok([[x, G - 74 * r], [x - 70 * r, G + 4], [x + 18 * r, G + 4]], ['#b5743c', '#cf9050', '#e2b078']);
  bok([[x, G - 74 * r], [x + 18 * r, G + 4], [x + 62 * r, G + 4]], ['#f7cd80', '#ffdd9a', '#ffe9bc']);
  c.lineWidth = 0.5;
  for (let i = 1; i < 16; i++) {
    const f = i / 16;
    const y = G - 74 * r + 78 * r * f;
    p.linia(x - 70 * r * f, y, x + 18 * r * f, y, 0.5, '#8a522844');
    p.linia(x + 18 * r * f, y, x + 62 * r * f, y, 0.5, '#c98c4a66');
    for (let j = 0; j < i; j++) {
      const a = x - 70 * r * f + ((j + (i % 2) * 0.5) / i) * 88 * r * f;
      p.linia(a, y, a, y + 4.8 * r, 0.4, '#8a522833');
    }
  }
}

function statek(p, x, y) {
  p.prost(x - 9, y - 50, 1.6, 44, '#5a3a28');
  p.prost(x + 11, y - 42, 1.6, 36, '#5a3a28');
  const zagiel = (a, g, w, h) => ksztalt(p, [[a, g], [a + w * 0.5, g + 2, a + w, g], [a + w * 1.3, g + h * 0.55, a + w * 1.05, g + h], [a + w * 0.5, g + h - 3, a, g + h], [a + w * 0.28, g + h * 0.5, a, g]], pion(p, g, g + h, ['#ffffff', '#efe2cc']));
  zagiel(x - 21, y - 46, 22, 32);
  zagiel(x + 4, y - 38, 16, 25);
  ksztalt(p, [[x - 20.2, y - 34], [x - 8, y - 33, x + 3.4, y - 34], [x + 4.6, y - 29], [x - 8, y - 28, x - 18.4, y - 29]], '#e8483f');
  ksztalt(p, [[x - 28, y - 10], [x, y - 5, x + 32, y - 13], [x + 26, y + 1, x + 18, y + 4], [x - 18, y + 4], [x - 26, y - 1, x - 28, y - 10]], pion(p, y - 12, y + 4, ['#b87c48', '#6b3f28']));
  luk(p, x - 27, y - 6, x, y - 1, x + 29, y - 8.6, 1.2, '#ffd98a');
  ksztalt(p, [[x - 8, y - 56], [x - 2, y - 58, x + 5, y - 53], [x - 2, y - 52, x - 8, y - 49]], '#e8483f');
}

function kamien(p, x, G, r, kolor) {
  const [ciemny, sredni, jasny] = odcienie(kolor, 0.45, 0.4);
  plama(p, x, G + 12, 14 * r, 4 * r, '#1a203a55');
  ksztalt(p, [[x - 11 * r, G + 12], [x - 11 * r, G + 2, x - 5 * r, G + 1], [x, G - 4, x + 6 * r, G + 1], [x + 12 * r, G + 4, x + 11 * r, G + 12]], pion(p, G - 3, G + 12, [jasny, sredni, ciemny]));
  luk(p, x - 6 * r, G + 3, x, G - 1, x + 5 * r, G + 3, 0.9, `${zmieszaj(jasny, '#ffffff', 0.5)}aa`);
}

function grzybki(p, x, G) {
  for (const [dx, r] of [[-5, 0.8], [0, 1.2], [6, 0.7]]) {
    plama(p, x + dx, G + 6 - 6 * r, 13 * r, 10 * r, '#7ff0e066');
    ksztalt(p, [[x + dx - 1.4 * r, G + 12], [x + dx - r, G + 5], [x + dx + r, G + 5], [x + dx + 1.4 * r, G + 12]], '#d8f8f0');
    ksztalt(p, [[x + dx - 5 * r, G + 6], [x + dx - 4 * r, G - 2 * r, x + dx, G - 2 * r], [x + dx + 4 * r, G - 2 * r, x + dx + 5 * r, G + 6], [x + dx, G + 8, x + dx - 5 * r, G + 6]], pion(p, G - 2, G + 7, ['#a8fff0', '#38b8c4']));
    p.kolo(x + dx + 1.4 * r, G + 2.4, 0.8 * r, 0.7 * r, '#f0fffc');
  }
}

function pomost(p, x, G) {
  for (const a of [0, 20, 40]) p.slupek(x + a, G - 9, 2.6, 26, ['#3f2430', '#7a4c48']);
  ksztalt(p, [[x - 6, G - 6], [x + 50, G - 9], [x + 52, G - 4], [x - 6, G]], pion(p, G - 9, G, ['#c88a68', '#8a5248']));
  for (let i = 0; i < 8; i++) p.linia(x - 2 + i * 7, G - 6.4 - i * 0.36, x - 2 + i * 7, G - 1 - i * 0.5, 0.6, '#5a303888');
}

function lilie(p, x, y) {
  for (const [dx, dy, r] of [[-9, 0, 5], [2, 3, 6], [12, -1, 4]]) {
    p.kolo(x + dx, y + dy, r, r * 0.32, ['#3a5a48', '#6a8a58']);
    p.linia(x + dx, y + dy, x + dx + r * 0.8, y + dy - r * 0.2, 0.6, '#2f4a44');
  }
  for (const [a, b] of [[-1.6, 0], [1.6, 0], [0, -1.4], [-0.9, -0.8], [0.9, -0.8]]) p.kolo(x + 2 + a, y + 0.6 + b, 1.5, 1.8, '#ffd8e4');
  p.kolo(x + 2, y + 0.4, 0.9, 0.8, '#ffd23f');
}

// Woda: przejście kolorów, delikatne fale i błyski
function woda(p, szer, gora, dol, kolory, blask) {
  const c = p.c;
  c.fillStyle = pion(p, gora, dol, kolory);
  c.fillRect(0, gora, szer, dol - gora);
  c.fillStyle = `${blask}88`;
  c.fillRect(0, gora, szer, 0.6);
  for (let i = 0; i < szer / 2.6; i++) {
    const t = przypadek(i + 300);
    const x = przypadek(i) * szer;
    const y = gora + 1.5 + t * (dol - gora);
    const w = 3 + t * 11;
    luk(p, x, y, x + w / 2, y - 0.6 - t * 1.4, x + w, y, 0.4 + t * 0.6, przypadek(i + 600) > 0.45 ? `${blask}${t > 0.5 ? 'aa' : '77'}` : `${kolory[0]}66`);
  }
}

// Wydma: jasny stok, a z prawej strony cień z falistą granią
function wydma(p, x, G, w, h, kolory) {
  ksztalt(p, [[x - w, G + 8], [x - w * 0.35, G - h * 0.25, x, G - h], [x + w * 0.4, G - h * 0.5, x + w, G + 8]], pion(p, G - h, G + 8, [kolory[2], kolory[1]]));
  ksztalt(p, [[x, G - h], [x + w * 0.4, G - h * 0.5, x + w, G + 8], [x + w * 0.1, G + 8], [x + w * 0.34, G - h * 0.22, x + w * 0.08, G - h * 0.5], [x - w * 0.02, G - h * 0.75, x, G - h]], pion(p, G - h, G + 8, [kolory[0], zmieszaj(kolory[0], kolory[1], 0.7)]));
}


// ---------- PIERWSZY PLAN ----------
// Za nim chowają się pies i ziemniaki
function przod(p, szer, G, H, o) {
  const c = p.c;
  if (o.rodzaj === 'trawa') {
    const [ciemny, sredni, jasny, najjasniejszy] = o.kolory;
    // rzędy trawy od najdalszego do najbliższego: każdy zasłania dół poprzedniego
    const noc = zmieszaj(ciemny, '#0c1024', 0.35);
    const rzedy = Math.ceil((H - G + 4) / 4.5);
    for (let rzad = 0; rzad < rzedy; rzad++) {
      const y = G + 17 + rzad * 4.5;
      const t = rzad / (rzedy - 1);
      const grunt = rzad === 0 ? ciemny : t < 0.5 ? zmieszaj(sredni, ciemny, t * 2) : zmieszaj(ciemny, noc, t * 2 - 1);
      c.fillStyle = grunt;
      c.fillRect(0, y - 1.5, szer, H);
      const odcienie3 = rzad === 0 ? [ciemny, ciemny, sredni] : [grunt, zmieszaj(grunt, jasny, 0.75 - t * 0.35), zmieszaj(grunt, najjasniejszy, 0.62 - t * 0.4)];
      for (let i = 0; i < szer * 0.75; i++) {
        const n = i + rzad * 4000;
        p.zdzblo(przypadek(n) * szer, y + przypadek(n + 3) * 3, (przypadek(n + 2) - 0.45) * 10, (rzad < 2 ? 11 : 8) + przypadek(n + 1) * 11, 1.8, odcienie3[i % 3]);
      }
    }
    for (let i = 0; i < szer / 11; i++) {
      const x = przypadek(i + 700) * szer;
      const y = G + 9 + przypadek(i + 701) * 50;
      const r = 1.6 + (y - G) * 0.02 + przypadek(i + 702) * 0.7;
      luk(p, x, y, x + 0.6, y + 4, x - 0.4, y + 8, 0.8, ciemny);
      kwiat(p, x, y, r, o.kwiaty[i % o.kwiaty.length]);
    }
    return;
  }
  // piasek albo śnieg: trzy miękkie fale, jedna za drugą
  const [najciemniejszy, ciemny, sredni, jasny] = o.kolory;
  const zaspy = [[G + 6, 7, 62, 0, sredni, ciemny], [G + 18, 6, 80, 2, jasny, sredni], [G + 38, 6, 100, 4.4, jasny, najciemniejszy]];
  for (const [y, h, dl, faza, gora, dol] of zaspy) {
    const wys = (x) => y + Math.sin(x / dl + faza) * h * 0.6 + Math.sin(x / dl * 2.3 + faza * 2) * h * 0.3;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= szer + 4; x += 4) c.lineTo(x, wys(x));
    c.lineTo(szer + 4, H);
    c.closePath();
    c.fillStyle = pion(p, y - h, y + 34, [gora, dol]);
    c.fill();
    c.strokeStyle = `${jasny}cc`;
    c.lineWidth = 0.9;
    c.beginPath();
    for (let x = 0; x <= szer + 4; x += 4) c.lineTo(x, wys(x) + 0.4);
    c.stroke();
    // zmarszczki od wiatru
    for (let i = 0; i < szer / 16; i++) {
      const x = przypadek(i + 40 + y) * szer;
      const a = wys(x) + 5 + przypadek(i + 80 + y) * 16;
      const w = 9 + przypadek(i) * 20;
      luk(p, x, a, x + w / 2, a - 2.4, x + w, a + 0.6, 0.7, i % 2 ? `${najciemniejszy}55` : `${jasny}99`);
    }
  }
  rozstaw(szer, 62, 31, (x, r) => {
    for (let j = 0; j < 9; j++) p.zdzblo(x + j * 1.2, G + 19, (j - 4) * 2.4 * r, (8 + przypadek(Math.round(x) + j) * 11) * r, 1.6, o.zdzblo[j % 2]);
  });
  if (o.rodzaj === 'snieg') {
    for (let i = 0; i < szer / 5; i++) p.kolo(przypadek(i + 900) * szer, G + 12 + przypadek(i + 950) * 52, 0.5, 0.5, '#ffffff');
  }
  if (o.muszle) {
    rozstaw(szer, 74, 37, (x, r, i) => {
      const y = G + 34 + przypadek(i + 38) * 14;
      plama(p, x, y + 3, 8, 3, '#8a5a3a55');
      if (i % 2) {
        // rozgwiazda
        const gwiazda = Array.from({ length: 10 }, (_, j) => [x + Math.sin(j * 0.628 + r) * (j % 2 ? 2.2 : 5.4), y - Math.cos(j * 0.628 + r) * (j % 2 ? 2 : 4.6)]);
        p.wielokat(gwiazda, ['#d9502e', '#ff8f5a']);
      } else {
        ksztalt(p, [[x, y + 4], [x - 7, y, x - 4, y - 3], [x, y - 7, x + 4, y - 3], [x + 7, y, x, y + 4]], pion(p, y - 5, y + 4, ['#fff0f4', '#f7a8b8']));
        for (const d of [-2.4, 0, 2.4]) p.linia(x, y + 3, x + d, y - 3, 0.5, '#d97a90');
      }
    });
  }
}


// ---------- PLANSZE ----------
// dal, srodek, laka: co narysować daleko, bliżej i na łące. niespodzianki: gdzie stoją (0 = lewy brzeg, 1 = prawy).
const PLANSZE = [
  {
    nazwa: 'Wiejska łąka',
    niebo: ['#2a7fdc', '#5cb0f2', '#a4daf9', '#e8f7f6'],
    slonce: { x: 0.8, y: 44, r: 14, kolor: '#fffbe0', blask: '#fff0b0', promienie: 0.16 },
    chmura: ['#ffffff', '#f2f8ff', '#b8d4f0'],
    dal(p, w, G) { gory(p, w, G, { co: 105, wysokosc: 84, ziarno: 2, dalsze: ['#a4c8e6', '#bcd8ee'], jasne: ['#a9c9e6', '#b8d6ec'], ciemne: ['#7ba3cc', '#9cc0de'], mgla: '#d4ecf6', snieg: ['#ffffff', '#cfe2f4'] }); },
    srodek(p, w, G) {
      const dalej = wzgorza(p, w, G, { baza: 20, wysokosc: 26, dlugosc: 48, ziarno: 4, kolory: ['#a8d88c', '#74b878', '#5aa070'], pola: ['#d8dc7c', '#8cc86c', '#e8c870'] });
      lasek(p, w, dalej, { ziarno: 5, r: 0.8, kolory: ['#4a9070', '#62a878', '#8cc88c'] });
      mgielka(p, w, G - 46, G + 4, '#d8f0e866');
      rozstaw(w, 330, 6, (x) => wioska(p, x + 40, dalej(x + 40) + 5, '#e0604a'));
      const blizej = wzgorza(p, w, G, { baza: 4, wysokosc: 22, dlugosc: 62, ziarno: 7, kolory: ['#9cd668', '#5cb050', '#3d9048'] });
      lasek(p, w, blizej, { ziarno: 9, r: 1.25, kolory: ['#246a44', '#3c8c4a', '#78bc58'] });
    },
    laka(p, w, G) {
      rozstaw(w, 215, 3, (x, r) => drzewo(p, x, G, r, '#8a5c38', ['#1c6238', '#2f8a42', '#62b84c', '#bce86a']));
      rozstaw(w, 260, 14, (x) => plotek(p, x + 60, G, 6, '#e0ccaa'));
      rozstaw(w, 190, 8, (x, r) => krzak(p, x + 90, G, r, ['#1f6a3c', '#37904a', '#7cc85a', '#b4e474'], '#ff7a9e'));
    },
    ziemia: ['#8cd05c', '#4ea648'],
    przod: { rodzaj: 'trawa', kolory: ['#1f7038', '#379444', '#62b84a', '#b4e660'], kwiaty: ['#ffffff', '#ff86ba', '#f2544a', '#8fb0ff', '#ffd84a'] },
    niespodzianki: [['strach', 0.2], ['wiatrak', 0.5], ['krowa', 0.78]],
  },
  {
    nazwa: 'Jezioro o zachodzie',
    niebo: ['#3c2a78', '#7a3f92', '#d8587c', '#ff9462', '#ffdc94'],
    slonce: { x: 0.62, y: -42, r: 20, kolor: '#fffbd8', blask: '#ffd488', promienie: 0.2 },
    chmura: ['#ffd0a4', '#f0907c', '#9c4a84'],
    dal(p, w, G) { gory(p, w, G, { co: 120, wysokosc: 92, ziarno: 12, dalsze: ['#c8708c', '#e89a88'], jasne: ['#b0608c', '#e08c84'], ciemne: ['#70407c', '#a85a84'], mgla: '#ffb888' }); },
    srodek(p, w, G) {
      const brzeg = wzgorza(p, w, G, { baza: 18, wysokosc: 15, dlugosc: 58, ziarno: 15, kolory: ['#a0566e', '#6c3a66', '#4c2c5c'] });
      lasek(p, w, brzeg, { ziarno: 17, r: 1.25, kolory: ['#3c2450', '#5c3260', '#b05c68'] });
      mgielka(p, w, G - 34, G - 12, '#ff9c7455');
    },
    laka(p, w, G) {
      woda(p, w, G - 21, G + 20, ['#ffbe88', '#e07c78', '#8c4884', '#4c2f6c'], '#fff0c0');
      rozstaw(w, 390, 23, (x) => pomost(p, x + 150, G + 3));
      rozstaw(w, 120, 26, (x) => lilie(p, x + 30, G + 1));
      rozstaw(w, 330, 25, (x, r) => drzewo(p, x, G, r * 0.95, '#5c3440', ['#4a2440', '#8a3a48', '#cc5c48', '#ffb060']));
      rozstaw(w, 120, 33, (x) => trzciny(p, x, G, 18));
      rozstaw(w, 240, 37, (x, r) => kamien(p, x, G, r, '#86607a'));
    },
    przod: { rodzaj: 'trawa', kolory: ['#3c2a44', '#644a44', '#98743e', '#eeb458'], kwiaty: ['#ffe0a0', '#ffa884', '#f27a9a'] },
    niespodzianki: [['ryba', 0.26], ['chmurka', 0.5], ['ryba', 0.76]],
  },
  {
    nazwa: 'Góry zimą',
    niebo: ['#3a78c4', '#6eaae2', '#b0d8f4', '#f0f8fd'],
    slonce: { x: 0.2, y: 40, r: 12, kolor: '#ffffff', blask: '#fffbe0', promienie: 0.18 },
    chmura: ['#ffffff', '#eef6fd', '#b4cee8'],
    dal(p, w, G) { gory(p, w, G, { co: 125, wysokosc: 142, ziarno: 41, dalsze: ['#a4c0e2', '#c4daf0'], jasne: ['#8eaed8', '#b0cae8'], ciemne: ['#5878b0', '#86a4d0'], mgla: '#deedf9', snieg: ['#ffffff', '#c0d6f0'] }); },
    srodek(p, w, G) {
      const dalej = wzgorza(p, w, G, { baza: 16, wysokosc: 22, dlugosc: 55, ziarno: 44, kolory: ['#ffffff', '#d4e5f6', '#b0cae6'] });
      rozstaw(w, 9, 46, (x, r) => { if (fala(x / 50, 48) > 0.45) swierk(p, x, dalej(x) + 2, r * 0.2, ['#5a86a4', '#74a0b8', '#a4c8d8']); });
      const blizej = wzgorza(p, w, G, { baza: 2, wysokosc: 22, dlugosc: 70, ziarno: 49, kolory: ['#ffffff', '#dceaf8', '#bcd4ee'] });
      rozstaw(w, 15, 52, (x, r) => { if (fala(x / 60, 53) > 0.5) swierk(p, x, blizej(x) + 2, r * 0.36, ['#2f6474', '#4a8490', '#86b8b8'], ['#dceaf8', '#ffffff']); });
    },
    laka(p, w, G) {
      rozstaw(w, 125, 51, (x, r) => swierk(p, x, G, r, ['#164a48', '#256a5c', '#4c9a7c'], ['#cfe2f6', '#ffffff']));
      rozstaw(w, 420, 54, (x) => domek(p, x + 40, G));
      rozstaw(w, 190, 57, (x, r) => kamien(p, x, G, r, '#98a8c4'));
    },
    ziemia: ['#f4f9fe', '#d0e2f4'],
    przod: { rodzaj: 'snieg', kolory: ['#98b8e0', '#bcd4ee', '#e2eefa', '#ffffff'], zdzblo: ['#a08464', '#d0b084'] },
    niespodzianki: [['balwan', 0.27], ['chmurka', 0.52], ['kret', 0.75]],
    opad: 'snieg',
  },
  {
    nazwa: 'Pustynia',
    niebo: ['#2494cc', '#66c4d8', '#c0e8d4', '#fff0c0'],
    slonce: { x: 0.72, y: 42, r: 17, kolor: '#fffdf0', blask: '#fff2b8', promienie: 0.22 },
    chmura: ['#ffffff', '#fff8e8', '#e4d8b8'],
    dal(p, w, G) {
      rozstaw(w, 215, 62, (x, r) => piramida(p, x, G - 10, r * 0.95));
      mgielka(p, w, G - 60, G + 2, '#ffe8b8bb');
    },
    srodek(p, w, G) {
      rozstaw(w, 120, 64, (x, r) => wydma(p, x, G - 2, 110 * r, 34 * r, ['#d8904c', '#f0b868', '#ffdc98']));
      mgielka(p, w, G - 34, G + 6, '#ffe2a866');
      rozstaw(w, 150, 67, (x, r) => wydma(p, x, G + 6, 120 * r, 27 * r, ['#c87c3a', '#eaa850', '#ffd484']));
    },
    laka(p, w, G) {
      rozstaw(w, 330, 71, (x, r) => palma(p, x, G, r));
      rozstaw(w, 170, 74, (x, r) => kamien(p, x, G, r * 1.1, '#c48c58'));
    },
    ziemia: ['#ffd890', '#eab25c'],
    przod: { rodzaj: 'piasek', kolory: ['#c07c38', '#e0a050', '#f6c878', '#ffe8b0'], zdzblo: ['#7c9440', '#b8c45c'] },
    niespodzianki: [['kaktus', 0.24], ['mumia', 0.52], ['kaktus', 0.8]],
  },
  {
    nazwa: 'Nocny las',
    niebo: ['#0a0e34', '#16205c', '#2c4088', '#5470b0'],
    slonce: { x: 0.74, y: 48, r: 18, kolor: '#fffae0', blask: '#a8c0ff', promienie: 0, ksiezyc: true },
    gwiazdy: true,
    chmura: ['#7c90cc', '#4c60a0', '#26346c'],
    dal(p, w, G) { gory(p, w, G, { co: 115, wysokosc: 100, ziarno: 81, dalsze: ['#40559c', '#5670b4'], jasne: ['#3c5298', '#5068ac'], ciemne: ['#22306c', '#384c90'], mgla: '#6c88c4' }); },
    srodek(p, w, G) {
      const dalej = wzgorza(p, w, G, { baza: 16, wysokosc: 18, dlugosc: 60, ziarno: 84, kolory: ['#365a8c', '#28467c', '#1e3868'] });
      rozstaw(w, 10, 86, (x, r) => swierk(p, x, dalej(x) + 3, r * 0.34, ['#223c70', '#2c4c80', '#4a70a0']));
      mgielka(p, w, G - 50, G - 6, '#7c9cd488');
      const blizej = wzgorza(p, w, G, { baza: 0, wysokosc: 16, dlugosc: 72, ziarno: 88, kolory: ['#285470', '#1a3c58', '#142f4c'] });
      rozstaw(w, 24, 89, (x, r) => swierk(p, x, blizej(x) + 3, r * 0.62, ['#0f2844', '#183c58', '#306478']));
      mgielka(p, w, G - 30, G + 8, '#6c9cc066');
    },
    laka(p, w, G) {
      rozstaw(w, 104, 91, (x, r) => swierk(p, x, G, r * 1.05, ['#0a2034', '#123a4a', '#2c6c6c']));
      rozstaw(w, 170, 94, (x, r) => krzak(p, x, G, r * 0.8, ['#0c2838', '#184850', '#34786c', '#6cb494'], '#b49cff'));
      drzewo(p, w * 0.3, G, 1.05, '#5a4658', ['#0c2a3c', '#184a54', '#30746c', '#7cc0a0']);
      rozstaw(w, 130, 97, (x) => grzybki(p, x + 50, G));
    },
    ziemia: ['#246058', '#123c44'],
    przod: { rodzaj: 'trawa', kolory: ['#082430', '#10404a', '#206458', '#5cac80'], kwiaty: ['#8fb4ff', '#c9a8ff', '#a0fff0'] },
    niespodzianki: [['sowa', 0.3], ['duch', 0.55], ['kret', 0.8]],
    opad: 'swietliki',
  },
  {
    nazwa: 'Złota jesień',
    niebo: ['#4c88c8', '#90bce0', '#dcdcd0', '#ffe8b8'],
    slonce: { x: 0.24, y: 56, r: 15, kolor: '#fffbe4', blask: '#ffecb0', promienie: 0.2 },
    chmura: ['#ffffff', '#fff4e4', '#d4c4bc'],
    dal(p, w, G) { gory(p, w, G, { co: 115, wysokosc: 80, ziarno: 101, dalsze: ['#b8bcd0', '#d4d0cc'], jasne: ['#b4b8cc', '#d0ccc8'], ciemne: ['#888eac', '#b0b0bc'], mgla: '#f6e4c4' }); },
    srodek(p, w, G) {
      const dalej = wzgorza(p, w, G, { baza: 20, wysokosc: 24, dlugosc: 50, ziarno: 104, kolory: ['#f2d684', '#dcae5c', '#c08c4c'], pola: ['#e8b850', '#c8a048', '#f6e098'] });
      lasek(p, w, dalej, { ziarno: 106, r: 0.95, kolory: ['#b0583c', '#d87c40', '#f6b45c'] });
      mgielka(p, w, G - 46, G + 4, '#ffecc466');
      rozstaw(w, 380, 108, (x) => wioska(p, x + 60, dalej(x + 60) + 5, '#a8483c'));
      const blizej = wzgorza(p, w, G, { baza: 3, wysokosc: 20, dlugosc: 64, ziarno: 107, kolory: ['#ffe084', '#e4b448', '#c08c34'] });
      lasek(p, w, blizej, { ziarno: 109, r: 1.35, kolory: ['#8a3230', '#c8502c', '#f6943c'] });
    },
    laka(p, w, G) {
      rozstaw(w, 400, 111, (x) => stodola(p, x + 110, G));
      rozstaw(w, 200, 113, (x, r, i) => drzewo(p, x, G, r * 0.95, '#7a4c38', i % 2 ? ['#842434', '#c03c2e', '#ee6c34', '#ffc060'] : ['#b05c20', '#dc8a28', '#f8bc40', '#fff090']));
      rozstaw(w, 150, 117, (x, r) => belaSiana(p, x + 50, G, r * 0.9));
    },
    ziemia: ['#f8d468', '#d09c3c'],
    przod: { rodzaj: 'trawa', kolory: ['#7c481e', '#b07830', '#dca840', '#ffe68c'], kwiaty: ['#f2544a', '#ff9d2e', '#fff0c0'] },
    niespodzianki: [['krowa', 0.2], ['strach', 0.48], ['duch', 0.78]],
    opad: 'liscie',
  },
  {
    nazwa: 'Rajska wyspa',
    niebo: ['#1480dc', '#3cb0f0', '#94e0f8', '#e4fbf4'],
    slonce: { x: 0.3, y: 44, r: 15, kolor: '#fffee8', blask: '#fff8c0', promienie: 0.22 },
    chmura: ['#ffffff', '#f4fcff', '#a8d8f0'],
    dal(p, w, G) {
      woda(p, w, G - 34, G + 8, ['#58c0e4', '#2498d4', '#1478bc'], '#e0fbff');
      rozstaw(w, 260, 121, (x) => statek(p, x, G - 28));
    },
    srodek(p, w, G) {
      rozstaw(w, 230, 124, (x, r) => {
        plama(p, x, G - 8, 62 * r, 8, '#9cf4e8aa');
        p.kolo(x, G - 12, 50 * r, 6, ['#d8b070', '#ffe8b0']);
        ksztalt(p, [[x - 38 * r, G - 14], [x - 28 * r, G - 34 * r, x - 6 * r, G - 14 - 24 * r], [x + 16 * r, G - 14 - 30 * r, x + 38 * r, G - 14], [x, G - 9, x - 38 * r, G - 14]], pion(p, G - 14 - 26 * r, G - 10, ['#9ce07c', '#3ca868', '#1f7a5c']));
        lasek(p, x + 30 * r, (a) => (Math.abs(a - x) < 28 * r ? G - 15 - (1 - ((a - x) / (32 * r)) ** 2) * 12 * r : 999), { ziarno: 125, r: 0.9, kolory: ['#1f7a5c', '#37a066', '#84d478'] });
        for (const d of [-18, 0, 15]) palma(p, x + d, G - 24, 0.32 * r);
      });
    },
    laka(p, w, G) {
      woda(p, w, G - 10, G + 18, ['#24a4d8', '#50ccdc', '#a8f4e4'], '#ffffff');
      rozstaw(w, 175, 127, (x, r) => palma(p, x, G, r * 1.05));
      rozstaw(w, 220, 131, (x, r) => kamien(p, x, G, r, '#988ea0'));
    },
    przod: { rodzaj: 'piasek', kolory: ['#d8a868', '#eecb8c', '#fce8b4', '#fff8dc'], zdzblo: ['#3aa060', '#90d874'], muszle: true },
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
    const plotno = nowePlotno(w * s, H * s);
    rysuj(pedzel(plotno.getContext('2d'), s), w);
    return plotno;
  };
  return {
    niebo: warstwa('niebo', (p, w) => {
      const c = p.c;
      c.fillStyle = pion(p, 0, G + 6, m.niebo);
      c.fillRect(0, 0, w, H);
      if (m.gwiazdy) {
        for (let i = 0; i < 9; i++) plama(p, w * (0.05 + i * 0.12), 20 + i * 9 + przypadek(i) * 20, 70, 26, '#8c9cff22');
        for (let i = 0; i < 170; i++) {
          const r = i % 11 ? 0.25 + przypadek(i + 5) * 0.35 : 0.9;
          const [x, y] = [przypadek(i) * w, przypadek(i + 200) * G * 0.85];
          if (i % 11 === 0) plama(p, x, y, 4, 4, '#ffffff66');
          p.kolo(x, y, r, r, i % 3 ? '#c4d0ff' : '#ffffff');
        }
      }
      const o = m.slonce;
      const [x, y] = [o.x * w, o.y < 0 ? G + o.y : o.y];
      plama(p, x, y, o.r * 9, o.r * 9, `${o.blask}66`);
      // promienie, szersze im dalej od słońca
      if (o.promienie) {
        c.save();
        c.globalAlpha = o.promienie;
        for (let i = 0; i < 14; i++) {
          const kat = (i / 14) * Math.PI * 2 + przypadek(i + 60) * 0.3;
          const szer = 0.05 + przypadek(i + 80) * 0.08;
          const g = c.createRadialGradient(x, y, o.r, x, y, o.r * 11);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(1, '#ffffff00');
          ksztalt(p, [[x, y], [x + Math.cos(kat - szer) * 260, y + Math.sin(kat - szer) * 260], [x + Math.cos(kat + szer) * 260, y + Math.sin(kat + szer) * 260]], g);
        }
        c.restore();
      }
      plama(p, x, y, o.r * 2.6, o.r * 2.6, `${o.blask}ee`);
      p.kolo(x, y, o.r, o.r, o.kolor);
      if (o.ksiezyc) for (const [a, b, r] of [[-6, -5, 4], [5, 3, 5], [-4, 8, 2.6], [7, -8, 2.2], [-11, 3, 1.8]]) { p.kolo(x + a, y + b, r, r * 0.95, '#ded6b8'); p.kolo(x + a + 0.5, y + b + 0.6, r * 0.8, r * 0.75, '#ece4c8'); }
      // cienkie, wysokie obłoczki
      for (let i = 0; i < 7; i++) plama(p, przypadek(i + 140) * w, 16 + przypadek(i + 150) * G * 0.55, 60 + przypadek(i) * 60, 2.5 + przypadek(i + 9) * 2.5, `${m.chmura[0]}55`);
    }),
    dal: warstwa('dal', (p, w) => m.dal(p, w, G)),
    srodek: warstwa('srodek', (p, w) => m.srodek(p, w, G)),
    laka: warstwa('laka', (p, w) => {
      if (m.ziemia) {
        p.c.fillStyle = pion(p, G - 2, G + 24, m.ziemia);
        p.c.fillRect(0, G - 2, w, 42);
      }
      m.laka(p, w, G);
    }),
    przod: warstwa('przod', (p, w) => przod(p, w, G, H, m.przod)),
  };
}

// Chmura: jeden puszysty kształt z płaskim spodem, jasny od góry
const obrazekChmury = (nr, i) => zapamietaj(`chmura-${nr}-${i}`, () => obrazek(96, 44, (p) => {
  const c = p.c;
  const [jasny, sredni, ciemny] = PLANSZE[nr].chmura;
  const kola = [];
  for (let j = 0; j < 9; j++) {
    const t = j / 8;
    const r = 5 + Math.sin(t * Math.PI) * 9 + przypadek(j + i * 40) * 5;
    kola.push([13 + t * 70, 35 - r * 0.8, r]);
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, 96, 36);
  c.clip();
  kepa(p, kola, pion(p, 6, 37, [jasny, sredni, ciemny]));
  // jaśniejsze kłębki
  for (const [x, y, r] of kola) plama(p, x + r * 0.2, y - r * 0.3, r * 0.75, r * 0.7, `${jasny}aa`);
  c.restore();
  plama(p, 48, 35, 40, 4, `${ciemny}88`);
}, 0.7 + (i % 3) * 0.22, false));
