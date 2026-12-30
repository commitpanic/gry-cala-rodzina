'use strict';

// =====================================================
//   FRY! FRY! FRYTECZKI! – ziemniaki, pies i wszystko, co się rusza
//   Obrazki powstają z kółek, wielokątów i linii, jak w kreskówce.
//   Krajobrazy są w planszach (plansze.js).
// =====================================================

const GESTOSC = 3;            // ile pikseli obrazka przypada na jeden krok w grze (więcej = gładszy obraz, ale wolniej)
const OBRYS = '#2b1a2e';

// ---------- KOLORY ----------
const naRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const naHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const zmieszaj = (a, b, ile) => {
  const [x, y] = [naRgb(a), naRgb(b)];
  return naHex(x.map((v, i) => v + (y[i] - v) * ile));
};
// Z jednego koloru robi trzy: cień, zwykły i światło
const odcienie = (k, cien = 0.35, swiatlo = 0.32) => [zmieszaj(k, '#1c1040', cien), k, zmieszaj(k, '#fff8dc', swiatlo)];
// Zawsze ta sama „przypadkowa” liczba, żeby krajobraz nie skakał
const policzPrzypadek = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const TABLICA = Float64Array.from({ length: 30000 }, (_, i) => policzPrzypadek(i));   // gotowe wyniki, żeby było szybciej
const przypadek = (n) => (n >= 0 && n < 30000 && Number.isInteger(n) ? TABLICA[n] : policzPrzypadek(n));
// Łagodnie falująca linia od 0 do 1
const fala = (x, ziarno) => {
  const i = Math.floor(x);
  const f = x - i;
  const a = przypadek(i + ziarno * 57);
  return a + (przypadek(i + 1 + ziarno * 57) - a) * f * f * (3 - 2 * f);
};


// ---------- PĘDZEL ----------
function nowePlotno(w, h) {
  const p = document.createElement('canvas');
  p.width = Math.ceil(w);
  p.height = Math.ceil(h);
  return p;
}

// „c” to płótno, a „s” to powiększenie. Kolor może być jeden albo lista od ciemnego do jasnego:
// wtedy kształt jest cieniowany, a światło pada z góry.
function pedzel(c, s = 1) {
  c.setTransform(s, 0, 0, s, 0, 0);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const przejscie = (g, kolory) => {
    kolory.forEach((k, i) => g.addColorStop(kolory.length === 1 ? 0 : i / (kolory.length - 1), k));
    return g;
  };
  const farba = (kolor, x0, y0, x1, y1) => (Array.isArray(kolor) ? przejscie(c.createLinearGradient(x0, y0, x1, y1), kolor) : kolor);
  return {
    c,
    s,
    // Dowolny kształt liczony punkt po punkcie: swiatlo(x, y) zwraca liczbę od 0 do 1 albo null poza kształtem
    wypelnij(x0, y0, x1, y1, swiatlo, kolory) {
      const co = 2;             // liczymy co drugi piksel, a przeglądarka wygładza resztę
      x0 = Math.max(0, Math.floor(x0));
      y0 = Math.max(0, Math.floor(y0));
      const w = Math.ceil((Math.min(c.canvas.width, x1) - x0) / co);
      const h = Math.ceil((Math.min(c.canvas.height, y1) - y0) / co);
      if (w <= 0 || h <= 0) return;
      const paleta = kolory.map(naRgb);
      const n = paleta.length - 1;
      const obraz = new ImageData(w, h);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const v = swiatlo(x0 + (i + 0.5) * co, y0 + (j + 0.5) * co);
          if (v === null) continue;
          const f = Math.max(0, Math.min(n, v * n));
          const a = paleta[Math.floor(f)];
          const b = paleta[Math.min(n, Math.floor(f) + 1)];
          const m = (j * w + i) * 4;
          for (let q = 0; q < 3; q++) obraz.data[m + q] = a[q] + (b[q] - a[q]) * (f % 1);
          obraz.data[m + 3] = 255;
        }
      }
      const maly = nowePlotno(w, h);
      maly.getContext('2d').putImageData(obraz, 0, 0);
      c.drawImage(maly, x0 / s, y0 / s, (w * co) / s, (h * co) / s);
    },
    kolo(x, y, rx, ry, kolor) {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      c.fillStyle = Array.isArray(kolor) ? przejscie(c.createRadialGradient(0.25, -0.5, 0.1, 0.1, -0.2, 1.25), [...kolor].reverse()) : kolor;
      c.beginPath();
      c.arc(0, 0, 1, 0, Math.PI * 2);
      c.fill();
      c.restore();
    },
    prost(x, y, w, h, kolor) {
      c.fillStyle = farba(kolor, 0, y + h, 0, y);
      c.fillRect(x, y, w, h);
    },
    // Słupek: ciemny z lewej strony, jasny z prawej
    slupek(x, y, w, h, kolor) {
      c.fillStyle = farba(kolor, x, 0, x + w, 0);
      c.fillRect(x, y, w, h);
    },
    wielokat(punkty, kolor) {
      const ys = punkty.map((q) => q[1]);
      c.fillStyle = farba(kolor, 0, Math.max(...ys), 0, Math.min(...ys));
      c.beginPath();
      for (const [x, y] of punkty) c.lineTo(x, y);
      c.closePath();
      c.fill();
    },
    linia(x1, y1, x2, y2, grubosc, kolor) {
      c.strokeStyle = kolor;
      c.lineWidth = grubosc;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    },
    // Źdźbło trawy: szerokie na dole, ostre u góry i trochę wygięte
    zdzblo(x, y, przechyl, wysokosc, grubosc, kolor) {
      c.fillStyle = kolor;
      c.beginPath();
      c.moveTo(x - grubosc / 2, y);
      c.quadraticCurveTo(x - grubosc / 2, y - wysokosc * 0.6, x + przechyl, y - wysokosc);
      c.quadraticCurveTo(x + grubosc / 2, y - wysokosc * 0.5, x + grubosc / 2, y);
      c.fill();
    },
  };
}

// Mały obrazek z ciemnym obrysem, jak w komiksie
const MARGINES = 3;
function obrazek(w, h, rysuj, skala = 1, obrys = true) {
  const s = skala * GESTOSC;
  const m = MARGINES * s;
  const srodek = nowePlotno(w * s, h * s);
  rysuj(pedzel(srodek.getContext('2d'), s));
  const calosc = nowePlotno(w * s + m * 2, h * s + m * 2);
  const c = calosc.getContext('2d');
  if (obrys) {
    // ten sam obrazek zamalowany na ciemno i przesunięty w każdą stronę tworzy obrys
    const cien = nowePlotno(srodek.width, srodek.height);
    const d = cien.getContext('2d');
    d.drawImage(srodek, 0, 0);
    d.globalCompositeOperation = 'source-in';
    d.fillStyle = OBRYS;
    d.fillRect(0, 0, cien.width, cien.height);
    const r = Math.max(1.2, s * 0.62);
    for (let i = 0; i < 16; i++) c.drawImage(cien, m + Math.cos((i * Math.PI) / 8) * r, m + Math.sin((i * Math.PI) / 8) * r);
  }
  c.drawImage(srodek, m, m);
  return calosc;
}

// Każdy obrazek robimy raz, a potem pamiętamy
const pamiec = {};
const zapamietaj = (nazwa, zrob) => pamiec[nazwa] || (pamiec[nazwa] = zrob());

// Stawia obrazek tak, żeby (x, y) było jego środkiem
function postaw(c, obraz, x, y, wLewo = false, doGoryNogami = false) {
  c.save();
  c.translate(Math.round(x * GESTOSC), Math.round(y * GESTOSC));
  c.scale(wLewo ? -1 : 1, doGoryNogami ? -1 : 1);
  c.drawImage(obraz, -Math.floor(obraz.width / 2), -Math.floor(obraz.height / 2));
  c.restore();
}

// Mała owalna plamka prosto na ekranie: płatek śniegu, kropla, obierka
function plamka(c, x, y, w, h, kolor) {
  c.fillStyle = kolor;
  c.beginPath();
  c.ellipse((x + w / 2) * GESTOSC, (y + h / 2) * GESTOSC, (w / 2) * GESTOSC, (h / 2) * GESTOSC, 0, 0, Math.PI * 2);
  c.fill();
}


// ---------- ZIEMNIAKI ----------
// skorka: od ciemnej do jasnej, srodek: kolor obranego ziemniaka (w tych kolorach lecą też obierki)
const KOLORY_ZIEMNIAKOW = {
  zwykly: { skorka: ['#a06a30', '#d39c50', '#f0c983'], srodek: '#ffeb9c' },
  obrany: { skorka: ['#dfae3e', '#ffe07a', '#fff6c4'], srodek: '#ffeb9c' },
  pieczony: { skorka: ['#7a4218', '#b8702c', '#e0a055'], srodek: '#ffe28a' },
  zloty: { skorka: ['#d98a08', '#ffc71f', '#fff3a0'], srodek: '#fffbd0' },
  garnek: { skorka: ['#a06a30', '#d39c50', '#f0c983'], srodek: '#ffeb9c' },
  frytka: { skorka: ['#e09a1c', '#ffcf45', '#ffe98f'], srodek: '#fff3b0' },
};

