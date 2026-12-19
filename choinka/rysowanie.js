'use strict';

// =====================================================
//   CHOINKA HELENKI – rysowanie
//   (bombki, ozdoby, choinka, pokój i pracownia)
// =====================================================

const plotno = document.getElementById('gra');
let ctx = plotno.getContext('2d');

const CZCIONKA = 'Rubik, "Segoe UI", system-ui, sans-serif';

const KOLOR = {
  polka: '#5b3430', polkaJasna: '#8d5a45', polkaCiemna: '#3c2022', slot: '#3f2327',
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

// Sześcioramienna śnieżynka
function rysujSniezynke(r, kolor, grubosc) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const p = (dl, odchyl) => [Math.cos(a + odchyl) * r * dl, Math.sin(a + odchyl) * r * dl];
    ctx.moveTo(0, 0);
    ctx.lineTo(...p(1, 0));
    ctx.moveTo(...p(0.82, 0.32));
    ctx.lineTo(...p(0.55, 0));
    ctx.lineTo(...p(0.82, -0.32));
  }
  obrys(kolor, grubosc);
}


// =====================================================
//   BOMBKA
//   bombka = { ksztalt, rozmiar, tlo (kolor), rzeczy (pociągnięcia pędzla, brokat, naklejki) }
// =====================================================
const POLOWA_PLOTNA = 150;     // obrazek bombki sięga od -150 do 150

// Naklejki na bombkę, każda ma promień około 30
const RYSUJ_NAKLEJKE = {
  gwiazdka: () => rysujGwiazdke(0, 0, 32, '#ffd257'),
  serce: () => rysujSerce(0, 0, 27, '#ff4b78'),
  sniezynka: () => rysujSniezynke(30, '#ffffff', 5),
  choinka: () => {
    ramka(-5, 18, 10, 13, 2, '#7a4a2a');
    for (const [y, s] of [[20, 27], [4, 22], [-10, 16]]) wielokat([-s, y, s, y, 0, y - 25], '#2fae5b');
    kolo(-8, 12, 3.5, '#ff4b62');
    kolo(8, 0, 3.5, '#ffd257');
    kolo(-2, -12, 3, '#ffffff');
  },
  balwanek: () => {
    kolo(0, 13, 18, '#ffffff');
    kolo(0, -11, 13, '#ffffff');
    ramka(-9, -33, 18, 12, 2, '#2a2036');
    ramka(-14, -23, 28, 4, 2, '#2a2036');
    kolo(-5, -13, 2, '#2a2036');
    kolo(5, -13, 2, '#2a2036');
    wielokat([0, -10, 12, -7, 0, -5], '#ff8a2b');
    ramka(-12, -3, 24, 6, 3, '#e5263f');
    kolo(0, 10, 2, '#2a2036');
    kolo(0, 19, 2, '#2a2036');
  },
  kotek: () => {
    wielokat([-23, -4, -20, -29, -4, -16], '#f7a14b');
    wielokat([23, -4, 20, -29, 4, -16], '#f7a14b');
    elipsa(0, 4, 25, 21, '#f7a14b');
    elipsa(0, 12, 12, 8, '#fff0dc');
    kolo(-10, 0, 3.4, '#2a2036');
    kolo(10, 0, 3.4, '#2a2036');
    wielokat([-3.5, 7, 3.5, 7, 0, 11], '#e0506e');
    for (const s of [-1, 1]) {
      linia([s * 14, 9, s * 29, 6], '#2a2036', 1.6);
      linia([s * 14, 13, s * 28, 15], '#2a2036', 1.6);
    }
  },
  kwiatek: () => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      kolo(Math.cos(a) * 18, Math.sin(a) * 18, 11, '#ffb3d6');
    }
    kolo(0, 0, 11, '#ffc933');
  },
  ksiezyc: () => {
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0.9, Math.PI * 2 - 0.9);
    ctx.quadraticCurveTo(-14, 0, Math.cos(0.9) * 28, Math.sin(0.9) * 28);
    ctx.fillStyle = '#ffe9a3';
    ctx.fill();
  },
  zygzak: () => {
    const p = [];
    for (let i = -8; i <= 8; i++) p.push(i * 18, i % 2 ? -13 : 13);
    linia(p, '#ffffff', 9);
  },
  kropki: () => {
    for (let i = -5; i <= 5; i++) kolo(i * 27, 0, 9, '#ffffff');
  },
};
const czyPasek = (id) => id === 'zygzak' || id === 'kropki';

