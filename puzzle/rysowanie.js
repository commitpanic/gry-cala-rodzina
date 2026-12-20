'use strict';

// =====================================================
//   PUZZLE HELENKI – rysowanie
//   (pomocniki, kawałki puzzli, Helenka i przyciski)
// =====================================================

const plotno = document.getElementById('gra');
let ctx = plotno.getContext('2d');

const CZCIONKA = 'Rubik, "Segoe UI", system-ui, sans-serif';

const KOLOR = {
  tlo: '#1b1a38', tloJasne: '#26244d', taca: '#100f26', plansza: '#34315f', ramka: '#ff8fbf',
  kremowy: '#fff4e2', atrament: '#2a1f33', zolty: '#ffc933', rozowy: '#ff8fbf', zielony: '#35c97b',
};


// =====================================================
//   POMOCNIKI
// =====================================================
// Mieszanie dwóch kolorów: t = 0 to kolor a, t = 1 to kolor b
function mieszaj(a, b, t) {
  const liczby = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = liczby(a);
  const B = liczby(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const ciemniej = (kolor, ile) => mieszaj(kolor, '#1a1030', ile);

function kolo(x, y, r, kolor) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (kolor) {
    ctx.fillStyle = kolor;
    ctx.fill();
  }
}

function elipsa(x, y, rx, ry, kolor, obrot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), obrot, 0, Math.PI * 2);
  if (kolor) {
    ctx.fillStyle = kolor;
    ctx.fill();
  }
}

