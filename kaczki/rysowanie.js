'use strict';

// =====================================================
//   KWA! KWA! PUDŁO! – kaczki, pies i wszystko, co się rusza
//   Obrazki powstają z kółek i wielokątów bez wygładzania, dlatego wyglądają
//   jak piksele. Krajobrazy są w planszach (plansze.js).
// =====================================================

const GESTOSC = 2;            // ile pikseli obrazka przypada na jeden krok w grze (więcej = drobniejsze piksele)
const OBRYS = '#1a1626';

// ---------- KOLORY ----------
const naRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const naHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const zmieszaj = (a, b, ile) => {
  const [x, y] = [naRgb(a), naRgb(b)];
  return naHex(x.map((v, i) => v + (y[i] - v) * ile));
};
// Z jednego koloru robi trzy: cień, zwykły i światło
const odcienie = (k, cien = 0.35, swiatlo = 0.32) => [zmieszaj(k, '#1c1040', cien), k, zmieszaj(k, '#fff8dc', swiatlo)];
const policzoneKolory = new Map();      // zamiana napisu na liczbę jest wolna, więc pamiętamy wyniki
const naLiczbe = (hex) => {
  if (!policzoneKolory.has(hex)) {
    const [r, g, b] = naRgb(hex);
    policzoneKolory.set(hex, ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0);
  }
  return policzoneKolory.get(hex);
};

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

// Wzór kropek, którym stare konsole udawały przejścia między kolorami
const KROPKI = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);


// ---------- PĘDZEL ----------
const nowyBufor = (w, h) => ({ w: Math.ceil(w), h: Math.ceil(h), d: new Uint32Array(Math.ceil(w) * Math.ceil(h)) });

function naPlotno(b) {
  const p = document.createElement('canvas');
  p.width = b.w;
  p.height = b.h;
  p.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), b.w, b.h), 0, 0);
  return p;
}

// „s” to powiększenie. Kolor może być jeden albo lista od ciemnego do jasnego (cieniowanie).
// Gdy kropkowanie = true, kolory z listy łączą się kropkami.
function pedzel(b, s = 1, kropkowanie = false) {
  // swiatlo(x, y) zwraca liczbę od 0 do 1 albo null, jeśli punkt jest poza kształtem
  const wypelnij = (x0, y0, x1, y1, swiatlo, kolor) => {
    if (x1 < 0 || x0 > b.w || y1 < 0 || y0 > b.h) return;
    const paleta = Array.isArray(kolor) ? kolor.map(naLiczbe) : [naLiczbe(kolor)];
    const n = paleta.length - 1;
    const doX = Math.min(b.w - 1, Math.ceil(x1));
    const doY = Math.min(b.h - 1, Math.ceil(y1));
    for (let y = Math.max(0, Math.floor(y0)); y <= doY; y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= doX; x++) {
        const v = swiatlo(x + 0.5, y + 0.5);
        if (v === null) continue;
        const f = Math.max(0, Math.min(n, v * n));
        const i = kropkowanie ? Math.floor(f) + (f % 1 > KROPKI[(y & 3) * 4 + (x & 3)] ? 1 : 0) : Math.round(f);
        b.d[y * b.w + x] = paleta[i];
      }
    }
  };
  return {
    s,
    wypelnij,
    kolo(x, y, rx, ry, kolor) {
      x *= s; y *= s; rx *= s; ry *= s;
      wypelnij(x - rx, y - ry, x + rx, y + ry, (a, c) => {
        const nx = (a - x) / rx;
        const ny = (c - y) / ry;
        return nx * nx + ny * ny <= 1 ? 0.5 + nx * 0.25 - ny * 0.55 : null;
      }, kolor);
    },
    prost(x, y, w, h, kolor) {
      const x0 = Math.round(x * s);
      const y0 = Math.round(y * s);
      const ww = Math.max(1, Math.round(w * s));
      const hh = Math.max(1, Math.round(h * s));
      wypelnij(x0, y0, x0 + ww - 1, y0 + hh - 1, (a, c) => (a < x0 + ww && c < y0 + hh ? 1 - (c - y0) / hh : null), kolor);
    },
    // Słupek: jasny z prawej strony, ciemny z lewej
    slupek(x, y, w, h, kolor) {
      const x0 = Math.round(x * s);
      const y0 = Math.round(y * s);
      const ww = Math.max(1, Math.round(w * s));
      const hh = Math.max(1, Math.round(h * s));
      wypelnij(x0, y0, x0 + ww - 1, y0 + hh - 1, (a, c) => (a < x0 + ww && c < y0 + hh ? (a - x0) / ww : null), kolor);
    },
    wielokat(punkty, kolor) {
      const p = punkty.map(([x, y]) => [x * s, y * s]);
      const xs = p.map((q) => q[0]);
      const ys = p.map((q) => q[1]);
      const gora = Math.min(...ys);
      const dol = Math.max(...ys);
      wypelnij(Math.min(...xs), gora, Math.max(...xs), dol, (a, c) => {
        let w = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i];
          const [xj, yj] = p[j];
          if (yi > c !== yj > c && a < ((xj - xi) * (c - yi)) / (yj - yi) + xi) w = !w;
        }
        return w ? 1 - (c - gora) / (dol - gora) : null;
      }, kolor);
    },
    linia(x1, y1, x2, y2, grubosc, kolor) {
      const ile = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * s);
      for (let i = 0; i <= ile; i++) this.prost(x1 + ((x2 - x1) * i) / ile - grubosc / 2, y1 + ((y2 - y1) * i) / ile - grubosc / 2, grubosc, grubosc, kolor);
    },
  };
}