// Rysuje jedną rzecz na bombce. odPunktu = od którego punktu (przy malowaniu dorysowujemy tylko nowy kawałek)
function rysujRzecz(r, odPunktu = 0) {
  if (r.t === 'n') {
    ustawione(r.x, r.y, 1, r.o || 0, RYSUJ_NAKLEJKE[r.id]);
  } else if (r.t === 'p') {
    // gładka kreska: idziemy od środka do środka odcinków, a punkty tylko ją wyginają
    const p = r.p;
    const srodek = (i) => [(p[i - 2] + p[i]) / 2, (p[i - 1] + p[i + 1]) / 2];
    const od = Math.max(0, odPunktu - 2);
    ctx.beginPath();
    ctx.moveTo(...(od >= 2 ? srodek(od) : p));
    if (p.length === 2) ctx.lineTo(p[0], p[1]);
    for (let i = Math.max(2, odPunktu); i < p.length; i += 2) ctx.quadraticCurveTo(p[i - 2], p[i - 1], ...srodek(i));
    obrys(r.k, r.g);
  } else {
    // brokat: garść błyszczących kropek dookoła każdego punktu
    for (let i = odPunktu; i < r.p.length; i += 2) {
      const los = losowaZNasiona(1 + i * 7919);
      los();
      for (let j = 0; j < 12; j++) {
        const a = los() * Math.PI * 2;
        const d = Math.sqrt(los()) * 21;
        const kolor = los() < 0.35 ? '#ffffff' : mieszaj(r.k, los() < 0.5 ? '#ffffff' : '#1a1030', 0.28);
        kolo(r.p[i] + Math.cos(a) * d, r.p[i + 1] + Math.sin(a) * d, 0.9 + los() * 1.5, kolor);
      }
    }
  }
}

function nowaFarba() {
  return naPlotnie(POLOWA_PLOTNA * 2, POLOWA_PLOTNA * 2, 3, () => {});
}

function domalujNaFarbie(farba, rzecz, odPunktu) {
  rysujNaPlotnie(farba, farba.width / (POLOWA_PLOTNA * 2), () => {
    ctx.translate(POLOWA_PLOTNA, POLOWA_PLOTNA);
    rysujRzecz(rzecz, odPunktu);
  });
}

// zalewanie = { kolor (poprzedni), ile (od 0 do 1) } kiedy farba z wiaderka właśnie spływa
function rysujBombke(b, farba, zalewanie = null) {
  const k = KSZTALTY[b.ksztalt];
  const P = POLOWA_PLOTNA;
  if (k.serce) {
    kolo(0, 94, 15, '#d79a24');
    kolo(-4, 90, 5, '#ffe9a3');
  }
  ctx.save();
  ctx.clip(k.sciezka);
  const tlo = zalewanie ? zalewanie.kolor : b.tlo;
  ctx.fillStyle = tlo || 'rgba(190, 225, 250, 0.5)';
  ctx.fillRect(-P, -P, P * 2, P * 2);
  if (zalewanie) {
    // farba spływa z góry na dół falą
    const y = -P + zalewanie.ile * (P * 2 + 40);
    ctx.beginPath();
    ctx.moveTo(-P, -P);
    for (let x = -P; x <= P; x += 12) ctx.lineTo(x, y - 20 + Math.sin(x * 0.07) * 16 * (1 - zalewanie.ile) + Math.cos(x * 0.17) * 7);
    ctx.lineTo(P, -P);
    ctx.fillStyle = b.tlo;
    ctx.fill();
  }
  if (farba) ctx.drawImage(farba, -P, -P, P * 2, P * 2);
  // cień na brzegach: dzięki niemu bombka jest okrągła
  const c = ctx.createRadialGradient(-24, -30, 30, -4, -6, 138);
  c.addColorStop(0, 'rgba(20, 8, 45, 0)');
  c.addColorStop(0.55, 'rgba(20, 8, 45, 0.1)');
  c.addColorStop(1, 'rgba(20, 8, 45, 0.66)');
  ctx.globalAlpha = tlo || b.tlo ? 1 : 0.45;      // przezroczyste szkło jest jaśniejsze
  ctx.fillStyle = c;
  ctx.fillRect(-P, -P, P * 2, P * 2);
  ctx.globalAlpha = 1;
  // światło
  const s = ctx.createRadialGradient(-38, -42, 2, -38, -42, 78);
  s.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  s.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = s;
  ctx.fillRect(-P, -P, P * 2, P * 2);
  ctx.restore();
  elipsa(-40, -46, 17, 9, 'rgba(255, 255, 255, 0.75)', -0.7);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = b.tlo ? 'rgba(255, 255, 255, 0.18)' : 'rgba(225, 243, 255, 0.75)';
  ctx.stroke(k.sciezka);
}

// Złoty kapturek z uszkiem
function rysujKapturek(gora) {
  ctx.beginPath();
  ctx.arc(0, gora - 25, 10, 0, Math.PI * 2);
  obrys('#e0a92f', 5);
  ramka(-20, gora - 16, 40, 24, 5, '#d79a24');
  ramka(-20, gora - 16, 16, 24, 5, '#ffe08a');
  ramka(-23, gora + 3, 46, 7, 3, '#b87a12');
}