// Prostokąt z zaokrąglonymi rogami
function ramka(x, y, szer, wys, r, kolor) {
  r = Math.max(0, Math.min(r, szer / 2, wys / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + szer, y, x + szer, y + wys, r);
  ctx.arcTo(x + szer, y + wys, x, y + wys, r);
  ctx.arcTo(x, y + wys, x, y, r);
  ctx.arcTo(x, y, x + szer, y, r);
  ctx.closePath();
  if (kolor) {
    ctx.fillStyle = kolor;
    ctx.fill();
  }
}

// Linia przez kilka punktów: [x1, y1, x2, y2, ...]
function linia(p, kolor, grubosc) {
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.strokeStyle = kolor;
  ctx.lineWidth = grubosc;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function wielokat(p, kolor) {
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function napis(tekst, x, y, rozmiar, kolor, wyrownanie = 'center', czcionka = CZCIONKA, maxSzer = 9999) {
  ctx.font = `700 ${rozmiar}px ${czcionka}`;
  ctx.textAlign = wyrownanie;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = kolor;
  ctx.fillText(tekst, x, y, maxSzer);
}

// Rysuje coś przesuniętego, powiększonego i obróconego
function ustawione(x, y, skala, obrot, rysuj) {
  ctx.save();
  ctx.translate(x, y);
  if (obrot) ctx.rotate(obrot);
  if (skala !== 1) ctx.scale(skala, skala);
  rysuj();
  ctx.restore();
}

// Losowe liczby, które za każdym razem są takie same (np. gałązki choinki)
function losowaZNasiona(nasiono) {
  let s = nasiono;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}


// =====================================================
//   GWIAZDKA, SERCE I RĄCZKA
// =====================================================
function rysujGwiazdke(x, y, r, kolor, obrot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = obrot - Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function rysujSerce(x, y, r, kolor) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
  ctx.fillStyle = kolor;
  ctx.fill();
}

// Rączka, która pokazuje, co zrobić. Czubek palca jest w (x, y).
function rysujRaczke(x, y, s = 1) {
  ustawione(x, y, s, -0.25, () => {
    ctx.beginPath();
    ctx.moveTo(-11, 12);
    ctx.quadraticCurveTo(-11, 0, 0, 0);
    ctx.quadraticCurveTo(11, 0, 11, 12);
    ctx.lineTo(11, 42);
    ctx.lineTo(38, 47);
    ctx.quadraticCurveTo(49, 50, 47, 62);
    ctx.lineTo(42, 88);
    ctx.quadraticCurveTo(39, 100, 26, 100);
    ctx.lineTo(4, 100);
    ctx.quadraticCurveTo(-6, 100, -13, 90);
    ctx.lineTo(-32, 62);
    ctx.quadraticCurveTo(-35, 51, -24, 51);
    ctx.lineTo(-11, 60);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = KOLOR.atrament;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    linia([24, 50, 23, 62], KOLOR.atrament, 4);
    linia([36, 53, 34, 64], KOLOR.atrament, 4);
  });
}

// Rysuje na osobnym, niewidocznym płótnie. Dzięki temu rzeczy z wielu kresek
// (choinka, pokój, bombki) rysujemy raz, a potem tylko wklejamy gotowy obrazek.
function naPlotnie(szer, wys, skala, rysuj) {
  const p = document.createElement('canvas');
  p.width = Math.max(1, Math.round(szer * skala));
  p.height = Math.max(1, Math.round(wys * skala));
  rysujNaPlotnie(p, skala, rysuj);
  return p;
}

function rysujNaPlotnie(p, skala, rysuj) {
  const stary = ctx;
  ctx = p.getContext('2d');
  ctx.save();
  ctx.scale(skala, skala);
  rysuj();
  ctx.restore();
  ctx = stary;
}

function obrys(kolor, grubosc) {
  ctx.strokeStyle = kolor;
  ctx.lineWidth = grubosc;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

const poswiaty = {};          // gotowe obrazki poświaty, po jednym na kolor
function rysujPoswiate(x, y, r, kolor, moc) {
  if (!poswiaty[kolor]) {
    poswiaty[kolor] = naPlotnie(64, 64, 1, () => {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, kolor + 'ff');
      g.addColorStop(0.25, kolor + '88');
      g.addColorStop(1, kolor + '00');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    });
  }
  ctx.globalAlpha = Math.max(0, Math.min(1, moc));
  ctx.drawImage(poswiaty[kolor], x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}


function kreska(x, y, r, od, doKat, kolor, grubosc) {
  ctx.beginPath();
  ctx.arc(x, y, r, od, doKat);
  obrys(kolor, grubosc);
}


// =====================================================
//   KSZTAŁT KAWAŁKA PUZZLI
//   brzegi = [góra, prawo, dół, lewo]: 0 = prosty, 1 = wypustka, -1 = dziurka
// =====================================================
function sciezkaKawalka(szer, wys, brzegi) {
  const p = new Path2D();
  const k = Math.min(szer, wys);
  const rogi = [[0, 0], [szer, 0], [szer, wys], [0, wys]];
  p.moveTo(0, 0);
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = rogi[i];
    const [bx, by] = rogi[(i + 1) % 4];
    const dl = Math.hypot(bx - ax, by - ay);
    const dx = (bx - ax) / dl;
    const dy = (by - ay) / dl;
    if (brzegi[i]) {
      // punkt: ile od środka brzegu i ile na zewnątrz (w częściach kawałka)
      const pkt = (wzdluz, naZewnatrz) => {
        const a = dl / 2 + wzdluz * k;
        const z = naZewnatrz * k * brzegi[i];
        return [ax + dx * a + dy * z, ay + dy * a - dx * z];
      };
      p.lineTo(...pkt(-0.13, 0));
      p.bezierCurveTo(...pkt(-0.04, 0), ...pkt(-0.05, 0.05), ...pkt(-0.08, 0.09));
      p.bezierCurveTo(...pkt(-0.17, 0.19), ...pkt(-0.08, 0.25), ...pkt(0, 0.25));
      p.bezierCurveTo(...pkt(0.08, 0.25), ...pkt(0.17, 0.19), ...pkt(0.08, 0.09));
      p.bezierCurveTo(...pkt(0.05, 0.05), ...pkt(0.04, 0), ...pkt(0.13, 0));
    }
    p.lineTo(bx, by);
  }
  p.closePath();
  return p;
}


// =====================================================
//   HELENKA I DYMEK
// =====================================================
function rysujHelenke(x, y, s, mowi, mruga) {
  ustawione(x, y, s, 0, () => {
    kolo(0, 0, 50, '#7a5ce0');
    ctx.save();
    kolo(0, 0, 50);
    ctx.clip();
    // włosy z tyłu i bluzka w kropki
    ramka(-33, -20, 66, 80, 22, '#6b3f26');
    ramka(-28, 32, 56, 40, 12, '#35c9b5');
    for (const [kx, ky] of [[-16, 42], [0, 46], [16, 42]]) kolo(kx, ky, 2.6, '#ffffff');
    elipsa(0, 8, 26, 27, '#ffd9b8');
    // grzywka
    ctx.beginPath();
    ctx.moveTo(-29, 6);
    ctx.quadraticCurveTo(-30, -28, 0, -28);
    ctx.quadraticCurveTo(30, -28, 29, 6);
    ctx.quadraticCurveTo(16, -8, 4, -9);
    ctx.quadraticCurveTo(-14, -8, -29, 6);
    ctx.fillStyle = '#7d4b2e';
    ctx.fill();
    for (const sx of [-1, 1]) {
      if (mruga) {
        linia([sx * 10 - 4, 8, sx * 10 + 4, 8], '#3a2430', 3);
      } else {
        elipsa(sx * 10, 8, 3.8, 4.8, '#3a2430');
        kolo(sx * 10 + 1.4, 6.2, 1.5, '#ffffff');
      }
      elipsa(sx * 17, 17, 5, 3.4, 'rgba(255, 110, 140, 0.55)');
    }
    ctx.beginPath();
    if (mowi > 0) {
      ctx.ellipse(0, 22, 6, 4 + Math.sin(mowi * 16) * 2.2, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 18, 8, 0.1, Math.PI - 0.1);
      ctx.closePath();
    }
    ctx.fillStyle = '#c23a58';
    ctx.fill();
    ctx.restore();
    kolo(0, 0, 50);
    obrys('#ffffff', 5);
    // spinka: kawałek puzzli
    ustawione(17, -42, 1, 0.35, () => {
      ctx.fillStyle = KOLOR.zolty;
      ctx.fill(sciezkaKawalka(22, 22, [1, 1, -1, 0]));
    });
  });
}

// Dymek. (ogonX, ogonY) = gdzie jest buzia, która mówi
function rysujDymek(x, y, szer, wys, ogonX, ogonY) {
  if (ogonY > y + wys / 2) wielokat([ogonX - 16, y + wys / 2 - 6, ogonX + 16, y + wys / 2 - 6, ogonX + 6, ogonY], KOLOR.kremowy);
  else wielokat([x - szer / 2 + 6, y - 14, x - szer / 2 + 6, y + 14, ogonX, ogonY], KOLOR.kremowy);
  ramka(x - szer / 2, y - wys / 2, szer, wys, 22, KOLOR.kremowy);
}

// Dzieli tekst na linijki, które się mieszczą
function zawin(tekst, rozmiar, szer) {
  ctx.font = `700 ${rozmiar}px ${CZCIONKA}`;
  const linijki = [''];
  for (const slowo of tekst.split(' ')) {
    const ostatnia = linijki.length - 1;
    const proba = `${linijki[ostatnia]} ${slowo}`.trim();
    if (linijki[ostatnia] && ctx.measureText(proba).width > szer) linijki.push(slowo);
    else linijki[ostatnia] = proba;
  }
  return linijki;
}


// =====================================================
//   PRZYCISKI
// =====================================================
const IKONY = {
  dom: (c) => {
    wielokat([-19, -1, 0, -19, 19, -1], c);
    ramka(-13, -3, 26, 19, 3, c);
    ramka(-4, 5, 8, 11, 1, KOLOR.kremowy);
  },
  wstecz: (c) => {
    linia([14, 0, -14, 0], c, 7);
    linia([-2, -13, -15, 0, -2, 13], c, 7);
  },
  dalej: (c) => linia([-5, -14, 9, 0, -5, 14], c, 8),
  wczesniej: (c) => linia([5, -14, -9, 0, 5, 14], c, 8),
  cofnij: (c) => {
    ctx.beginPath();
    ctx.arc(1, 4, 13, -Math.PI * 0.8, Math.PI * 0.62);
    obrys(c, 6);
    wielokat([-21, -2, -3, -4, -13, -19], c);
  },
  glosno: (c) => {
    wielokat([-17, -6, -9, -6, 1, -16, 1, 16, -9, 6, -17, 6], c);
    for (const r of [9, 17]) {
      ctx.beginPath();
      ctx.arc(2, 0, r, -0.8, 0.8);
      obrys(c, 4);
    }
  },
  cisza: (c) => {
    wielokat([-17, -6, -9, -6, 1, -16, 1, 16, -9, 6, -17, 6], c);
    linia([8, -6, 19, 6], '#d9264f', 5);
    linia([19, -6, 8, 6], '#d9264f', 5);
  },
  oko: (c) => {
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(0, -24, 20, 0);
    ctx.quadraticCurveTo(0, 24, -20, 0);
    ctx.fillStyle = c;
    ctx.fill();
    kolo(0, 0, 8.5, KOLOR.kremowy);
    kolo(0, 0, 4.5, c);
  },
  aparat: () => ustawione(0, 0, 0.34, 0, rysujAparat),
};

function rysujPrzyciskOkragly(b, wcisniety) {
  kolo(b.x, b.y + 5, b.r, '#0c0b1e');
  ustawione(b.x, b.y + (wcisniety ? 3 : 0), b.r / 34, 0, () => {
    kolo(0, 0, 34, b.wybrany ? KOLOR.zolty : KOLOR.kremowy);
    IKONY[b.ikona](KOLOR.atrament);
  });
}

function rysujDuzyPrzycisk(b, wcisniety) {
  const kolor = b.kolor || KOLOR.zielony;
  const y = b.y + (wcisniety ? 4 : 0);
  ramka(b.x - b.w / 2, b.y - b.h / 2 + 7, b.w, b.h, 26, ciemniej(kolor, 0.55));
  ramka(b.x - b.w / 2, y - b.h / 2, b.w, b.h, 26, kolor);
  napis(b.tekst, b.x, y + 2, 32, '#1c1128', 'center', CZCIONKA, b.w - 24);
}

// Aparat: miejsce na własne zdjęcie
function rysujAparat() {
  ramka(-22, -46, 44, 22, 8, '#8f88d8');
  ramka(-62, -32, 124, 82, 16, '#b9b3f2');
  ramka(-62, -8, 124, 20, 0, '#8f88d8');
  kolo(0, 8, 32, '#fff4e2');
  kolo(0, 8, 24, '#34315f');
  kolo(0, 8, 13, '#5cc0f5');
  kolo(-6, 1, 5, '#ffffff');
  kolo(44, -18, 6, KOLOR.zolty);
}