// Skrzydełko z trzech piórek. klatka: 0 w górze, 1 na boki, 2 w dole
function skrzydelko(p, x, y, klatka, ciemne) {
  const c = p.c;
  const kat = [-2.15, -2.95, 2.55][klatka];
  for (const i of [2, 1, 0]) {
    c.save();
    c.translate(x, y);
    c.rotate(kat + (i - 0.8) * 0.45);
    c.beginPath();
    c.moveTo(0, -2);
    c.quadraticCurveTo(8, -5.5, 14 - i * 2, 0);
    c.quadraticCurveTo(8, 4.5, 0, 2);
    c.closePath();
    c.fillStyle = ciemne ? '#b9c6e2' : ['#ffffff', '#eef4ff', '#dbe6fa'][i];
    c.fill();
    c.strokeStyle = '#8b9cc4';
    c.lineWidth = 0.6;
    c.stroke();
    c.restore();
  }
}

// Kształt ziemniaka: podłużny, pochylony i trochę nierówny
function ksztaltZiemniaka(c, x, y, rx, ry) {
  c.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 1 + 0.055 * Math.sin(2 * a + 0.9) + 0.04 * Math.cos(3 * a - 0.5);
    const [px, py] = [Math.cos(a) * rx * r, Math.sin(a) * ry * r];
    c.lineTo(x + px * 0.975 + py * 0.22, y + py * 0.975 - px * 0.22);
  }
  c.closePath();
}

// klatka: 0–2 to machanie skrzydłami, 3 to zdziwiona mina
function ziemniak(rodzaj, klatka, skala = 1, garnek = false) {
  return zapamietaj(`ziemniak-${rodzaj}-${klatka}-${skala}-${garnek}`, () => obrazek(50, 46, (p) => {
    const c = p.c;
    const k = KOLORY_ZIEMNIAKOW[rodzaj];
    const zdziwiony = klatka === 3;
    const machniecie = Math.min(klatka, 2);
    const frytka = rodzaj === 'frytka';
    const obrany = rodzaj === 'obrany';

    skrzydelko(p, 23, 16, machniecie, true);
    // nóżki w bucikach
    for (const x of [20, 29]) {
      const krok = zdziwiony ? (x < 25 ? -4 : 4) : -2.5;
      p.linia(x, 31, x + krok, 38.5, 1.7, '#7a4a22');
      p.kolo(x + krok + 1.3, 39.6, 3.3, 2.1, ['#a81f2c', '#e8483f', '#ff8a6b']);
    }

    if (frytka) {
      // chrupiąca frytka: bok, przód i jasny czubek
      p.wielokat([[30, 6], [33.5, 3], [34.5, 31], [31, 34.5]], '#d98f1a');
      p.wielokat([[19, 6], [30, 6], [31, 34.5], [18, 34.5]], k.skorka);
      p.wielokat([[19, 6], [22.5, 3], [33.5, 3], [30, 6]], '#fff3b0');
      p.linia(21, 9, 20.6, 30, 0.9, '#fff0a8');
      for (const [x, y] of [[27.5, 30], [24, 27], [28, 9.5]]) p.kolo(x, y, 0.8, 0.5, '#d98f1a');
    } else {
      ksztaltZiemniaka(c, 25, 21, 18, 11.6);
      const blask = c.createRadialGradient(20, 13, 1, 24, 20, 23);
      blask.addColorStop(0, k.skorka[2]);
      blask.addColorStop(0.5, k.skorka[1]);
      blask.addColorStop(1, k.skorka[0]);
      c.fillStyle = blask;
      c.fill();
      c.save();
      c.clip();
      if (!obrany) {
        // drobne kropki na skórce
        for (let i = 0; i < 46; i++) {
          const r = 0.25 + przypadek(i + 400) * 0.35;
          p.kolo(7 + przypadek(i + 300) * 36, 8 + przypadek(i + 350) * 27, r, r, i % 4 ? '#8a5826' : '#fbe0a8');
        }
        // ziemniaczane oczka: ciemne dołki z jasnym brzegiem
        for (const [x, y, r] of [[11, 21.5, 1.9], [17.5, 12.5, 1.5], [20.5, 30, 1.7], [38.5, 25.5, 1.5], [28, 8.6, 1.2]]) {
          p.kolo(x, y + 0.7, r, r * 0.65, '#fbdc9c');
          p.kolo(x, y, r, r * 0.6, '#87531f');
        }
      }
      if (rodzaj === 'zwykly' || rodzaj === 'garnek') {
        // kawałek obranej skórki
        c.beginPath();
        c.moveTo(9, 27);
        c.bezierCurveTo(12, 21.5, 18, 21, 20, 24);
        c.bezierCurveTo(21, 28, 17, 33, 13, 34);
        c.closePath();
        c.fillStyle = k.srodek;
        c.fill();
        c.strokeStyle = '#a8702f';
        c.lineWidth = 0.9;
        c.stroke();
        p.linia(13, 26.4, 16.5, 25, 0.8, '#fffbe0');
      }
      if (rodzaj === 'pieczony') {
        // ślady z rusztu
        for (const x of [10, 15.5]) p.linia(x, 15, x + 4, 30, 1.3, '#5e2f10');
      }
      // miękki odblask u góry
      c.globalAlpha = 0.45;
      p.kolo(22, 11.6, 6.4, 1.7, '#ffffff');
      c.globalAlpha = 1;
      c.restore();
    }

    if (obrany) {
      // spiralna obierka zwisa z boku
      c.strokeStyle = '#a06a30';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(9, 19);
      c.bezierCurveTo(1, 22, 9, 27, 5, 31);
      c.bezierCurveTo(2, 34.5, 9, 35, 7, 40);
      c.stroke();
      c.strokeStyle = '#d39c50';
      c.lineWidth = 1.5;
      c.stroke();
      p.kolo(12, 26, 1.2, 0.8, '#dcae4a');
      p.kolo(20, 29.5, 1, 0.7, '#dcae4a');
    }
    if (rodzaj === 'pieczony') {
      // śmietana ze szczypiorkiem
      p.kolo(20, 9.6, 6, 3.4, ['#d8dcec', '#ffffff', '#ffffff']);
      p.kolo(26.5, 8.2, 5.4, 3.6, ['#d8dcec', '#ffffff', '#ffffff']);
      p.kolo(23.5, 5.8, 4.2, 3.2, ['#e8ecf6', '#ffffff', '#ffffff']);
      for (const [x, y, d] of [[19, 8, 1], [23, 5, -1], [26.6, 8.4, 1], [22, 9.8, 1], [28.4, 6.6, -1]]) p.linia(x, y, x + 1.6, y + d, 0.9, '#3d9446');
    }
    if (rodzaj === 'zloty') {
      // korona i iskierki
      p.wielokat([[17.5, 9], [15.5, 0.6], [20.5, 4], [24, -0.4 + 0.8], [27, 3.4], [32, 0], [31.5, 7.4]], ['#e8483f', '#ff7a5a']);
      for (const [x, y] of [[15.6, 1.4], [24, 1], [31.8, 1]]) p.kolo(x, y, 1.2, 1.2, '#fff6c0');
      for (const [x, y, r] of [[8, 13, 3], [43, 29, 2.6]]) p.wielokat([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], '#ffffff');
    }

    // buźka
    const [ox, oy] = frytka ? [25, 14.5] : [31.5, 17];
    if (zdziwiony) {
      for (const d of [-3.9, 3.9]) {
        p.kolo(ox + d, oy, 3.9, 4.6, OBRYS);
        p.kolo(ox + d, oy, 3.4, 4.1, '#ffffff');
        p.kolo(ox + d, oy + 0.3, 1.2, 1.5, OBRYS);
        p.linia(ox + d - 1.8, oy - 6.2 - d * 0.08, ox + d + 1.8, oy - 6.2 + d * 0.08, 0.9, OBRYS);
      }
      p.kolo(ox, oy + 8.4, 2.5, 3.2, '#7d1f33');
      p.kolo(ox, oy + 10.2, 1.6, 1.1, '#ff8f9c');
    } else {
      for (const d of [-3.3, 3.5]) {
        p.kolo(ox + d, oy, 3.4, 4, OBRYS);
        p.kolo(ox + d, oy, 2.9, 3.5, '#ffffff');
        p.kolo(ox + d + 0.8, oy + 0.4, 1.6, 2.1, OBRYS);
        p.kolo(ox + d + 1.3, oy - 0.5, 0.6, 0.6, '#ffffff');
      }
      c.fillStyle = '#7d1f33';
      c.beginPath();
      c.moveTo(ox - 4, oy + 5.4);
      c.quadraticCurveTo(ox, oy + 6.6, ox + 4.4, oy + 5);
      c.bezierCurveTo(ox + 4, oy + 11, ox - 2.6, oy + 11, ox - 4, oy + 5.4);
      c.fill();
      p.kolo(ox + 0.4, oy + 8.7, 1.9, 0.9, '#ff8f9c');
    }
    c.globalAlpha = 0.55;
    if (!frytka) for (const d of [-7, 7.2]) p.kolo(ox + d, oy + 5, 2, 1.3, '#ff6f5a');
    c.globalAlpha = 1;
    skrzydelko(p, frytka ? 19 : 15, 19, machniecie, false);
    if (garnek) rysujGarnek(p, 24, 1);
  }, skala));
}