// Gotowa bombka jako mały obrazek (do wieszania na choince)
function obrazekBombki(b) {
  const W = POLOWA_PLOTNA * 2;
  return naPlotnie(W, W, 1.4, () => {
    const farba = naPlotnie(W, W, 1.4, () => {
      ctx.translate(POLOWA_PLOTNA, POLOWA_PLOTNA);
      for (const r of b.rzeczy) rysujRzecz(r);
    });
    ctx.translate(POLOWA_PLOTNA, POLOWA_PLOTNA);
    rysujBombke(b, farba);
    rysujKapturek(KSZTALTY[b.ksztalt].gora);
  });
}


// =====================================================
//   INNE OZDOBY (też około 200 na 200, wiszą na nitce)
// =====================================================
function rysujKokarde(kolor) {
  const c = ciemniej(kolor, 0.3);
  wielokat([-8, 4, -50, 92, -22, 84, -8, 98, 8, 10], c);
  wielokat([8, 4, 50, 92, 22, 84, 8, 98, -8, 10], c);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 40, -64, s * 100, -58, s * 92, 0);
    ctx.bezierCurveTo(s * 100, 52, s * 40, 50, 0, 0);
    ctx.fillStyle = kolor;
    ctx.fill();
    elipsa(s * 58, -2, 20, 13, c);
  }
  ramka(-17, -19, 34, 38, 11, mieszaj(kolor, '#ffffff', 0.25));
}

const RYSUJ_OZDOBE = {
  laska: () => {
    const laska = () => {
      ctx.beginPath();
      ctx.moveTo(26, 96);
      ctx.lineTo(26, -42);
      ctx.arc(-12, -42, 38, 0, Math.PI, true);
      ctx.lineTo(-50, -24);
    };
    laska();
    obrys('#c9b8c8', 34);
    laska();
    obrys('#ffffff', 28);
    laska();
    ctx.setLineDash([17, 21]);
    ctx.lineCap = 'butt';
    ctx.lineWidth = 28;
    ctx.strokeStyle = '#e5263f';
    ctx.stroke();
    ctx.setLineDash([]);
  },
  piernik: () => {
    const cialo = (kolor, g) => {
      linia([0, 5, 0, 38], kolor, 54 + g);
      linia([-58, 6, 58, 6], kolor, 34 + g);
      linia([-12, 40, -30, 84], kolor, 36 + g);
      linia([12, 40, 30, 84], kolor, 36 + g);
      kolo(0, -48, 38 + g / 2, kolor);
    };
    cialo('#8a4d20', 8);
    cialo('#c47a3a', 0);
    kolo(-14, -54, 5, '#2a2036');
    kolo(14, -54, 5, '#2a2036');
    ctx.beginPath();
    ctx.arc(0, -46, 17, 0.3, Math.PI - 0.3);
    obrys('#ffffff', 5);
    for (const [y, k] of [[2, '#ff4b62'], [24, '#4fdc7d'], [46, '#ffd257']]) kolo(0, y, 7, k);
    for (const s of [-1, 1]) {
      linia([s * 56, -6, s * 52, 18], '#ffffff', 5);
      linia([s * 18, 82, s * 40, 74], '#ffffff', 5);
    }
  },
  skarpeta: () => {
    ctx.beginPath();
    ctx.moveTo(-34, -60);
    ctx.lineTo(30, -60);
    ctx.lineTo(30, 22);
    ctx.quadraticCurveTo(80, 30, 82, 62);
    ctx.quadraticCurveTo(82, 90, 50, 90);
    ctx.lineTo(0, 90);
    ctx.quadraticCurveTo(-34, 88, -34, 50);
    ctx.closePath();
    ctx.fillStyle = '#e5263f';
    ctx.fill();
    ctx.save();
    ctx.clip();
    kolo(82, 72, 34, '#2fae5b');
    kolo(-34, 84, 32, '#2fae5b');
    ctx.restore();
    ramka(-46, -92, 88, 40, 16, '#ffffff');
    rysujGwiazdke(-2, -8, 20, '#ffd257');
  },
  cukierek: () => {
    for (const s of [-1, 1]) wielokat([s * 34, 0, s * 96, -42, s * 84, 0, s * 96, 42], '#ff9cc4');
    kolo(0, 0, 50, '#ff4b78');
    ctx.save();
    kolo(0, 0, 50);
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 60, (i * Math.PI) / 3, (i * Math.PI) / 3 + Math.PI / 6);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    ctx.restore();
    elipsa(-18, -24, 12, 6, 'rgba(255, 255, 255, 0.9)', -0.6);
    linia([0, -50, 0, -100], '#e0a92f', 4);
  },
  kokarda: () => ustawione(0, -20, 0.95, 0, () => rysujKokarde('#e5263f')),
  dzwoneczek: () => {
    kolo(0, 74, 18, '#a86a10');
    ctx.beginPath();
    ctx.moveTo(-78, 66);
    ctx.quadraticCurveTo(-52, 46, -50, -10);
    ctx.quadraticCurveTo(-46, -72, 0, -72);
    ctx.quadraticCurveTo(46, -72, 50, -10);
    ctx.quadraticCurveTo(52, 46, 78, 66);
    ctx.closePath();
    const g = ctx.createLinearGradient(-70, 0, 70, 0);
    g.addColorStop(0, '#c98a1c');
    g.addColorStop(0.35, '#fff0b0');
    g.addColorStop(1, '#b87a12');
    ctx.fillStyle = g;
    ctx.fill();
    linia([-62, 48, 62, 48], '#a86a10', 5);
    ustawione(0, -66, 0.42, 0, () => rysujKokarde('#e5263f'));
  },
  sniezynka: () => {
    rysujSniezynke(88, '#7fc4f2', 20);
    rysujSniezynke(88, '#ffffff', 11);
    kolo(0, 0, 14, '#d6f0ff');
  },
};

