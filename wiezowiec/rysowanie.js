'use strict';

// =====================================================
//   WIEŻOWIEC – rysowanie
// =====================================================

const SZYLD = '"Bungee", "Arial Black", sans-serif';          // duże napisy
const PISMO = '"Rubik", "Segoe UI", system-ui, sans-serif';   // zwykły tekst

const SKORA = ['#ffd9b8', '#f2bd94', '#c98a5e', '#8d5a3b'];
const WLOSY = ['#3a2a22', '#7a4a22', '#e0a838', '#c2452d', '#c9ced6', '#1c1c26'];
const UBRANIA = ['#e0382b', '#ffc933', '#5cc0f5', '#ff8fbf', '#5dd694', '#ff9f45', '#f3ecdf'];

let wysokoscPanelu = 250;   // ile miejsca zajmuje panel na dole (kamera musi to wiedzieć)


// =====================================================
//   NARZĘDZIA
// =====================================================

// „Losowa” liczba od 0 do 1, która dla tego samego ziarna jest zawsze taka sama
function los(ziarno) {
  const x = Math.sin(ziarno * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function wybierz(lista, ziarno) {
  return lista[Math.floor(los(ziarno) * lista.length)];
}

// Miesza dwa kolory: ile = 0 to pierwszy, ile = 1 to drugi
function mieszaj(a, b, ile) {
  const na = parseInt(a.slice(1), 16);
  const nb = parseInt(b.slice(1), 16);
  const k = (p) => Math.round(((na >> p) & 255) * (1 - ile) + ((nb >> p) & 255) * ile);
  return '#' + ((k(16) << 16) | (k(8) << 8) | k(0)).toString(16).padStart(6, '0');
}

const ciemniej = (kolor, ile) => mieszaj(kolor, '#0a0f24', ile);
const jasniej = (kolor, ile) => mieszaj(kolor, '#ffffff', ile);

function prostokat(x, y, w, h, kolor, r = 0) {
  ctx.fillStyle = kolor;
  if (!r) {
    ctx.fillRect(x, y, w, h);
    return;
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function kolo(x, y, r, kolor) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = kolor;
  ctx.fill();
}

// Figura z listy punktów [x, y, x, y, ...]
function figura(punkty, kolor) {
  ctx.beginPath();
  for (let i = 0; i < punkty.length; i += 2) ctx.lineTo(punkty[i], punkty[i + 1]);
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function kreska(x1, y1, x2, y2, grubosc, kolor) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = grubosc;
  ctx.strokeStyle = kolor;
  ctx.stroke();
}

function tekst(co, x, y, rozmiar, kolor, { rodzaj = PISMO, gruby = 500, wyrownaj = 'center', obrys = 0 } = {}) {
  ctx.font = `${rodzaj === SZYLD ? 400 : gruby} ${rozmiar}px ${rodzaj}`;
  ctx.textAlign = wyrownaj;
  ctx.textBaseline = 'middle';
  if (obrys) {
    ctx.lineWidth = obrys;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(10, 12, 30, 0.75)';
    ctx.strokeText(co, x, y);
  }
  ctx.fillStyle = kolor;
  ctx.fillText(co, x, y);
}

function szerokoscTekstu(co, rozmiar, rodzaj = PISMO, gruby = 500) {
  ctx.font = `${rodzaj === SZYLD ? 400 : gruby} ${rozmiar}px ${rodzaj}`;
  return ctx.measureText(co).width;
}

function zawijaj(co, maxSzer) {
  const linie = [];
  let linia = '';
  for (const slowo of co.split(' ')) {
    const proba = linia ? linia + ' ' + slowo : slowo;
    if (linia && ctx.measureText(proba).width > maxSzer) {
      linie.push(linia);
      linia = slowo;
    } else {
      linia = proba;
    }
  }
  linie.push(linia);
  return linie;
}

function slowoMieszkancy(n) {
  return n === 1 ? 'mieszkaniec' : 'mieszkańców';
}

function slowoPietra(n) {
  if (n === 1) return 'piętro';
  return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'piętra' : 'pięter';
}


// =====================================================
//   IKONY
// =====================================================
function serce(x, y, r, kolor) {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.9, y - r * 1.5, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 1.5, x + r * 1.9, y - r * 0.2, x, y + r);
  ctx.fillStyle = kolor;
  ctx.fill();
}

function gwiazdka(x, y, r, kolor) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const kat = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 === 0 ? r : r * 0.48;
    ctx.lineTo(x + Math.cos(kat) * d, y + Math.sin(kat) * d);
  }
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function ludzik(x, y, r, kolor) {
  kolo(x, y - r * 0.5, r * 0.5, kolor);
  ctx.beginPath();
  ctx.arc(x, y + r, r * 0.85, Math.PI, 0);
  ctx.fillStyle = kolor;
  ctx.fill();
}

function klodka(x, y, r, kolor) {
  ctx.beginPath();
  ctx.arc(x, y - r * 0.25, r * 0.5, Math.PI, 0);
  ctx.lineWidth = r * 0.28;
  ctx.strokeStyle = kolor;
  ctx.stroke();
  prostokat(x - r * 0.8, y - r * 0.2, r * 1.6, r * 1.2, kolor, r * 0.2);
}

function ikonaDzwieku(x, y, r, kolor) {
  figura([x - r, y - r * 0.35, x - r * 0.45, y - r * 0.35, x + r * 0.1, y - r * 0.85, x + r * 0.1, y + r * 0.85, x - r * 0.45, y + r * 0.35, x - r, y + r * 0.35], kolor);
  ctx.lineWidth = r * 0.22;
  ctx.strokeStyle = kolor;
  ctx.beginPath();
  if (wyciszone) {
    ctx.moveTo(x + r * 0.4, y - r * 0.35);
    ctx.lineTo(x + r, y + r * 0.35);
    ctx.moveTo(x + r, y - r * 0.35);
    ctx.lineTo(x + r * 0.4, y + r * 0.35);
  } else {
    ctx.arc(x + r * 0.15, y, r * 0.5, -0.8, 0.8);
    ctx.moveTo(x + r * 0.15 + Math.cos(0.8) * r * 0.9, y - Math.sin(0.8) * r * 0.9);
    ctx.arc(x + r * 0.15, y, r * 0.9, -0.8, 0.8);
  }
  ctx.stroke();
}


// =====================================================
//   MIESZKAŃCY
// =====================================================

// Głowa z włosami; (x, y) to środek głowy
function glowa(x, y, r, ziarno) {
  const wlosy = wybierz(WLOSY, ziarno * 3 + 1);
  const dlugie = los(ziarno * 5 + 2) < 0.45;
  if (dlugie) prostokat(x - r * 1.15, y - r * 0.4, r * 2.3, r * 1.7, wlosy, r * 0.6);
  kolo(x, y, r, wybierz(SKORA, ziarno * 7 + 3));
  ctx.beginPath();
  ctx.arc(x, y - r * 0.12, r * 1.08, Math.PI, 0);
  ctx.quadraticCurveTo(x, y - r * 0.75, x - r * 1.08, y - r * 0.12);
  ctx.fillStyle = wlosy;
  ctx.fill();
  kolo(x - r * 0.36, y + r * 0.12, r * 0.14, '#2a1d1d');
  kolo(x + r * 0.36, y + r * 0.12, r * 0.14, '#2a1d1d');
  ctx.beginPath();
  ctx.arc(x, y + r * 0.3, r * 0.34, 0.3, Math.PI - 0.3);
  ctx.lineWidth = r * 0.16;
  ctx.strokeStyle = '#2a1d1d';
  ctx.stroke();
}

// Mieszkaniec z parasolką; (x, y) to środek brzucha
function parasolkarz(x, y, ziarno, przechyl) {
  const kolor = wybierz(UBRANIA, ziarno * 11 + 4);
  const parasol = wybierz(UBRANIA, ziarno * 11 + 9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(przechyl);
  kreska(6, 0, 6, -32, 1.6, '#e9e2d6');
  // czasza parasolki w dwóch kolorach
  ctx.beginPath();
  ctx.arc(6, -28, 17, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = parasol;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, -28, 6.5, 17, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#fff8ec';
  ctx.fill();
  // nogi, tułów, ręka, głowa
  kreska(-2.5, 6, -4, 14, 2.6, '#2c3352');
  kreska(2.5, 6, 3.5, 14, 2.6, '#2c3352');
  prostokat(-5, -6, 10, 14, kolor, 4);
  kreska(3, -2, 6, -8, 2.6, wybierz(SKORA, ziarno * 7 + 3));
  glowa(-1, -11, 5.6, ziarno);
  ctx.restore();
}


// =====================================================
//   PIĘTRA
// =====================================================

// Okna są w 2 rzędach po 3. Zwraca środek okna, licząc od środka piętra.
function miejsceOkna(i, w, h) {
  return { x: ((i % 3) - 1) * w * 0.29, y: i < 3 ? -h * 0.19 : h * 0.21 };
}

// W którym oknie zamieszka mieszkaniec nr „nr” (w każdym piętrze w innej kolejności)
function kolejneOkno(ziarno, nr) {
  return (Math.floor(los(ziarno) * 6) + nr * 5) % 6;
}

function rysujSciane(e, w, h) {
  const x = -w / 2;
  const y = -h / 2;
  prostokat(x, y, w, h, e.sciana);

  if (e.wzor === 'cegla') {
    ctx.fillStyle = ciemniej(e.sciana, 0.18);
    const rz = h / 9;
    for (let r = 0; r < 9; r++) {
      ctx.fillRect(x, y + r * rz, w, 1.2);
      for (let k = 0; k < 5; k++) ctx.fillRect(x + ((k + (r % 2) * 0.5) * w) / 5, y + r * rz, 1.2, rz);
    }
  } else if (e.wzor === 'plyty') {
    ctx.fillStyle = ciemniej(e.sciana, 0.16);
    ctx.fillRect(x + w * 0.355, y, 1.6, h);
    ctx.fillRect(x + w * 0.645, y, 1.6, h);
    ctx.fillRect(x, y + h * 0.52, w, 1.6);
  } else if (e.wzor === 'szklo') {
    // odblaski nieba na szkle
    figura([x + w * 0.1, y, x + w * 0.42, y, x + w * 0.12, y + h, x, y + h, x, y + h * 0.3], jasniej(e.sciana, 0.18));
    figura([x + w * 0.62, y, x + w * 0.74, y, x + w * 0.44, y + h, x + w * 0.32, y + h], jasniej(e.sciana, 0.12));
  } else if (e.wzor === 'kamien') {
    ctx.fillStyle = jasniej(e.sciana, 0.25);
    for (const k of [0, 0.31, 0.6, 0.91]) ctx.fillRect(x + w * k, y, w * 0.09, h);
  }

  // cień z prawej strony i pasek stropu na dole
  prostokat(x + w * 0.93, y, w * 0.07, h, 'rgba(10, 15, 36, 0.22)');
  prostokat(x - 3, y + h * 0.92, w + 6, h * 0.08, e.akcent, 2);
  prostokat(x, y, w, h * 0.03, 'rgba(255, 255, 255, 0.35)');
}

function rysujOkno(e, x, y, sz, wys, swieci) {
  const r = e.okna === 'lukowe' ? [sz / 2, sz / 2, 1, 1] : 1.5;
  prostokat(x - sz / 2 - 2.2, y - wys / 2 - 2.2, sz + 4.4, wys + 4.4, e.rama, e.okna === 'lukowe' ? [sz / 2 + 2, sz / 2 + 2, 2, 2] : 2.5);
  prostokat(x - sz / 2, y - wys / 2, sz, wys, swieci ? '#ffdf8a' : '#28335c', r);
}

// Piętro albo parter. Środek jest w punkcie (0, 0).
// ile – ilu mieszkańców już mieszka, proste – true na małym obrazku miasta (bez twarzy)
function rysujPietro(e, w, h, ziarno, ile, proste) {
  rysujSciane(e, w, h);
  const sz = w * 0.19;
  const wys = h * 0.29;
  const wOknach = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < ile; i++) wOknach[kolejneOkno(ziarno, i)]++;

  for (let i = 0; i < 6; i++) {
    const o = miejsceOkna(i, w, h);
    rysujOkno(e, o.x, o.y, sz, wys, wOknach[i] > 0);
    if (wOknach[i] > 0 && !proste) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(o.x - sz / 2, o.y - wys / 2, sz, wys);
      ctx.clip();
      const pary = wOknach[i] > 1;
      for (let j = 0; j < Math.min(2, wOknach[i]); j++) {
        const kto = ziarno + i * 13 + j * 29;
        const gx = o.x + (pary ? (j === 0 ? -sz * 0.22 : sz * 0.22) : 0);
        const r = sz * (pary ? 0.2 : 0.25);
        // mieszkańcy czasem się ruszają, jakby wyglądali przez okno
        const gy = o.y + wys * 0.06 + Math.sin(czas * 2 + kto) * 0.8;
        prostokat(gx - r * 1.3, gy + r * 0.8, r * 2.6, wys, wybierz(UBRANIA, kto * 11 + 4), r * 0.8);
        glowa(gx, gy, r, kto);
      }
      ctx.restore();
    } else if (!proste && wOknach[i] === 0) {
      figura([o.x - sz * 0.5, o.y + wys * 0.1, o.x + sz * 0.1, o.y - wys * 0.5, o.x + sz * 0.35, o.y - wys * 0.5, o.x - sz * 0.5, o.y + wys * 0.35], 'rgba(255, 255, 255, 0.1)');
    }
  }

  if (e.balkony) {
    // balkon pod dolnym środkowym oknem
    const o = miejsceOkna(4, w, h);
    const gora = o.y + wys * 0.22;
    prostokat(-w * 0.2, gora, w * 0.4, 2.4, e.akcent, 1);
    for (let i = 0; i <= 6; i++) prostokat(-w * 0.19 + i * w * 0.0615, gora, 1.6, h * 0.2, e.akcent);
    prostokat(-w * 0.21, gora + h * 0.19, w * 0.42, 4, ciemniej(e.akcent, 0.15), 1);
  }
}

function rysujParter(e, w, h) {
  rysujSciane(e, w, h);
  // witryny i drzwi pod daszkiem
  for (const s of [-1, 1]) {
    prostokat(s * w * 0.31 - w * 0.13 - 2, -h * 0.16, w * 0.26 + 4, h * 0.5, e.rama, 3);
    prostokat(s * w * 0.31 - w * 0.13, -h * 0.16 + 2, w * 0.26, h * 0.5 - 4, '#ffdf8a', 2);
    // kwiatki w witrynie
    kolo(s * w * 0.31 - 7, h * 0.2, 4, '#e0382b');
    kolo(s * w * 0.31 + 7, h * 0.2, 4, '#ff8fbf');
    prostokat(s * w * 0.31 - 12, h * 0.24, 24, h * 0.08, '#5aa05c', 2);
  }
  prostokat(-w * 0.12, -h * 0.14, w * 0.24, h * 0.64, ciemniej(e.akcent, 0.25), 2);
  prostokat(-w * 0.09, -h * 0.08, w * 0.18, h * 0.3, '#ffdf8a', 2);
  kolo(w * 0.075, h * 0.3, 2.4, '#ffd35c');
  figura([-w * 0.18, -h * 0.16, w * 0.18, -h * 0.16, w * 0.22, -h * 0.02, -w * 0.22, -h * 0.02], e.akcent);
  // szyld nad drzwiami
  prostokat(-w * 0.36, -h * 0.42, w * 0.72, h * 0.19, ciemniej(e.akcent, 0.45), 3);
  for (let i = 0; i < 8; i++) kolo(-w * 0.3 + i * w * 0.0857, -h * 0.325, 2.4, i % 2 === 0 ? '#ffd35c' : '#fff3cf');
}


// =====================================================
//   DACHY
// =====================================================
// wysokosc – jak wysoki jest dach (1 = tyle co piętro).
// Rysujemy od podstawy: (0, 0) to środek dołu dachu, w górę y jest ujemne.
const DACHY = {
  spadzisty: {
    wysokosc: 0.75,
    rysuj(e, w, h) {
      prostokat(w * 0.2, -h * 0.98, w * 0.13, h * 0.6, '#9c5a44');
      prostokat(w * 0.18, -h * 1.02, w * 0.17, h * 0.1, '#f0d9b5', 1);
      figura([-w * 0.6, -h * 0.06, 0, -h, w * 0.6, -h * 0.06], e.akcent);
      for (let i = 1; i < 5; i++) {
        const f = i / 5;
        kreska(-w * 0.6 * f, -h + h * 0.94 * f, w * 0.6 * f, -h + h * 0.94 * f, 1.6, ciemniej(e.akcent, 0.25));
      }
      prostokat(-w * 0.62, -h * 0.1, w * 1.24, h * 0.1, e.rama, 3);
      kolo(0, -h * 0.4, w * 0.1, e.rama);
      kolo(0, -h * 0.4, w * 0.075, '#ffdf8a');
    },
  },
  ogrod: {
    wysokosc: 0.6,
    rysuj(e, w, h) {
      for (const [x, r] of [[-0.34, 0.15], [-0.16, 0.11], [0.36, 0.13]]) {
        prostokat(x * w - 2, -h * 0.55, 4, h * 0.4, '#7a4a22');
        kolo(x * w, -h * 0.6, r * w, '#4f9d5b');
        kolo(x * w - r * w * 0.3, -h * 0.68, r * w * 0.5, '#74c07a');
      }
      // leżak i parasol
      prostokat(w * 0.1, -h * 0.85, 3, h * 0.65, '#fff8ec');
      ctx.beginPath();
      ctx.arc(w * 0.1 + 1.5, -h * 0.72, w * 0.16, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#ffc933';
      ctx.fill();
      prostokat(-w * 0.52, -h * 0.3, w * 1.04, h * 0.3, e.akcent, 3);
      prostokat(-w * 0.54, -h * 0.34, w * 1.08, h * 0.1, e.rama, 3);
    },
  },
  mansarda: {
    wysokosc: 0.8,
    rysuj(e, w, h) {
      const dach = '#3f6a70';
      figura([-w * 0.56, -h * 0.06, -w * 0.42, -h * 0.78, w * 0.42, -h * 0.78, w * 0.56, -h * 0.06], dach);
      for (let i = 1; i < 5; i++) {
        const f = i / 5;
        const pol = w * (0.42 + 0.14 * f);
        kreska(-pol, -h * 0.78 + h * 0.72 * f, pol, -h * 0.78 + h * 0.72 * f, 1.4, ciemniej(dach, 0.25));
      }
      prostokat(-w * 0.44, -h * 0.86, w * 0.88, h * 0.1, e.akcent, 2);
      for (const x of [-0.27, 0, 0.27]) {
        prostokat(x * w - w * 0.085, -h * 0.58, w * 0.17, h * 0.46, e.akcent, [w * 0.085, w * 0.085, 1, 1]);
        prostokat(x * w - w * 0.058, -h * 0.5, w * 0.116, h * 0.34, '#ffdf8a', [w * 0.058, w * 0.058, 1, 1]);
      }
      prostokat(-w * 0.58, -h * 0.09, w * 1.16, h * 0.09, e.akcent, 2);
      for (const x of [-0.36, 0.36]) {
        prostokat(x * w - 1.5, -h, 3, h * 0.16, e.akcent);
        kolo(x * w, -h, 3.4, e.akcent);
      }
    },
  },
  neon: {
    wysokosc: 0.8,
    rysuj(e, w, h) {
      for (const x of [-0.34, 0, 0.34]) kreska(x * w, -h * 0.2, x * w, -h * 0.5, 3, '#59607c');
      prostokat(-w * 0.5, -h * 0.98, w, h * 0.56, '#2b1430', 5);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ff8fbf';
      ctx.beginPath();
      ctx.roundRect(-w * 0.47, -h * 0.94, w * 0.94, h * 0.48, 4);
      ctx.stroke();
      tekst('HOTEL', 0, -h * 0.69, w * 0.23, Math.sin(czas * 3) > -0.85 ? '#ffe9a8' : '#8d7c58', { rodzaj: SZYLD });
      prostokat(-w * 0.52, -h * 0.26, w * 1.04, h * 0.26, e.akcent, 3);
      prostokat(-w * 0.54, -h * 0.3, w * 1.08, h * 0.09, e.rama, 3);
    },
  },
  ladowisko: {
    wysokosc: 0.6,
    rysuj(e, w, h) {
      prostokat(-w * 0.3, -h * 0.5, w * 0.6, h * 0.3, ciemniej(e.sciana, 0.3));
      prostokat(-w * 0.6, -h * 0.62, w * 1.2, h * 0.14, '#4a5570', 4);
      for (let i = 0; i < 7; i++) kolo(-w * 0.54 + i * w * 0.18, -h * 0.55, 2.4, i % 2 ? '#ff6a5c' : '#ffe9a8');
      // mały śmigłowiec
      prostokat(-w * 0.16, -h * 0.94, w * 0.26, h * 0.22, '#e0382b', [8, 6, 5, 8]);
      prostokat(-w * 0.15, -h * 0.91, w * 0.1, h * 0.11, '#bfe9fa', [6, 1, 1, 4]);
      prostokat(w * 0.08, -h * 0.88, w * 0.2, h * 0.05, '#e0382b', 2);
      prostokat(w * 0.25, -h * 0.96, 3, h * 0.15, '#e0382b');
      kreska(-w * 0.15, -h * 0.67, w * 0.1, -h * 0.67, 2, '#1b2138');
      const smiglo = maloRuchu ? 1 : Math.abs(Math.sin(czas * 9));
      prostokat(-w * 0.03 - w * 0.24 * smiglo, -h, w * 0.48 * smiglo, 2.6, '#eef3f7');
      prostokat(-w * 0.52, -h * 0.24, w * 1.04, h * 0.24, e.akcent, 3);
    },
  },
  szklany: {
    wysokosc: 0.95,
    rysuj(e, w, h) {
      figura([-w * 0.5, 0, -w * 0.5, -h * 0.35, w * 0.4, -h, w * 0.5, -h * 0.94, w * 0.5, 0], e.sciana);
      figura([-w * 0.5, -h * 0.35, w * 0.4, -h, w * 0.4, -h * 0.82, -w * 0.5, -h * 0.16], jasniej(e.sciana, 0.35));
      for (const x of [-0.25, 0, 0.25]) kreska(x * w, -h * (0.35 + (x + 0.5) * 0.72), x * w, 0, 1.6, e.rama);
      kreska(-w * 0.5, -h * 0.2, w * 0.5, -h * 0.2, 1.6, e.rama);
      kreska(w * 0.44, -h * 0.95, w * 0.44, -h * 1.15, 2.4, e.rama);
      kolo(w * 0.44, -h * 1.16, 3.2, '#ff6a5c');
      prostokat(-w * 0.52, -h * 0.06, w * 1.04, h * 0.06, e.akcent, 2);
    },
  },
  iglica: {
    wysokosc: 1.35,
    rysuj(e, w, h) {
      const schodki = [[0.5, 0, 0.2], [0.38, 0.2, 0.18], [0.26, 0.38, 0.16], [0.15, 0.54, 0.12]];
      for (const [pol, y, wys] of schodki) {
        prostokat(-w * pol, -h * (y + wys), w * pol * 2, h * wys + 1, e.sciana);
        prostokat(-w * pol - 2, -h * (y + wys), w * pol * 2 + 4, h * 0.03, e.akcent, 1);
        prostokat(w * (pol - 0.07), -h * (y + wys), w * 0.07, h * wys, 'rgba(10, 15, 36, 0.22)');
        for (let i = -1; i <= 1; i++) {
          prostokat(i * w * pol * 0.55 - w * 0.028, -h * (y + wys * 0.72), w * 0.056, h * wys * 0.55, '#ffdf8a', [w * 0.028, w * 0.028, 0, 0]);
        }
      }
      figura([-w * 0.06, -h * 0.66, 0, -h, w * 0.06, -h * 0.66], '#f7e3bd');
      kolo(0, -h, 3.4, Math.sin(czas * 4) > 0 ? '#ff6a5c' : '#8c3a3a');
    },
  },
  obserwatorium: {
    wysokosc: 0.95,
    rysuj(e, w, h) {
      // teleskop wystaje z kopuły
      ctx.save();
      ctx.translate(w * 0.08, -h * 0.5);
      ctx.rotate(0.6);
      prostokat(-w * 0.06, -h * 0.5, w * 0.12, h * 0.5, '#eef0ff', 2);
      prostokat(-w * 0.08, -h * 0.54, w * 0.16, h * 0.1, e.akcent, 2);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(0, -h * 0.24, w * 0.44, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#c9ceff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -h * 0.24, w * 0.44, Math.PI, Math.PI * 1.35);
      ctx.lineTo(0, -h * 0.24);
      ctx.fillStyle = '#e6e8ff';
      ctx.fill();
      figura([w * 0.0, -h * 0.24, w * 0.1, -h * 0.74, w * 0.25, -h * 0.66, w * 0.14, -h * 0.24], '#28335c');
      prostokat(-w * 0.5, -h * 0.26, w, h * 0.26, e.sciana, 2);
      prostokat(-w * 0.53, -h * 0.3, w * 1.06, h * 0.08, e.akcent, 2);
      for (let i = -2; i <= 2; i++) kolo(i * w * 0.18, -h * 0.1, 4, '#ffdf8a');
    },
  },
};

// Rysuje dowolny element (parter, piętro, dach) tak, że (0, 0) to jego środek
function rysujElement(e, typ, w, ziarno, ile, proste) {
  const h = w * PROPORCJE;
  if (typ === 'dach') {
    const wys = h * DACHY[e.dach].wysokosc;
    ctx.save();
    ctx.translate(0, wys / 2);
    DACHY[e.dach].rysuj(e, w, wys);
    ctx.restore();
  } else if (typ === 'parter') {
    rysujParter(e, w, h);
  } else {
    rysujPietro(e, w, h, ziarno, ile, proste);
  }
}


// =====================================================
//   NIEBO I MIASTO W TLE
// =====================================================
function gradient(y1, y2, gora, dol) {
  const g = ctx.createLinearGradient(0, y1, 0, y2);
  g.addColorStop(0, gora);
  g.addColorStop(1, dol);
  return g;
}

// wysoko: ile pikseli nad ziemią jest kamera (0 = stoimy na ziemi)
function rysujNiebo(niebo, wysoko, ziemia) {
  const { W, H } = L;
  const kosmos = ogranicz(wysoko / (H * 3.2), 0, 1);
  ctx.fillStyle = gradient(0, H, mieszaj(niebo[0], '#04071a', kosmos), mieszaj(niebo[1], '#10173d', kosmos));
  ctx.fillRect(0, 0, W, H);

  // gwiazdy – im wyżej, tym więcej ich widać
  const ile = Math.round((W * H) / 9000);
  for (let i = 0; i < ile; i++) {
    const y = (los(i * 2.3) * H * 1.3 + wysoko * 0.05) % (H * 1.1);
    const jasnosc = (0.25 + 0.75 * kosmos) * (1 - (y / H) * (0.9 - kosmos * 0.7)) * (0.6 + 0.4 * Math.sin(czas * 1.5 + i));
    if (jasnosc <= 0.02) continue;
    ctx.globalAlpha = Math.min(1, jasnosc);
    const r = 1 + los(i * 5.1) * 1.4;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(los(i * 7.7) * W, y, r, r);
  }
  ctx.globalAlpha = 1;

  // księżyc
  const kr = ogranicz(Math.min(W, H) * 0.055, 20, 44);
  const kx = W * 0.82;
  const ky = H * 0.24 + wysoko * 0.04;
  kolo(kx, ky, kr * 1.7, 'rgba(255, 243, 207, 0.08)');
  kolo(kx, ky, kr, '#fff3cf');
  kolo(kx - kr * 0.3, ky - kr * 0.2, kr * 0.2, '#eeddb0');
  kolo(kx + kr * 0.35, ky + kr * 0.25, kr * 0.26, '#eeddb0');
  kolo(kx + kr * 0.1, ky - kr * 0.5, kr * 0.12, '#eeddb0');

  // dwa rzędy domów: dalszy jedzie wolniej niż bliższy
  rysujPanorame(1, ziemia + wysoko * 0.16, 0.36, mieszaj(niebo[0], niebo[1], 0.45), 0.35);
  rysujPanorame(2, ziemia + wysoko * 0.3, 0.24, mieszaj(niebo[0], niebo[1], 0.12), 0.75);
}

function rysujPanorame(nr, dol, wysokosc, kolor, swiatlo) {
  const { W, H } = L;
  if (dol - H * wysokosc > H) return;
  const szer = ogranicz(W / 16, 44, 84);
  for (let i = -1; i * szer < W + szer; i++) {
    const z = i * 17 + nr * 101;
    const w = szer * (0.82 + los(z) * 0.5);
    const h = H * wysokosc * (0.45 + los(z + 1) * 0.55);
    const x = i * szer;
    prostokat(x, dol - h, w, h + H, kolor);   // aż do dołu ekranu, żeby nie było dziury nad ulicą
    if (los(z + 2) < 0.3) prostokat(x + w * 0.46, dol - h - 16, 3, 16, kolor);
    ctx.fillStyle = `rgba(255, 214, 130, ${swiatlo})`;
    const kol = Math.floor(w / 13);
    for (let r = 0; r * 17 < h - 24; r++) {
      for (let k = 0; k < kol; k++) {
        if (los(z * 3 + r * 7 + k * 31) < 0.28) ctx.fillRect(x + 6 + k * 13, dol - h + 10 + r * 17, 5, 7);
      }
    }
  }
}

// Chmury wiszą na różnych wysokościach i powoli płyną
function rysujChmury() {
  const szer = L.VW + 300;
  for (let i = 0; i < 26; i++) {
    const y = -520 - i * 105 - los(i * 3.1) * 60;
    if (y < kamera.gora - 80 || y > kamera.gora + L.VH + 80) continue;
    const x = ((los(i * 9.4) * szer + czas * (5 + los(i) * 8)) % szer) - szer / 2 + kamera.x * 0.6;
    const r = 18 + los(i * 4.4) * 22;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.roundRect(x - r * 2.4, y, r * 4.8, r, r / 2);
    ctx.arc(x - r * 0.8, y + r * 0.1, r * 0.8, 0, Math.PI * 2);
    ctx.moveTo(x + r * 1.8, y);
    ctx.arc(x + r * 0.6, y - r * 0.2, r * 1.1, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function rysujDrzewo(x, r) {
  prostokat(x - 3, -r * 2.2, 6, r * 2.2, '#4a3326');
  kolo(x, -r * 2.4, r, '#2c6152');
  kolo(x - r * 0.3, -r * 2.7, r * 0.6, '#3d7d68');
}

function rysujLatarnie(x) {
  kolo(x, -78, 26, 'rgba(255, 223, 138, 0.12)');
  prostokat(x - 2, -76, 4, 76, '#12172e');
  prostokat(x - 6, -84, 12, 12, '#ffdf8a', 3);
  prostokat(x - 8, -87, 16, 4, '#12172e', 2);
}

// Ulica przed budynkiem (we współrzędnych świata, ziemia to y = 0)
function rysujUlice(lewy, prawy) {
  const w = prawy - lewy;
  for (let i = Math.floor(lewy / 190); i <= prawy / 190; i++) {
    if (Math.abs(i * 190 + 95) < 80) continue;
    rysujDrzewo(i * 190 + 95 + (los(i + 40) - 0.5) * 30, 18 + los(i + 80) * 9);
  }
  for (let i = Math.floor(lewy / 260); i <= prawy / 260; i++) if (i !== 0) rysujLatarnie(i * 260 - 100 * Math.sign(i));
  prostokat(lewy, 0, w, Math.max(400, L.VH), '#252c48');
  prostokat(lewy, 0, w, 16, '#59617f');
  prostokat(lewy, 14, w, 4, '#3b4263');
  ctx.fillStyle = '#8c93b3';
  for (let x = Math.floor(lewy / 60) * 60; x < prawy; x += 60) ctx.fillRect(x, 54, 32, 4);
}


// =====================================================
//   BUDOWA
// =====================================================
function rysujDzwig() {
  const y = goraDzwigu();
  const lewy = kamera.x - L.VW / 2 - 10;
  const prawy = kamera.x + L.VW / 2 + 10;
  // ramię z kratownicy
  prostokat(lewy, y - 14, prawy - lewy, 3.5, '#ffc933');
  prostokat(lewy, y - 2, prawy - lewy, 3.5, '#ffc933');
  ctx.beginPath();
  for (let x = Math.floor(lewy / 24) * 24; x < prawy; x += 24) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12, y - 12);
    ctx.lineTo(x + 24, y);
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d39a12';
  ctx.stroke();
  // wózek
  prostokat(dzwig.wozek - 17, y - 5, 34, 11, '#e0382b', 3);
  kolo(dzwig.wozek - 10, y - 5, 4, '#12172e');
  kolo(dzwig.wozek + 10, y - 5, 4, '#12172e');

  // lina i hak (pusta lina po puszczeniu piętra zwija się do góry)
  const wisi = element && faza !== 'spadanie';
  const wys = element ? wysElementu(element.typ) : 0;
  const dl = wisi ? Math.max(8, dzwig.lina - wys / 2 - 26) : 46;
  ctx.save();
  ctx.translate(dzwig.wozek, y + 4);
  ctx.rotate(-dzwig.kat);
  kreska(-3, 0, -3, dl, 1.8, '#cfd4e6');
  kreska(3, 0, 3, dl, 1.8, '#cfd4e6');
  prostokat(-8, dl - 8, 16, 10, '#ffc933', 3);
  ctx.beginPath();
  ctx.arc(0, dl + 7, 5, -Math.PI * 0.6, Math.PI * 0.8);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffc933';
  ctx.stroke();
  ctx.restore();
}

function rysujElementNaDzwigu() {
  if (!element) return;
  const wys = wysElementu(element.typ);
  const w = etap.szerokosc;
  ctx.save();
  ctx.translate(element.x, element.y);
  ctx.rotate(element.kat);
  if (faza !== 'spadanie') {
    const dol = element.typ === 'dach' ? wys / 2 - 8 : -wys / 2;
    kreska(0, -wys / 2 - 18, -w * 0.46, dol, 2, '#cfd4e6');
    kreska(0, -wys / 2 - 18, w * 0.46, dol, 2, '#cfd4e6');
  }
  rysujElement(etap, element.typ, w, element.ziarno, 0, false);
  ctx.restore();
}

// Promień pokazuje, gdzie spadnie piętro. Zielony = puszczaj!
function rysujPromien() {
  if (!etap.podpowiedz || !element || faza !== 'bujanie') return;
  const i = wieza.length - 1;
  const gora = goraWiezy();
  const w = etap.szerokosc;
  const odchylka = Math.abs(element.x - wieza[i].x - wychylenie(i)) / w;
  const dobrze = odchylka <= USTAWIENIA.celnosc.dobrze;
  const trafi = odchylka <= USTAWIENIA.celnosc.krzywo;
  const y = element.y + wysElementu(element.typ) / 2;
  ctx.globalAlpha = dobrze ? 0.42 : trafi ? 0.2 : 0.1;
  prostokat(element.x - w / 2, y, w, Math.max(0, (trafi ? gora : 0) - y), dobrze ? '#5dd694' : '#ffffff');
  ctx.globalAlpha = 1;
}

function rysujWieze() {
  const w = etap.szerokosc;
  let dol = 0;
  wieza.forEach((p, i) => {
    const wys = wysElementu(p.typ);
    const widac = dol - wys * 1.3 < kamera.gora + L.VH && dol > kamera.gora;
    if (widac) {
      // po uderzeniu piętro na chwilę się spłaszcza
      const splaszcz = 1 - 0.09 * Math.sin(Math.PI * p.ladowanie);
      ctx.save();
      ctx.translate(p.x + wychylenie(i), dol);
      ctx.scale(2 - splaszcz, splaszcz);
      ctx.translate(0, -wys / 2);
      rysujElement(etap, p.typ, w, p.ziarno, p.wprowadzeni, false);
      ctx.restore();
    }
    dol -= wys;
  });
}

function rysujGruz() {
  for (const b of gruz) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.kat);
    rysujElement(etap, b.typ, etap.szerokosc, b.ziarno, 0, false);
    ctx.restore();
  }
}

function rysujGosci() {
  for (const g of goscie) {
    if (g.t < 0) continue;
    ctx.globalAlpha = g.odlatuje ? ogranicz(3 - g.t, 0, 1) : ogranicz(g.t * 5, 0, 1);
    parasolkarz(g.x, g.y, g.ziarno, Math.sin(g.t * 4 + g.nr) * 0.18);
  }
  ctx.globalAlpha = 1;
}

function rysujEfekty() {
  for (const e of efekty) {
    const f = e.t / e.dlugosc;   // od 0 do 1
    ctx.globalAlpha = ogranicz((1 - f) * 1.6, 0, 1);
    if (e.typ === 'kurz') {
      kolo(e.x, e.y, e.r * (1 + f), 'rgba(222, 214, 205, 0.5)');
    } else if (e.typ === 'iskra') {
      kolo(e.x, e.y, e.r * (1 - f * 0.5), e.kolor);
    } else if (e.typ === 'cegla') {
      prostokat(e.x - e.r, e.y - e.r / 2, e.r * 2, e.r, e.kolor, 1);
    } else if (e.typ === 'ramka') {
      const d = f * 22;
      ctx.lineWidth = 5 * (1 - f) + 1;
      ctx.strokeStyle = '#5dd694';
      ctx.beginPath();
      ctx.roundRect(e.x - e.w / 2 - d, e.y - e.h / 2 - d, e.w + d * 2, e.h + d * 2, 6 + d / 2);
      ctx.stroke();
    } else if (e.typ === 'serce') {
      serce(e.x, e.y - f * 60, 14 + 8 * Math.sin(Math.min(1, f * 3) * Math.PI), '#ff5a52');
    } else if (e.typ === 'napis') {
      const rosnie = maloRuchu ? 1 : Math.min(1, 0.6 + f * 4);
      tekst(e.tekst, e.x, e.y - f * 34, e.rozmiar * rosnie, e.kolor, {
        rodzaj: e.rozmiar > 20 ? SZYLD : PISMO, gruby: 700, obrys: e.rozmiar * 0.28,
      });
    }
  }
  ctx.globalAlpha = 1;
}

function rysujBudowe() {
  const wysoko = Math.max(0, kamera.ziemia - L.H * 0.87);
  rysujNiebo(etap.niebo, wysoko, Math.min(kamera.ziemia, L.H * 0.87));

  L.VW = L.W / kamera.s;               // ile świata mieści się na ekranie
  L.VH = L.H / kamera.s;
  kamera.gora = -kamera.ziemia / kamera.s;

  ctx.save();
  if (trzesienie > 0 && !maloRuchu) {
    ctx.translate((Math.random() - 0.5) * trzesienie * 22, (Math.random() - 0.5) * trzesienie * 22);
  }
  ctx.translate(L.W / 2, kamera.ziemia);
  ctx.scale(kamera.s, kamera.s);
  ctx.translate(-kamera.x, 0);

  rysujChmury();
  if (kamera.ziemia < L.H + 150) rysujUlice(kamera.x - L.VW / 2 - 20, kamera.x + L.VW / 2 + 20);
  rysujPromien();
  rysujWieze();
  rysujGruz();
  if (stan !== 'final' && stan !== 'przegrana') rysujDzwig();
  rysujElementNaDzwigu();
  rysujGosci();
  rysujEfekty();
  ctx.restore();
}


// =====================================================
//   GÓRNY PASEK I PRZYCISKI
// =====================================================
function tloPaska() {
  prostokat(0, 0, L.W, L.hudH, '#171420');
  prostokat(0, L.hudH - 3, L.W, 3, '#ffc933');
}

function rysujPasek() {
  const { W, hudH } = L;
  tloPaska();
  const sr = hudH / 2 - 1;
  for (let i = 0; i < USTAWIENIA.zycia; i++) serce(26 + i * 29, sr, 11, i < zycia ? '#ff5a52' : '#423b4a');

  // z prawej: pauza i liczba mieszkańców
  if (stan === 'gra' || stan === 'pauza') {
    prostokat(W - 34, sr - 9, 6, 18, '#f3ecdf', 2);
    prostokat(W - 23, sr - 9, 6, 18, '#f3ecdf', 2);
    przyciski.push({ x: W - 56, y: 0, w: 56, h: hudH, akcja: przelaczPauze });
  }
  const mieszka = wieza.reduce((suma, p) => suma + p.wprowadzeni, 0);
  tekst(String(mieszka), W - 60, sr + 1, 22, '#ffc933', { rodzaj: SZYLD, wyrownaj: 'right' });
  ludzik(W - 60 - szerokoscTekstu(String(mieszka), 22, SZYLD) - 16, sr, 10, '#ffc933');

  // na środku: nazwa i które piętro
  const miejsce = W - 2 * 130;
  const ile = ilePieter();
  const ktore = stan === 'final' ? 'Gotowe!' : ile >= etap.pietra ? 'Dach!' : `Piętro ${ile + 1} z ${etap.pietra}`;
  let rozmiar = 17;
  const szer = szerokoscTekstu(etap.nazwa, rozmiar, SZYLD);
  if (szer > miejsce) rozmiar *= miejsce / szer;
  tekst(etap.nazwa, W / 2, sr - 10, rozmiar, '#f3ecdf', { rodzaj: SZYLD });
  tekst(ktore, W / 2, sr + 12, 14, '#c9bfb2');
}

// Mały budyneczek z boku pokazuje, ile pięter już stoi, a ile jeszcze brakuje
function rysujPostep() {
  const n = etap.pietra;
  const h = Math.min(15, (L.H * 0.6) / (n + 2));
  const w = 20;
  const x = 14;
  const dol = L.H * 0.5 + ((n + 1) * h) / 2;
  const ile = ilePieter();
  prostokat(x - 7, dol - (n + 1) * h - 12, w + 14, (n + 1) * h + 20, 'rgba(23, 20, 32, 0.6)', 8);
  for (let i = 0; i < n; i++) {
    const p = wieza[i + 1];
    const kolor = !p ? 'rgba(255, 255, 255, 0.2)' : '#ffc933';
    prostokat(x, dol - (i + 1) * h + 1, w, h - 2, kolor, 2);
  }
  const y = dol - n * h;
  figura([x - 3, y, x + w / 2, y - h * 1.1, x + w + 3, y], ile >= n ? '#ff5a52' : 'rgba(255, 255, 255, 0.2)');
}

function rysujPodpowiedzStukania() {
  if (!podpowiedzStukania || stan !== 'gra' || faza !== 'bujanie') return;
  const fs = L.fs;
  const napisy = ['Stuknij albo naciśnij spację,', 'kiedy promień zrobi się zielony!'];
  const y = L.H - fs * 4.6;
  const w = Math.max(...napisy.map((n) => szerokoscTekstu(n, fs, PISMO, 700))) + 40;
  prostokat(L.W / 2 - w / 2, y, w, fs * 3.8, 'rgba(23, 20, 32, 0.92)', 12);
  tekst(napisy[0], L.W / 2, y + fs * 1.2, fs, '#f3ecdf', { gruby: 700 });
  tekst(napisy[1], L.W / 2, y + fs * 2.6, fs, '#5dd694', { gruby: 700 });
}

// Przycisk: główny jest czerwony i wypukły jak na automacie, zwykły ma tylko obwódkę
function przycisk(x, y, w, h, napisPrzycisku, glowny, akcja) {
  if (glowny) {
    prostokat(x, y + 4, w, h, '#8c1a12', h / 2);
    prostokat(x, y, w, h, '#e0382b', h / 2);
  } else {
    prostokat(x, y, w, h, '#2f2836', h / 2);
  }
  let rozmiar = glowny ? 18 : 15;
  const szer = szerokoscTekstu(napisPrzycisku, rozmiar, SZYLD);
  if (szer > w - 24) rozmiar *= (w - 24) / szer;
  tekst(napisPrzycisku, x + w / 2, y + h / 2 + 1, rozmiar, glowny ? '#ffffff' : '#f3ecdf', { rodzaj: SZYLD });
  przyciski.push({ x, y, w, h, akcja });
}

// Panel z tekstem i przyciskami. Pierwszy przycisk jest główny, reszta stoi pod nim.
// naDole: true = przy dolnej krawędzi, false = na środku ekranu
function rysujPanel(wiersze, guziki, naDole) {
  const szer = Math.min(L.W - 20, 440);
  const wewn = szer - 40;
  const linie = [];
  let wys = 20;
  for (const w of wiersze) {
    if (w.gwiazdki !== undefined) {
      linie.push({ ...w, h: 50 });
      wys += 50;
      continue;
    }
    ctx.font = `${w.szyld ? 400 : 500} ${w.rozmiar}px ${w.szyld ? SZYLD : PISMO}`;
    for (const linia of zawijaj(w.tekst, wewn)) {
      const h = w.rozmiar * 1.4;
      linie.push({ ...w, tekst: linia, h });
      wys += h;
    }
  }
  wys += 14 + 50 + (guziki.length > 1 ? 56 : 0) + 18;
  const x = (L.W - szer) / 2;
  const y = naDole ? L.H - wys - 10 : Math.max(L.hudH + 8, (L.H - wys + L.hudH) / 2);
  if (naDole) wysokoscPanelu = wys + 10;

  prostokat(x, y, szer, wys, 'rgba(29, 24, 29, 0.96)', 16);
  prostokat(x + 16, y, szer - 32, 4, '#ffc933', [0, 0, 4, 4]);
  let yy = y + 20;
  for (const w of linie) {
    if (w.gwiazdki !== undefined) {
      for (let i = 0; i < 3; i++) {
        const r = i === 1 ? 23 : 19;
        gwiazdka(L.W / 2 + (i - 1) * 50, yy + 24, r, i < w.gwiazdki ? '#ffc933' : '#423b4a');
      }
    } else {
      tekst(w.tekst, L.W / 2, yy + w.h / 2, w.rozmiar, w.kolor || '#f3ecdf', { rodzaj: w.szyld ? SZYLD : PISMO });
    }
    yy += w.h;
  }
  yy += 14;
  przycisk(x + 20, yy, wewn, 46, guziki[0].tekst, true, guziki[0].akcja);
  yy += 62;
  const reszta = guziki.slice(1);
  const gw = (wewn - (reszta.length - 1) * 10) / reszta.length;
  reszta.forEach((g, i) => przycisk(x + 20 + i * (gw + 10), yy, gw, 40, g.tekst, false, g.akcja));
}

function rysujPanelKonca() {
  if (!panelGotowy()) return;
  const jeszczeRaz = { tekst: 'Jeszcze raz', akcja: () => nowaBudowa(nrEtapu) };
  const miasto = { tekst: 'Miasto', akcja: idzDoMiasta };

  if (stan === 'przegrana') {
    const ile = ilePieter();
    rysujPanel([
      { tekst: 'Ojej, koniec budowy!', rozmiar: 22, szyld: true, kolor: '#ffb27a' },
      {
        tekst: ile > 0 ? `Stoi już ${ile} ${slowoPietra(ile)} z ${etap.pietra}. Spróbuj jeszcze raz!` : 'Każdemu się zdarza. Spróbuj jeszcze raz!',
        rozmiar: 16,
      },
    ], [jeszczeRaz, miasto], true);
    return;
  }

  const n = wynik.mieszkancy;
  const wiersze = [
    { gwiazdki: wynik.gwiazdki },
    { tekst: `${n} ${slowoMieszkancy(n)}`, rozmiar: 24, szyld: true, kolor: '#ffc933' },
  ];
  if (wynik.rekord) wiersze.push({ tekst: 'To twój najlepszy taki budynek!', rozmiar: 16, kolor: '#5dd694' });
  else if (wynik.najlepszy > n) wiersze.push({ tekst: `Najlepszy wynik: ${wynik.najlepszy}`, rozmiar: 16, kolor: '#c9bfb2' });

  if (wynik.nowyPlac) {
    wiersze.push({ tekst: `Nowy plac budowy: ${ETAPY[nrEtapu + 1].nazwa}!`, rozmiar: 17, kolor: '#5dd694' });
  } else if (wynik.brakuje > 0) {
    wiersze.push({ tekst: `Na następny plac budowy brakuje: ${wynik.brakuje} ${slowoMieszkancy(wynik.brakuje)}. Układaj piętra równiej!`, rozmiar: 16 });
  } else if (nrEtapu === ETAPY.length - 1) {
    wiersze.push({ tekst: 'To najwyższa wieża w mieście!', rozmiar: 16, kolor: '#5dd694' });
  }
  const guziki = wynik.nastepnyOtwarty
    ? [{ tekst: 'Następny budynek', akcja: () => nowaBudowa(nrEtapu + 1) }, jeszczeRaz, miasto]
    : [jeszczeRaz, miasto];
  rysujPanel(wiersze, guziki, true);
}

function rysujPauze() {
  prostokat(0, L.hudH, L.W, L.H - L.hudH, 'rgba(8, 8, 18, 0.6)');
  rysujPanel([
    { tekst: 'Pauza', rozmiar: 28, szyld: true, kolor: '#ffc933' },
  ], [
    { tekst: 'Buduj dalej', akcja: przelaczPauze },
    { tekst: 'Od nowa', akcja: () => nowaBudowa(nrEtapu) },
    { tekst: 'Miasto', akcja: idzDoMiasta },
  ], false);
}


// =====================================================
//   MIASTO – wybór placu budowy
// =====================================================
function ukladMiasta() {
  const { W, H, hudH } = L;
  const kolumny = W >= 760 ? ETAPY.length : 4;
  const rzedy = Math.ceil(ETAPY.length / kolumny);
  const naglowek = H < 480 ? 52 : 108;         // miejsce na tytuł
  const podpis = 62;                           // miejsce na nazwę i gwiazdki pod budynkiem
  const szer = Math.min(W - 12, 1180);
  const wys = (H - hudH - naglowek - 8) / rzedy;
  return { kolumny, rzedy, naglowek, podpis, x: (W - szer) / 2, y: hudH + naglowek, kom: szer / kolumny, wys };
}

// Budynek zbudowany przez gracza: dokładnie tak krzywy, jak go ułożył
function rysujMiniature(e, budynek, srodek, dol, szer, wys) {
  const w = e.szerokosc;
  const h = w * PROPORCJE;
  const calosc = h * (1 + e.pietra + DACHY[e.dach].wysokosc);
  const skala = Math.min((szer * 0.62) / w, wys / calosc);
  ctx.save();
  ctx.translate(srodek, dol);
  ctx.scale(skala, skala);
  // środek całego budynku, żeby krzywa wieża nie wyszła poza swój plac
  const sr = budynek.x.reduce((a, b) => a + b, 0) / budynek.x.length;
  ctx.translate(-sr, -h / 2);
  budynek.x.forEach((x, i) => {
    ctx.save();
    ctx.translate(x, -i * h);
    rysujElement(e, i === 0 ? 'parter' : 'pietro', w, i + 1, budynek.m[i], true);
    ctx.restore();
  });
  ctx.translate(budynek.dach, -budynek.x.length * h + h / 2 - (h * DACHY[e.dach].wysokosc) / 2);
  rysujElement(e, 'dach', w, 1, 0, true);
  ctx.restore();
}

// Plac, na którym jeszcze nic nie stoi
function rysujPustyPlac(e, srodek, dol, szer, zamkniety) {
  const w = szer * 0.62;
  if (!zamkniety) {
    const skala = w / e.szerokosc;
    ctx.save();
    ctx.translate(srodek, dol - (e.szerokosc * PROPORCJE * skala) / 2);
    ctx.scale(skala, skala);
    rysujElement(e, 'parter', e.szerokosc, 1, 0, true);
    ctx.restore();
    return;
  }
  // płot z desek
  const h = w * 0.46;
  for (let i = 0; i < 6; i++) {
    const x = srodek - w / 2 + (i * w) / 6;
    figura([x + 1, dol, x + 1, dol - h * 0.86, x + w / 12, dol - h, x + w / 6 - 1, dol - h * 0.86, x + w / 6 - 1, dol], i % 2 ? '#6d6788' : '#7d7799');
  }
  prostokat(srodek - w / 2, dol - h * 0.66, w, h * 0.12, '#4b4660');
  klodka(srodek, dol - h * 0.42, Math.min(15, w * 0.15), '#ffc933');
}

function rysujMiasto() {
  const { W, H, fs } = L;
  const u = ukladMiasta();
  const niebo = ETAPY[wybranyPlac].niebo;
  rysujNiebo(niebo, 0, H - u.podpis);
  // przyciemnienie u góry, żeby napisy były czytelne
  ctx.fillStyle = gradient(0, u.y + 60, 'rgba(8, 12, 30, 0.75)', 'rgba(8, 12, 30, 0)');
  ctx.fillRect(0, 0, W, u.y + 60);

  if (u.naglowek > 60) {
    tekst('Wieżowiec', W / 2, L.hudH + 46, Math.min(46, W / 9), '#ffc933', { rodzaj: SZYLD, obrys: 8 });
    tekst('Stuknij plac budowy i układaj piętra!', W / 2, L.hudH + 86, fs, '#f3ecdf');
  } else {
    tekst('Wieżowiec', W / 2, L.hudH + 26, 26, '#ffc933', { rodzaj: SZYLD, obrys: 6 });
  }

  const polecany = nastepnyPlac();
  for (let r = 0; r < u.rzedy; r++) {
    const ulica = u.y + (r + 1) * u.wys - u.podpis;
    prostokat(0, ulica, W, u.podpis + 8, '#1b2038');
    prostokat(0, ulica, W, 5, '#59617f');
  }
  ETAPY.forEach((e, i) => {
    const srodek = u.x + ((i % u.kolumny) + 0.5) * u.kom;
    const rzad = Math.floor(i / u.kolumny);
    const gora = u.y + rzad * u.wys;
    const dol = gora + u.wys - u.podpis;
    const budynek = zapis.budynki[e.id];
    const zamkniety = !otwarty(i);
    const drzy = drzeniePlacu.nr === i ? Math.sin(drzeniePlacu.t * 50) * 10 * drzeniePlacu.t : 0;
    przyciski.push({ x: srodek - u.kom / 2, y: gora, w: u.kom, h: u.wys, akcja: () => wybierzPlac(i) });

    if (i === wybranyPlac) {
      // światło reflektora na wybranym placu
      ctx.fillStyle = gradient(gora, dol, 'rgba(255, 223, 138, 0)', 'rgba(255, 223, 138, 0.32)');
      ctx.fillRect(srodek - u.kom * 0.46, gora, u.kom * 0.92, dol - gora);
      prostokat(srodek - u.kom * 0.46, dol, u.kom * 0.92, 5, '#ffc933');
    }

    let szczyt = dol - u.kom * 0.52;
    if (budynek) {
      rysujMiniature(e, budynek, srodek, dol, u.kom, u.wys - u.podpis - 34);
      szczyt = gora + 30;
    } else {
      rysujPustyPlac(e, srodek + drzy, dol, u.kom, zamkniety);
    }
    // skacząca strzałka: tu teraz budujemy
    if (i === polecany && !budynek) {
      const y = szczyt - 22 - (maloRuchu ? 0 : Math.abs(Math.sin(czas * 3)) * 10);
      figura([srodek - 13, y - 14, srodek + 13, y - 14, srodek, y + 4], '#ff5a52');
      prostokat(srodek - 5, y - 30, 10, 17, '#ff5a52');
    }

    // podpis
    const rozmiar = ogranicz(u.kom / 9, 11, 15);
    ctx.font = `500 ${rozmiar}px ${PISMO}`;
    const linie = zawijaj(e.nazwa, u.kom - 8);
    const y0 = dol + (linie.length > 1 ? 16 : 22);
    linie.forEach((l, k) => tekst(l, srodek, y0 + k * rozmiar * 1.15, rozmiar, zamkniety ? '#a59fb8' : '#f3ecdf'));
    const y1 = dol + 50;
    if (budynek) {
      const ilu = String(budynek.mieszkancy);
      const lewa = srodek - (62 + szerokoscTekstu(ilu, 14, PISMO, 700)) / 2;   // żeby całość była na środku
      for (let k = 0; k < 3; k++) gwiazdka(lewa + 6 + k * 14, y1, 6.5, k < budynek.gwiazdki ? '#ffc933' : '#4a4560');
      ludzik(lewa + 53, y1, 6, '#f3ecdf');
      tekst(ilu, lewa + 62, y1 + 1, 14, '#f3ecdf', { gruby: 700, wyrownaj: 'left' });
    } else if (zamkniety) {
      const brak = e.potrzeba - zapis.mieszkancy;
      const t = `jeszcze ${brak}`;
      const sz = szerokoscTekstu(t, 13, PISMO, 700);
      ludzik(srodek - sz / 2 - 3, y1, 6, '#ffc933');
      tekst(t, srodek + 7, y1 + 1, 13, '#ffc933', { gruby: 700 });
    } else {
      tekst(`${e.pietra} ${slowoPietra(e.pietra)}`, srodek, y1 + 1, 13, '#c9bfb2');
    }
  });

  // górny pasek
  tloPaska();
  const sr = L.hudH / 2 - 1;
  figura([16, sr, 28, sr - 9, 28, sr + 9], '#f3ecdf');
  tekst('Menu gier', 36, sr + 1, 16, '#f3ecdf', { wyrownaj: 'left' });
  przyciski.push({ x: 0, y: 0, w: 124, h: L.hudH, akcja: idzDoMenu });
  ikonaDzwieku(W - 32, sr, 13, '#f3ecdf');
  przyciski.push({ x: W - 60, y: 0, w: 60, h: L.hudH, akcja: () => { wyciszone = !wyciszone; } });
  const n = zapis.mieszkancy;
  const opis = W > 560 ? `${n} ${slowoMieszkancy(n)} w mieście` : String(n);
  const sz = szerokoscTekstu(opis, 18, SZYLD);
  ludzik(W / 2 - sz / 2 - 4, sr, 10, '#ffc933');
  tekst(opis, W / 2 + 12, sr + 1, 18, '#ffc933', { rodzaj: SZYLD });
}


// =====================================================
//   CAŁY EKRAN
// =====================================================
function rysuj() {
  przyciski = [];
  if (stan === 'miasto') {
    rysujMiasto();
    return;
  }
  rysujBudowe();
  if (stan === 'gra' || stan === 'pauza') rysujPostep();
  rysujPodpowiedzStukania();
  rysujPasek();
  if (stan === 'pauza') rysujPauze();
  if (stan === 'final' || stan === 'przegrana') rysujPanelKonca();
}
