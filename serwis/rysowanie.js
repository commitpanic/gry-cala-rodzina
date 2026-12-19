'use strict';

// =====================================================
//   SERWIS HELENKI – rysowanie
//   (auta, kierowcy, narzędzia, garaż i plac przed serwisem)
// =====================================================

const plotno = document.getElementById('gra');
const ctx = plotno.getContext('2d');

const CZCIONKA = 'Rubik, "Segoe UI", system-ui, sans-serif';
const CZCIONKA_SZYLDU = 'Bungee, "Arial Black", sans-serif';
const CZCIONKA_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

const KOLOR = {
  sciana: '#1f3a4a', scianaCiemna: '#172c3a', podloga: '#2c3444', podlogaJasna: '#354054',
  szafka: '#c9305f', szafkaCiemna: '#8f1c42', szafkaJasna: '#e8517f', slot: '#7c1638',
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

// Losowe liczby, które za każdym razem są takie same (np. kształt plamy błota)
function losowaZNasiona(nasiono) {
  let s = nasiono;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}


// =====================================================
//   NAKLEJKI I IKONKI
// =====================================================
function rysujNaklejke(e, x, y, r, obrot = 0) {
  ustawione(x, y, 1, obrot, () => {
    kolo(0, 2, r, 'rgba(20, 10, 30, 0.25)');
    kolo(0, 0, r, '#ffffff');
    ctx.font = `${r * 1.25}px ${CZCIONKA_EMOJI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000000';
    ctx.fillText(e, 0, r * 0.1);
  });
}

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


// =====================================================
//   KOŁA
// =====================================================
// st = { sruby (ile śrub jest wkręconych), flak (przebite koło), obrot }
function rysujKolo(r, st = {}) {
  const { sruby = 4, flak = false, obrot = 0 } = st;
  // opona
  ctx.beginPath();
  if (flak) {
    const a = Math.PI * 0.14;
    ctx.arc(0, 0, r, Math.PI - a, Math.PI * 2 + a);
    ctx.quadraticCurveTo(r * 1.22, r * 0.78, r * 0.7, r * 0.8);
    ctx.lineTo(-r * 0.7, r * 0.8);
    ctx.quadraticCurveTo(-r * 1.22, r * 0.78, -Math.cos(a) * r, Math.sin(a) * r);
  } else {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  }
  ctx.fillStyle = flak ? '#4a4159' : '#241f2e';
  ctx.fill();
  ctx.save();
  ctx.rotate(obrot);
  if (!flak) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      linia([Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95], '#443c52', r * 0.07);
    }
  }
  // felga
  kolo(0, 0, r * 0.64, '#aab4c8');
  kolo(0, 0, r * 0.56, '#dfe6f2');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    elipsa(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44, r * 0.06, r * 0.085, '#8e99b0', a);
  }
  kolo(0, 0, r * 0.34, '#b9c3d6');
  // śruby (a jak ich nie ma, to dziurki)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    kolo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2, r * 0.08, i < sruby ? '#f0a21c' : '#4a4358');
  }
  ctx.restore();
  if (flak) {
    // gwóźdź w oponie
    linia([-r * 0.56, -r * 0.6, -r * 0.84, -r * 0.92], '#d7deea', r * 0.08);
    linia([-r * 0.97, -r * 0.82, -r * 0.73, -r * 1.02], '#d7deea', r * 0.1);
  }
}

// Miejsce po zdjętym kole
function rysujPiaste(r) {
  kolo(0, 0, r * 0.5, '#6d7589');
  kolo(0, 0, r * 0.34, '#8e99b0');
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    kolo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2, r * 0.06, '#3d384a');
  }
}


// =====================================================
//   KIEROWCY – główka ma promień mniej więcej 30
// =====================================================
const FUTERKO = {
  kotek: { glowa: '#f7a14b', uszy: '#f7a14b', srodek: '#ffd3c4', pysk: '#fff0de' },
  piesek: { glowa: '#d9a066', uszy: '#8a5a35', srodek: '#8a5a35', pysk: '#fff0de' },
  panda: { glowa: '#ffffff', uszy: '#2d2836', srodek: '#2d2836', pysk: '#ffffff' },
  krolik: { glowa: '#efe6f5', uszy: '#efe6f5', srodek: '#ffb3cd', pysk: '#ffffff' },
  mis: { glowa: '#a8713f', uszy: '#a8713f', srodek: '#e2b587', pysk: '#f0d2ac' },
  zabka: { glowa: '#63c95a', uszy: '#63c95a', srodek: '#ffffff', pysk: '#a9e58a' },
};

function rysujKierowce(typ, x, y, wesoly, mruga) {
  const f = FUTERKO[typ];
  ustawione(x, y, 1, 0, () => {
    // ciałko
    ramka(-24, 22, 48, 60, 18, ciemniej(f.glowa, 0.18));
    // uszy
    for (const sx of [-1, 1]) {
      if (typ === 'kotek') {
        wielokat([sx * 28, -10, sx * 25, -38, sx * 5, -24], f.uszy);
        wielokat([sx * 23, -17, sx * 22, -30, sx * 12, -23], f.srodek);
      } else if (typ === 'krolik') {
        elipsa(sx * 12, -38, 8, 24, f.uszy, sx * 0.15);
        elipsa(sx * 12, -38, 4, 16, f.srodek, sx * 0.15);
      } else if (typ === 'zabka') {
        kolo(sx * 16, -22, 12, f.uszy);
      } else if (typ !== 'piesek') {
        kolo(sx * 22, -22, 11, f.uszy);
        kolo(sx * 22, -22, 6, f.srodek);
      }
    }
    elipsa(0, 0, 31, 28, f.glowa);
    if (typ === 'piesek') for (const sx of [-1, 1]) elipsa(sx * 28, -2, 9, 20, f.uszy, sx * -0.2);
    if (typ === 'panda') for (const sx of [-1, 1]) elipsa(sx * 12, -3, 9, 11, '#2d2836', sx * 0.4);
    elipsa(0, 11, 16, 11, f.pysk);
    // oczy
    for (const sx of [-1, 1]) {
      const oy = typ === 'zabka' ? -22 : -4;
      const ox = sx * (typ === 'zabka' ? 16 : 12);
      if (typ === 'panda' || typ === 'zabka') kolo(ox, oy, 7, '#ffffff');
      if (mruga) {
        linia([ox - 5, oy, ox + 5, oy], '#2d2836', 3);
      } else {
        kolo(ox, oy, 4.6, '#2d2836');
        kolo(ox + 1.6, oy - 1.6, 1.6, '#ffffff');
      }
      if (!wesoly && typ !== 'zabka') linia([ox - sx * 6, oy - 13, ox + sx * 5, oy - 9], '#4a3540', 3);
      elipsa(sx * 21, 8, 5, 3.5, 'rgba(255, 110, 140, 0.5)');
    }
    // nosek i buzia
    if (typ !== 'zabka') elipsa(0, 5, 4.5, 3.2, typ === 'krolik' || typ === 'kotek' ? '#f0708f' : '#2d2836');
    ctx.beginPath();
    if (wesoly) {
      ctx.arc(0, 9, 8, 0.1, Math.PI - 0.1);
      ctx.closePath();
      ctx.fillStyle = '#b8304f';
      ctx.fill();
    } else {
      ctx.arc(0, 20, 7, Math.PI * 1.2, Math.PI * 1.8);
      ctx.strokeStyle = '#4a3540';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  });
}


// =====================================================
//   HELENKA – buzia przy dymku (promień 50)
// =====================================================
function rysujHelenke(x, y, s, mowi, mruga) {
  ustawione(x, y, s, 0, () => {
    kolo(0, 0, 50, '#5cc0f5');
    ctx.save();
    kolo(0, 0, 50);
    ctx.clip();
    // włosy z tyłu, bluzka, ogrodniczki
    ramka(-33, -20, 66, 80, 22, '#6b3f26');
    ramka(-26, 32, 52, 40, 12, '#ffe0ee');
    ramka(-17, 38, 34, 30, 6, '#3569c9');
    elipsa(0, 8, 26, 27, '#ffd9b8');
    // grzywka
    ctx.beginPath();
    ctx.moveTo(-28, 4);
    ctx.quadraticCurveTo(-28, -26, 0, -26);
    ctx.quadraticCurveTo(28, -26, 28, 4);
    ctx.quadraticCurveTo(16, -8, 4, -9);
    ctx.quadraticCurveTo(-14, -8, -28, 4);
    ctx.fillStyle = '#7d4b2e';
    ctx.fill();
    // czapka z daszkiem
    ctx.beginPath();
    ctx.moveTo(-31, -12);
    ctx.quadraticCurveTo(-30, -44, 0, -44);
    ctx.quadraticCurveTo(30, -44, 31, -12);
    ctx.quadraticCurveTo(0, -22, -31, -12);
    ctx.fillStyle = '#ff6fa8';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-31, -13);
    ctx.quadraticCurveTo(0, -25, 31, -13);
    ctx.quadraticCurveTo(40, -5, 26, -6);
    ctx.quadraticCurveTo(0, -14, -26, -6);
    ctx.quadraticCurveTo(-40, -5, -31, -13);
    ctx.fillStyle = '#d94483';
    ctx.fill();
    // kwiatek na czapce
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      kolo(Math.cos(a) * 6, -31 + Math.sin(a) * 6, 4.6, '#ffffff');
    }
    kolo(0, -31, 4, KOLOR.zolty);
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
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    kolo(0, 0, 50);
    ctx.stroke();
  });
}


// =====================================================
//   AUTA
// =====================================================
// Kształty aut zamieniamy raz na ścieżki do rysowania
for (const a of Object.values(AUTA)) {
  a.sciezka = new Path2D(a.buda);
  a.sciezkiSzyb = a.szyby.map((s) => new Path2D(s));
}

// Osobne małe płótno tylko do sprawdzania, czy punkt jest na aucie
const miarka = document.createElement('canvas').getContext('2d');
const naKaroserii = (typ, x, y) => miarka.isPointInPath(AUTA[typ].sciezka, x, y);
const naSzybie = (typ, x, y) => AUTA[typ].sciezkiSzyb.some((s) => miarka.isPointInPath(s, x, y));

// Płótno z farbą z pistoletu (większe od auta, żeby wszystko się zmieściło)
const FARBA = { x: 260, y: 310, w: 520, h: 330, k: 1.5 };

function nowaFarba() {
  const c = document.createElement('canvas');
  c.width = FARBA.w * FARBA.k;
  c.height = FARBA.h * FARBA.k;
  return c;
}

function pomaluj(farba, x, y, r, kolor) {
  const g = farba.getContext('2d');
  g.fillStyle = kolor;
  g.beginPath();
  g.arc((x + FARBA.x) * FARBA.k, (y + FARBA.y) * FARBA.k, r * FARBA.k, 0, Math.PI * 2);
  g.fill();
}

// Ozdoby namalowane na karoserii (paski, kropki, szachownica)
const OZDOBY = {
  biedronka(kolor) {
    for (const [x, y, r] of [[-172, -112, 17], [-62, -142, 13], [62, -138, 15], [-58, -82, 16], [58, -84, 13], [176, -84, 10]]) kolo(x, y, r, 'rgba(45, 20, 40, 0.85)');
    linia([-11, -176, -11, -56], ciemniej(kolor, 0.28), 4);
  },
  taksowka() {
    ctx.fillStyle = KOLOR.atrament;
    for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) ctx.fillRect(-240 + i * 20, -140 + j * 12, 20, 12);
  },
  lodziarnia() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-240, -84, 490, 14);
  },
  karetka() {
    ctx.fillStyle = '#ef3b36';
    ctx.fillRect(-240, -126, 490, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-240, -118, 490, 4);
  },
  straz() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-240, -96, 490, 13);
    ctx.fillStyle = '#ffc933';
    ctx.fillRect(-240, -83, 490, 5);
  },
  wyscigowka() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-240, -84, 490, 9);
    ctx.fillRect(-240, -70, 490, 5);
  },
};

// Dodatki na wierzchu (lód na dachu, syrena, drabina...)
const DODATKI = {
  biedronka() {
    // czułki
    for (const x of [44, 70]) {
      ctx.beginPath();
      ctx.moveTo(x, -252 + (x - 44) * 0.4);
      ctx.quadraticCurveTo(x + 4, -282, x + 20, -288);
      ctx.strokeStyle = '#2d1428';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.stroke();
      kolo(x + 20, -288, 7, '#2d1428');
    }
  },
  taksowka() {
    ramka(-50, -274, 78, 30, 8, '#ffffff');
    ramka(-50, -252, 78, 8, 3, '#d8dfea');
    napis('TAXI', -11, -262, 20, KOLOR.atrament);
  },
  lodziarnia(a, t) {
    // okienko z lodami i markiza
    ramka(-196, -232, 196, 66, 6, '#4a2a4f');
    for (const [x, kolor] of [[-166, '#ffb3d4'], [-124, '#9be7c9'], [-82, '#ffe08a'], [-40, '#c79a6b']]) {
      wielokat([x - 11, -188, x + 11, -188, x, -168], '#e0a35c');
      kolo(x, -194, 13, kolor);
    }
    ramka(-204, -168, 212, 11, 5, '#ffffff');
    for (let i = 0; i < 8; i++) {
      const x = -206 + i * 27;
      ctx.beginPath();
      ctx.moveTo(x, -262);
      ctx.lineTo(x + 27, -262);
      ctx.lineTo(x + 27, -226);
      ctx.arc(x + 13.5, -226, 13.5, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ffffff' : '#ef4f86';
      ctx.fill();
    }
    // wielki lód na dachu
    ustawione(-100, -288, 0.9, Math.sin(t * 2) * 0.05, () => {
      wielokat([-22, -26, 22, -26, 0, 12], '#e0a35c');
      kolo(-11, -36, 17, '#ffd1e4');
      kolo(12, -36, 17, '#9be7c9');
      kolo(0, -54, 16, '#fff0c9');
      kolo(3, -70, 6, '#ef3b36');
    });
  },
  karetka(a, t) {
    ramka(-130, -232, 72, 72, 12, '#ffffff');
    ctx.fillStyle = '#ef3b36';
    ctx.fillRect(-104, -224, 20, 56);
    ctx.fillRect(-122, -206, 56, 20);
    rysujSyrene(30, -288, a.syrena, t);
  },
  straz(a, t) {
    // rolety ze sprzętem i drabina
    for (const x of [-220, -150, -80]) {
      ramka(x, -216, 60, 92, 6, '#d5dbe8');
      for (let y = -204; y < -130; y += 13) linia([x + 6, y, x + 54, y], '#a5afc4', 2.5);
    }
    linia([-236, -262, 48, -262], '#e8edf6', 7);
    linia([-236, -284, 48, -284], '#e8edf6', 7);
    for (let x = -226; x < 48; x += 26) linia([x, -262, x, -284], '#c2cbdc', 5);
    rysujSyrene(132, -288, a.syrena, t);
  },
  wyscigowka(a) {
    // spojler i numer
    linia([-196, -150, -204, -188], '#2d2836', 10);
    ramka(-238, -202, 74, 17, 7, ciemniej(a.kolor, 0.25));
    kolo(-78, -112, 31, '#ffffff');
    napis('5', -78, -110, 42, KOLOR.atrament);
  },
};

function rysujSyrene(x, y, wlaczona, t) {
  const blyska = wlaczona && Math.sin(t * 16) > 0;
  ramka(x - 30, y - 4, 60, 9, 3, '#4a4358');
  ramka(x - 23, y - 25, 46, 23, 11, blyska ? '#b9ecff' : '#2f8fe8');
  if (blyska) elipsa(x, y - 16, 56, 34, 'rgba(120, 210, 255, 0.35)');
}

// Całe auto. Środek (0, 0) to ziemia pod autem.
function rysujAuto(a, t) {
  const m = AUTA[a.typ];
  const zepsute = (id) => a.usterki.find((x) => x.id === id && !x.gotowa);
  const wesoly = a.usterki.every((x) => x.gotowa) || a.radosc > 0;
  const ciemny = ciemniej(a.kolor, 0.28);

  // wnętrze błotników
  for (const x of m.kola) kolo(x, -52, 57, '#1c1626');

  // karoseria
  ctx.save();
  ctx.clip(m.sciezka);
  ctx.fillStyle = a.kolor;
  ctx.fillRect(-260, -310, 520, 310);
  const lakier = zepsute('lakier');
  if (lakier) {
    rysujRdze(lakier);
    ctx.drawImage(lakier.farba, -FARBA.x, -FARBA.y, FARBA.w, FARBA.h);
  }
  OZDOBY[a.typ](a.kolor);
  ctx.fillStyle = 'rgba(40, 10, 60, 0.16)';
  ctx.fillRect(-260, -66, 520, 30);
  for (const x of m.kola) kolo(x, -52, 59, '#1c1626');
  ctx.restore();

  // klamka i światło z tyłu
  ramka(m.drzwi.x - 68, m.drzwi.y - 44, 26, 8, 4, ciemny);
  ramka(a.typ === 'biedronka' ? -224 : -236, -112, 13, 28, 6, '#ff4d4d');

  // szyby
  m.sciezkiSzyb.forEach((szyba, i) => {
    ctx.save();
    ctx.clip(szyba);
    ctx.fillStyle = '#2c4560';
    ctx.fillRect(-260, -310, 520, 310);
    if (i === m.sciezkiSzyb.length - 1) {
      rysujKierowce(m.kierowca, m.glowa.x, m.glowa.y, wesoly, (t + m.glowa.x) % 3.4 < 0.13);
      linia([m.glowa.x + 34, m.glowa.y + 44, m.glowa.x + 48, m.glowa.y + 8], '#1c1626', 7);
    }
    ctx.fillStyle = 'rgba(190, 230, 255, 0.16)';
    ctx.fillRect(-260, -310, 520, 310);
    ctx.restore();
    ctx.strokeStyle = ciemny;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke(szyba);
  });

  DODATKI[a.typ](a, t);
  if (zepsute('szyba')) rysujPekniecie(m.szyba.x, m.szyba.y);

  // zderzaki i lampa
  ramka(188, -62, 54, 16, 8, '#c5cede');
  ramka(-240, -62, 46, 16, 8, '#c5cede');
  rysujLampe(m.lampa, zepsute('lampa'), a.swiatla, t);

  // podniesiona maska
  const silnik = zepsute('akumulator') || zepsute('olej');
  if (silnik && silnik.krok > 0) {
    ustawione(m.maska.x - 34, m.maska.y + 2, 1, -0.95, () => {
      ramka(0, -7, 76, 14, 7, a.kolor);
      ramka(0, 2, 76, 5, 3, ciemny);
    });
    elipsa(m.maska.x, m.maska.y + 6, 30, 8, '#1c1626');
  }

  const wgniecenie = zepsute('wgniecenie');
  if (wgniecenie) rysujWgniecenie(m.drzwi.x, m.drzwi.y, 1 - wgniecenie.postep);

  // wlew paliwa: otwarty, kiedy trzeba zatankować
  const tankowanie = zepsute('paliwo');
  kolo(m.wlew.x, m.wlew.y, tankowanie ? 15 : 11, ciemny);
  kolo(m.wlew.x, m.wlew.y, 8, tankowanie ? '#1c1626' : a.kolor);

  for (const n of a.naklejki) rysujNaklejke(n.e, n.x, n.y, 19, n.o);

  // koła
  const przebite = zepsute('kolo');
  m.kola.forEach((x, i) => {
    const to = przebite && przebite.ktore === i ? przebite : null;
    ctx.save();
    ctx.translate(x, -50);
    if (!to) {
      rysujKolo(50, { obrot: a.obrotKol });
    } else {
      rysujPiaste(50);
      if (to.krok === 3) rysujKolo(50, { sruby: to.sruby });
      if (to.krok < 2) {
        ctx.translate(to.ox, to.oy);
        rysujKolo(50, { flak: true, sruby: to.sruby });
      }
    }
    ctx.restore();
  });

  const bloto = zepsute('bloto');
  if (bloto) for (const p of bloto.plamy) rysujPlame(p);
}

function rysujLampe(l, zepsuta, swiatla, t) {
  if (!zepsuta && swiatla > 0) {
    const g = ctx.createLinearGradient(l.x, 0, l.x + 240, 0);
    g.addColorStop(0, `rgba(255, 240, 160, ${0.6 * Math.min(1, swiatla)})`);
    g.addColorStop(1, 'rgba(255, 240, 160, 0)');
    wielokat([l.x + 4, l.y - 12, l.x + 240, l.y - 70, l.x + 240, l.y + 62, l.x + 4, l.y + 12], g);
  }
  elipsa(l.x, l.y, 17, 20, '#8e99b0');
  elipsa(l.x + 1, l.y, 13, 16, zepsuta ? '#4b4a63' : '#fff3b8');
  if (zepsuta) {
    linia([l.x - 7, l.y - 9, l.x + 2, l.y - 1, l.x - 3, l.y + 4, l.x + 7, l.y + 11], '#dfe6f2', 3);
    if ((t * 1.3) % 1 < 0.08) elipsa(l.x + 1, l.y, 13, 16, 'rgba(255, 243, 184, 0.8)');
  }
}

function rysujPekniecie(x, y) {
  for (const p of [[0, 0, -16, -12, -22, -24], [0, 0, 10, -18, 4, -30], [0, 0, 22, -4, 34, 4], [0, 0, 8, 16, 2, 28], [0, 0, -20, 10, -34, 14]]) {
    linia(p.map((v, i) => v + (i % 2 ? y : x)), '#ffffff', 4);
  }
  linia([x - 12, y - 9, x + 6, y - 11, x + 13, y - 2, x + 5, y + 10, x - 12, y + 6, x - 12, y - 9], '#ffffff', 3);
}

// ile: 1 = całe wgniecenie, 0 = już równo
function rysujWgniecenie(x, y, ile) {
  if (ile <= 0) return;
  const r = 14 + 24 * ile;
  elipsa(x, y, r * 1.15, r * 0.9, 'rgba(30, 10, 45, 0.42)');
  elipsa(x + r * 0.12, y + r * 0.14, r * 0.8, r * 0.6, 'rgba(30, 10, 45, 0.4)');
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.15, r * 0.9, 0, 0.3, Math.PI * 0.8);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function rysujRdze(u) {
  for (const p of u.rdza) {
    elipsa(p.x, p.y, p.r, p.r * 0.7, '#9c5a35', p.o);
    elipsa(p.x + 3, p.y + 2, p.r * 0.6, p.r * 0.4, '#c7824f', p.o);
    linia([p.x - 30, p.y - 24, p.x + 6, p.y - 32], 'rgba(255, 255, 255, 0.7)', 3);
  }
}

function rysujPlame(p) {
  if (p.brud > 0) {
    ctx.save();
    ctx.globalAlpha *= Math.min(1, p.brud * 1.3);
    const los = losowaZNasiona(p.nasiono);
    const r = p.r * (0.6 + 0.4 * p.brud);
    elipsa(p.x, p.y, r, r * 0.8, '#6e4a2b');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + los();
      const d = r * (0.75 + los() * 0.5);
      kolo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.8, r * (0.16 + los() * 0.2), '#6e4a2b');
    }
    elipsa(p.x - r * 0.2, p.y - r * 0.2, r * 0.45, r * 0.3, '#8a6140');
    ctx.restore();
  }
  if (p.piana > 0) {
    const los = losowaZNasiona(p.nasiono + 7);
    for (let i = 0; i < 11; i++) {
      const a = los() * Math.PI * 2;
      const d = p.r * los();
      const rr = p.r * (0.22 + los() * 0.25) * p.piana;
      const x = p.x + Math.cos(a) * d;
      const y = p.y + Math.sin(a) * d * 0.8;
      kolo(x, y, rr, '#f3fbff');
      kolo(x - rr * 0.3, y - rr * 0.3, rr * 0.3, '#bfe4f7');
    }
  }
}


// =====================================================
//   NARZĘDZIA
//   Każde ma środek w (0, 0) i mieści się w kwadracie 100 na 100.
//   CZUBEK to miejsce, którym narzędzie pracuje.
// =====================================================
const CZUBEK = {
  klucz: [-30, -30], kolo: [0, 0], mlotek: [-42, -15], akumulator: [0, 0], olej: [-46, -22], zarowka: [0, 0],
  szyba: [0, 0], paliwo: [-44, -18], gabka: [0, 0], woda: [-40, -26], spray: [-30, -34],
};

const RYSUJ_NARZEDZIE = {
  reka() {
    rysujRaczke(-6, -46, 0.95);
  },
  klucz() {
    ctx.save();
    ctx.rotate(-Math.PI / 4);
    ramka(-9, -34, 18, 84, 9, '#c9d3e4');
    ramka(-3, -14, 6, 48, 3, '#95a1b8');
    kolo(0, -42, 21, '#c9d3e4');
    ctx.beginPath();
    for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos((i * Math.PI) / 3) * 12, -42 + Math.sin((i * Math.PI) / 3) * 12);
    ctx.closePath();
    ctx.fillStyle = '#3a3346';
    ctx.fill();
    ctx.restore();
  },
  kolo() {
    rysujKolo(45);
  },
  mlotek() {
    ctx.save();
    ctx.rotate(-Math.PI / 5);
    ramka(-7, -24, 14, 74, 7, '#e0a35c');
    ramka(-9, 14, 18, 36, 8, '#ef4f86');
    ramka(-31, -42, 62, 26, 8, '#aab4c8');
    ramka(-35, -44, 15, 30, 5, '#dfe6f2');
    ctx.restore();
  },
  akumulator() {
    rysujAkumulator(false);
  },
  olej() {
    wielokat([-14, -6, -44, -26, -49, -19, -14, 18], '#e79a1b');
    ramka(-22, -18, 62, 60, 12, '#ffc933');
    ramka(-4, -38, 34, 24, 8, '#e79a1b');
    ramka(4, -44, 18, 10, 4, '#3a3346');
    // kropla oleju na etykiecie
    ramka(-12, -4, 42, 36, 8, '#ffffff');
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.quadraticCurveTo(22, 18, 9, 27);
    ctx.quadraticCurveTo(-4, 18, 9, 0);
    ctx.fillStyle = '#3a3346';
    ctx.fill();
  },
  zarowka() {
    kolo(0, -10, 34, 'rgba(255, 236, 150, 0.35)');
    kolo(0, -12, 26, '#fff0a3');
    ramka(-12, 8, 24, 10, 3, '#fff0a3');
    ramka(-13, 16, 26, 22, 5, '#aab4c8');
    linia([-12, 24, 12, 22], '#6d7589', 3);
    linia([-12, 32, 12, 30], '#6d7589', 3);
    linia([-8, 12, -8, -6, 0, -14, 8, -6, 8, 12], '#f0962e', 4);
    kolo(-10, -22, 5, '#ffffff');
  },
  szyba() {
    ctx.beginPath();
    ctx.moveTo(-42, 34);
    ctx.lineTo(-42, -26);
    ctx.quadraticCurveTo(-42, -36, -32, -36);
    ctx.lineTo(8, -36);
    ctx.quadraticCurveTo(16, -36, 20, -28);
    ctx.lineTo(44, 34);
    ctx.closePath();
    ctx.fillStyle = '#a9dcf5';
    ctx.fill();
    ctx.strokeStyle = '#4b86a8';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    linia([-28, 14, 0, -22], '#ffffff', 7);
    linia([-12, 20, 8, -6], '#ffffff', 5);
  },
  paliwo() {
    linia([-26, -18, -44, -18], '#aab4c8', 11);
    ramka(-30, -32, 62, 30, 9, '#35c97b');
    ramka(8, -20, 24, 64, 9, '#249a5c');
    linia([-12, 0, -12, 18, 8, 22], '#2d2836', 6);
    ramka(-20, -25, 26, 14, 4, '#ffffff');
  },
  gabka() {
    ramka(-38, -24, 76, 50, 14, '#ffd75e');
    ramka(-38, 8, 76, 18, 9, '#4fd18b');
    for (const [x, y, r] of [[-22, -10, 5], [-2, -14, 4], [18, -8, 6], [4, 0, 3.5], [-12, 1, 3]]) kolo(x, y, r, '#e5b02f');
    for (const [x, y, r] of [[-34, -24, 9], [-20, -31, 12], [0, -28, 8]]) {
      kolo(x, y, r, '#bfe4f7');
      kolo(x, y, r - 2, '#f3fbff');
    }
  },
  woda() {
    ctx.save();
    ctx.rotate(0.35);
    ramka(-8, -18, 54, 22, 8, '#3a86ff');
    ramka(16, -8, 20, 50, 8, '#2b67cc');
    wielokat([-8, -20, -34, -30, -34, 16, -8, 6], '#5cc0f5');
    ramka(-41, -33, 10, 52, 4, '#8e99b0');
    ctx.restore();
  },
  spray(st) {
    const kolor = (st && st.kolor) || '#b07cff';
    ramka(-18, -18, 46, 64, 9, '#e6e9f2');
    ctx.fillStyle = kolor;
    ctx.fillRect(-18, -2, 46, 34);
    rysujGwiazdke(5, 15, 12, '#ffffff');
    ramka(-10, -30, 30, 14, 6, '#aab4c8');
    ramka(-18, -44, 26, 16, 5, kolor);
    for (const [x, y, r] of [[-32, -38, 5], [-42, -44, 4], [-43, -30, 4]]) kolo(x, y, r, kolor);
  },
};

function rysujAkumulator(stary) {
  ramka(-30, -34, 14, 12, 3, stary ? '#6b5a55' : '#ef3b36');
  ramka(16, -34, 14, 12, 3, stary ? '#57505f' : '#3fa7ff');
  ramka(-42, -25, 84, 56, 9, stary ? '#8b8494' : '#35c97b');
  ramka(-42, -25, 84, 15, 7, stary ? '#6f687a' : '#249a5c');
  if (stary) {
    linia([-22, -8, -8, 4, -16, 12, 0, 26], '#2d2836', 4);
    linia([16, -2, 28, 12], '#d9264f', 5);
    linia([28, -2, 16, 12], '#d9264f', 5);
  } else {
    wielokat([6, -8, -14, 13, -2, 13, -7, 29, 14, 7, 2, 7], '#fff3a0');
  }
}

function rysujNarzedzie(id, x, y, s, obrot = 0, st = null) {
  ustawione(x, y, s, obrot, () => RYSUJ_NARZEDZIE[id](st));
}

// Narzędzie w ręce: (x, y) to miejsce czubka
function rysujNarzedzieWRece(id, x, y, s, obrot, st) {
  const [cx, cy] = CZUBEK[id];
  ustawione(x, y, s, obrot, () => {
    ctx.translate(-cx, -cy);
    RYSUJ_NARZEDZIE[id](st);
  });
}

// Wąż od wody albo od dystrybutora
function rysujWaz(x0, y0, x1, y1, kolor) {
  for (const [k, grubosc] of [[ciemniej(kolor, 0.45), 17], [kolor, 9]]) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + 80, y0 + 140, x1 + 30, y1 + 200, x1, y1);
    ctx.lineCap = 'round';
    ctx.strokeStyle = k;
    ctx.lineWidth = grubosc;
    ctx.stroke();
  }
}


// =====================================================
//   LUPA – silnik z bliska (promień 100)
// =====================================================
const W_LUPIE = { akumulator: { x: 46, y: 22 }, olej: { x: -30, y: -50 } };

function rysujLupe(u, t) {
  kolo(0, 6, 108, 'rgba(10, 5, 25, 0.35)');
  kolo(0, 0, 108, KOLOR.kremowy);
  ctx.save();
  kolo(0, 0, 100, '#33415a');
  ctx.clip();
  ctx.fillStyle = '#28334a';
  ctx.fillRect(-100, 52, 200, 60);
  // silnik
  ramka(-84, -18, 76, 72, 8, '#8e99b0');
  for (let x = -74; x < -12; x += 15) ramka(x, -6, 8, 50, 4, '#6d7589');
  ramka(-88, -38, 84, 24, 8, '#ef4f86');
  linia([-78, -26, -44, -26], '#ffb3d0', 5);
  // wentylator kręci się, kiedy silnik jest naprawiony
  kolo(-82, 34, 25, '#2d2836');
  ustawione(-82, 34, 1, u.gotowa ? t * 12 : 0, () => {
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      elipsa(0, -12, 5, 10, '#c9d3e4');
    }
  });
  // wlew oleju
  const wl = W_LUPIE.olej;
  if (u.id === 'olej' && !u.gotowa) {
    ramka(wl.x - 15, wl.y - 2, 30, 16, 4, '#aab4c8');
    ramka(wl.x - 11, wl.y - 2, 22, 7, 3, '#0f0b17');
  } else {
    ramka(wl.x - 17, wl.y, 34, 13, 5, KOLOR.zolty);
  }
  // akumulator na półce
  const ak = W_LUPIE.akumulator;
  ramka(ak.x - 46, ak.y + 30, 92, 12, 4, '#6d7589');
  linia([ak.x - 22, ak.y - 32, ak.x - 30, ak.y - 62, -12, -26], '#ef3b36', 6);
  linia([ak.x + 22, ak.y - 32, ak.x + 34, ak.y - 70], '#3fa7ff', 6);
  if (u.id !== 'akumulator' || u.gotowa) {
    ustawione(ak.x, ak.y, 1, 0, () => rysujAkumulator(false));
  } else if (u.krok === 1) {
    ustawione(ak.x + u.ox, ak.y + u.oy, 1, 0, () => rysujAkumulator(true));
  } else {
    ctx.setLineDash([9, 8]);
    ramka(ak.x - 42, ak.y - 25, 84, 54, 9);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// Pionowy wskaźnik: ile już jest nalane (ile od 0 do 1)
function rysujWskaznik(x, y, ile, kolor) {
  ramka(x - 24, y - 72, 48, 144, 24, KOLOR.kremowy);
  ctx.save();
  ramka(x - 15, y - 63, 30, 126, 15, '#4a4358');
  ctx.clip();
  ctx.fillStyle = kolor;
  ctx.fillRect(x - 15, y + 63 - 126 * ile, 30, 126 * ile);
  ctx.restore();
}


// =====================================================
//   GARAŻ
//   L = gdzie co stoi (ustawia to gra.js w ulozMiejsca)
// =====================================================
function rysujGaraz(L) {
  const G = L.podloga;
  ctx.fillStyle = KOLOR.sciana;
  ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, G - L.y0);
  // ciemniejszy dół ściany i różowy pasek
  ctx.fillStyle = KOLOR.scianaCiemna;
  ctx.fillRect(L.x0, G - 120, L.x1 - L.x0, 120);
  ctx.fillStyle = KOLOR.rozowy;
  ctx.fillRect(L.x0, G - 126, L.x1 - L.x0, 6);

  // okno z księżycem
  const ox = L.oknoX;
  const oy = L.oknoY;
  ramka(ox - 8, oy - 8, 176, 136, 10, '#e9dcc8');
  ramka(ox, oy, 160, 120, 4, '#27346b');
  kolo(ox + 116, oy + 36, 17, '#fff3cf');
  kolo(ox + 108, oy + 31, 15, '#27346b');
  for (const [x, y] of [[26, 26], [60, 54], [38, 88], [104, 80], [136, 92]]) kolo(ox + x, oy + y, 2.5, '#fff3cf');
  ctx.fillStyle = '#e9dcc8';
  ctx.fillRect(ox + 76, oy, 8, 120);

  // tablica z narzędziami na ścianie
  const tx = L.w - ox - 174;
  ramka(tx, oy - 8, 190, 136, 10, '#2c5266');
  ctx.save();
  ctx.globalAlpha = 0.55;
  rysujNarzedzie('klucz', tx + 48, oy + 60, 0.8);
  rysujNarzedzie('mlotek', tx + 112, oy + 60, 0.8);
  ramka(tx + 152, oy + 20, 13, 80, 6, '#c9d3e4');
  ramka(tx + 148, oy + 54, 21, 48, 6, KOLOR.zolty);
  ctx.restore();

  // stos opon
  for (let i = 0; i < 3; i++) {
    ramka(L.x0 + 14 + (i % 2) * 5, G - 34 - i * 30, 104, 32, 15, '#241f2e');
    ramka(L.x0 + 36 + (i % 2) * 5, G - 21 - i * 30, 60, 5, 2, '#443c52');
  }

  // światło lampy
  const sx = L.w / 2;
  const g = ctx.createLinearGradient(0, L.y0, 0, G);
  g.addColorStop(0, 'rgba(255, 226, 150, 0.22)');
  g.addColorStop(1, 'rgba(255, 226, 150, 0.04)');
  wielokat([sx - 120, L.y0, sx + 120, L.y0, sx + 470, G, sx - 470, G], g);

  // podłoga
  ctx.fillStyle = KOLOR.podloga;
  ctx.fillRect(L.x0, G, L.x1 - L.x0, L.y1 - G);
  elipsa(sx, L.ziemia + 4, 470, 34, KOLOR.podlogaJasna);
  ctx.save();
  ctx.beginPath();
  ctx.rect(L.x0, G, L.x1 - L.x0, 10);
  ctx.clip();
  for (let x = L.x0 - 20; x < L.x1 + 20; x += 48) wielokat([x, G, x + 24, G, x + 14, G + 10, x - 10, G + 10], KOLOR.zolty);
  ctx.restore();
}

// Podnośnik pod autem; podniesienie = jak wysoko wisi auto
function rysujPodnosnik(x, y, s, podniesienie) {
  const h = 45 + podniesienie;
  ustawione(x, y, s, 0, () => {
    ramka(-74, -8, 148, 14, 5, '#1c2433');
    ramka(-13, -h, 26, h, 4, '#c5cede');
    ramka(-24, -26, 48, 22, 5, KOLOR.zolty);
    ramka(-62, -h - 2, 124, 11, 4, KOLOR.zolty);
  });
}


// =====================================================
//   PLAC PRZED SERWISEM
// =====================================================
function rysujPlac(L, t) {
  const W = L.w;
  const G = L.ulica;
  const niebo = ctx.createLinearGradient(0, L.y0, 0, G);
  niebo.addColorStop(0, '#1b2350');
  niebo.addColorStop(0.7, '#5b3b78');
  niebo.addColorStop(1, '#b85a7c');
  ctx.fillStyle = niebo;
  ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, G - L.y0);
  const los = losowaZNasiona(77);
  for (let i = 0; i < 40; i++) kolo(L.x0 + los() * (L.x1 - L.x0), L.y0 + los() * (G - L.y0) * 0.6, 1.2 + los() * 1.6, 'rgba(255, 243, 207, 0.8)');

  // budynek serwisu z bramami
  const bw = Math.min(W - 40, 980);
  const bx = (W - bw) / 2;
  const by = L.dach;
  ramka(bx, by, bw, G - by + 20, 8, '#25485c');
  ctx.fillStyle = KOLOR.szafka;
  ctx.fillRect(bx - 14, by - 12, bw + 28, 24);
  const ile = L.pion ? 2 : 3;
  const bramaW = (bw - 120) / ile - 20;
  for (let i = 0; i < ile; i++) {
    const x = W / 2 + (i - (ile - 1) / 2) * (bramaW + 40) - bramaW / 2;
    ramka(x - 8, by + 36, bramaW + 16, G - by, 8, '#183442');
    const blask = ctx.createLinearGradient(0, by + 44, 0, G);
    blask.addColorStop(0, '#8a5a3a');
    blask.addColorStop(1, '#ffcf7a');
    ctx.fillStyle = blask;
    ctx.fillRect(x, by + 44, bramaW, G - by - 44);
    for (let k = 0; k < 2; k++) ramka(x, by + 44 + k * 15, bramaW, 12, 3, '#6f8fa3');
  }
  ctx.fillStyle = '#333a50';
  ctx.fillRect(L.x0, G, L.x1 - L.x0, L.y1 - G);
  ctx.fillStyle = '#4a526c';
  ctx.fillRect(L.x0, G, L.x1 - L.x0, 10);

  // neon z nazwą
  const ny = by - 66;
  const nw = 580;
  for (const sx of [-1, 1]) linia([W / 2 + sx * 200, by - 12, W / 2 + sx * 200, ny], '#183442', 10);
  ramka(W / 2 - nw / 2, ny - 42, nw, 84, 18, '#1a1430');
  ramka(W / 2 - nw / 2 + 8, ny - 34, nw - 16, 68, 12);
  ctx.strokeStyle = '#5cc0f5';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = Math.sin(t * 1.7) > -0.985 ? 1 : 0.45;
  napis('Serwis Helenki', W / 2, ny + 3, 50, '#ff8fd0', 'center', CZCIONKA_SZYLDU, nw - 50);
  ctx.restore();
}

// Dymek z ogonkiem na dole albo z lewej
function rysujDymek(x, y, szer, wys, ogonek) {
  if (ogonek === 'dol') wielokat([x - 14, y + wys / 2 - 4, x + 14, y + wys / 2 - 4, x, y + wys / 2 + 20], KOLOR.kremowy);
  else wielokat([x - szer / 2 + 4, y - 14, x - szer / 2 + 4, y + 14, x - szer / 2 - 20, y + 10], KOLOR.kremowy);
  ramka(x - szer / 2, y - wys / 2, szer, wys, 22, KOLOR.kremowy);
}


// =====================================================
//   PRZYCISKI I SZAFKA
// =====================================================
function rysujPrzyciskOkragly(b, wcisniety) {
  const y = b.y + (wcisniety ? 3 : 0);
  const c = KOLOR.atrament;
  kolo(b.x, b.y + 5, b.r, '#0f1822');
  kolo(b.x, y, b.r, KOLOR.kremowy);
  if (b.ikona === 'dom') {
    wielokat([b.x - 19, y - 1, b.x, y - 19, b.x + 19, y - 1], c);
    ramka(b.x - 13, y - 3, 26, 19, 3, c);
    ramka(b.x - 4, y + 5, 8, 11, 1, KOLOR.kremowy);
  } else if (b.ikona === 'wstecz') {
    linia([b.x + 14, y, b.x - 14, y], c, 7);
    linia([b.x - 2, y - 13, b.x - 15, y, b.x - 2, y + 13], c, 7);
  } else {
    wielokat([b.x - 17, y - 6, b.x - 9, y - 6, b.x + 1, y - 16, b.x + 1, y + 16, b.x - 9, y + 6, b.x - 17, y + 6], c);
    if (b.ikona === 'cisza') {
      linia([b.x + 8, y - 6, b.x + 19, y + 6], '#d9264f', 5);
      linia([b.x + 19, y - 6, b.x + 8, y + 6], '#d9264f', 5);
    } else {
      for (const r of [9, 17]) {
        ctx.beginPath();
        ctx.arc(b.x + 2, y, r, -0.8, 0.8);
        ctx.strokeStyle = c;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  }
}

function rysujDuzyPrzycisk(b, wcisniety) {
  const y = b.y + (wcisniety ? 4 : 0);
  ramka(b.x - b.w / 2, b.y - b.h / 2 + 7, b.w, b.h, 26, '#16693f');
  ramka(b.x - b.w / 2, y - b.h / 2, b.w, b.h, 26, KOLOR.zielony);
  napis(b.tekst, b.x, y + 2, 34, '#0c2a1a', 'center', CZCIONKA, b.w - 24);
}

function rysujSzafke(L) {
  ctx.fillStyle = KOLOR.szafka;
  ctx.fillRect(L.x0, L.szafka, L.x1 - L.x0, L.y1 - L.szafka);
  ctx.fillStyle = KOLOR.szafkaJasna;
  ctx.fillRect(L.x0, L.szafka, L.x1 - L.x0, 9);
  ctx.fillStyle = KOLOR.szafkaCiemna;
  ctx.fillRect(L.x0, L.szafka + 9, L.x1 - L.x0, 5);
}

function rysujPrzegrodke(m, wybrana) {
  ramka(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2, 18, wybrana ? '#5e0f2a' : KOLOR.slot);
  if (wybrana) {
    ctx.strokeStyle = KOLOR.zolty;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}

function rysujPtaszka(x, y, r) {
  kolo(x, y, r, KOLOR.zielony);
  linia([x - r * 0.45, y, x - r * 0.1, y + r * 0.38, x + r * 0.5, y - r * 0.38], '#ffffff', r * 0.28);
}