// To, co wisi: bombka { r: 'bombka', b } albo ozdoba { r: 'ozdoba', id }
const goraOzdoby = (co) => (co.r === 'bombka' ? KSZTALTY[co.b.ksztalt].gora - 34 : -118);
const skalaOzdoby = (co) => (co.r === 'bombka' ? 0.32 * co.b.rozmiar : 0.25);

const obrazki = new WeakMap();         // gotowe obrazki bombek

// Punkt (0, 0) to miejsce zawieszenia
function rysujWiszace(co) {
  const gora = goraOzdoby(co);
  ctx.translate(0, -gora);
  if (co.r === 'bombka') {
    if (!obrazki.has(co.b)) obrazki.set(co.b, obrazekBombki(co.b));
    ctx.drawImage(obrazki.get(co.b), -POLOWA_PLOTNA, -POLOWA_PLOTNA, POLOWA_PLOTNA * 2, POLOWA_PLOTNA * 2);
  } else {
    linia([0, gora, 0, -70], '#e0a92f', 4);
    RYSUJ_OZDOBE[co.id]();
  }
}


// =====================================================
//   CZUBEK CHOINKI (promień około 50, środek w punkcie (0, 0))
// =====================================================
function rysujGwiazdeCzubka(ciemny, kolor, jasny) {
  rysujGwiazdke(0, 0, 54, ciemny);
  rysujGwiazdke(0, 0, 47, kolor);
  // jaśniejsze połówki ramion: gwiazda wygląda na wypukłą
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const b = a - Math.PI / 5;
    wielokat([0, 0, Math.cos(a) * 47, Math.sin(a) * 47, Math.cos(b) * 22.5, Math.sin(b) * 22.5], jasny);
  }
}

const RYSUJ_CZUBEK = {
  gwiazda: () => rysujGwiazdeCzubka('#e09a12', '#ffd257', '#fff3b8'),
  rozowa: () => rysujGwiazdeCzubka('#c23d86', '#ff8fbf', '#ffe0ee'),
  sniezynka: () => {
    rysujSniezynke(52, '#5cb8f0', 13);
    rysujSniezynke(52, '#ffffff', 7);
    kolo(0, 0, 10, '#d6f0ff');
  },
  aniolek: () => {
    for (const s of [-1, 1]) {
      elipsa(s * 30, 2, 25, 13, '#ffffff', -s * 0.55);
      elipsa(s * 25, 15, 18, 9, '#dfe9ff', -s * 0.25);
    }
    wielokat([0, -14, 27, 50, -27, 50], '#ffe0ee');
    linia([-24, 48, 24, 48], '#ffd257', 5);
    kolo(0, -24, 17, '#ffd9b8');
    ctx.beginPath();
    ctx.arc(0, -27, 18, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fillStyle = '#f2b23c';
    ctx.fill();
    kolo(-6, -22, 2.2, '#2a2036');
    kolo(6, -22, 2.2, '#2a2036');
    ctx.beginPath();
    ctx.arc(0, -19, 5, 0.2, Math.PI - 0.2);
    obrys('#c23a58', 2);
    ctx.beginPath();
    ctx.ellipse(0, -50, 16, 5, 0, 0, Math.PI * 2);
    obrys('#ffd257', 4);
  },
  kokarda: () => ustawione(0, 4, 0.56, 0, () => rysujKokarde('#e5263f')),
};


// =====================================================
//   ŚWIATEŁKA I ŁAŃCUCHY
//   f(t) mówi, gdzie jest łańcuch: t = 0 to jeden koniec, t = 1 to drugi
// =====================================================
// Dzieli łańcuch na punkty w równych odstępach: [{ x, y, a }], a = w którą stronę idzie
function rowneOdstepy(f, odstep) {
  const punkty = [];
  let [px, py] = f(0);
  let droga = odstep / 2;
  for (let i = 1; i <= 120; i++) {
    const [x, y] = f(i / 120);
    droga += Math.hypot(x - px, y - py);
    if (droga >= odstep) {
      droga -= odstep;
      punkty.push({ x, y, a: Math.atan2(y - py, x - px) });
    }
    px = x;
    py = y;
  }
  return punkty;
}

const ODSTEPY = { puchaty: 5, kolka: 15, koraliki: 11 };

function rysujLancuch(id, f) {
  const l = LANCUCHY[id];
  const p = rowneOdstepy(f, ODSTEPY[l.rodzaj]);
  if (l.rodzaj === 'puchaty') {
    for (let warstwa = 0; warstwa < 2; warstwa++) {
      ctx.beginPath();
      p.forEach((q, i) => {
        for (let j = 0; j < 4; j++) {
          const a = i * 2.4 + j * 1.57 + warstwa * 0.8;
          const r = (warstwa ? 7.5 : 10) + ((i * 7 + j * 3) % 4);
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r);
        }
      });
      obrys(l.kolory[warstwa], warstwa ? 2 : 3);
    }
  } else if (l.rodzaj === 'kolka') {
    p.forEach((q, i) => {
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, 11, i % 2 ? 4.5 : 8, q.a, 0, Math.PI * 2);
      obrys(l.kolory[i % l.kolory.length], 4.5);
    });
  } else {
    p.forEach((q, i) => {
      const r = i % 4 === 0 ? 7.5 : 5.5;
      kolo(q.x, q.y, r, l.kolory[i % 4 === 0 ? 1 : 0]);
      kolo(q.x - r * 0.3, q.y - r * 0.35, r * 0.32, '#ffffff');
    });
  }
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