function rysujGarnek(p, x, y) {
  p.linia(x - 14.5, y + 5, x - 10, y + 5, 2, '#3f485c');
  p.linia(x + 10, y + 5, x + 14.5, y + 5, 2, '#3f485c');
  p.wielokat([[x - 10, y], [x + 10, y], [x + 11, y + 10], [x - 11, y + 10]], ['#6d7a93', '#a9b5c9', '#dfe6f0']);
  p.linia(x - 12, y + 10.4, x + 12, y + 10.4, 2, '#7d8aa3');
  p.linia(x + 5.6, y + 2, x + 6, y + 7.4, 1.8, '#ffffff');
}

const obrazekGarnka = () => zapamietaj('garnek', () => obrazek(32, 14, (p) => rysujGarnek(p, 16, 1)));

const spadochron = (skala) => zapamietaj(`spadochron-${skala}`, () => obrazek(44, 40, (p) => {
  const c = p.c;
  for (let i = 0; i < 5; i++) p.linia(3 + i * 9.5, 18, 22 + (i - 2) * 1.2, 39, 0.5, '#fffaf0');
  // czasza z falbanką na dole
  c.beginPath();
  c.moveTo(2, 19);
  c.bezierCurveTo(3, -4, 41, -4, 42, 19);
  for (let i = 5; i > 0; i--) c.quadraticCurveTo(2 + (i - 0.5) * 8, 15, 2 + (i - 1) * 8, 19);
  c.closePath();
  c.save();
  c.clip();
  p.prost(0, 0, 44, 22, '#fffaf0');
  // czerwone pasy zwężają się ku górze
  for (let i = 0; i < 5; i += 2) {
    const [a, b] = [2 + i * 8, 10 + i * 8];
    c.fillStyle = '#ee4f45';
    c.beginPath();
    c.moveTo(a, 20);
    c.quadraticCurveTo(a, 4, 22, 0);
    c.quadraticCurveTo(b, 4, b, 20);
    c.fill();
  }
  c.globalAlpha = 0.25;
  p.kolo(14, 7, 8, 4, '#ffffff');
  p.kolo(36, 16, 12, 14, '#5a1a4a');
  c.restore();
}, skala));

const balon = (rodzaj) => zapamietaj(`balon-${rodzaj}`, () => obrazek(24, 38, (p) => {
  p.linia(12, 23, 12, 36, 0.6, '#f4f1ea');
  p.kolo(12, 12, 10, 11, odcienie(rodzaj === 'naboje' ? '#e8483f' : '#3f9be0'));
  p.wielokat([[10.5, 24.5], [13.5, 24.5], [12, 22]], rodzaj === 'naboje' ? '#a82a30' : '#2b6ca8');
  p.kolo(15.5, 6.5, 1.8, 2.4, '#ffffff');
  if (rodzaj === 'naboje') {
    for (const x of [7.6, 10.9, 14.2]) {
      p.prost(x, 10, 2.4, 5, '#ffffff');
      p.prost(x, 15, 2.4, 2, '#ffd23f');
    }
  } else {
    p.kolo(12, 13, 5, 5, '#ffffff');
    p.prost(11.7, 9.5, 0.8, 4, OBRYS);
    p.prost(11.7, 12.8, 3.4, 0.8, OBRYS);
  }
}));


// ---------- PIES ŁATEK ----------
const SIERSC = ['#a39fb8', '#dedbe8', '#ffffff'];
const LATA = ['#33384f', '#565e7c', '#7883a3'];
const CHUSTA = ['#96202c', '#e03e3a', '#ff7a62'];

// mina: 'smiech1', 'smiech2' albo 'duma'
const pies = (mina) => zapamietaj(`pies-${mina}`, () => obrazek(56, 60, (p) => {
  p.kolo(28, 52, 14, 15, SIERSC);
  // kudły na piersi
  for (const [x, y] of [[21, 46], [26, 49], [31, 47], [35, 50], [24, 54], [32, 55]]) p.wielokat([[x - 2, y], [x + 2, y], [x, y + 4]], '#ffffff');
  // uszy
  p.wielokat([[16, 9], [6, 20], [4, 33], [11, 35], [18, 24]], LATA);
  p.wielokat([[40, 9], [50, 20], [52, 33], [45, 35], [38, 24]], SIERSC);
  // głowa z czupryną
  p.kolo(28, 20, 14.5, 13.5, SIERSC);
  for (const [x, y] of [[23, 8], [27, 6], [31, 7]]) p.wielokat([[x - 2, 11], [x + 3, 11], [x - 1, y - 3]], '#ffffff');
  p.kolo(21.5, 16.5, 6.4, 7.4, LATA);
  p.kolo(28, 27, 9.6, 7, ['#cfcadb', '#ffffff']);
  // chustka
  p.wielokat([[15, 34], [41, 34], [38, 39], [18, 39]], CHUSTA);
  p.wielokat([[24, 38], [37, 38], [31, 48]], CHUSTA);
  for (const [x, y] of [[21, 36], [28, 36.5], [35, 36], [30, 41]]) p.kolo(x, y, 0.8, 0.8, '#ffffff');
  // nos
  p.kolo(28, 22.6, 3.4, 2.5, [OBRYS, OBRYS, '#5a5470']);
  if (mina === 'duma') {
    for (const x of [21.5, 34]) {
      p.kolo(x, 16.5, 2.9, 3.5, '#ffffff');
      p.kolo(x + (x < 28 ? 0.6 : -0.6), 17, 1.7, 2.2, OBRYS);
      p.prost(x, 15.4, 0.9, 0.9, '#ffffff');
    }
    p.linia(28, 25, 28, 28, 0.8, OBRYS);
    p.linia(22, 27.5, 25, 29.5, 0.8, OBRYS);
    p.linia(25, 29.5, 31, 29.5, 0.8, OBRYS);
    p.linia(31, 29.5, 34, 27.5, 0.8, OBRYS);
    p.kolo(28, 31.3, 2, 2, ['#e0647a', '#ff9db0']);
    p.kolo(9, 43, 5, 6, SIERSC);
    p.kolo(47, 43, 5, 6, SIERSC);
  } else {
    // zamknięte ze śmiechu oczy: ^ ^
    for (const x of [21.5, 34.5]) {
      const kolor = x < 28 ? '#ffffff' : OBRYS;
      p.linia(x - 3, 18.5, x, 15, 1.2, kolor);
      p.linia(x, 15, x + 3, 18.5, 1.2, kolor);
    }
    const h = mina === 'smiech1' ? 5.4 : 3.4;
    p.kolo(28, 28.4, 6, h, '#6b1830');
    p.prost(24.6, 26.4 - h * 0.35, 6.8, 1.5, '#ffffff');
    p.kolo(28, 28.4 + h * 0.5, 3.6, h * 0.42, ['#e0647a', '#ff9db0']);
    // łapa przy brzuchu
    p.kolo(22, 46, 6, 4, SIERSC);
  }
}));

const piesIdzie = (klatka) => zapamietaj(`pies-idzie-${klatka}`, () => obrazek(58, 42, (p) => {
  const k = klatka ? 3.5 : 0;
  p.wielokat([[3, 5 + k], [7, 3 + k], [13, 18], [9, 22]], LATA);
  p.slupek(11 + k, 27, 4.4, 12, SIERSC.slice(0, 2));
  p.slupek(35 - k, 27, 4.4, 12, SIERSC.slice(0, 2));
  p.kolo(24, 23, 15.5, 8.2, SIERSC);
  p.kolo(18, 19.5, 7, 4.6, LATA);
  for (const x of [15, 21, 27, 33]) p.wielokat([[x - 2.5, 28], [x + 2.5, 28], [x, 32.5]], '#dedbe8');
  p.slupek(15 - k, 28, 4.4, 11, SIERSC);
  p.slupek(31 + k, 28, 4.4, 11, SIERSC);
  p.kolo(43, 18 + k / 2, 8.4, 8, SIERSC);
  p.kolo(50, 21.5 + k / 2, 5.8, 4, ['#cfcadb', '#ffffff']);
  p.kolo(54.5, 19.4 + k / 2, 2, 1.7, OBRYS);
  p.kolo(45.6, 15.5 + k / 2, 1.5, 2, OBRYS);
  p.prost(45.8, 14.5 + k / 2, 0.8, 0.8, '#ffffff');
  p.wielokat([[36, 10], [42, 12], [40, 27], [34, 25]], LATA);
  p.wielokat([[32, 21], [39, 26], [35, 33], [30, 28]], CHUSTA);
}));


