'use strict';
// =====================================================
//   KOSMODROM – RYSOWANIE
//   Pomysł: Franek
// =====================================================
//
//  Rakieta rysowana jest od dołu do góry. Punkt (0, 0) to środek dołu rakiety,
//  a „s” mówi, ile pikseli ma jeden metr.

// ---------- Pomocnicze ----------
function walec(ctx, x, y, w, h, jasny, ciemny) {
  // prostokąt pocieniowany jak walec (z boków ciemniej)
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, ciemny);
  g.addColorStop(0.35, jasny);
  g.addColorStop(0.6, jasny);
  g.addColorStop(1, ciemny);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function zaokraglonyProstokat(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Jak szeroko rysować część: rozdzielacz i stateczniki dopasowują się do sąsiadów
function srednicaCzesci(lista, i) {
  const id = lista[i];
  if (id !== 'rozdzielacz' && id !== 'statecznik') return CZESCI[id].srednica;
  const sasiedzi = [lista[i - 1], lista[i + 1]].filter((x) => x && x !== 'rozdzielacz' && x !== 'statecznik');
  if (sasiedzi.length === 0) return KAPSULA.srednica;
  if (id === 'statecznik') return CZESCI[sasiedzi[0]].srednica;
  return Math.max(...sasiedzi.map((x) => CZESCI[x].srednica));
}


// =====================================================
//   CZĘŚCI
// =====================================================
function rysujZbiornik(ctx, id, w, h) {
  const x = -w / 2, y = -h;
  if (id === 'zbiornik-duzy') {
    walec(ctx, x, y, w, h, '#f2953f', '#a8501a');
    ctx.fillStyle = 'rgba(80, 30, 5, 0.35)';
    for (let i = 1; i < 6; i++) ctx.fillRect(x, y + (h * i) / 6, w, Math.max(1, h * 0.015));
    walec(ctx, x, y, w, h * 0.06, '#d8dde6', '#7d8594');
    walec(ctx, x, -h * 0.06, w, h * 0.06, '#d8dde6', '#7d8594');
  } else {
    walec(ctx, x, y, w, h, '#ffffff', '#a9b0bf');
    if (id === 'zbiornik-maly') {
      walec(ctx, x, y + h * 0.4, w, h * 0.2, '#ff8c42', '#b54d12');
    } else {
      // szachownica u góry i u dołu
      const kratka = w / 4;
      for (const yy of [y + h * 0.06, -h * 0.06 - kratka]) {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(20, 20, 30, 0.85)' : 'rgba(255, 255, 255, 0)';
          ctx.fillRect(x + i * kratka, yy, kratka, kratka);
        }
      }
      ctx.fillStyle = '#c0283a';
      ctx.fillRect(x, y + h * 0.48, w, h * 0.04);
    }
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.strokeRect(x, y, w, h);
}

function dysza(ctx, xs, gora, dol, wGora, wDol, jasny, ciemny) {
  const g = ctx.createLinearGradient(xs - wDol / 2, 0, xs + wDol / 2, 0);
  g.addColorStop(0, ciemny);
  g.addColorStop(0.4, jasny);
  g.addColorStop(1, ciemny);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(xs - wGora / 2, gora);
  ctx.lineTo(xs + wGora / 2, gora);
  ctx.quadraticCurveTo(xs + wGora / 2 + (wDol - wGora) * 0.1, (gora + dol) / 2, xs + wDol / 2, dol);
  ctx.lineTo(xs - wDol / 2, dol);
  ctx.quadraticCurveTo(xs - wGora / 2 - (wDol - wGora) * 0.1, (gora + dol) / 2, xs - wGora / 2, gora);
  ctx.closePath();
  ctx.fill();
}

function rysujSilnik(ctx, id, w, h) {
  const gora = -h;
  // mocowanie
  walec(ctx, -w * 0.4, gora, w * 0.8, h * 0.28, '#5d6474', '#262a35');
  if (id === 'silnik-iskra') {
    dysza(ctx, 0, gora + h * 0.28, 0, w * 0.4, w * 0.85, '#b8bfcc', '#4d5361');
  } else if (id === 'silnik-grom') {
    dysza(ctx, 0, gora + h * 0.28, 0, w * 0.45, w * 0.95, '#8d94a3', '#30343f');
    ctx.fillStyle = '#d62839';
    ctx.fillRect(-w * 0.3, gora + h * 0.34, w * 0.6, h * 0.07);
  } else if (id === 'silnik-gwiazda') {
    dysza(ctx, 0, gora + h * 0.28, 0, w * 0.3, w * 1.05, '#e3ecf7', '#6b85a8');
    ctx.fillStyle = 'rgba(90, 216, 255, 0.5)';
    ctx.fillRect(-w * 0.15, gora + h * 0.3, w * 0.3, h * 0.05);
  } else if (id === 'silnik-tytan') {
    for (const xs of [-w * 0.3, 0, w * 0.3]) dysza(ctx, xs, gora + h * 0.28, 0, w * 0.18, w * 0.36, '#9aa1ae', '#353a45');
  }
}

function rysujStatecznik(ctx, w, h) {
  walec(ctx, -w / 2, -h, w, h, '#ffffff', '#a9b0bf');
  ctx.fillStyle = '#d62839';
  const wysPletwy = h * 0.95;
  for (const strona of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(strona * w / 2, -wysPletwy);
    ctx.lineTo(strona * (w / 2 + w * 0.55), -h * 0.12);
    ctx.lineTo(strona * (w / 2 + w * 0.55), 0);
    ctx.lineTo(strona * w / 2, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#9c1726';
  ctx.fillRect(-w * 0.06, -wysPletwy, w * 0.12, wysPletwy);
}

function rysujRozdzielacz(ctx, w, h) {
  ctx.save();
  ctx.fillStyle = '#2b2f3a';
  ctx.fillRect(-w / 2, -h, w * 1, h);
  ctx.beginPath();
  ctx.rect(-w / 2, -h, w, h);
  ctx.clip();
  ctx.fillStyle = '#ffd23f';
  const pas = Math.max(2, h * 0.8);
  for (let x = -w / 2 - h; x < w / 2 + h; x += pas * 2) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + pas, 0);
    ctx.lineTo(x + pas + h, -h);
    ctx.lineTo(x + h, -h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function rysujKapsule(ctx, w, h, dodatki, spadochron) {
  // tarcza na dole
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(-w / 2, -h * 0.08, w, h * 0.08);
  // stożek
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, '#9aa3b5');
  g.addColorStop(0.4, '#ffffff');
  g.addColorStop(1, '#8f98ab');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h * 0.08);
  ctx.lineTo(-w * 0.2, -h * 0.92);
  ctx.quadraticCurveTo(0, -h * 1.02, w * 0.2, -h * 0.92);
  ctx.lineTo(w / 2, -h * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.stroke();
  // okienko z astronautą
  const ro = w * 0.17;
  const yo = -h * 0.45;
  ctx.fillStyle = '#1b2a4a';
  ctx.beginPath();
  ctx.arc(0, yo, ro, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffcf9e';
  ctx.beginPath();
  ctx.arc(0, yo + ro * 0.15, ro * 0.55, 0, Math.PI * 2);
  ctx.fill();
  if (ro > 3) {
    ctx.fillStyle = '#1b1a24';
    ctx.beginPath();
    ctx.arc(-ro * 0.2, yo + ro * 0.05, ro * 0.08, 0, Math.PI * 2);
    ctx.arc(ro * 0.2, yo + ro * 0.05, ro * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b1a24';
    ctx.lineWidth = Math.max(0.8, ro * 0.07);
    ctx.beginPath();
    ctx.arc(0, yo + ro * 0.2, ro * 0.22, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9d1de';
  ctx.lineWidth = Math.max(1, ro * 0.25);
  ctx.beginPath();
  ctx.arc(0, yo, ro, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.arc(-ro * 0.35, yo - ro * 0.35, ro * 0.25, 0, Math.PI * 2);
  ctx.fill();
  // czerwony pasek
  ctx.fillStyle = '#d62839';
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, -h * 0.18);
  ctx.lineTo(w * 0.44, -h * 0.18);
  ctx.lineTo(w * 0.42, -h * 0.24);
  ctx.lineTo(-w * 0.42, -h * 0.24);
  ctx.closePath();
  ctx.fill();
  // złożony spadochron na czubku
  if (dodatki.spadochron && spadochron !== 'otwarty') {
    ctx.fillStyle = '#ff5a5f';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.95, w * 0.2, h * 0.1, 0, Math.PI, 0);
    ctx.fill();
  }
}

function rysujOtwartySpadochron(ctx, w, gora, s) {
  const r = 5 * s;
  const yk = gora - 9 * s;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = Math.max(1, s * 0.06);
  ctx.beginPath();
  for (const x of [-r, -r / 2, 0, r / 2, r]) {
    ctx.moveTo(0, gora);
    ctx.lineTo(x, yk);
  }
  ctx.stroke();
  const kolory = ['#ff5a5f', '#ffffff', '#ff5a5f', '#ffffff', '#ff5a5f', '#ffffff'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = kolory[i];
    ctx.beginPath();
    ctx.moveTo(0, yk);
    ctx.arc(0, yk, r, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
    ctx.closePath();
    ctx.fill();
  }
}

function rysujNogi(ctx, w, s) {
  ctx.strokeStyle = '#9aa1ae';
  ctx.lineWidth = Math.max(1.5, s * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const strona of [-1, 1]) {
    ctx.moveTo(strona * w * 0.4, -1.6 * s);
    ctx.lineTo(strona * (w * 0.5 + 1.1 * s), 0.3 * s);
  }
  ctx.stroke();
  ctx.fillStyle = '#6d7482';
  for (const strona of [-1, 1]) ctx.fillRect(strona * (w * 0.5 + 1.1 * s) - 0.4 * s, 0.2 * s, 0.8 * s, 0.25 * s);
  ctx.lineCap = 'butt';
}

function rysujPlomien(ctx, w, s, moc, proznia, czas) {
  const migotanie = 0.85 + 0.15 * Math.sin(czas * 40) + Math.random() * 0.1;
  const dlugosc = w * (1.6 + 3.2 * moc) * migotanie * (proznia ? 1.5 : 1);
  const szerokosc = w * (proznia ? 1.2 + moc * 0.8 : 0.75);
  const g = ctx.createLinearGradient(0, 0, 0, dlugosc);
  g.addColorStop(0, 'rgba(255, 255, 240, 0.95)');
  g.addColorStop(0.25, 'rgba(255, 220, 90, 0.9)');
  g.addColorStop(0.6, 'rgba(255, 120, 40, 0.6)');
  g.addColorStop(1, 'rgba(255, 60, 20, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-w * 0.35, 0);
  ctx.quadraticCurveTo(-szerokosc / 2, dlugosc * 0.4, 0, dlugosc);
  ctx.quadraticCurveTo(szerokosc / 2, dlugosc * 0.4, w * 0.35, 0);
  ctx.closePath();
  ctx.fill();
  void s;
}

// Rysuje całą rakietę. lista = części od góry do dołu (bez kapsuły).
// Zwraca, gdzie leży każda część (do klikania w warsztacie): [{ i, gora, dol }] w pikselach (y w górę ujemne)
function rysujRakiete(ctx, lista, dodatki, s, opcje = {}) {
  const miejsca = [];
  let y = 0;
  // płomień pod spodem
  const srednicaDolu = lista.length ? srednicaCzesci(lista, lista.length - 1) : KAPSULA.srednica;
  if (opcje.plomien > 0) rysujPlomien(ctx, srednicaDolu * s, s, opcje.plomien, opcje.proznia, opcje.czas || 0);
  if (dodatki.nogi) rysujNogi(ctx, srednicaDolu * s, s);
  for (let i = lista.length - 1; i >= 0; i--) {
    const id = lista[i];
    const c = CZESCI[id];
    const w = srednicaCzesci(lista, i) * s;
    const h = c.wysokosc * s;
    ctx.save();
    ctx.translate(0, y);
    if (c.rodzaj === 'zbiornik') rysujZbiornik(ctx, id, w, h);
    else if (c.rodzaj === 'silnik') rysujSilnik(ctx, id, w, h);
    else if (id === 'statecznik') rysujStatecznik(ctx, w, h);
    else if (id === 'rozdzielacz') rysujRozdzielacz(ctx, w, h);
    if (opcje.zaznaczona === i) {
      ctx.fillStyle = 'rgba(255, 90, 95, 0.45)';
      ctx.fillRect(-w / 2 - (id === 'statecznik' ? w * 0.55 : 0), -h, w + (id === 'statecznik' ? w * 1.1 : 0), h);
    }
    ctx.restore();
    miejsca.push({ i, dol: y, gora: y - h, szer: w });
    y -= h;
  }
  ctx.save();
  ctx.translate(0, y);
  rysujKapsule(ctx, KAPSULA.srednica * s, KAPSULA.wysokosc * s, dodatki, opcje.spadochron);
  if (opcje.spadochron === 'otwarty') rysujOtwartySpadochron(ctx, KAPSULA.srednica * s, -KAPSULA.wysokosc * s, s);
  ctx.restore();
  miejsca.push({ i: -1, dol: y, gora: y - KAPSULA.wysokosc * s, szer: KAPSULA.srednica * s });
  return miejsca;
}

// Mała ikonka części do warsztatu
function rysujIkoneCzesci(canvas, id) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  let h, d;
  if (DODATKI[id]) {
    ctx.font = `${Math.floor(H * 0.6)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(DODATKI[id].ikona, W / 2, H / 2);
    return;
  }
  const c = CZESCI[id];
  h = c.wysokosc;
  d = c.srednica * (id === 'statecznik' ? 2.1 : 1);
  const s = Math.min((H * 0.85) / h, (W * 0.85) / d);
  ctx.save();
  ctx.translate(W / 2, H / 2 + (h * s) / 2);
  if (c.rodzaj === 'zbiornik') rysujZbiornik(ctx, id, c.srednica * s, h * s);
  else if (c.rodzaj === 'silnik') rysujSilnik(ctx, id, c.srednica * s, h * s);
  else if (id === 'statecznik') rysujStatecznik(ctx, c.srednica * s, h * s);
  else rysujRozdzielacz(ctx, c.srednica * s * 0.9, h * s);
  ctx.restore();
}


// =====================================================
//   ŚWIAT: kamera, niebo, Ziemia, Księżyc, chmury
// =====================================================
// kamera = { x, y, kat, s, W, H, cy }  (x, y – na co patrzy; kat – obrót; s – piksele na metr)
function naEkran(kam, wx, wy) {
  const dx = wx - kam.x, dy = wy - kam.y;
  const c = Math.cos(kam.kat), sn = Math.sin(kam.kat);
  const rx = dx * c - dy * sn;
  const ry = dx * sn + dy * c;
  return [kam.W / 2 + rx * kam.s, kam.cy - ry * kam.s];
}

// Ustawia rysowanie w miejscu (wx, wy), z „górą” skierowaną pod kątem kat (świat) i skalą s px/m
function ustawLokalnie(ctx, kam, wx, wy, kat) {
  const [sx, sy] = naEkran(kam, wx, wy);
  ctx.translate(sx, sy);
  ctx.rotate(kat - kam.kat);
}

function mieszaj(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

// Niebo: kolory = [u góry, przy ziemi]; grubosc – wysokość powietrza (m). Wyżej robi się czarno.
function rysujNiebo(ctx, W, H, wys, kolory = ['#3a8ee6', '#a8ddff'], grubosc = 50000) {
  const t = Math.min(1, Math.max(0, wys / (0.9 * grubosc)));
  const t2 = Math.min(1, t * 1.6);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mieszaj(kolory[0], '#02030a', t2));
  g.addColorStop(1, mieszaj(kolory[1], '#05061a', t));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Czy koło (planeta) w ogóle jest na ekranie
function koloNaEkranie(kam, cx, cy, R) {
  const [sx, sy] = naEkran(kam, cx, cy);
  const r = R * kam.s;
  return sx > -r && sx < kam.W + r && sy > -r && sy < kam.H + r;
}

// Gwiazdy na stałe (los jest zawsze ten sam)
const GWIAZDY = (() => {
  let z = 12345;
  const los = () => ((z = (z * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 260 }, () => ({ x: los(), y: los(), r: 0.4 + los() * 1.4, b: 0.4 + los() * 0.6 }));
})();

function rysujGwiazdy(ctx, W, H, wys, katKamery, czas) {
  const jasnosc = Math.min(1, Math.max(0, (wys - 15000) / 30000));
  if (jasnosc <= 0) return;
  const R = Math.hypot(W, H) / 2;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-katKamery * 0.3);
  for (const g of GWIAZDY) {
    const x = (g.x - 0.5) * 2 * R, y = (g.y - 0.5) * 2 * R;
    ctx.globalAlpha = jasnosc * g.b * (0.8 + 0.2 * Math.sin(czas * 2 + g.x * 50));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, g.r, g.r);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Rysuje kawałek okręgu planety: pas od kąta a0 do a1 (kąty od „góry”, zgodnie z zegarem), grubości glebokosc
function sciezkaPasa(ctx, kam, cx, cy, R, a0, a1, glebokosc, punkty = 140) {
  ctx.beginPath();
  for (let i = 0; i <= punkty; i++) {
    const a = a0 + ((a1 - a0) * i) / punkty;
    const [sx, sy] = naEkran(kam, cx + R * Math.sin(a), cy + R * Math.cos(a));
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  const Rw = Math.max(0, R - glebokosc);
  for (let i = punkty; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / punkty;
    const [sx, sy] = naEkran(kam, cx + Rw * Math.sin(a), cy + Rw * Math.cos(a));
    ctx.lineTo(sx, sy);
  }
  ctx.closePath();
}

// Jaki kawałek okręgu jest widoczny na ekranie
function widocznyLuk(kam, cx, cy, R) {
  const srodek = Math.atan2(kam.x - cx, kam.y - cy);
  const przekatna = Math.hypot(kam.W, kam.H) / kam.s;
  const polowa = Math.min(Math.PI, (1.5 * przekatna) / R + 0.01);
  return { srodek, polowa, glebokosc: Math.min(R, przekatna * 2) };
}

// Lądy na Ziemi: [od kąta, do kąta] (wyrzutnia stoi na kącie 0)
const LADY = [[-0.35, 0.55], [1.2, 1.9], [2.4, 2.75], [3.4, 4.3], [4.9, 5.4]];

function rysujZiemie(ctx, kam) {
  const R = SWIAT.promien;
  if (!koloNaEkranie(kam, 0, 0, R + SWIAT.atmosfera)) return;
  const Rs = R * kam.s;
  const luk = widocznyLuk(kam, 0, 0, R);
  // poświata atmosfery widoczna z daleka
  if (Rs < 40000) {
    const [sx, sy] = naEkran(kam, 0, 0);
    const Ra = (R + SWIAT.atmosfera) * kam.s;
    const g = ctx.createRadialGradient(sx, sy, Rs * 0.98, sx, sy, Ra);
    g.addColorStop(0, 'rgba(120, 190, 255, 0.6)');
    g.addColorStop(1, 'rgba(120, 190, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, Ra, 0, Math.PI * 2);
    ctx.fill();
  }
  // ocean
  ctx.fillStyle = '#2a6fc9';
  if (luk.polowa >= Math.PI) {
    const [sx, sy] = naEkran(kam, 0, 0);
    ctx.beginPath();
    ctx.arc(sx, sy, Rs, 0, Math.PI * 2);
    ctx.fill();
  } else {
    sciezkaPasa(ctx, kam, 0, 0, R, luk.srodek - luk.polowa, luk.srodek + luk.polowa, luk.glebokosc);
    ctx.fill();
  }
  // lądy
  for (const [a0, a1] of LADY) {
    // dopasuj zakres do widocznego łuku (kąty mogą „zawijać się” co 2π)
    for (const przesun of [-2 * Math.PI, 0, 2 * Math.PI]) {
      const od = Math.max(a0 + przesun, luk.srodek - luk.polowa);
      const doo = Math.min(a1 + przesun, luk.srodek + luk.polowa);
      if (doo <= od) continue;
      ctx.fillStyle = '#4caf50';
      sciezkaPasa(ctx, kam, 0, 0, R, od, doo, luk.glebokosc, 100);
      ctx.fill();
      if (kam.s > 0.05) {
        // jaśniejsza trawa przy wyrzutni i ziemia głębiej
        ctx.fillStyle = '#5cbf5f';
        sciezkaPasa(ctx, kam, 0, 0, R, od, doo, Math.max(4 / kam.s, 6), 100);
        ctx.fill();
        ctx.fillStyle = '#6b4a2c';
        sciezkaPasa(ctx, kam, 0, 0, R - Math.max(30, 40 / kam.s), od, doo, luk.glebokosc, 100);
        ctx.fill();
      }
    }
  }
}

function rysujKsiezyc(ctx, kam, t) {
  const k = pozycjaKsiezyca(t);
  rysujSkalista(ctx, kam, k.x, k.y, SWIAT.ksiezyc.promien, { kolor: '#b9bac4', plamy: '#9a9ba8', krater: '#9fa0ac', brzeg: '#cfd0d8' });
}

// Kulka ze skały: Księżyc, Merkury, Mars, Wenus.
// wyglad = { kolor, plamy, krater, brzeg, kratery (true/false), poswiata: kolor powietrza, atmosfera: m }
function rysujSkalista(ctx, kam, cx, cy, R, wyglad) {
  const Rs = R * kam.s;
  const [sx, sy] = naEkran(kam, cx, cy);
  const zapas = Rs + Math.hypot(kam.W, kam.H);
  if (sx < -zapas || sx > kam.W + zapas || sy < -zapas || sy > kam.H + zapas) return;
  // poświata powietrza widziana z daleka
  if (wyglad.poswiata && Rs < 40000) {
    const Ra = (R + wyglad.atmosfera) * kam.s;
    const g = ctx.createRadialGradient(sx, sy, Rs * 0.98, sx, sy, Math.max(Ra, Rs + 2));
    g.addColorStop(0, wyglad.poswiata);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(Ra, Rs + 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = wyglad.kolor;
  if (Rs < 4000) {
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.5, Rs), 0, Math.PI * 2);
    ctx.fill();
    if (Rs > 6) {
      // plamy (obracają się razem z widokiem)
      ctx.fillStyle = wyglad.plamy;
      for (const [kx, ky, kr] of [[-0.3, -0.2, 0.22], [0.35, 0.1, 0.15], [0.05, 0.45, 0.18], [-0.15, 0.3, 0.08], [0.4, -0.4, 0.1]]) {
        const c = Math.cos(-kam.kat), s = Math.sin(-kam.kat);
        ctx.beginPath();
        ctx.arc(sx + (kx * c - ky * s) * Rs, sy + (kx * s + ky * c) * Rs, kr * Rs, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  const luk = widocznyLuk(kam, cx, cy, R);
  sciezkaPasa(ctx, kam, cx, cy, R, luk.srodek - luk.polowa, luk.srodek + luk.polowa, luk.glebokosc);
  ctx.fill();
  if (wyglad.kratery === false) return;
  // z bliska widać kratery – w dwóch wielkościach, zawsze w tych samych miejscach
  const szerokoscWidoku = kam.W / kam.s;
  for (const mnoznik of [1, 4]) {
    const krokM = 2 ** Math.round(Math.log2(Math.max(1, (szerokoscWidoku / 7) * mnoznik)));
    const krokKata = krokM / R;
    const pol = Math.min(luk.polowa, (szerokoscWidoku * 1.5) / R);
    const od = Math.floor((luk.srodek - pol) / krokKata);
    const doo = Math.ceil((luk.srodek + pol) / krokKata);
    for (let n = od; n <= doo && n - od < 200; n++) {
      const los = Math.abs(Math.sin(n * 12.9898 + krokM * 0.0137) * 43758.5453) % 1;
      if (los < 0.45) continue;
      const a = n * krokKata;
      const r = krokM * (0.15 + los * 0.35) * kam.s;
      ctx.save();
      ustawLokalnie(ctx, kam, cx + R * Math.sin(a), cy + R * Math.cos(a), a);
      ctx.fillStyle = wyglad.krater;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = wyglad.brzeg;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.02, r, r * 0.1, 0, Math.PI, 0);
      ctx.fill();
      ctx.restore();
    }
  }
}

const WYGLAD_PLANET = {
  merkury: { kolor: '#9c8f86', plamy: '#7d716a', krater: '#857a72', brzeg: '#b8ada4' },
  wenus: { kolor: '#e8c27a', plamy: '#d6ad63', kratery: false, poswiata: 'rgba(255, 220, 140, 0.7)', atmosfera: 60000 },
  mars: { kolor: '#c1502e', plamy: '#a3401f', krater: '#a8452a', brzeg: '#dc7650', poswiata: 'rgba(240, 170, 120, 0.45)', atmosfera: 30000 },
};

// Słońce: świecąca kula
function rysujSlonce(ctx, kam, cx, cy) {
  const R = SLONCE.promien;
  const Rs = R * kam.s;
  const [sx, sy] = naEkran(kam, cx, cy);
  const blask = Math.max(Rs * 3, 40);
  if (sx < -blask || sx > kam.W + blask || sy < -blask || sy > kam.H + blask) return;
  const g = ctx.createRadialGradient(sx, sy, Math.max(1, Rs * 0.6), sx, sy, blask);
  g.addColorStop(0, 'rgba(255, 240, 160, 0.9)');
  g.addColorStop(0.3, 'rgba(255, 190, 60, 0.35)');
  g.addColorStop(1, 'rgba(255, 150, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, blask, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(sx, sy, Math.max(4, Rs), 0, Math.PI * 2);
  ctx.fill();
}

// Wielka planeta z gazu: paski chmur, a Saturn ma pierścienie
function rysujGazowa(ctx, kam, id, cx, cy) {
  const p = PLANETY[id];
  const R = p.promien;
  const Rs = R * kam.s;
  const [sx, sy] = naEkran(kam, cx, cy);
  const zasieg = Rs * (p.pierscienie ? 2.3 : 1.05) + 10;
  if (sx < -zasieg || sx > kam.W + zasieg || sy < -zasieg || sy > kam.H + zasieg) return;
  if (Rs > 20000) {
    // jesteśmy tuż przy chmurach – widać tylko kawałek
    const luk = widocznyLuk(kam, cx, cy, R);
    ctx.fillStyle = p.kolor;
    sciezkaPasa(ctx, kam, cx, cy, R, luk.srodek - luk.polowa, luk.srodek + luk.polowa, luk.glebokosc);
    ctx.fill();
    return;
  }
  const r = Math.max(2, Rs);
  if (p.pierscienie && r > 3) {
    ctx.save();
    ctx.translate(sx, sy);
    for (const [od, doo, a] of [[1.3, 1.7, 0.55], [1.75, 2.0, 0.4], [2.05, 2.25, 0.25]]) {
      ctx.strokeStyle = `rgba(230, 210, 160, ${a})`;
      ctx.lineWidth = (doo - od) * r;
      ctx.beginPath();
      ctx.arc(0, 0, ((od + doo) / 2) * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fillStyle = p.kolor;
  ctx.fill();
  if (r > 5) {
    ctx.clip();
    ctx.translate(sx, sy);
    ctx.rotate(-kam.kat);
    ctx.fillStyle = p.kolor2;
    for (const [y, h] of [[-0.62, 0.1], [-0.3, 0.14], [0.05, 0.08], [0.28, 0.16], [0.6, 0.09]]) {
      ctx.fillRect(-r, y * r, 2 * r, h * r);
    }
    if (id === 'jowisz') {
      ctx.fillStyle = '#c4553a';
      ctx.beginPath();
      ctx.ellipse(0.35 * r, 0.36 * r, 0.16 * r, 0.09 * r, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function rysujPlanete(ctx, kam, id, cx, cy) {
  if (PLANETY[id].gazowa) rysujGazowa(ctx, kam, id, cx, cy);
  else rysujSkalista(ctx, kam, cx, cy, PLANETY[id].promien, WYGLAD_PLANET[id]);
}

// Podpis przy małej, dalekiej planecie (żeby wiedzieć, co to za kropka)
function podpiszCialo(ctx, kam, tekst, cx, cy, R) {
  const Rs = R * kam.s;
  if (Rs > 30) return;
  const [sx, sy] = naEkran(kam, cx, cy);
  if (sx < -50 || sx > kam.W + 50 || sy < -20 || sy > kam.H + 20) return;
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.strokeText(tekst, sx + Math.max(4, Rs) + 6, sy);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(tekst, sx + Math.max(4, Rs) + 6, sy);
  ctx.textBaseline = 'alphabetic';
}

// Chmury wokół wyrzutni (zawsze te same)
const CHMURY = (() => {
  let z = 777;
  const los = () => ((z = (z * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 70 }, () => {
    const a = (los() - 0.5) * 0.3;
    const wys = 1200 + los() * 3000;
    return {
      a, wys,
      kleby: Array.from({ length: 4 + Math.floor(los() * 4) }, () => ({ dx: (los() - 0.5) * 900, dy: (los() - 0.5) * 120, r: 120 + los() * 260 })),
    };
  });
})();

function rysujChmury(ctx, kam) {
  if (kam.s < 0.004) return;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const ch of CHMURY) {
    const R = SWIAT.promien + ch.wys;
    const cx = R * Math.sin(ch.a), cy = R * Math.cos(ch.a);
    const [sx, sy] = naEkran(kam, cx, cy);
    const zasieg = 900 * kam.s;
    if (sx < -zasieg || sx > kam.W + zasieg || sy < -zasieg || sy > kam.H + zasieg) continue;
    ctx.save();
    ustawLokalnie(ctx, kam, cx, cy, ch.a);
    ctx.beginPath();
    for (const k of ch.kleby) {
      ctx.moveTo(k.dx * kam.s + k.r * kam.s, -k.dy * kam.s);
      ctx.arc(k.dx * kam.s, -k.dy * kam.s, k.r * kam.s, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }
}

function rysujWyrzutnie(ctx, kam) {
  if (kam.s < 0.15) return;
  const s = kam.s;
  ctx.save();
  ustawLokalnie(ctx, kam, 0, SWIAT.promien, 0);
  // płyta
  ctx.fillStyle = '#8d94a3';
  ctx.fillRect(-14 * s, 0, 28 * s, 1.2 * s);
  ctx.fillStyle = '#5d6474';
  ctx.fillRect(-3 * s, 0, 6 * s, 1.2 * s);
  // wieża z kratownicą
  const x0 = -9 * s, x1 = -6 * s, wys = 30 * s;
  ctx.strokeStyle = '#d62839';
  ctx.lineWidth = Math.max(1, 0.25 * s);
  ctx.beginPath();
  ctx.moveTo(x0, 0); ctx.lineTo(x0, -wys);
  ctx.moveTo(x1, 0); ctx.lineTo(x1, -wys);
  for (let y = 0; y < wys; y += 2 * s) {
    ctx.moveTo(x0, -y); ctx.lineTo(x1, -y - 2 * s);
    ctx.moveTo(x1, -y); ctx.lineTo(x0, -y - 2 * s);
  }
  ctx.moveTo(x0, -wys); ctx.lineTo(x1, -wys);
  // ramiona
  for (const y of [8, 16, 24]) {
    ctx.moveTo(x1, -y * s);
    ctx.lineTo(-1.2 * s, -y * s);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc((x0 + x1) / 2, -wys - 0.6 * s, 0.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


// =====================================================
//   MAPA (mały widok w rogu)
// =====================================================
// Mapa zależy od tego, gdzie jesteśmy: przy Ziemi, w drodze wokół Słońca albo przy planecie
function rysujMape(ctx, x, y, promien, lot, tor, cel) {
  if (lot.cialo === 'ziemia') rysujMapeZiemi(ctx, x, y, promien, lot, tor);
  else rysujMapeDaleka(ctx, x, y, promien, lot, tor, cel);
}

function tloMapy(ctx, x, y, promien) {
  ctx.fillStyle = 'rgba(5, 8, 25, 0.82)';
  ctx.strokeStyle = 'rgba(180, 200, 255, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, promien + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.clip();
}

function kropkaRakiety(ctx, rx, ry, kat) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(rx, ry, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + Math.sin(kat) * 10, ry - Math.cos(kat) * 10);
  ctx.stroke();
}

function liniaToru(ctx, tor, naMape) {
  if (tor.punkty.length < 2) return;
  ctx.strokeStyle = '#7dff6a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  tor.punkty.forEach(([px, py], i) => {
    const [mx, my] = naMape(px, py);
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.lineTo(mx, my);
  });
  ctx.stroke();
}

// Wokół Słońca: orbity planet, planety i nasz tor. Przy planecie: planeta i tor.
function rysujMapeDaleka(ctx, x, y, promien, lot, tor, cel) {
  ctx.save();
  tloMapy(ctx, x, y, promien);
  if (lot.cialo === 'slonce') {
    let zasieg = Math.max(PLANETY.ziemia.a, Math.hypot(lot.x, lot.y), cel && PLANETY[cel] ? PLANETY[cel].a : 0) * 1.12;
    const s = promien / zasieg;
    const naMape = (wx, wy) => [x + wx * s, y - wy * s];
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    for (const id of KOLEJNOSC_PLANET) {
      const p = PLANETY[id];
      if (p.a > zasieg * 1.3) continue;
      ctx.strokeStyle = id === cel ? 'rgba(255, 210, 63, 0.5)' : 'rgba(200, 200, 220, 0.18)';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(x, y, p.a * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const w = pozycjaWUkladzie(id, lot.t);
      const [px, py] = naMape(w.x, w.y);
      ctx.fillStyle = p.kolor;
      ctx.beginPath();
      ctx.arc(px, py, id === cel ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (id === cel) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    liniaToru(ctx, tor, naMape);
    const [rx, ry] = naMape(lot.x, lot.y);
    kropkaRakiety(ctx, rx, ry, lot.kat);
  } else {
    const c = cialo(lot.cialo);
    let zasieg = Math.max(3 * c.promien, Math.hypot(lot.x, lot.y) * 1.15);
    for (const [px, py] of tor.punkty) zasieg = Math.max(zasieg, Math.hypot(px, py) * 1.05);
    zasieg = Math.min(zasieg, c.soi);
    const s = promien / zasieg;
    const naMape = (wx, wy) => [x + wx * s, y - wy * s];
    ctx.fillStyle = c.kolor;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3, c.promien * s), 0, Math.PI * 2);
    ctx.fill();
    liniaToru(ctx, tor, naMape);
    const [rx, ry] = naMape(lot.x, lot.y);
    kropkaRakiety(ctx, rx, ry, lot.kat);
  }
  ctx.restore();
}

function rysujMapeZiemi(ctx, x, y, promien, lot, tor) {
  const R = SWIAT.promien;
  let zasieg = 1.7 * R;
  for (const [px, py] of tor.punkty) zasieg = Math.max(zasieg, Math.hypot(px, py) * 1.05);
  zasieg = Math.max(zasieg, Math.hypot(lot.x, lot.y) * 1.1);
  zasieg = Math.min(zasieg, SWIAT.ksiezyc.odleglosc * 1.25);
  if (zasieg > SWIAT.ksiezyc.odleglosc * 0.55) zasieg = SWIAT.ksiezyc.odleglosc * 1.25;
  const s = promien / zasieg;
  const naMape = (wx, wy) => [x + wx * s, y - wy * s];

  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 25, 0.82)';
  ctx.strokeStyle = 'rgba(180, 200, 255, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, promien + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.clip();

  // atmosfera i Ziemia
  ctx.fillStyle = 'rgba(120, 190, 255, 0.25)';
  ctx.beginPath();
  ctx.arc(x, y, (R + SWIAT.atmosfera) * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a6fc9';
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2, R * s), 0, Math.PI * 2);
  ctx.fill();
  if (R * s > 6) {
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = R * s * 0.3;
    for (const [a0, a1] of LADY) {
      ctx.beginPath();
      ctx.arc(x, y, R * s * 0.84, a0 - Math.PI / 2, a1 - Math.PI / 2);
      ctx.stroke();
    }
  }

  // Księżyc i jego droga
  const D = SWIAT.ksiezyc.odleglosc;
  if (D * s < promien * 1.3) {
    ctx.strokeStyle = 'rgba(200, 200, 220, 0.25)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(x, y, D * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const k = pozycjaKsiezyca(lot.t);
    const [kx, ky] = naMape(k.x, k.y);
    ctx.fillStyle = '#c9cad4';
    ctx.beginPath();
    ctx.arc(kx, ky, Math.max(3, SWIAT.ksiezyc.promien * s), 0, Math.PI * 2);
    ctx.fill();
  }

  // przewidywany tor
  if (tor.punkty.length > 1) {
    ctx.strokeStyle = '#7dff6a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    tor.punkty.forEach(([px, py], i) => {
      const [mx, my] = naMape(px, py);
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.stroke();
    // gdzie będziesz najbliżej Księżyca
    if (tor.najblizej.odleglosc < 400000 && lot.najblizejKsiezyca > 0) {
      const [mx, my] = naMape(tor.najblizej.x, tor.najblizej.y);
      const [kx, ky] = naMape(tor.najblizej.kx, tor.najblizej.ky);
      ctx.strokeStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(201, 202, 212, 0.6)';
      ctx.beginPath();
      ctx.arc(kx, ky, Math.max(3, SWIAT.ksiezyc.promien * s), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // rakieta
  const [rx, ry] = naMape(lot.x, lot.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(rx, ry, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + Math.sin(lot.kat) * 10, ry - Math.cos(lot.kat) * 10);
  ctx.stroke();
  ctx.restore();
}