const mocLampki = (i, t) => 0.62 + 0.38 * Math.sin(t * 2.3 + i * 2.1);

function rysujSwiatelka(id, f, t) {
  const s = SWIATELKA[id];
  const kabel = [];
  for (let i = 0; i <= 30; i++) kabel.push(...f(i / 30));
  linia(kabel, '#0d3320', 3);
  rowneOdstepy(f, 29).forEach((q, i) => {
    const kolor = s.kolory[i % s.kolory.length];
    ramka(q.x - 3.5, q.y - 1, 7, 7, 2, '#0d3320');
    if (s.gwiazdki) {
      rysujGwiazdke(q.x, q.y + 12, 11, mieszaj(kolor, '#ffffff', mocLampki(i, t) * 0.5));
    } else {
      elipsa(q.x, q.y + 12, 6, 8.5, mieszaj(ciemniej(kolor, 0.25), kolor, mocLampki(i, t)));
      elipsa(q.x, q.y + 12, 2.6, 4.4, mieszaj(kolor, '#ffffff', 0.75));
    }
  });
}

// Samo światło lampek (dodajemy je na końcu, na wierzchu ciemności)
function rysujBlaskSwiatelek(id, f, t, noc) {
  const s = SWIATELKA[id];
  rowneOdstepy(f, 29).forEach((q, i) => {
    rysujPoswiate(q.x, q.y + 12, 26 + noc * 22, s.kolory[i % s.kolory.length], mocLampki(i, t) * (0.45 + noc * 0.5));
  });
}


// =====================================================
//   CHOINKA
//   Czubek jest w punkcie (0, 0), najniższe gałązki na wysokości 560.
// =====================================================
const WYS_CHOINKI = 560;
const CALA_WYS = 655;                 // razem z pniem i koszykiem
const polowaChoinki = (y) => 5 + 225 * Math.pow(Math.max(0, Math.min(1, y / WYS_CHOINKI)), 0.92);

function rysujChoinke() {
  const los = losowaZNasiona(2024);
  // pień i wiklinowy koszyk
  ramka(-19, 520, 38, 90, 4, '#5a3522');
  wielokat([-78, 586, 78, 586, 62, 652, -62, 652], '#b0713a');
  for (let i = 0; i < 5; i++) {
    for (let x = -66 + (i % 2) * 11; x < 50; x += 22) ramka(x, 594 + i * 11, 18, 8, 4, i % 2 ? '#c98a4c' : '#d59a5c');
  }
  ramka(-84, 578, 168, 14, 7, '#8c5527');

  // gałązki: od dołu do góry, każda wyższa przykrywa trochę niższą
  for (let y = WYS_CHOINKI; y >= 4; y -= 11) {
    const pietro = ((y + 10) % 82) / 82;         // 0 = góra piętra (w cieniu), 1 = jego brzeg (jasny)
    const pol = polowaChoinki(y) * (0.82 + 0.16 * pietro);
    const ile = Math.max(1, Math.round(pol / 8));
    for (let i = 0; i <= ile; i++) {
      const bok = ((i / ile) * 2 - 1) * Math.min(1, 0.45 + y / 120);   // -1 = lewy brzeg, 1 = prawy
      const x = bok * pol + (los() - 0.5) * 12;
      rysujGalazke(x, y + (los() - 0.5) * 10 + Math.abs(bok) * 8 * pietro, Math.PI / 2 - bok * 1.05 + (los() - 0.5) * 0.35, 30 + los() * 14, pietro * 0.75 + los() * 0.3 - Math.max(0, bok) * 0.18);
    }
  }
  rysujGalazke(0, 26, -Math.PI / 2, 36, 0.8);     // sam czubek
}