// Mały obrazek z obrysem. Obrys to przyciemniony kolor sąsiada, a nie czarna kreska.
function obrazek(w, h, rysuj, skala = 1, obrys = true) {
  const s = skala * GESTOSC;
  const b = nowyBufor(w * s, h * s);
  rysuj(pedzel(b, s));
  if (obrys) {
    const stare = b.d.slice();
    const kolor = (x, y) => (x >= 0 && y >= 0 && x < b.w && y < b.h ? stare[y * b.w + x] : 0);
    const ciemniej = (k) => (0xff000000 | (((k >> 16) & 255) * 0.25 + 20) << 16 | (((k >> 8) & 255) * 0.2 + 8) << 8 | ((k & 255) * 0.25 + 14)) >>> 0;
    for (let y = 0; y < b.h; y++) {
      for (let x = 0; x < b.w; x++) {
        if (stare[y * b.w + x]) continue;
        const sasiad = kolor(x - 1, y) || kolor(x + 1, y) || kolor(x, y - 1) || kolor(x, y + 1);
        if (sasiad) b.d[y * b.w + x] = ciemniej(sasiad);
      }
    }
  }
  return naPlotno(b);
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

// Zwykły prostokąt prosto na ekranie
function kwadrat(c, x, y, w, h, kolor) {
  c.fillStyle = kolor;
  c.fillRect(Math.round(x * GESTOSC), Math.round(y * GESTOSC), Math.max(1, Math.round(w * GESTOSC)), Math.max(1, Math.round(h * GESTOSC)));
}


// ---------- KACZKI ----------
const KOLORY_KACZEK = {
  zielona: { glowa: '#1c9a56', cialo: '#a9764a', brzuch: '#efe0bd', skrzydlo: '#7d5232', lusterko: '#3f7be0' },
  niebieska: { glowa: '#3473dd', cialo: '#7384b8', brzuch: '#e8edf8', skrzydlo: '#465694', lusterko: '#ffffff' },
  czerwona: { glowa: '#d63c36', cialo: '#a3536a', brzuch: '#f8dccd', skrzydlo: '#74314c', lusterko: '#ffd23f' },
  zlota: { glowa: '#ffce3a', cialo: '#f3ae2b', brzuch: '#fff3b8', skrzydlo: '#d1821a', lusterko: '#ffffff' },
  kask: { glowa: '#8c6bd1', cialo: '#938aa6', brzuch: '#ece6f3', skrzydlo: '#655b7c', lusterko: '#5dd694' },
  mala: { glowa: '#ff86ba', cialo: '#f3e6ea', brzuch: '#ffffff', skrzydlo: '#dba3c0', lusterko: '#ff5f9e' },
};

// klatka: 0 skrzydła w górze, 1 na boki, 2 w dole, 3 zdziwiona
function kaczka(rodzaj, klatka, skala = 1, kask = false) {
  return zapamietaj(`kaczka-${rodzaj}-${klatka}-${skala}-${kask}`, () => obrazek(42, 36, (p) => {
    const k = KOLORY_KACZEK[rodzaj];
    const cialo = odcienie(k.cialo);
    const skrzydlo = odcienie(k.skrzydlo);
    const dalsze = zmieszaj(k.skrzydlo, '#1c1040', 0.45);
    const zdziwiona = klatka === 3;

    // dalsze skrzydło, za tułowiem
    if (klatka === 0) p.wielokat([[16, 18], [23, 18], [23, 8], [18, 1], [16, 7]], dalsze);
    if (klatka === 1) p.wielokat([[15, 17], [23, 17], [17, 10], [8, 9]], dalsze);
    // łapki
    if (zdziwiona) {
      p.linia(16, 26, 14, 32, 1.4, '#ff9d2e');
      p.linia(21, 26, 23, 32, 1.4, '#ff9d2e');
      p.prost(11, 31.5, 5, 1.8, '#ff9d2e');
      p.prost(22, 31.5, 5, 1.8, '#ff9d2e');
    } else p.wielokat([[4, 23], [12, 22], [12, 25], [5, 26]], '#e8842a');
    // ogon z trzech piór
    p.wielokat([[2, 14], [13, 18], [11, 23]], skrzydlo[0]);
    p.wielokat([[1, 18], [12, 18], [11, 24]], k.skrzydlo);
    p.wielokat([[3, 22], [12, 20], [13, 25]], skrzydlo[2]);
    // tułów i szyja
    p.kolo(18, 20.5, 10.5, 6.3, cialo);
    p.wielokat([[21, 17], [26, 10], [32, 13], [27.5, 24]], k.cialo);
    p.kolo(19.5, 23.6, 8.4, 3, [zmieszaj(k.brzuch, '#6b4a6a', 0.25), k.brzuch]);
    p.wielokat([[24.4, 13.6], [31.4, 16], [30.6, 18], [23.4, 15.8]], '#ffffff');
    // głowa
    p.kolo(29.5, 9.5, 5.4, 5.4, odcienie(k.glowa));
    p.kolo(30.5, 6.6, 1.7, 1, zmieszaj(k.glowa, '#ffffff', 0.55));
    if (zdziwiona) {
      p.wielokat([[33.5, 7], [39.5, 5.5], [39.5, 7.8], [34, 9.6]], '#ffb340');
      p.wielokat([[33.5, 11], [38.5, 13.5], [36.5, 15], [33, 13]], '#e8842a');
      p.kolo(34.5, 10.4, 1.7, 1.4, '#7d1f33');
      p.kolo(30.3, 8.2, 3.3, 3.6, '#ffffff');
      p.kolo(31, 8.4, 1, 1.2, OBRYS);
    } else {
      p.wielokat([[33.6, 8], [40, 9.8], [40, 11.4], [33.8, 11]], '#ffb340');
      p.wielokat([[33.8, 11], [39.6, 11.4], [37, 12.8], [33.4, 12.6]], '#e8842a');
      p.kolo(31, 8.4, 1.9, 2.2, '#ffffff');
      p.kolo(31.6, 8.6, 1, 1.4, OBRYS);
      p.prost(31.7, 7.7, 0.6, 0.6, '#ffffff');
    }
    // bliższe skrzydło: trzy rzędy piór i kolorowe lusterko
    const ksztalty = [
      [[[10, 19], [22, 20], [19, 9], [13, 2], [7, 0], [8, 9]], [[11, 18], [20, 19], [17, 11], [11, 6]], [[11, 15.5], [18.7, 16.5], [18.2, 14.6], [11, 13.4]]],
      [[[9, 16], [22, 17], [21, 22], [12, 23], [1, 22], [3, 18]], [[11, 17], [21, 18], [19, 20.4], [9, 20]], [[6, 20.4], [15, 20.8], [14, 22.4], [6, 22]]],
      [[[10, 18], [22, 18], [19, 25], [13, 33], [5, 35], [7, 26]], [[11, 18], [21, 18], [17, 24], [11, 28]], [[8.6, 25.4], [16.8, 24.2], [15.6, 26.6], [8, 28]]],
    ];
    const [cale, srodek, lusterko] = ksztalty[Math.min(klatka, 2)];
    p.wielokat(cale, skrzydlo[0]);
    p.wielokat(srodek, [k.skrzydlo, skrzydlo[2]]);
    p.wielokat(lusterko, k.lusterko);
    if (kask) {
      p.kolo(29, 5.4, 6.2, 4.6, ['#5f6b82', '#a3afc2', '#eef3fa']);
      p.prost(22.4, 6.6, 13.6, 2, ['#4c566b', '#8894aa']);
      p.wielokat([[28, 1.5], [30.5, 1.5], [29.8, 6], [28.6, 6]], '#e8483f');
    }
  }, skala));
}

const obrazekKasku = () => zapamietaj('kask', () => obrazek(18, 12, (p) => {
  p.kolo(9, 6.5, 6.2, 4.6, ['#5f6b82', '#a3afc2', '#eef3fa']);
  p.prost(2, 7.6, 14, 2, ['#4c566b', '#8894aa']);
}));

const spadochron = (skala) => zapamietaj(`spadochron-${skala}`, () => obrazek(44, 40, (p) => {
  for (let i = 0; i < 5; i++) p.linia(4 + i * 9, 17, 22 + (i - 2) * 1.2, 39, 0.5, '#f4f1ea');
  // czasza w czerwone i białe pasy, z falbanką na dole
  const pasy = [odcienie('#e8483f', 0.3, 0.25), odcienie('#fbf6ec', 0.2, 0.2)];
  for (const nr of [0, 1]) {
    p.wypelnij(0, 0, 44 * p.s, 22 * p.s, (px, py) => {
      const x = (px / p.s - 22) / 20;
      const y = (py / p.s - 17) / 15;
      if (x * x + y * y > 1 || y > 0.12 - Math.abs(Math.sin(px / p.s / 2.86)) * 0.16) return null;
      // im bliżej brzegu, tym węższe pasy – czasza wygląda na okrągłą
      const pas = Math.floor((Math.asin(x / Math.sqrt(1.001 - y * y)) / Math.PI + 0.5) * 7);
      return pas % 2 === nr ? 0.5 + x * 0.35 - y * 0.35 : null;
    }, pasy[nr]);
  }
}, skala, false));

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
const NIESPODZIANKI = {
  strach: {
    y: -30, r: 17,
    rysuj(c, x, G, t) {
      postaw(c, zapamietaj(`strach-${t !== null}`, () => obrazek(46, 60, (p) => {
        p.slupek(21.5, 14, 3, 46, ['#5a3622', '#8a5a34']);
        p.prost(5, 23, 36, 2.6, ['#5a3622', '#8a5a34']);
        p.wielokat([[8, 21], [38, 21], [36, 28], [32, 28], [33, 42], [13, 42], [14, 28], [10, 28]], ['#8f1f33', '#cf3b36', '#ee6a52']);
        for (const px of [17, 23, 29]) p.prost(px, 22, 1.2, 19, '#ffd23f');
        p.prost(14, 31, 18, 1.2, '#ffd23f');
        p.prost(26, 33, 5, 5, '#3f7be0');
        for (let i = 0; i < 5; i++) {
          p.linia(6, 23, 1 + i, 20 + i * 2, 0.8, '#f2cf66');
          p.linia(40, 23, 45 - i, 20 + i * 2, 0.8, '#f2cf66');
          p.linia(15 + i * 4, 41, 14 + i * 4, 46, 0.9, '#f2cf66');
        }
        p.kolo(23, 14, 7.6, 7.6, ['#c9974a', '#eecb86', '#fbe7b4']);
        p.kolo(20, 13, 1.1, 1.4, OBRYS);
        p.kolo(26, 13, 1.1, 1.4, OBRYS);
        p.wielokat([[22, 15], [24, 15], [27, 17]], '#ff8a2e');
        if (t === null) p.linia(19.5, 18, 26, 18.6, 0.8, OBRYS);
        else p.kolo(23, 18.8, 2, 2, '#7d1f33');
      })), x, G - 24);
      const lot = t === null ? 0 : Math.min(t * 80, 500);
      postaw(c, zapamietaj('kapelusz', () => obrazek(30, 18, (p) => {
        p.wielokat([[8, 13], [10, 2], [19, 3], [22, 13]], ['#3f2a4a', '#6d4d78']);
        p.prost(8, 9.5, 14, 2.5, '#ffd23f');
        p.kolo(15, 14, 13, 2.4, ['#3f2a4a', '#6d4d78']);
      })), x + lot * 0.4, G - 47 - lot);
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
          kwadrat(c, x - 3.5, G - 39, 2.4, 2.4, '#ffd23f');
          kwadrat(c, x + 1.5, G - 39, 2.4, 2.4, '#ffd23f');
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
        postaw(c, zapamietaj('kret', () => obrazek(34, 34, (p) => {
          p.kolo(17, 20, 10, 13, ['#2f2942', '#534a6b', '#7a7096']);
          p.kolo(17, 27, 6, 6, '#8a80a8');
          p.kolo(6, 22, 4, 3, ['#d9808f', '#ffb0ba']);
          p.kolo(28, 22, 4, 3, ['#d9808f', '#ffb0ba']);
          p.kolo(17, 18.5, 4.6, 3.4, ['#e0808f', '#ffb6c0']);
          p.kolo(17, 16.6, 1.8, 1.3, '#d9436a');
          p.prost(6.5, 9.5, 21, 5, OBRYS);
          p.prost(8, 10.4, 8, 3.2, ['#3f9be0', '#c4ecff']);
          p.prost(18, 10.4, 8, 3.2, ['#3f9be0', '#c4ecff']);
          p.prost(15.4, 22, 1.5, 2, '#ffffff');
          p.prost(17.2, 22, 1.5, 2, '#ffffff');
        })), x, G + 10 - Math.min(t * 90, 24));
      }
      postaw(c, zapamietaj('kopiec', () => obrazek(44, 22, (p) => {
        p.kolo(22, 18, 20, 13, ['#4a2d20', '#7a4c2b', '#a06c42']);
        for (let i = 0; i < 16; i++) p.kolo(6 + przypadek(i) * 32, 10 + przypadek(i + 30) * 10, 1.5, 1.1, i % 2 ? '#a06c42' : '#4a2d20');
      })), x, G + 7);
    },
  },
  krowa: {
    y: -12, r: 20,
    rysuj(c, x, G, t, czas) {
      const krowa = zapamietaj('krowa', () => obrazek(60, 44, (p) => {
        const biel = ['#b9b3c9', '#ece9f2', '#ffffff'];
        const laty = ['#241f33', '#433b57'];
        p.linia(5, 13, 3, 28, 1.4, '#cfcadb');
        p.kolo(3, 30, 1.8, 3, '#241f33');
        for (const a of [14, 37]) p.slupek(a, 27, 4, 14, ['#a39fb8', '#cfcadb']);
        p.kolo(25, 21, 20, 11, biel);
        for (const a of [9, 32]) { p.slupek(a, 27, 4.6, 15, biel); p.prost(a, 40, 4.6, 2.4, '#241f33'); }
        p.kolo(17, 16.5, 7, 5, laty);
        p.kolo(32, 24, 5.4, 4.6, laty);
        p.kolo(25, 31.5, 5, 3, ['#d9808f', '#ffb0ba']);
        p.wielokat([[41, 7], [36, 8], [40, 13]], '#241f33');
        p.wielokat([[55, 8], [59, 10], [54, 13]], '#241f33');
        p.wielokat([[43, 7], [42, 1], [46, 5]], '#f2dca0');
        p.wielokat([[51, 6], [54, 1], [54, 7]], '#f2dca0');
        p.kolo(48, 13, 7, 8, biel);
        p.kolo(44.6, 10.5, 3, 4, laty);
        p.kolo(49, 18.5, 6, 4, ['#d9808f', '#ffb0ba']);
        p.prost(46.5, 18, 1.4, 1.4, '#a8485e');
        p.prost(51, 18, 1.4, 1.4, '#a8485e');
        p.kolo(45, 11.4, 1.1, 1.5, '#ffffff');
        p.kolo(51.4, 11.4, 1.1, 1.5, OBRYS);
        p.kolo(43, 24.5, 2, 2.2, ['#b8801a', '#ffd23f']);
      }));
      // trafiona krowa ze zdziwienia staje na głowie
      const skok = t === null ? 0 : Math.max(0, Math.sin(Math.min(t * 4, Math.PI)) * 26);
      postaw(c, krowa, x, G - 10 - skok + (t === null ? Math.max(0, Math.sin(czas)) : 0), false, t !== null && t > 0.4);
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
      if (zla) for (let i = 0; i < 14; i++) kwadrat(c, x - 24 + i * 3.6, y + 16 + ((czas * 110 + i * 37) % 100), 1, 5, i % 2 ? '#5cc0f5' : '#a8e0ff');
    },
  },
  ryba: {
    y: -8, r: 15,
    rysuj(c, x, G, t, czas) {
      // najpierw widać tylko bąbelki i płetwę, a trafiona ryba wyskakuje z wody
      if (t === null) {
        postaw(c, zapamietaj('pletwa', () => obrazek(20, 14, (p) => p.wielokat([[2, 13], [18, 13], [13, 2]], ['#c8502a', '#ff9d5a']))), x + Math.sin(czas * 0.8) * 8, G - 8);
        for (let i = 0; i < 3; i++) kwadrat(c, x - 14 + i * 5, G - 6 - ((czas * 9 + i * 4) % 12), 2, 2, '#e8fbff');
        return;
      }
      const f = (t * 0.9) % 2.2;
      if (f > 1) return;
      postaw(c, zapamietaj('ryba', () => obrazek(40, 26, (p) => {
        p.wielokat([[12, 13], [1, 4], [4, 13], [1, 22]], ['#c8502a', '#ff9d5a']);
        p.wielokat([[16, 7], [28, 7], [20, 1]], '#c8502a');
        p.kolo(23, 13, 14, 8, ['#d9602e', '#ff8a45', '#ffc27a']);
        for (const a of [17, 21, 25]) p.linia(a, 8, a - 2, 18, 0.8, '#ffd9a8');
        p.kolo(31, 11, 2.7, 2.7, '#ffffff');
        p.kolo(31.8, 11, 1.3, 1.3, OBRYS);
        p.kolo(36, 15.5, 1.6, 1.2, '#7d1f33');
      })), x - 24 + f * 48, G - 4 - Math.sin(f * Math.PI) * 52, false);
    },
  },
  duch: {
    y: -20, r: 16,
    rysuj(c, x, G, t, czas) {
      postaw(c, zapamietaj('dynia', () => obrazek(34, 28, (p) => {
        p.prost(15.5, 1, 3.4, 6, ['#2f6a3a', '#5a9c50']);
        for (const [a, r] of [[8, 7], [26, 7], [12, 8], [22, 8], [17, 8]]) p.kolo(a, 16, r, 10, ['#a8441a', '#ee7a22', '#ffae4a']);
        p.wielokat([[8, 14], [14, 14], [11, 9]], '#ffe27a');
        p.wielokat([[20, 14], [26, 14], [23, 9]], '#ffe27a');
        p.wielokat([[8, 18], [26, 18], [22, 23], [19, 20], [16, 23], [12, 21]], '#ffe27a');
      })), x, G - 4);
      if (t === null) return;
      const y = Math.min(t * 45, 62);
      postaw(c, zapamietaj('duch', () => obrazek(32, 38, (p) => {
        const k = ['#8fa6e0', '#dfe8ff', '#ffffff'];
        p.kolo(16, 15, 12, 13, k);
        p.wielokat([[4, 15], [28, 15], [28, 36], [24, 31], [20, 36], [16, 31], [12, 36], [8, 31], [4, 36]], ['#b4c6f2', '#dfe8ff']);
        p.kolo(12, 14, 2, 3, OBRYS);
        p.kolo(20, 14, 2, 3, OBRYS);
        p.kolo(16, 21, 2.6, 3, '#7d1f33');
        p.kolo(8.5, 18.5, 2, 1.3, '#ff9db0');
        p.kolo(23.5, 18.5, 2, 1.3, '#ff9db0');
      })), x + Math.sin(czas * 3) * 9, G - 14 - y);
    },
  },
  balwan: {
    y: -26, r: 17,
    rysuj(c, x, G, t) {
      const snieg = ['#9db8dc', '#e6f0fb', '#ffffff'];
      postaw(c, zapamietaj('balwan', () => obrazek(50, 50, (p) => {
        p.linia(14, 18, 3, 9, 1.4, '#6b4630');
        p.linia(36, 18, 47, 9, 1.4, '#6b4630');
        p.kolo(25, 36, 15, 13, snieg);
        p.kolo(25, 17, 11, 10, snieg);
        for (const y of [14, 19, 30]) p.kolo(25, y, 1.3, 1.3, OBRYS);
        p.prost(15.5, 7, 19, 4, CHUSTA);
        p.wielokat([[29, 9], [34, 9], [35, 22], [30, 22]], CHUSTA);
      })), x, G - 16);
      // trafiona głowa podskakuje i wraca na miejsce
      const skok = t === null ? 0 : Math.abs(Math.sin(t * 5)) * 26 * Math.max(0, 1 - t / 3);
      postaw(c, zapamietaj(`balwan-glowa-${t !== null}`, () => obrazek(32, 34, (p) => {
        p.kolo(16, 23, 9, 9, snieg);
        p.kolo(12.6, 21, 1.4, 1.7, OBRYS);
        p.kolo(19.4, 21, 1.4, 1.7, OBRYS);
        p.wielokat([[15, 23], [16, 25.6], [27, 25]], ['#d9602e', '#ff9d2e']);
        if (t !== null) p.kolo(15, 28.4, 2, 1.8, '#7d1f33');
        else p.linia(12, 28, 18, 28.4, 1, OBRYS);
        p.prost(9.5, 3, 13, 11, ['#241f33', '#433b57']);
        p.prost(9.5, 10, 13, 2.4, '#e03e3a');
        p.prost(5, 13.4, 22, 2.4, '#241f33');
      })), x, G - 43 - skok);
    },
  },
  kaktus: {
    y: -24, r: 18,
    rysuj(c, x, G, t, czas) {
      const taniec = t === null ? 0 : Math.sin(czas * 9) * 3;
      postaw(c, zapamietaj(`kaktus-${t !== null}`, () => obrazek(48, 66, (p) => {
        const k = ['#1f6a48', '#3a9a5c', '#74c878'];
        p.kolo(9, 27, 4.6, 6, k); p.slupek(5, 27, 8.6, 13, k); p.kolo(10, 40, 5, 4, k); p.prost(10, 36, 9, 7, k);
        p.kolo(39, 21, 4.6, 6, k); p.slupek(35, 21, 8.6, 13, k); p.kolo(38, 34, 5, 4, k); p.prost(29, 30, 9, 7, k);
        p.kolo(24, 17, 9, 11, k);
        p.slupek(15, 17, 18, 49, k);
        for (const a of [19, 24, 29]) for (let y = 12 + (a % 2) * 3; y < 62; y += 6) p.prost(a, y, 0.8, 1.8, '#f2ffd8');
        p.kolo(20.5, 23, 2.6, 3, '#ffffff'); p.kolo(27.5, 23, 2.6, 3, '#ffffff');
        p.kolo(21, 23.5, 1.2, 1.6, OBRYS); p.kolo(27, 23.5, 1.2, 1.6, OBRYS);
        p.wielokat([[17, 30], [24, 27.6], [31, 30], [24, 31]], '#3a2418');
        if (t !== null) {
          p.kolo(24, 34, 3.4, 2.6, '#7d1f33');
          for (const [a, y] of [[9, 20], [39, 14]]) { p.kolo(a - 2.4, y, 2.4, 2.4, '#ff5f9e'); p.kolo(a + 2.4, y, 2.4, 2.4, '#ff86ba'); p.kolo(a, y - 1, 1.6, 1.6, '#ffd23f'); }
        }
      })), x + taniec, G - 22, t !== null && Math.sin(czas * 9) > 0);
      postaw(c, zapamietaj('sombrero', () => obrazek(46, 22, (p) => {
        p.kolo(23, 9, 8, 8, ['#b8801a', '#f2c24a', '#ffe08a']);
        p.kolo(23, 15, 21, 4.6, ['#b8801a', '#f2c24a', '#ffe08a']);
        p.prost(15.4, 9.4, 15.2, 2.4, '#e03e3a');
        for (let i = 0; i < 8; i++) p.prost(5 + i * 4.7, 15.4, 2, 1.4, i % 2 ? '#e03e3a' : '#3a9a5c');
      })), x + taniec, G - 51 - (t === null ? 0 : Math.abs(Math.sin(czas * 9)) * 10));
    },
  },
  mumia: {
    y: -24, r: 18,
    rysuj(c, x, G, t, czas) {
      // sarkofag: trafiony otwiera się, a mumia macha
      postaw(c, zapamietaj(`sarkofag-${t !== null}`, () => obrazek(40, 62, (p) => {
        p.wielokat([[10, 2], [30, 2], [37, 16], [31, 62], [9, 62], [3, 16]], ['#a8741a', '#e8b53a', '#ffe08a']);
        if (t === null) {
          p.wielokat([[10, 5], [30, 5], [33, 26], [7, 26]], ['#1f4a9a', '#3f7be0']);
          p.kolo(20, 15, 6.4, 7.4, ['#c98a4a', '#f2c088']);
          p.kolo(17.4, 14, 1.6, 1.2, OBRYS); p.kolo(22.6, 14, 1.6, 1.2, OBRYS);
          p.linia(18, 19, 22, 19, 0.9, '#8a3a2a');
          p.prost(18.6, 22, 3, 7, '#1f4a9a');
          for (let y = 32; y < 60; y += 6) p.prost(10, y, 20, 2.4, y % 12 ? '#e03e3a' : '#3f7be0');
        } else p.wielokat([[11, 6], [29, 6], [33, 17], [28, 60], [12, 60], [7, 17]], '#1d1228');
      })), x, G - 22);
      if (t === null) return;
      postaw(c, zapamietaj('mumia', () => obrazek(36, 54, (p) => {
        const b = ['#b8a888', '#eadfc6', '#fffaf0'];
        p.kolo(18, 38, 8, 15, b);
        p.linia(11, 32, 3, 22, 4, '#eadfc6');
        p.linia(25, 32, 33, 22, 4, '#eadfc6');
        p.kolo(18, 14, 9, 10, b);
        for (let y = 6; y < 52; y += 4.6) p.linia(10, y, 26, y + 2.4, 0.7, '#b8a888');
        p.prost(10.5, 11, 15, 5, '#1d1228');
        p.kolo(14.6, 13.4, 1.8, 1.8, '#ffe27a'); p.kolo(21.6, 13.4, 1.8, 1.8, '#ffe27a');
        p.kolo(18, 20, 2, 1.5, '#7d1f33');
      })), x + Math.sin(czas * 7) * 2, G - 19 - Math.min(t * 20, 5), Math.sin(czas * 7) > 0);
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