// ---------- NIESPODZIANKI W KRAJOBRAZIE ----------
// „y” i „r” mówią, gdzie nad ziemią i jak duże jest pole do trafienia.
// „t” w rysuj() to sekundy od trafienia (null = jeszcze nietrafiona).
// Duże, wesołe oczy, takie same jak u ziemniaków
function oczy(p, x, y, odstep, r) {
  for (const d of [-odstep, odstep]) {
    p.kolo(x + d, y, r * 1.2, r * 1.4, OBRYS);
    p.kolo(x + d, y, r, r * 1.2, '#ffffff');
    p.kolo(x + d + r * 0.2, y + r * 0.1, r * 0.55, r * 0.72, OBRYS);
    p.kolo(x + d + r * 0.42, y - r * 0.25, r * 0.22, r * 0.22, '#ffffff');
  }
}

function usmiech(p, x, y, r) {
  ksztalt(p, [[x - r, y], [x, y + r * 0.35, x + r, y], [x + r * 0.8, y + r * 1.5, x, y + r * 1.5], [x - r * 0.8, y + r * 1.5, x - r, y]], '#7d1f33');
  p.kolo(x, y + r * 1.12, r * 0.45, r * 0.24, '#ff8f9c');
}

const rumience = (p, x, y, odstep, r) => { for (const d of [-odstep, odstep]) p.kolo(x + d, y, r, r * 0.65, '#ff7a7a99'); };