function rysujGalazke(x, y, kat, dlugosc, jasnosc) {
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const px = x + Math.cos(kat) * dlugosc * t;
    const py = y + Math.sin(kat) * dlugosc * t;
    const igla = 12 * (1 - t * 0.45);
    for (const s of [-1, 1]) {
      const a = kat + s * (0.85 - t * 0.35);
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * igla, py + Math.sin(a) * igla);
    }
  }
  obrys(mieszaj('#0b3526', '#3f9a58', Math.max(0, Math.min(1, jasnosc))), 3);
}


// =====================================================
//   POKÓJ
// =====================================================
// Część pokoju, która się nie rusza
function rysujPokoj(L) {
  const szer = L.x1 - L.x0;
  ctx.translate(-L.x0, -L.y0);
  const g = ctx.createLinearGradient(0, L.y0, 0, L.podloga);
  g.addColorStop(0, '#2a1a3c');
  g.addColorStop(1, '#4a2a50');
  ctx.fillStyle = g;
  ctx.fillRect(L.x0, L.y0, szer, L.y1 - L.y0);
  // tapeta w gwiazdki
  for (let i = 0, y = L.y0 + 30; y < L.podloga - 40; y += 62, i++) {
    for (let x = L.x0 + (i % 2) * 48; x < L.x1; x += 96) rysujGwiazdke(x, y, 6, '#57365f', 0.2);
  }
  // podłoga z desek
  ctx.fillStyle = '#4b2c2c';
  ctx.fillRect(L.x0, L.podloga, szer, L.y1 - L.podloga);
  ctx.fillStyle = '#3c2224';
  for (let i = 0, y = L.podloga; y < L.y1; y += 34, i++) {
    ctx.fillRect(L.x0, y, szer, 3);
    for (let x = L.x0 + ((i * 130) % 310); x < L.x1; x += 310) ctx.fillRect(x, y, 3, 34);
  }
  // listwa
  ctx.fillStyle = '#6b4268';
  ctx.fillRect(L.x0, L.podloga - 20, szer, 20);
  ctx.fillStyle = '#865780';
  ctx.fillRect(L.x0, L.podloga - 20, szer, 4);
  // dywan
  const dy = L.dy + CALA_WYS * L.ds - 14;
  elipsa(L.cx, dy, 285 * L.ds, 40 * L.ds, '#8f2746');
  elipsa(L.cx, dy, 262 * L.ds, 34 * L.ds, '#f0dcc0');
  elipsa(L.cx, dy, 250 * L.ds, 31 * L.ds, '#a83254');
}

function rysujOkno(o, t) {
  ustawione(o.x, o.y, o.s, 0, () => {
    ramka(-92, -112, 184, 224, 10, '#e9dcc8');
    ctx.save();
    ramka(-80, -100, 160, 200, 5, '#1c2a5c');
    ctx.clip();
    kolo(40, -58, 22, '#fff3cf');
    kolo(31, -64, 20, '#1c2a5c');
    elipsa(-50, 108, 90, 46, '#8fa6d8');
    elipsa(60, 112, 100, 40, '#b9caee');
    wielokat([-58, 78, -18, 78, -38, 18], '#20406a');
    wielokat([-8, 88, 24, 88, 8, 42], '#20406a');
    for (let i = 0; i < 26; i++) {
      const y = ((i * 47 + t * (16 + (i % 4) * 7)) % 215) - 107;
      kolo(((i * 61) % 165) - 82 + Math.sin(t + i) * 7, y, 1.6 + (i % 3) * 0.9, '#ffffff');
    }
    ctx.restore();
    ramka(-4, -100, 8, 200, 0, '#e9dcc8');
    ramka(-80, -4, 160, 8, 0, '#e9dcc8');
    ramka(-104, 106, 208, 17, 6, '#fff4e2');
  });
}

function rysujKominek(k, t) {
  ustawione(k.x, k.y, k.s, 0, () => {
    ramka(-128, -232, 256, 232, 8, '#8c4a44');
    for (let i = 0; i < 9; i++) {
      for (let x = -122 + (i % 2) * 22; x < 110; x += 46) ramka(x, -220 + i * 24, Math.min(42, 122 - x), 19, 3, i % 3 ? '#a35a50' : '#97524a');
    }
    ctx.beginPath();
    ctx.moveTo(-76, 0);
    ctx.lineTo(-76, -92);
    ctx.quadraticCurveTo(0, -172, 76, -92);
    ctx.lineTo(76, 0);
    ctx.fillStyle = '#1d0f16';
    ctx.fill();
    // ogień
    for (const [x, w, h, kolor] of [[-28, 24, 72, '#f0541e'], [26, 26, 80, '#f0541e'], [0, 30, 104, '#ff8a2b'], [-12, 17, 56, '#ffd257'], [14, 15, 48, '#ffd257']]) {
      const c = Math.sin(t * 7 + x) * 7;
      ctx.beginPath();
      ctx.moveTo(x - w, -12);
      ctx.quadraticCurveTo(x - w, -h * 0.5, x + c, -h - c);
      ctx.quadraticCurveTo(x + w, -h * 0.5, x + w, -12);
      ctx.fillStyle = kolor;
      ctx.fill();
    }
    linia([-46, -6, 42, -16], '#5a3522', 17);
    linia([46, -6, -42, -16], '#6e432b', 17);
    ramka(-148, -254, 296, 28, 7, '#6e432b');
    ramka(-148, -254, 296, 8, 4, '#8d5a3b');
    // świeczki i skarpety
    for (const x of [-96, 96]) {
      ramka(x - 8, -296, 16, 42, 3, '#fff4e2');
      elipsa(x, -305 + Math.sin(t * 9 + x), 5, 10, '#ffd257');
    }
    ustawione(-102, -186, 0.36, -0.06, RYSUJ_OZDOBE.skarpeta);
    ustawione(96, -186, 0.36, 0.06, RYSUJ_OZDOBE.skarpeta);
  });
}

// Pracownia bombek: ciemna ściana, lampa i półki ze słoikami farb
function rysujPracownie(L) {
  const szer = L.x1 - L.x0;
  ctx.translate(-L.x0, -L.y0);
  const g = ctx.createRadialGradient(L.bx, L.by, 40, L.bx, L.by, 620);
  g.addColorStop(0, '#7a4a72');
  g.addColorStop(0.5, '#4a2c56');
  g.addColorStop(1, '#2b1b3d');
  ctx.fillStyle = g;
  ctx.fillRect(L.x0, L.y0, szer, L.y1 - L.y0);
  for (const strona of [-1, 1]) {
    for (let p = 0; p < 2; p++) {
      const y = L.by - 40 + p * 210;
      const x0 = L.bx + strona * 340 * (L.bs / 2.4);
      const dl = Math.abs((strona < 0 ? L.x0 : L.x1) - x0);
      if (dl < 180) continue;                    // na wąskim ekranie nie ma miejsca na półki
      for (let i = 0; i < Math.floor(dl / 62); i++) {
        const x = x0 + strona * (34 + i * 62);
        if (x < 130 || x > L.w - 150) continue;   // tu są przyciski i Helenka
        const kolor = KOLORY[(i * 3 + p * 2 + (strona > 0 ? 1 : 0)) % 9];
        ramka(x - 20, y - 50, 40, 50, 8, mieszaj(kolor, '#2b1b3d', 0.55));
        ramka(x - 17, y - 58, 34, 12, 4, '#5d4468');
      }
      ramka(strona < 0 ? L.x0 - 10 : x0, y, dl + 10, 13, 4, '#5a3a4a');
    }
  }
}