const NIESPODZIANKI = {
  strach: {
    y: -30, r: 17,
    rysuj(c, x, G, t) {
      postaw(c, zapamietaj(`strach-${t !== null}`, () => obrazek(56, 66, (p) => {
        const sloma = (a, b, kat, ile, dl) => {
          for (let i = 0; i < ile; i++) {
            const k = kat + (i / (ile - 1) - 0.5) * 1.1;
            p.linia(a, b, a + Math.cos(k) * dl, b + Math.sin(k) * dl, 1.3, i % 2 ? '#ffe28a' : '#dca83e');
          }
        };
        p.slupek(26.4, 30, 3.4, 36, ['#5a3622', '#a06c42']);
        sloma(7, 28, 3.1, 7, 7);
        sloma(49, 28, 0.04, 7, 7);
        sloma(21, 52, 1.6, 6, 8);
        sloma(35, 52, 1.5, 6, 8);
        // koszula z rękawami i kratą
        ksztalt(p, [[20, 23], [28, 26, 36, 23], [44, 24, 50, 24], [51, 28, 50, 33], [42, 34, 37, 33], [37, 44, 39, 54], [28, 57, 17, 54], [19, 44, 19, 33], [13, 34, 6, 33], [5, 28, 6, 24], [13, 24, 20, 23]], pion(p, 22, 56, ['#f0604a', '#d63c38', '#a02834']));
        p.c.save();
        p.c.clip();
        for (let i = 0; i < 9; i++) p.prost(5 + i * 6, 20, 1.3, 40, '#ffd23f77');
        for (let i = 0; i < 6; i++) p.prost(0, 27 + i * 6, 56, 1.3, '#7a183077');
        p.c.restore();
        // łata i sznurek w pasie
        p.wielokat([[31, 44], [37, 43], [37.6, 50], [31.6, 50.6]], ['#2f64c4', '#5a94ee']);
        for (const [a, b] of [[32, 45], [35.6, 44.6], [32.6, 49], [36, 48.6]]) p.prost(a, b, 1.2, 0.6, '#ffffff');
        luk(p, 19, 40, 28, 43, 37.4, 40, 1.8, '#f2cf66');
        // głowa z worka
        p.kolo(28, 25, 6, 2.4, '#a8763c');
        p.kolo(28, 15.5, 10, 9.6, ['#c9954a', '#f0cc88', '#fdeabc']);
        oczy(p, 28, 14, 3.9, 2.5);
        p.wielokat([[27, 17.4], [29.6, 17], [33.4, 19.6]], ['#e8701e', '#ffa53e']);
        if (t === null) {
          luk(p, 22.6, 19.6, 27, 23.6, 32.6, 20.8, 0.9, OBRYS);
          for (const [a, b] of [[24.4, 21], [27, 22], [30, 21.8]]) p.linia(a, b - 1, a, b + 1, 0.7, OBRYS);
        } else usmiech(p, 27.4, 20.4, 3);
        rumience(p, 28, 18.6, 7.4, 1.8);
        for (const b of [-1, 1]) sloma(28 + b * 8.6, 11, 1.57 - b * 0.5, 4, 6);
      })), x, G - 21);
      const lot = t === null ? 0 : Math.min(t * 80, 500);
      postaw(c, zapamietaj('kapelusz', () => obrazek(38, 22, (p) => {
        ksztalt(p, [[10, 15], [10, 6, 15, 3], [19, 0, 24, 4], [27, 8, 28, 15]], pion(p, 1, 16, ['#8a6a9c', '#4a3058']));
        ksztalt(p, [[10, 11], [19, 14, 27.6, 11], [28, 15], [19, 17.5, 10, 15]], '#ffd23f');
        ksztalt(p, [[2, 16], [19, 11, 36, 15], [34, 20, 19, 20.4], [5, 20.4, 2, 16]], pion(p, 13, 20, ['#7a5a8c', '#46305a']));
        ksztalt(p, [[10, 11.6], [19, 14.4, 27.6, 11.6], [28, 15], [19, 17.5, 10, 15]], '#ffd23f');
      })), x + lot * 0.4, G - 53 - lot);
    },
  },
  sowa: {
    y: -38, r: 14,
    rysuj(c, x, G, t, czas) {
      postaw(c, zapamietaj('dziupla', () => obrazek(20, 24, (p) => {
        p.kolo(10, 12, 8.4, 10.4, ['#6b4630', '#a8794f']);
        p.kolo(10, 12.6, 6.4, 8.4, '#140f1f');
      })), x, G - 38);
      if (t === null) {
        if (Math.sin(czas * 1.3) < 0.93) {
          plamka(c, x - 3.5, G - 39, 2.4, 2.4, '#ffd23f');
          plamka(c, x + 1.5, G - 39, 2.4, 2.4, '#ffd23f');
        }
        return;
      }
      const w = Math.min(t * 60, 12);
      postaw(c, zapamietaj('sowa', () => obrazek(30, 32, (p) => {
        p.wielokat([[6, 9], [5, 1], [12, 6]], '#7a4c2b');
        p.wielokat([[24, 9], [25, 1], [18, 6]], '#7a4c2b');
        p.kolo(15, 17, 11, 13, ['#6b4024', '#a8703f', '#cf9a62']);
        p.kolo(15, 22, 7, 7, ['#d8b98a', '#f3dfb8']);
        for (const [a, b] of [[12, 20], [16, 20], [14, 23], [18, 23], [11, 24]]) p.prost(a, b, 1.6, 1.2, '#a8703f');
        for (const a of [10.3, 19.7]) {
          p.kolo(a, 11.5, 4.8, 4.8, '#ffffff');
          p.kolo(a, 11.5, 3.2, 3.2, '#ffc933');
          p.kolo(a, 11.5, 1.7, 1.7, OBRYS);
        }
        p.wielokat([[13.4, 13], [16.6, 13], [15, 17]], '#ff9d2e');
      })), x + w, G - 40 + Math.sin(czas * 6));
    },
  },
  wiatrak: {
    y: -54, r: 20,
    rysuj(c, x, G, t, czas) {
      postaw(c, zapamietaj('wiatrak', () => obrazek(46, 74, (p) => {
        p.wielokat([[13, 18], [33, 18], [40, 74], [6, 74]], ['#cdb797', '#f0e2c8']);
        p.wielokat([[27, 18], [33, 18], [40, 74], [31, 74]], ['#f0e2c8', '#fffaf0']);
        for (let y = 26; y < 72; y += 8) p.prost(11 + (y % 16 ? 2 : 0), y, 7, 0.7, '#bfa482');
        p.wielokat([[9, 20], [37, 20], [30, 7], [23, 2], [16, 7]], ['#8f1f33', '#cf3b36', '#ee6a52']);
        p.kolo(23, 40, 4, 4.6, ['#2c4a78', '#8fd4ff']);
        p.prost(22.7, 35.5, 0.8, 9, '#7a4c2b');
        p.slupek(17, 57, 12, 17, ['#5a3622', '#8a5a34']);
        p.kolo(23, 57, 6, 5, ['#5a3622', '#8a5a34']);
      })), x, G - 29);
      // cztery skrzydła są takie same, więc wystarczy 12 klatek na ćwierć obrotu
      const kat = (czas * 0.6 + (t || 0) * 12) % (Math.PI / 2);
      const nr = Math.floor((kat / (Math.PI / 2)) * 12);
      postaw(c, zapamietaj(`smigla-${nr}`, () => obrazek(72, 72, (p) => {
        for (let i = 0; i < 4; i++) {
          const a = ((nr / 12 + i) * Math.PI) / 2;
          const na = (d, bok) => [36 + Math.cos(a) * d - Math.sin(a) * bok, 36 + Math.sin(a) * d + Math.cos(a) * bok];
          p.wielokat([na(8, 0), na(34, 0), na(34, 8), na(8, 6)], '#f7efe0');
          for (let d = 10; d < 34; d += 5) p.linia(...na(d, 0), ...na(d, 7), 0.8, '#b08a62');
          p.linia(...na(0, 0), ...na(35, 0), 1.6, '#7a4c2b');
        }
        p.kolo(36, 36, 3, 3, ['#3a3448', '#6d6580']);
      })), x, G - 54);
    },
  },
  kret: {
    y: -5, r: 14,
    rysuj(c, x, G, t) {
      if (t !== null) {
        postaw(c, zapamietaj('kret', () => obrazek(40, 42, (p) => {
          p.kolo(20, 24, 12.5, 17, ['#332b48', '#5e5478', '#8a80a8']);
          p.kolo(20, 33, 8, 9, ['#8a80a8', '#b4acc8']);
          // kask górnika z latarką
          ksztalt(p, [[8, 13], [8, 2, 20, 2], [32, 2, 32, 13], [20, 10, 8, 13]], pion(p, 2, 13, ['#ffe27a', '#f0a92a']));
          p.kolo(20, 6.6, 3.2, 3.2, '#7a5a2a');
          p.kolo(20, 6.6, 2.3, 2.3, '#fffbe0');
          oczy(p, 20, 16, 5, 3);
          p.kolo(20, 22.4, 5.4, 3.8, ['#e88a9a', '#ffc4cc']);
          p.kolo(20, 20.4, 2.4, 1.7, '#e0486e');
          p.prost(18.4, 25.2, 1.5, 2.4, '#ffffff');
          p.prost(20.2, 25.2, 1.5, 2.4, '#ffffff');
          for (const b of [-1, 1]) {
            for (let i = -1; i < 2; i++) p.linia(20 + b * 13, 28, 20 + b * (17.4 - Math.abs(i)), 25 + i * 2.6, 1.5, '#fff0e4');
            p.kolo(20 + b * 13, 28, 4.2, 3.6, ['#e88a9a', '#ffc4cc']);
          }
        })), x, G + 12 - Math.min(t * 90, 26));
      }
      postaw(c, zapamietaj('kopiec', () => obrazek(48, 24, (p) => {
        ksztalt(p, [[2, 23], [8, 12, 16, 8], [23, 4, 31, 8], [40, 12, 46, 23]], pion(p, 6, 23, ['#a8744a', '#7a4c2b', '#4a2d20']));
        for (let i = 0; i < 26; i++) {
          const a = 8 + przypadek(i) * 32;
          p.kolo(a, 23 - przypadek(i + 30) * (13 - Math.abs(a - 24) * 0.55), 1.3 + przypadek(i + 60), 1, i % 3 ? '#5a3624' : '#c08c5c');
        }
      })), x, G + 7);
    },
  },
  krowa: {
    y: -12, r: 20,
    rysuj(c, x, G, t, czas) {
      const krowa = zapamietaj(`krowa-${t !== null}`, () => obrazek(72, 52, (p) => {
        const laty = '#3a3048';
        const noga = (a, kolory) => {
          ksztalt(p, [[a - 3.4, 32], [a - 2.2, 40, a - 2.8, 49], [a + 2.8, 49], [a + 2.2, 40, a + 3.4, 32]], pion(p, 32, 49, kolory));
          ksztalt(p, [[a - 2.8, 46], [a + 2.8, 46], [a + 3.2, 50], [a - 3.2, 50]], '#4a3a4e');
        };
        luk(p, 8, 19, 1, 24, 4, 36, 1.6, '#d8d2e4');
        p.kolo(4, 38, 2, 3.6, laty);
        noga(18, ['#b4adc6', '#9a92b0']);
        noga(42, ['#b4adc6', '#9a92b0']);
        p.kolo(21, 38, 5.4, 4, ['#e0869a', '#ffc0ca']);
        // tułów i łaty
        ksztalt(p, [[7, 22], [8, 12, 22, 13], [36, 14, 46, 11], [54, 16, 52, 28], [51, 38, 40, 38], [26, 41, 14, 38], [6, 34, 7, 22]], pion(p, 12, 40, ['#ffffff', '#f4f0f8', '#c8c0d8']));
        p.c.save();
        p.c.clip();
        ksztalt(p, [[12, 12], [14, 23, 22, 23], [30, 22, 28, 12]], laty);
        ksztalt(p, [[30, 40], [28, 30, 35, 28], [42, 28, 42, 40]], laty);
        p.kolo(8, 32, 4.4, 5.4, laty);
        p.c.restore();
        noga(12, ['#f4f0f8', '#d4cce0']);
        noga(37, ['#f4f0f8', '#d4cce0']);
        // głowa
        for (const b of [-1, 1]) {
          ksztalt(p, [[56 + b * 7, 8], [56 + b * 14, 3, 56 + b * 15.4, 9], [56 + b * 13, 14, 56 + b * 7, 12]], b < 0 ? laty : '#f4f0f8');
          ksztalt(p, [[56 + b * 8, 8.6], [56 + b * 12.6, 6, 56 + b * 13.4, 9.4], [56 + b * 11, 12, 56 + b * 8, 11]], '#ffb4c0');
          ksztalt(p, [[56 + b * 2.4, 5], [56 + b * 7.6, 4, 56 + b * 6.4, -0.4 + 1], [56 + b * 10.6, 4, 56 + b * 6.6, 8]], pion(p, 0, 8, ['#fff4d0', '#d8b070']));
        }
        ksztalt(p, [[48, 10], [48, 3, 56, 3], [64, 3, 64, 10], [65, 18, 63, 25], [56, 30, 49, 25], [47, 18, 48, 10]], pion(p, 3, 28, ['#ffffff', '#e4deee']));
        ksztalt(p, [[48, 10], [48, 3, 54, 3], [55.4, 10, 53, 17], [49, 18, 48, 10]], laty);
        for (let i = -1; i < 2; i++) ksztalt(p, [[54 + i * 2, 2.4], [56 + i * 3.4, 9], [58 + i * 2, 2.4]], '#5a4a6a');
        oczy(p, 56, 13, 3.9, 2.6);
        p.kolo(56, 23.6, 9, 5.6, ['#e8909e', '#ffc4cc', '#ffd8dc']);
        for (const b of [-1, 1]) p.kolo(56 + b * 3.6, 21.6, 1.1, 1.4, '#a8485e');
        if (t === null) {
          luk(p, 51.6, 25, 56, 28, 60.4, 25, 0.9, '#8a3a50');
          p.linia(59, 26, 66, 24, 0.9, '#5aa040');
          kwiat(p, 66.6, 23.6, 2.2, '#ffffff');
        } else p.kolo(56, 25.8, 2.4, 2.2, '#7d1f33');
        // dzwonek na czerwonym pasku
        luk(p, 48.6, 29, 53, 33, 60, 29.6, 2.2, '#e03e3a');
        ksztalt(p, [[51, 37], [51.6, 32, 54.4, 31.6], [57.2, 32, 57.8, 37]], pion(p, 31, 37, ['#ffec9a', '#e09a1c']));
        p.kolo(54.4, 37.6, 1.2, 1.2, '#8a5a18');
      }));
      // trafiona krowa ze zdziwienia staje na głowie
      const skok = t === null ? 0 : Math.max(0, Math.sin(Math.min(t * 4, Math.PI)) * 26);
      postaw(c, krowa, x, G - 13 - skok + (t === null ? Math.max(0, Math.sin(czas)) : 0), false, t !== null && t > 0.4);
    },
  },
  chmurka: {
    y: -122, r: 20,
    rysuj(c, x, G, t, czas) {
      const y = G - 122;
      const zla = t !== null;
      postaw(c, zapamietaj(`chmurka-${zla}`, () => obrazek(64, 40, (p) => {
        const k = zla ? ['#4d587e', '#7d8ab2', '#a3aeca'] : ['#b9cbe6', '#ffffff', '#ffffff'];
        for (const [a, b, r, q] of [[15, 25, 12, 9], [49, 25, 12, 9], [25, 17, 13, 13], [40, 18, 12, 11], [32, 26, 18, 9]]) p.kolo(a, b, r, q, k);
        p.kolo(26, 20, 1.5, 2.2, OBRYS);
        p.kolo(38, 20, 1.5, 2.2, OBRYS);
        p.kolo(21, 24.5, 2.6, 1.6, '#ff9db0');
        p.kolo(43, 24.5, 2.6, 1.6, '#ff9db0');
        if (zla) {
          p.linia(23, 15, 28, 17.4, 1, OBRYS);
          p.linia(41, 15, 36, 17.4, 1, OBRYS);
          p.linia(29, 26, 32, 24, 1, OBRYS);
          p.linia(32, 24, 35, 26, 1, OBRYS);
        } else {
          p.linia(29, 24, 32, 26, 1, OBRYS);
          p.linia(32, 26, 35, 24, 1, OBRYS);
        }
      }, 1, zla)), x, y + Math.sin(czas) * 2);
      if (zla) for (let i = 0; i < 14; i++) plamka(c, x - 24 + i * 3.6, y + 16 + ((czas * 110 + i * 37) % 100), 1, 5, i % 2 ? '#5cc0f5' : '#a8e0ff');
    },
  },
  ryba: {
    y: -8, r: 15,
    rysuj(c, x, G, t, czas) {
      const ryba = zapamietaj('ryba', () => obrazek(48, 34, (p) => {
        ksztalt(p, [[15, 17], [8, 12, 2, 5], [2, 13, 6, 17], [2, 22, 2, 30], [9, 23, 15, 19]], pion(p, 5, 30, ['#ffc04a', '#f0702a']));
        ksztalt(p, [[17, 11], [20, 1, 33, 4], [31, 8, 34, 11]], pion(p, 2, 11, ['#ffc04a', '#f0702a']));
        ksztalt(p, [[22, 25], [24, 33, 32, 31], [30, 28, 31, 25]], '#f0702a');
        ksztalt(p, [[12, 18], [20, 6, 32, 7], [44, 9, 46, 18], [42, 28, 30, 28], [19, 28, 12, 18]], pion(p, 6, 28, ['#ff9a3e', '#ff7a30', '#ffd89a']));
        p.c.save();
        p.c.clip();
        for (const a of [20, 28.5]) luk(p, a + 2, 5, a - 3, 17, a + 2, 30, 4, '#ffffff');
        p.c.restore();
        ksztalt(p, [[26, 18], [20, 17, 18, 22], [23, 24, 27, 21]], '#ffc04a');
        oczy(p, 38, 14, 3.1, 2.4);
        usmiech(p, 40, 19.4, 2.6);
      }));
      // najpierw ryba tylko wygląda z wody i puszcza bąbelki, a trafiona wyskakuje
      if (t === null) {
        const y = G - 4 + Math.sin(czas * 1.4) * 2.5;
        c.save();
        c.beginPath();
        c.rect(0, 0, c.canvas.width, (G - 2) * GESTOSC);
        c.clip();
        postaw(c, ryba, x + Math.sin(czas * 0.8) * 8, y);
        c.restore();
        plamka(c, x - 25 + Math.sin(czas * 0.8) * 8, G - 3.4, 50, 2.6, '#ffffff77');
        for (let i = 0; i < 3; i++) plamka(c, x + 20 + i * 4 + Math.sin(czas * 0.8) * 8, G - 14 - ((czas * 9 + i * 5) % 15), 2 + i * 0.6, 2 + i * 0.6, '#e8fbffcc');
        return;
      }
      const f = (t * 0.9) % 2.2;
      if (f > 1) return;
      c.save();
      c.translate((x - 24 + f * 48) * GESTOSC, (G - 4 - Math.sin(f * Math.PI) * 52) * GESTOSC);
      c.rotate((f - 0.5) * 1.8);
      postaw(c, ryba, 0, 0);
      c.restore();
    },
  },
  duch: {
    y: -20, r: 16,
    rysuj(c, x, G, t, czas) {
      if (t !== null) {
        const y = Math.min(t * 45, 62);
        postaw(c, zapamietaj('duch', () => obrazek(40, 46, (p) => {
          ksztalt(p, [[7, 20], [7, 2, 20, 2], [33, 2, 33, 20], [34, 21, 38.6, 19], [39, 26, 33, 28], [32, 36, 36, 44], [31, 45, 28, 40], [25, 46, 21, 41], [17, 46, 14, 41], [10, 45, 5, 43], [8, 36, 7, 28], [1, 26, 1.4, 19], [6, 21, 7, 20]], pion(p, 2, 45, ['#ffffff', '#eef2ff', '#a4b8f0']));
          plama(p, 15, 10, 8, 7, '#ffffffcc');
          oczy(p, 20, 17, 4.6, 3.2);
          usmiech(p, 20, 23.6, 4);
          rumience(p, 20, 23, 9, 2.2);
        })), x + Math.sin(czas * 3) * 9, G - 14 - y);
      }
      postaw(c, zapamietaj(`dynia-${t !== null}`, () => obrazek(44, 38, (p) => {
        ksztalt(p, [[20, 11], [21, 5, 16, 2], [21, 0, 24, 3], [25, 7, 25, 11]], pion(p, 1, 11, ['#8ac05c', '#3f7a3c']));
        luk(p, 24, 8, 32, 3, 33, 9, 1.2, '#5a9c50');
        for (const [a, r] of [[10, 8.4], [34, 8.4], [15.4, 9], [28.6, 9], [22, 8.6]]) p.kolo(a, 23, r, 13, ['#b04a18', '#f08228', '#ffb85a']);
        const swiatlo = pion(p, 14, 32, ['#fff8b0', '#ffb52e']);
        ksztalt(p, [[9, 21], [12, 15, 14.4, 14.6], [18, 17, 19, 21], [14, 19.4, 9, 21]], swiatlo);
        ksztalt(p, [[25, 21], [26, 17, 29.6, 14.6], [32, 15, 35, 21], [30, 19.4, 25, 21]], swiatlo);
        p.wielokat([[20.4, 24], [23.6, 24], [22, 21.4]], '#fff8b0');
        ksztalt(p, [[8, 25], [14, 28, 17, 27], [17.6, 29.4], [20.4, 29.6], [20.8, 27.6], [30, 28, 36, 25], [33, 33, 27, 33.4], [26.6, 31.4], [23.8, 31.6], [23.4, 34], [11, 34, 8, 25]], swiatlo);
      })), x, G - 3);
    },
  },
  balwan: {
    y: -26, r: 17,
    rysuj(c, x, G, t) {
      const snieg = ['#9cbce6', '#e4effb', '#ffffff'];
      postaw(c, zapamietaj('balwan', () => obrazek(66, 56, (p) => {
        for (const b of [-1, 1]) {
          luk(p, 33 + b * 10, 23, 33 + b * 18, 20, 33 + b * 26, 11, 1.8, '#7a5236');
          p.linia(33 + b * 21, 17, 33 + b * 28, 18, 1.3, '#7a5236');
          // rękawiczki
          p.kolo(33 + b * 27, 10, 4, 4.4, ['#1f7a5c', '#3fb488']);
          p.kolo(33 + b * 23.4, 9.6, 1.8, 2.4, '#3fb488');
        }
        p.kolo(33, 41, 17, 14, snieg);
        p.kolo(33, 21, 12.4, 11.4, snieg);
        for (const y of [18, 24, 34, 41]) { p.kolo(33, y, 1.7, 1.7, OBRYS); p.kolo(33.5, y - 0.5, 0.5, 0.5, '#8a88a8'); }
        // szalik w paski
        ksztalt(p, [[36, 13], [42, 12], [45, 22, 43.6, 31], [40, 32.6, 37, 31], [39, 22, 36, 13]], pion(p, 12, 32, ['#f0564a', '#c02c36']));
        for (const y of [19, 25]) p.linia(38.6, y, 43.4, y - 0.4, 1.7, '#fff4e4');
        ksztalt(p, [[21, 10], [33, 16, 45, 10], [46, 14, 44, 16], [33, 21, 22, 16], [20, 14, 21, 10]], pion(p, 10, 19, ['#f0564a', '#c02c36']));
        for (const a of [26, 33, 40]) p.linia(a, 13.4, a + 0.4, 18, 1.7, '#fff4e4');
      })), x, G - 17);
      // trafiona głowa podskakuje i wraca na miejsce
      const skok = t === null ? 0 : Math.abs(Math.sin(t * 5)) * 26 * Math.max(0, 1 - t / 3);
      postaw(c, zapamietaj(`balwan-glowa-${t !== null}`, () => obrazek(38, 40, (p) => {
        p.kolo(19, 28, 11, 10.4, snieg);
        oczy(p, 19, 25.4, 4, 2.5);
        ksztalt(p, [[17.6, 28], [18, 31.4, 20, 31.4], [27, 31.6, 33, 30.4], [26, 28, 17.6, 28]], pion(p, 28, 32, ['#ffb04a', '#e8681e']));
        if (t === null) luk(p, 13, 31.6, 17, 35.6, 22, 34, 1.1, OBRYS);
        else usmiech(p, 17, 32.4, 2.6);
        rumience(p, 19, 30.4, 8, 1.7);
        // cylinder z gałązką
        ksztalt(p, [[10.6, 17], [10, 9, 9, 2], [19, 0, 29, 2], [28, 9, 27.4, 17]], pion(p, 1, 17, ['#6a5a86', '#332a48']));
        ksztalt(p, [[10.4, 12], [19, 14, 27.8, 12], [27.4, 17], [10.6, 17]], '#e8483f');
        ksztalt(p, [[4, 16.6], [19, 14.6, 34, 16.6], [34, 19.4, 19, 20.4], [4, 19.4, 4, 16.6]], pion(p, 15, 20, ['#5a4a76', '#2b2240']));
        for (const [a, k] of [[23, -0.9], [26, -0.3]]) p.zdzblo(24, 13.6, (a - 24) * 2.6, 7 + k, 3, '#3fa45c');
        p.kolo(24, 13.4, 1.5, 1.5, '#ffd23f');
      })), x, G - 48 - skok);
    },
  },
  kaktus: {
    y: -24, r: 18,
    rysuj(c, x, G, t, czas) {
      const taniec = t === null ? 0 : Math.sin(czas * 9) * 3;
      postaw(c, zapamietaj(`kaktus-${t !== null}`, () => obrazek(58, 68, (p) => {
        const zebra = (a, gora, dol, w) => {
          for (const d of [-0.5, 0, 0.5]) luk(p, a + d * w, gora, a + d * w * 1.25, (gora + dol) / 2, a + d * w, dol, 0.8, '#1f6a4a88');
          for (let i = 0; i < 3; i++) for (let y = gora + 3 + (i % 2) * 3; y < dol; y += 7) { const q = a + (i - 1) * w * 0.5; p.linia(q - 1, y - 0.8, q + 1, y + 0.8, 0.5, '#fffbe0'); p.linia(q - 1, y + 0.8, q + 1, y - 0.8, 0.5, '#fffbe0'); }
        };
        const kolor = (a, b) => { const g = p.c.createLinearGradient(a, 0, b, 0); ['#23744c', '#3fa863', '#8ad67c'].forEach((k, i) => g.addColorStop(i / 2, k)); return g; };
        // ramiona zgięte do góry
        ksztalt(p, [[22, 47], [5, 48, 4, 36], [4, 29], [4, 23, 9, 23], [14, 23, 14, 29], [14, 36], [15, 38.6, 22, 38]], kolor(3, 17));
        ksztalt(p, [[36, 40], [54, 41, 54, 29], [54, 22], [54, 16, 49, 16], [44, 16, 44, 22], [44, 28], [43, 31.6, 36, 31]], kolor(42, 56));
        zebra(9, 25, 38, 4);
        zebra(49, 18, 32, 4);
        ksztalt(p, [[18, 68], [15, 44, 17, 22], [18, 7, 29, 7], [40, 7, 41, 22], [43, 44, 40, 68]], kolor(16, 42));
        zebra(29, 12, 66, 14);
        oczy(p, 29, 24, 5, 3.3);
        ksztalt(p, [[29, 30], [33, 28, 36, 31], [38.6, 33, 41, 30.6], [38, 37, 33, 35.6], [30, 35, 29, 33], [28, 35, 25, 35.6], [20, 37, 17, 30.6], [19.4, 33, 22, 31], [25, 28, 29, 30]], '#4a2d20');
        if (t !== null) {
          usmiech(p, 29, 36, 3.6);
          kwiat(p, 9, 22.6, 4.4, '#ff6fae');
          kwiat(p, 49, 15.6, 4.4, '#ff6fae');
        } else luk(p, 26.4, 37, 29, 39.4, 31.6, 37, 1, OBRYS);
        rumience(p, 29, 29, 9.6, 2);
      })), x + taniec, G - 23, t !== null && Math.sin(czas * 9) > 0);
      postaw(c, zapamietaj('sombrero', () => obrazek(56, 28, (p) => {
        ksztalt(p, [[2, 14], [6, 20, 28, 20], [50, 20, 54, 14], [55, 26, 28, 26], [1, 26, 2, 14]], pion(p, 13, 26, ['#ffe28a', '#eeb23e', '#b87a1c']));
        ksztalt(p, [[17, 20], [19, 3, 28, 2], [37, 3, 39, 20], [28, 23, 17, 20]], pion(p, 2, 22, ['#fff0b0', '#f2c24a', '#d0922a']));
        ksztalt(p, [[17.8, 15], [28, 18, 38.2, 15], [39, 20], [28, 23, 17, 20]], '#e8483f');
        for (let i = 0; i < 5; i++) p.wielokat([[20.4 + i * 3.8, 20.2], [22.3 + i * 3.8, 17.4], [24.2 + i * 3.8, 20.2]], i % 2 ? '#3fb488' : '#fff4e4');
        for (let i = 0; i < 9; i++) p.kolo(6 + i * 5.5, 24.6 - Math.abs(i - 4) * 0.75, 1.2, 1, i % 2 ? '#e8483f' : '#3fa863');
      })), x + taniec, G - 55 - (t === null ? 0 : Math.abs(Math.sin(czas * 9)) * 10));
    },
  },
  mumia: {
    y: -24, r: 18,
    rysuj(c, x, G, t, czas) {
      const zloto = (p, a, b) => { const g = p.c.createLinearGradient(a, 0, b, 0); ['#b06e14', '#eeb02e', '#ffe894', '#f0b636', '#b8761a'].forEach((k, i) => g.addColorStop(i / 4, k)); return g; };
      // kształt leżącej postaci: głowa, szerokie ramiona i wąskie stopy
      const postac = [[28, 1], [41, 1, 42, 14], [42, 20, 45, 23], [54, 25, 53, 36], [51, 54, 43, 68], [44, 78], [12, 78], [13, 68], [5, 54, 3, 36], [2, 25, 11, 23], [14, 20, 14, 14], [15, 1, 28, 1]];
      const wieko = zapamietaj('wieko', () => obrazek(56, 80, (p) => {
        const c2 = p.c;
        ksztalt(p, postac, zloto(p, 3, 53));
        c2.save();
        c2.clip();
        // kołnierz z kolorowych koralików
        [[21, '#1f56b0'], [18.4, '#ffe08a'], [16.6, '#e0483c'], [14.4, '#ffe08a'], [12.8, '#26a8a0']].forEach(([r, k]) => p.kolo(28, 22, r, r * 0.84, k));
        // skrzydła skarabeusza
        for (const b of [-1, 1]) {
          for (let i = 0; i < 6; i++) luk(p, 28 + b * 3, 52, 28 + b * (10 + i), 50 - i * 1.2, 28 + b * 21, 55 - i * 2.5, 1.9, ['#1f56b0', '#26a8a0', '#e0483c'][i % 3]);
        }
        // pas ze znakami na nogach
        p.prost(22, 57, 12, 22, '#1f56b0');
        p.prost(21, 57, 1.2, 22, '#fff0a8');
        p.prost(33.8, 57, 1.2, 22, '#fff0a8');
        for (const b of [-1, 1]) for (let i = 0; i < 4; i++) p.linia(28 + b * 8, 60 + i * 5, 28 + b * 18, 58 + i * 5, 1.5, i % 2 ? '#e0483c' : '#26a8a0');
        c2.restore();
        // znaki: oko, fala i krzyż ankh
        const znak = '#ffe894';
        ksztalt(p, [[24, 61], [28, 57.6, 32, 61], [28, 64, 24, 61]], znak);
        p.kolo(28, 61, 1.2, 1.2, '#1f3a7a');
        for (let i = 0; i < 3; i++) luk(p, 24.4 + i * 2.4, 66.4, 25.6 + i * 2.4, 64.4, 26.8 + i * 2.4, 66.4, 0.9, znak);
        p.kolo(28, 70.4, 1.7, 2, znak);
        p.kolo(28, 70.4, 0.8, 1, '#1f56b0');
        p.linia(28, 72.4, 28, 76.4, 1.1, znak);
        p.linia(25.6, 73.4, 30.4, 73.4, 1.1, znak);
        p.kolo(28, 52, 4, 5, ['#127a78', '#38c8b8', '#a0f4e0']);
        p.linia(28, 48.6, 28, 56.6, 0.6, '#0f5a60');
        // skrzyżowane ręce, a w nich laska i bicz faraona
        luk(p, 18, 42, 14, 30, 13, 23, 2.2, '#1f56b0');
        luk(p, 13, 23, 13, 17.6, 17.4, 20, 2.2, '#1f56b0');
        p.linia(38, 42, 43, 25, 2, '#c8342e');
        for (let i = 0; i < 3; i++) luk(p, 43, 25, 47 + i, 25 + i, 46.4 + i * 1.6, 33 - i, 1.1, i % 2 ? '#ffe894' : '#1f56b0');
        for (const b of [-1, 1]) {
          luk(p, 28 + b * 20, 35, 28 + b * 14, 46, 28 - b * 7, 39.4, 6.4, '#a8661a');
          luk(p, 28 + b * 20, 35, 28 + b * 14, 45.4, 28 - b * 7, 39, 5, '#ffd866');
          p.kolo(28 - b * 9.6, 39, 3.6, 3.2, ['#d89a2e', '#ffe894']);
          p.linia(28 + b * 13.6, 39, 28 + b * 11.6, 44.6, 1.6, '#26a8a0');
        }
        // chusta faraona w pasy
        const chusta = [[28, 2], [40, 2, 41, 13], [41, 22, 44, 31], [39, 33, 35.6, 31], [36, 24, 34, 20], [22, 20], [20, 24, 20.4, 31], [17, 33, 12, 31], [15, 22, 15, 13], [16, 2, 28, 2]];
        ksztalt(p, chusta, '#ffd650');
        c2.save();
        c2.clip();
        for (let i = 0; i < 9; i++) luk(p, 8, 6 + i * 3.8, 28, -3 + i * 3.8, 48, 6 + i * 3.8, 1.8, '#1f56b0');
        c2.restore();
        // twarz
        ksztalt(p, [[20, 12], [28, 7.4, 36, 12], [37, 25, 28, 26.4], [19, 25, 20, 12]], pion(p, 9, 26, ['#ffe2a0', '#f0b860', '#d8944a']));
        ksztalt(p, [[19.4, 10], [28, 5.4, 36.6, 10], [36.6, 13], [28, 9, 19.4, 13]], pion(p, 6, 13, ['#fff0a8', '#e8a82a']));
        for (const b of [-1, 1]) {
          luk(p, 28 + b * 1.8, 13.4, 28 + b * 4.4, 11.6, 28 + b * 7, 13.6, 0.9, '#1f3a7a');
          ksztalt(p, [[28 + b * 1.6, 16.4], [28 + b * 4, 13.6, 28 + b * 6.4, 16], [28 + b * 4, 18.4, 28 + b * 1.6, 16.4]], '#ffffff');
          p.kolo(28 + b * 4, 16, 1.2, 1.4, OBRYS);
          luk(p, 28 + b * 1.6, 16.4, 28 + b * 4, 13.4, 28 + b * 8, 16.2, 0.9, OBRYS);
        }
        luk(p, 28, 16.6, 29.4, 19, 27.6, 19.4, 0.7, '#a8662a');
        luk(p, 25, 21.6, 28, 23.6, 31, 21.6, 1, '#a8402e');
        // bródka i kobra na czole
        ksztalt(p, [[26.4, 25.6], [29.6, 25.6], [30.4, 32.6], [28, 34, 25.6, 32.6]], '#1f56b0');
        for (const y of [27.6, 30]) p.linia(26.2, y, 29.8, y, 0.8, '#ffe894');
        ksztalt(p, [[28, 1.6], [31.4, 3, 29.4, 9.4], [26.6, 9.4], [24.6, 3, 28, 1.6]], pion(p, 1, 10, ['#5ae0c8', '#127a78']));
        p.kolo(28, 4, 0.7, 0.7, '#e0483c');
      }));
      if (t === null) {
        postaw(c, wieko, x, G - 29);
        return;
      }
      // trafiony sarkofag odsuwa wieko, a ze środka wygląda mumia
      const f = Math.min(t * 2.5, 1);
      c.save();
      c.translate((x + 27 * f) * GESTOSC, (G - 29 + 3 * f) * GESTOSC);
      c.rotate(0.3 * f);
      postaw(c, wieko, 0, 0);
      c.restore();
      postaw(c, zapamietaj('skrzynia', () => obrazek(56, 80, (p) => {
        ksztalt(p, postac, zloto(p, 3, 53));
        p.c.save();
        p.c.translate(28, 41);
        p.c.scale(0.86, 0.9);
        p.c.translate(-28, -41);
        ksztalt(p, postac, pion(p, 2, 78, ['#3a2248', '#1c1030']));
        p.c.restore();
      })), x, G - 29);
      postaw(c, zapamietaj('mumia', () => obrazek(54, 72, (p) => {
        const c2 = p.c;
        const plotno = (y1, y2) => pion(p, y1, y2, ['#fffaf0', '#f0e4c8', '#cdb890']);
        // ręce w górze: „bu!”
        for (const b of [-1, 1]) {
          luk(p, 27 + b * 9, 38, 27 + b * 20, 38, 27 + b * 20, 23, 6, '#ead9b8');
          p.kolo(27 + b * 20, 20, 4, 4.6, ['#cdb890', '#f0e4c8', '#fffaf0']);
          for (const y of [24, 28, 32]) p.linia(27 + b * 17, y, 27 + b * 23, y + 1.4, 0.7, '#a89468');
        }
        const owin = (ksz, y1, y2) => {
          ksztalt(p, ksz, plotno(y1, y2));
          c2.save();
          c2.clip();
          for (let y = y1 - 4, i = 0; y < y2; y += 4.4, i++) luk(p, 8, y + (i % 2) * 4, 27, y + 5, 46, y + 4 - (i % 2) * 4, 0.8, '#a89468');
          c2.restore();
        };
        owin([[16, 34], [27, 30, 38, 34], [41, 52, 36, 70], [28, 70], [27, 60], [26, 70], [18, 70], [13, 52, 16, 34]], 32, 70);
        owin([[27, 3], [42, 3, 42, 18], [42, 33, 27, 34], [12, 33, 12, 18], [12, 3, 27, 3]], 3, 34);
        // szpara w bandażach, z której patrzą oczy
        ksztalt(p, [[13, 14], [27, 9.6, 41, 14], [42, 20, 40, 23], [27, 20.6, 14, 23], [12, 19, 13, 14]], '#5a3a5c');
        oczy(p, 27, 16.6, 5.6, 3.6);
        usmiech(p, 27, 25, 3.6);
        // luźny koniec bandaża
        luk(p, 38, 7, 49, 4, 47, 12, 2.6, '#ead9b8');
        luk(p, 47, 12, 45, 16, 51, 18, 2.6, '#fffaf0');
      })), x + Math.sin(czas * 7) * 1.5, G - 24 - Math.min(t * 24, 8), Math.sin(czas * 5) > 0);
    },
  },
  krab: {
    y: -2, r: 17,
    rysuj(c, x, G, t, czas) {
      const bieg = t === null ? 0 : Math.sin(t * 5) * 26;
      postaw(c, zapamietaj(`krab-${t !== null}`, () => obrazek(48, 34, (p) => {
        const k = ['#a8242a', '#ee4f3e', '#ff8f72'];
        const g = t === null ? 6 : 0;
        for (const s of [-1, 1]) {
          for (let i = 0; i < 3; i++) p.linia(24 + s * 9, 22 + i * 2, 24 + s * (17 + i), 25 + i * 3, 1.5, '#a8242a');
          p.linia(24 + s * 10, 19, 24 + s * 17, 12 + g, 2, '#ee4f3e');
          p.kolo(24 + s * 18, 8 + g, 5, 5.4, k);
          p.wielokat([[24 + s * 18 - 1.6, 1 + g], [24 + s * 18 + 1.6, 1 + g], [24 + s * 18, 8 + g]], '#5e1420');
          p.linia(24 + s * 4, 16, 24 + s * 5, 9, 1.4, '#ee4f3e');
          p.kolo(24 + s * 5, 8, 2.6, 2.8, '#ffffff');
          p.kolo(24 + s * 4.6, 8.2, 1.2, 1.4, OBRYS);
        }
        p.kolo(24, 22, 12, 7.6, k);
        if (t === null) p.linia(21, 23, 27, 23, 1, OBRYS);
        else p.kolo(24, 23.6, 3, 2.2, '#7d1f33');
      })), x + bieg, G + 1);
    },
  },
};