// =====================================================
//   HELENKA
// =====================================================
function rysujHelenke(x, y, s, mowi, mruga) {
  ustawione(x, y, s, 0, () => {
    kolo(0, 0, 50, '#3f8f6a');
    ctx.save();
    kolo(0, 0, 50);
    ctx.clip();
    // włosy z tyłu i sweter
    ramka(-33, -20, 66, 80, 22, '#6b3f26');
    ramka(-28, 32, 56, 40, 12, '#e5263f');
    linia([-24, 42, -12, 47, 0, 42, 12, 47, 24, 42], '#ffffff', 3);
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
    // czapka Mikołaja wystaje trochę z kółka
    ctx.beginPath();
    ctx.moveTo(-32, -18);
    ctx.quadraticCurveTo(-22, -62, 12, -60);
    ctx.quadraticCurveTo(42, -56, 46, -26);
    ctx.quadraticCurveTo(38, -40, 28, -38);
    ctx.lineTo(32, -18);
    ctx.closePath();
    ctx.fillStyle = '#e5263f';
    ctx.fill();
    ramka(-37, -27, 74, 16, 8, '#ffffff');
    kolo(46, -22, 9, '#ffffff');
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
//   PRZYCISKI I PÓŁKA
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
  // pusta choinka: ubieranie od nowa
  odNowa: () => {
    ramka(-3, 12, 6, 9, 1, '#7a4a2a');
    for (const [y, s] of [[14, 18], [3, 15], [-6, 11]]) wielokat([-s, y, s, y, 0, y - 16], '#2fae5b');
    kolo(14, 14, 10, '#e5263f');
    linia([9, 14, 19, 14], '#ffffff', 4);
  },
  plus: (c) => {
    linia([-15, 0, 15, 0], c, 9);
    linia([0, -15, 0, 15], c, 9);
  },
};

function rysujPrzyciskOkragly(b, wcisniety) {
  kolo(b.x, b.y + 5, b.r, '#140b1e');
  ustawione(b.x, b.y + (wcisniety ? 3 : 0), b.r / 34, 0, () => {
    kolo(0, 0, 34, b.wybrany ? KOLOR.zolty : b.ciemny ? '#5d4468' : KOLOR.kremowy);
    if (b.ciemny && b.wybrany) kolo(0, 0, 29, '#5d4468');
    if (b.rysuj) b.rysuj();
    else IKONY[b.ikona](KOLOR.atrament);
  });
}

function rysujDuzyPrzycisk(b, wcisniety) {
  const kolor = b.kolor || KOLOR.zielony;
  const y = b.y + (wcisniety ? 4 : 0);
  ramka(b.x - b.w / 2, b.y - b.h / 2 + 7, b.w, b.h, 26, ciemniej(kolor, 0.55));
  ramka(b.x - b.w / 2, y - b.h / 2, b.w, b.h, 26, kolor);
  napis(b.tekst, b.x, y + 2, 32, '#1c1128', 'center', CZCIONKA, b.w - 24);
}

// Drewniana półka na dole ekranu
function rysujPolke(L) {
  ctx.fillStyle = KOLOR.polka;
  ctx.fillRect(L.x0, L.polka, L.x1 - L.x0, L.y1 - L.polka);
  ctx.fillStyle = KOLOR.polkaJasna;
  ctx.fillRect(L.x0, L.polka, L.x1 - L.x0, 9);
  ctx.fillStyle = KOLOR.polkaCiemna;
  ctx.fillRect(L.x0, L.polka + 9, L.x1 - L.x0, 5);
}

function rysujPrzegrodke(m, wybrana) {
  ramka(m.x - m.r, m.y - m.r, m.r * 2, m.r * 2, 18, KOLOR.slot);
  if (wybrana) obrys(KOLOR.zolty, 5);
}

function rysujKosz(x, y, otwarty) {
  ustawione(x, y, otwarty ? 1.2 : 1, 0, () => {
    kolo(0, 0, 46, otwarty ? '#ff5d73' : '#5d4468');
    wielokat([-21, -10, 21, -10, 16, 27, -16, 27], '#ffffff');
    for (const i of [-8, 0, 8]) linia([i, -2, i * 0.8, 19], '#5d4468', 3);
    ustawione(0, -16, 1, otwarty ? -0.35 : 0, () => {
      ramka(-25, -4, 50, 7, 3, '#ffffff');
      ramka(-8, -11, 16, 8, 3, '#ffffff');
    });
  });
}

// Narzędzia z pracowni (mieszczą się w kółku o promieniu 34)
const RYSUJ_NARZEDZIE = {
  wiadro: (kolor) => {
    ustawione(2, 0, 1, -0.45, () => {
      wielokat([-15, -11, 15, -11, 11, 18, -11, 18], '#8e99b0');
      elipsa(0, -11, 15, 5, kolor);
    });
    ctx.beginPath();
    ctx.moveTo(-17, -6);
    ctx.quadraticCurveTo(-28, 8, -21, 19);
    ctx.quadraticCurveTo(-13, 10, -11, -4);
    ctx.fillStyle = kolor;
    ctx.fill();
  },
  pedzel: (kolor) => {
    ustawione(0, 0, 1, 0.7, () => {
      ramka(-4, -27, 8, 30, 4, '#b0713a');
      ramka(-9, 0, 18, 9, 2, '#8e99b0');
      ctx.beginPath();
      ctx.moveTo(-9, 9);
      ctx.quadraticCurveTo(-11, 20, 0, 28);
      ctx.quadraticCurveTo(11, 20, 9, 9);
      ctx.fillStyle = kolor;
      ctx.fill();
    });
  },
  cienki: (kolor) => {
    ustawione(0, 0, 1, 0.7, () => {
      ramka(-2.5, -28, 5, 34, 2, '#2f7de0');
      ramka(-3.5, 4, 7, 7, 1, '#8e99b0');
      wielokat([-3.5, 11, 3.5, 11, 0, 27], kolor);
    });
  },
  brokat: (kolor) => {
    ustawione(6, -6, 1, 2.5, () => {
      ramka(-10, -14, 20, 26, 5, kolor);
      ramka(-11, -20, 22, 8, 3, '#e0a92f');
    });
    for (const [x, y, r] of [[-15, 8, 5], [-6, 18, 6], [-20, 20, 4]]) rysujGwiazdke(x, y, r, kolor);
  },
  naklejki: () => {
    ramka(-20, -20, 40, 40, 8, '#ff8fbf');
    rysujGwiazdke(0, 1, 15, '#fff3b8');
  },
};
