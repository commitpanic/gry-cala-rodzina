'use strict';

// =====================================================
//   JAZDA HELENKI – rysowanie
//   (pomocniki, pojazdy, ozdoby, przeszkody i to, co stoi przy drodze)
//
//   Każdy rysunek stoi w punkcie (0, 0), a do góry idzie na minusie.
//   Pojazd ma 100 kresek szerokości.
// =====================================================

const plotno = document.getElementById('gra');
let ctx = plotno.getContext('2d');   // na czym teraz rysujemy (kafelki w garażu mają własne płótna)

// ---------- POMOCNIKI ----------
const ogranicz = (v, min, max) => Math.max(min, Math.min(max, v));

function rysujNa(inny, co) {
  const stary = ctx;
  ctx = inny;
  try { co(); } finally { ctx = stary; }
}

// Rysuje w przesuniętym, powiększonym i obróconym miejscu
function ustawione(x, y, skala, kat, co) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(kat);
  ctx.scale(skala, skala);
  co();
  ctx.restore();
}

function elipsa(x, y, rx, ry, kolor) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = kolor;
  ctx.fill();
}
const kolo = (x, y, r, kolor) => elipsa(x, y, r, r, kolor);

function ramka(x, y, w, h, r, kolor) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = kolor;
  ctx.fill();
}

function wielokat(p, kolor) {
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function linia(p, kolor, grubosc) {
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.strokeStyle = kolor;
  ctx.lineWidth = grubosc;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.stroke();
}

function sciezka(d, kolor, obrys, grubosc) {
  const p = new Path2D(d);
  if (kolor) { ctx.fillStyle = kolor; ctx.fill(p); }
  if (obrys) { ctx.strokeStyle = obrys; ctx.lineWidth = grubosc; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}

// Miesza dwa kolory: ile = 0 to pierwszy, 1 to drugi
function mieszaj(a, b, ile) {
  const na = parseInt(a.slice(1), 16);
  const nb = parseInt(b.slice(1), 16);
  const cz = (p) => Math.round(((na >> p) & 255) * (1 - ile) + ((nb >> p) & 255) * ile);
  return `rgb(${cz(16)}, ${cz(8)}, ${cz(0)})`;
}
const ciemniej = (k, ile) => mieszaj(k, '#1a1038', ile);
const jasniej = (k, ile) => mieszaj(k, '#ffffff', ile);

// Lakier pojazdu: zwykły kolor (jaśniejszy u góry) albo tęcza
function lakier(kolor, x1, y1, x2, y2) {
  const g = kolor.teczowy ? ctx.createLinearGradient(x1, 0, x2, 0) : ctx.createLinearGradient(0, y1, 0, y2);
  if (kolor.teczowy) {
    TECZA.forEach((k, i) => g.addColorStop(i / (TECZA.length - 1), k));
  } else {
    g.addColorStop(0, jasniej(kolor.kolor, 0.28));
    g.addColorStop(0.45, kolor.kolor);
    g.addColorStop(1, ciemniej(kolor.kolor, 0.25));
  }
  return g;
}

const SERCE = 'M0 9 C-14 -1 -9 -11 -3.5 -9.5 C-1 -9 0 -6 0 -6 C0 -6 1 -9 3.5 -9.5 C9 -11 14 -1 0 9 Z';

function rysujGwiazde(r, kolor, obrys) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const k = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.5 : r;
    ctx.lineTo(Math.cos(k) * d, Math.sin(k) * d);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  if (obrys) { ctx.strokeStyle = obrys; ctx.lineWidth = r * 0.3; ctx.stroke(); }
  ctx.fillStyle = kolor;
  ctx.fill();
}


// =====================================================
//   OZDOBY
// =====================================================

// Naklejki mają promień około 10
const NAKLEJKI = {
  brak() {},
  serce() { sciezka(SERCE, '#ff3d6e', '#ffffff', 2.4); sciezka(SERCE, '#ff3d6e'); },
  gwiazda() { rysujGwiazde(10, '#ffd23f', '#ffffff'); },
  kwiatek() {
    for (let i = 0; i < 6; i++) kolo(Math.cos(i * 1.047) * 6.5, Math.sin(i * 1.047) * 6.5, 4.6, '#ffffff');
    kolo(0, 0, 4.6, '#ffb829');
  },
  piorun() {
    const p = 'M3 -11 L-7 2 H-1 L-3 11 L7 -3 H1 Z';
    sciezka(p, null, '#ffffff', 4);
    sciezka(p, '#ffb300');
  },
  kotek() {
    wielokat([-9, -1, -8.5, -11, -1, -6], '#ffffff');
    wielokat([9, -1, 8.5, -11, 1, -6], '#ffffff');
    elipsa(0, 1, 10, 8, '#ffffff');
    for (const s of [-1, 1]) {
      kolo(s * 4, 0, 1.6, '#2a1f45');
      linia([s * 6, 4, s * 12, 3], '#2a1f45', 0.9);
    }
    wielokat([-1.6, 3, 1.6, 3, 0, 5], '#ff6f9c');
  },
  platek() {
    for (let i = 0; i < 6; i++) {
      ustawione(0, 0, 1, (i * Math.PI) / 3, () => linia([0, 0, 0, -10], '#ffffff', 2.2));
      ustawione(0, 0, 1, (i * Math.PI) / 3, () => linia([-3, -9, 0, -6, 3, -9], '#ffffff', 1.8));
    }
  },
};

// To, co stoi na dachu auta albo na czapce Helenki. t = czas (dla śmigiełka)
const NA_GORZE = {
  brak() {},
  kokarda() {
    sciezka('M0 -7 C-10 -20 -22 -17 -20 -7 C-22 2 -10 4 0 -7 C10 -20 22 -17 20 -7 C22 2 10 4 0 -7 Z', '#ff4f8b', '#d62e6b', 1.5);
    ramka(-4.5, -11.5, 9, 9, 3, '#ffd23f');
  },
  uszy() {
    for (const s of [-1, 1]) {
      sciezka(`M${s * 6} 1 L${s * 18} -20 L${s * 25} 3 Z`, '#4a3b63', '#4a3b63', 3);
      sciezka(`M${s * 11} 0 L${s * 17.5} -13 L${s * 21} 1 Z`, '#ff9dbd');
    }
  },
  rogi() {
    for (const s of [-1, 1]) {
      linia([s * 6, 1, s * 12, -12, s * 22, -24], '#9a6236', 4.5);
      linia([s * 12, -12, s * 24, -11], '#9a6236', 4);
      linia([s * 16, -17, s * 13, -28], '#9a6236', 4);
    }
  },
  krolik() {
    for (const s of [-1, 1]) ustawione(s * 9, 0, 1, s * 0.22, () => {
      elipsa(0, -17, 7, 19, '#ffffff');
      elipsa(0, -16, 3.4, 13, '#ffb3cb');
    });
  },
  smiglo(t) {
    linia([0, 1, 0, -14], '#5b4f7d', 3);
    const w = Math.cos(t * 16) * 23;
    elipsa(-w / 2, -15, Math.abs(w / 2) + 1, 3.6, '#ff4d5e');
    elipsa(w / 2, -15, Math.abs(w / 2) + 1, 3.6, '#3f9cf5');
    kolo(0, -16, 3.6, '#ffd23f');
  },
  korona() {
    sciezka('M-17 2 L-20 -17 L-9 -8 L0 -22 L9 -8 L20 -17 L17 2 Z', '#ffc933', '#d9930f', 1.8);
    kolo(0, -4, 3, '#ff3d6e');
    kolo(-10, -3, 2.2, '#3f9cf5');
    kolo(10, -3, 2.2, '#3f9cf5');
    for (const [x, y] of [[-20, -17], [0, -22], [20, -17]]) kolo(x, y, 2.6, '#fff1b8');
  },
};

// Głowy pasażerów widziane od tyłu, promień 13, środek w (0, 0)
const PASAZEROWIE = {
  brak() {},
  mis() { for (const s of [-1, 1]) { kolo(s * 10, -10, 6, '#a86d3d'); } kolo(0, 0, 13.5, '#bd7e49'); elipsa(0, 3, 6, 5, '#b07341'); },
  kot() {
    for (const s of [-1, 1]) wielokat([s * 2, -9, s * 12, -21, s * 13, -2], '#f28a34');
    kolo(0, 0, 13, '#ff9d45');
    for (const x of [-5, 0, 5]) linia([x, -11, x * 0.8, -4], '#c9661b', 2.2);
  },
  pies() {
    kolo(0, 0, 13, '#f2dfc0');
    elipsa(5, -5, 6, 5, '#c08b56');
    for (const s of [-1, 1]) ustawione(s * 12, -5, 1, -s * 0.35, () => elipsa(0, 7, 5, 11, '#9c6a3c'));
  },
  panda() { for (const s of [-1, 1]) kolo(s * 10, -10, 6, '#2b2838'); kolo(0, 0, 13.5, '#fafafa'); },
  jednorozec() {
    wielokat([-3.5, -11, 3.5, -11, 0, -32], '#ffc933');
    linia([-2, -16, 2.4, -18], '#fff1b8', 1.5);
    for (const s of [-1, 1]) wielokat([s * 5, -10, s * 12, -21, s * 13, -5], '#ffffff');
    kolo(0, 0, 13, '#ffffff');
    ['#ff7fb4', '#b98cff', '#6fc6ff'].forEach((k, i) => elipsa(0, -9 + i * 8, 6 - i * 0.6, 6, k));
  },
};

// Helenka od tyłu: brązowe włosy i dwa kucyki, a na sankach jeszcze czapka
function rysujHelenke(czapka, t) {
  const machanie = Math.sin(t * 7) * 0.12;
  for (const s of [-1, 1]) ustawione(s * 11, 3, 1, -s * (0.5 + machanie), () => {
    elipsa(0, 9, 5, 11, '#6b3f26');
    kolo(0, 0, 3.4, '#ff5fa2');
  });
  kolo(0, 0, 13.5, '#7d4b2e');
  linia([0, -12, 0, 12], '#6b3f26', 1.6);
  if (czapka) {
    sciezka('M-14 -1 C-14 -21 14 -21 14 -1 Z', '#e5263f');
    ramka(-15.5, -5, 31, 7.5, 3.7, '#ffffff');
  }
}


// =====================================================
//   POJAZDY (widok od tyłu)
//   w = wygląd: { kolor, naklejka, gora, pasazer, slad }
// =====================================================
function rysujPojazd(rodzaj, w, t, skret = 0) {
  const kolor = znajdzOzdobe('kolor', w.kolor);
  elipsa(0, -1, 54, 7, 'rgba(20, 12, 45, 0.35)');
  if (rodzaj === 'auto') rysujAuto(kolor, w, t, skret);
  else rysujSanki(kolor, w, t, skret);
}

function rysujAuto(kolor, w, t, skret) {
  const podskok = Math.sin(t * 24) * 0.5;
  // koła
  for (const s of [-1, 1]) {
    ramka(s * 38 - 9, -23, 18, 23, 5, '#22202e');
    for (const y of [-18, -12, -6]) linia([s * 38 - 6, y, s * 38 + 6, y], '#3d3a4e', 1.6);
  }
  ustawione(0, podskok, 1, skret * 0.05, () => {
    // kabina z tylną szybą, przez którą widać pasażerów
    sciezka('M-41 -48 C-37 -70 -33 -84 -24 -85 H24 C33 -84 37 -70 41 -48 Z', lakier(kolor, -41, -86, 41, -40));
    ctx.save();
    const szyba = new Path2D('M-33 -48 C-31 -64 -28 -77 -22 -78 H22 C28 -77 31 -64 33 -48 Z');
    ctx.fillStyle = '#24325c';
    ctx.fill(szyba);
    ctx.clip(szyba);
    wielokat([-40, -40, -40, -90, 8, -90, -16, -40], '#2f427a');
    const sama = w.pasazer === 'brak';
    ustawione(sama ? 0 : -14, -56 - podskok, 0.92, 0, () => rysujHelenke(false, t));
    if (!sama) ustawione(15, -55 + podskok, 0.92, 0, () => PASAZEROWIE[w.pasazer]());
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke(szyba);
    ustawione(0, -85, 1, 0, () => NA_GORZE[w.gora](t));

    // tył auta: bagażnik, zderzak, światła
    sciezka('M-49 -14 C-51 -36 -46 -49 -38 -50 H38 C46 -49 51 -36 49 -14 Q48 -9 42 -9 H-42 Q-48 -9 -49 -14 Z', lakier(kolor, -49, -50, 49, -9));
    linia([-37, -46, 37, -46], 'rgba(255, 255, 255, 0.55)', 2.4);
    sciezka('M-27 -20 V-41 Q-27 -43 -25 -43 H25 Q27 -43 27 -41 V-20', null, 'rgba(26, 16, 56, 0.28)', 1.4);
    for (const s of [-1, 1]) {
      ramka(s * 38 - 8, -40, 16, 13, 5.5, '#8f1230');
      ramka(s * 38 - 6, -38, 12, 7, 3.5, '#ff4358');
      kolo(s * 38 - 2.5, -35.5, 1.8, '#ffd0d0');
    }
    ramka(-47, -17, 94, 9, 4.5, '#e9e7f3');
    ramka(-47, -12, 94, 4, 2, '#b8b3cf');
    ramka(-14, -20.5, 28, 9, 2.5, '#ffffff');
    ctx.fillStyle = '#2a1f45';
    ctx.font = '900 7px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HELA', 0, -15.6);
    ustawione(0, -32, 1, 0, () => NAKLEJKI[w.naklejka]());
  });
}

function rysujSanki(kolor, w, t, skret) {
  const sama = w.pasazer === 'brak';
  const podskok = Math.sin(t * 17) * 0.7;
  ustawione(0, podskok, 1, skret * 0.12, () => {
    // Helenka i pasażer siedzą przed oparciem
    const osoba = (x, kurtka, glowa) => ustawione(x, 0, 1, -skret * 0.08, () => {
      sciezka('M-18 -24 C-20 -48 -13 -57 0 -57 C13 -57 20 -48 18 -24 Z', kurtka);
      glowa();
    });
    if (!sama) osoba(20, '#4a9de8', () => {
      ustawione(0, -69, 1, 0, () => PASAZEROWIE[w.pasazer]());
      ramka(-11, -60, 22, 7, 3.5, '#ffd23f');
    });
    osoba(sama ? 0 : -20, '#8a5cf0', () => {
      ustawione(0, -70, 1.05, 0, () => rysujHelenke(true, t));
      ramka(-11, -60, 22, 7, 3.5, '#ffd23f');
      linia([6, -56, 9 + Math.sin(t * 9) * 2, -42], '#ffd23f', 6);
      // pompon, a jeśli jest ozdoba, to ona zamiast pompona
      if (w.gora === 'brak') kolo(0, -88, 6, '#ffffff');
      else ustawione(0, -84, 0.85, 0, () => NA_GORZE[w.gora](t));
    });

    // płozy
    for (const s of [-1, 1]) {
      linia([s * 33, -20, s * 37, -4], '#8a5a34', 5);
      linia([s * 37, -14, s * 38, -2], '#dfe6f5', 5.5);
      linia([s * 34, -2, s * 42, -2], '#aab6d3', 3.5);
    }
    linia([-34, -11, 34, -11], '#8a5a34', 4);
    // siedzenie i oparcie z naklejką
    ramka(-45, -24, 90, 8, 4, '#a9713f');
    sciezka('M-42 -21 V-40 Q-42 -51 -30 -51 Q0 -57 30 -51 Q42 -51 42 -40 V-21 Z', lakier(kolor, -42, -56, 42, -20));
    linia([-31, -47, 0, -50, 31, -47], 'rgba(255, 255, 255, 0.5)', 2.4);
    for (const x of [-26, 26]) linia([x, -42, x, -26], 'rgba(26, 16, 56, 0.22)', 2.4);
    ustawione(0, -36, 1.1, 0, () => NAKLEJKI[w.naklejka]());
  });
}


// =====================================================
//   OBRAZKI: przeszkody i to, co stoi przy drodze
//   w, h = wielkość rysunku, rysuj = jak go narysować
// =====================================================
function rysujBuzie(x, y, s, smutna) {
  for (const z of [-1, 1]) {
    elipsa(x + z * 9 * s, y, 4 * s, 5.4 * s, '#1d2352');
    kolo(x + z * 9 * s + 1.4 * s, y - 2 * s, 1.6 * s, '#ffffff');
    elipsa(x + z * 16 * s, y + 7 * s, 4 * s, 2.6 * s, 'rgba(255, 130, 170, 0.8)');
  }
  ctx.beginPath();
  if (smutna) ctx.ellipse(x, y + 9 * s, 3 * s, 4 * s, 0, 0, Math.PI * 2);
  else ctx.arc(x, y + 6 * s, 5 * s, 0, Math.PI);
  ctx.fillStyle = '#1d2352';
  ctx.fill();
}

function rysujKrople(jasny, kolor, ciemny, smutna) {
  const d = 'M0 -112 C10 -84 44 -62 44 -36 C44 -12 24 -1 0 -1 C-24 -1 -44 -12 -44 -36 C-44 -62 -10 -84 0 -112 Z';
  const g = ctx.createRadialGradient(-14, -52, 4, 0, -38, 62);
  g.addColorStop(0, jasny);
  g.addColorStop(0.55, kolor);
  g.addColorStop(1, ciemny);
  sciezka(d, g, 'rgba(255, 255, 255, 0.75)', 3);
  sciezka('M-32 -40 C-31 -54 -22 -62 -15 -70', null, '#ffffff', 6);
  rysujBuzie(4, -38, 1.15, smutna);
}

function rysujSwierk(ciemny, jasny, snieg) {
  ramka(-7, -20, 14, 20, 3, '#5e4030');
  for (let i = 0; i < 4; i++) {
    const y = -14 - i * 36;
    const w = 58 - i * 11;
    sciezka(`M0 ${y - 62} L${w} ${y} Q0 ${y + 13} ${-w} ${y} Z`, i % 2 ? jasny : ciemny);
    if (snieg) sciezka(`M0 ${y - 62} L${w * 0.62} ${y - 23} Q${w * 0.35} ${y - 30} ${w * 0.15} ${y - 20} Q${-w * 0.2} ${y - 32} ${-w * 0.62} ${y - 23} Z`, '#f2f6ff');
  }
}

const drewno = '#b9793f';
const drewnoC = '#8f5829';

const OBRAZKI = {
  kropla1: { w: 100, h: 116, rysuj: () => rysujKrople('#c9f1ff', '#4db8f7', '#1b6fd0') },
  kropla2: { w: 100, h: 116, rysuj: () => rysujKrople('#d6f7ff', '#5fd3ee', '#1c8cc0', true) },
  kropla3: { w: 100, h: 116, rysuj: () => rysujKrople('#dcdcff', '#7d9cff', '#3f51cf') },

  kanapa: { w: 130, h: 78, rysuj() {
    for (const x of [-50, 50]) ramka(x - 5, -10, 10, 10, 2, drewnoC);
    ramka(-54, -74, 108, 56, 16, '#d9365f');
    ramka(-46, -66, 44, 34, 9, '#f0557c');
    ramka(2, -66, 44, 34, 9, '#f0557c');
    ramka(-50, -36, 100, 28, 8, '#b82549');
    ramka(-46, -38, 92, 15, 7, '#ff7295');
    for (const s of [-1, 1]) ramka(s * 53 - 11, -52, 22, 46, 10, '#e2436b');
    ustawione(26, -44, 1, 0.2, () => ramka(-11, -11, 22, 22, 6, '#ffd23f'));
  } },
  fotel: { w: 100, h: 92, rysuj() {
    for (const x of [-32, 32]) ramka(x - 5, -10, 10, 10, 2, drewnoC);
    ramka(-34, -88, 68, 66, 22, '#2f9c86');
    ramka(-25, -78, 50, 42, 14, '#45bfa4');
    ramka(-30, -40, 60, 32, 8, '#23806d');
    ramka(-27, -42, 54, 16, 7, '#5fd6ba');
    for (const s of [-1, 1]) ramka(s * 35 - 11, -54, 22, 48, 10, '#35ab92');
  } },
  krzeslo: { w: 76, h: 110, rysuj() {
    for (const x of [-24, 24]) { ramka(x - 4, -104, 8, 100, 4, drewnoC); ramka(x * 1.15 - 4.5, -46, 9, 46, 4, drewno); }
    ramka(-28, -104, 56, 14, 6, '#ffb02e');
    ramka(-25, -82, 50, 11, 5, '#ffb02e');
    ramka(-33, -54, 66, 13, 6, '#ff8a2b');
    linia([-26, -20, 26, -20], drewnoC, 5);
  } },
  stol: { w: 134, h: 104, rysuj() {
    for (const x of [-44, 44]) { ramka(x * 0.8 - 4, -60, 8, 50, 3, drewnoC); ramka(x - 6, -62, 12, 62, 4, drewno); }
    ramka(-62, -72, 124, 14, 7, '#d6935a');
    ramka(-62, -62, 124, 5, 2, drewnoC);
    // wazon z kwiatkiem
    linia([0, -84, 0, -94], '#3fa858', 3);
    sciezka('M-9 -72 Q-13 -82 -6 -88 H6 Q13 -82 9 -72 Z', '#5aa9f5');
    ustawione(0, -95, 0.75, 0, () => { for (let i = 0; i < 6; i++) kolo(Math.cos(i * 1.047) * 6, Math.sin(i * 1.047) * 6, 4.6, '#ff6fa8'); kolo(0, 0, 4.6, '#ffd23f'); });
  } },
  szafa: { w: 100, h: 142, rysuj() {
    for (const x of [-34, 34]) ramka(x - 6, -9, 12, 9, 2, drewnoC);
    ramka(-45, -138, 90, 132, 8, '#7d5bd1');
    ramka(-49, -140, 98, 12, 5, '#9a7bea');
    for (const s of [-1, 1]) {
      ramka(s * 20.5 - 17.5, -122, 35, 108, 5, '#a78bf2');
      ramka(s * 20.5 - 11.5, -115, 23, 40, 4, '#8f70e0');
      ramka(s * 20.5 - 11.5, -65, 23, 42, 4, '#8f70e0');
      kolo(s * 7, -68, 3.6, '#ffd23f');
    }
  } },
  lampa: { w: 80, h: 146, rysuj() {
    elipsa(0, -5, 26, 5, '#4a4468');
    linia([0, -6, 0, -100], '#6a6390', 6);
    elipsa(0, -102, 38, 32, 'rgba(255, 226, 120, 0.3)');
    sciezka('M-18 -142 H18 L34 -96 Q0 -88 -34 -96 Z', '#ffd45c');
    sciezka('M-34 -96 Q0 -88 34 -96', null, '#ff8a2b', 5);
    linia([16, -90, 16, -74], '#ff8a2b', 2.4);
    kolo(16, -72, 3.4, '#ff5fa2');
  } },

  gwiazdka: { w: 72, h: 72, rysuj() {
    ustawione(0, -34, 1, 0, () => {
      rysujGwiazde(27, '#ffc21f', '#fff4c4');
      rysujGwiazde(15, '#ffe27a');
    });
  } },

  // ---------- przy torze ----------
  drzewo: { w: 130, h: 176, rysuj() {
    ramka(-9, -64, 18, 64, 5, '#7a5236');
    for (const [x, y, r, k] of [[-30, -86, 32, '#2f9150'], [31, -84, 31, '#2a8549'], [0, -78, 34, '#2f9150'], [0, -132, 38, '#3fae60'], [-14, -112, 34, '#46b867']]) kolo(x, y, r, k);
    kolo(-16, -140, 14, '#66cc80');
  } },
  topola: { w: 84, h: 200, rysuj() {
    ramka(-6, -40, 12, 40, 4, '#7a5236');
    elipsa(0, -112, 34, 84, '#2f9a63');
    elipsa(-9, -122, 20, 62, '#46b57a');
  } },
  krzak: { w: 120, h: 62, rysuj() {
    for (const [x, r] of [[-34, 22], [34, 21], [0, 30]]) kolo(x, -r + 2, r, x ? '#37a058' : '#48b869');
    for (const [x, y] of [[-32, -26], [-6, -42], [14, -24], [38, -24]]) kolo(x, y, 4.5, '#ff7fb4');
  } },
  opony: { w: 124, h: 72, rysuj() {
    const opona = (x, y, k) => { ramka(x - 19, y - 20, 38, 20, 8, k); linia([x - 12, y - 10, x + 12, y - 10], 'rgba(0, 0, 0, 0.2)', 3); };
    for (const x of [-40, 0, 40]) opona(x, 0, x ? '#f04a5b' : '#f7f4ff');
    for (const x of [-20, 20]) opona(x, -21, '#f7f4ff');
    opona(0, -42, '#f04a5b');
  } },
  trybuna: { w: 270, h: 156, rysuj() {
    const ludzie = ['#ff5fa2', '#ffd23f', '#5cc0f5', '#5dd694', '#ff8a2b', '#c09bff'];
    for (const x of [-124, 124]) ramka(x - 4, -148, 8, 148, 3, '#d8d5e8');
    for (let r = 2; r >= 0; r--) {
      const y = -26 - r * 28;
      ramka(-120, y, 240, 28 + r * 28, 3, r % 2 ? '#7f78a8' : '#948dbd');
      for (let i = 0; i < 9; i++) {
        const x = -104 + i * 26 + (r % 2) * 5;
        ramka(x - 8, y - 11, 16, 14, 6, ludzie[(i * 5 + r * 2) % 6]);
        kolo(x, y - 17, 7, ['#ffd9b8', '#e8b48c', '#8f5a3c'][(i + r) % 3]);
      }
    }
    for (let i = 0; i < 9; i++) sciezka(`M${-132 + i * 29.4} -152 h29.4 v14 a14.7 12 0 0 1 -29.4 0 Z`, i % 2 ? '#ffffff' : '#f04a5b');
  } },
  flagi: { w: 90, h: 156, rysuj() {
    linia([-20, 0, -20, -150], '#e9e7f3', 5);
    sciezka('M-18 -150 Q8 -160 40 -144 V-104 Q8 -118 -18 -108 Z', '#ffffff');
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) wielokat([-18 + x * 14, -149 + y * 14, -4 + x * 14, -149 + y * 14, -4 + x * 14, -135 + y * 14, -18 + x * 14, -135 + y * 14], '#2a2540');
  } },

  // ---------- przy trasie saneczkowej ----------
  swierk: { w: 126, h: 186, rysuj: () => rysujSwierk('#1f6b5c', '#2a8069', true) },
  swierk2: { w: 126, h: 186, rysuj: () => rysujSwierk('#24587a', '#2f6c8e', true) },
  balwan: { w: 116, h: 146, rysuj() {
    linia([-28, -66, -52, -88], '#7a5236', 4);
    linia([28, -66, 52, -84], '#7a5236', 4);
    kolo(0, -30, 32, '#dfe9ff');
    kolo(0, -70, 25, '#edf3ff');
    kolo(0, -104, 20, '#ffffff');
    ramka(-20, -90, 40, 9, 4.5, '#ff4f6d');
    linia([12, -84, 16, -64], '#ff4f6d', 8);
    kolo(-7, -108, 2.6, '#2a2540');
    kolo(7, -108, 2.6, '#2a2540');
    wielokat([-2, -105, 2, -99, 18, -100], '#ff8a2b');
    for (const y of [-74, -64]) kolo(0, y, 2.8, '#2a2540');
    ramka(-22, -124, 44, 6, 3, '#3a3358');
    ramka(-14, -143, 28, 22, 3, '#3a3358');
    ramka(-14, -129, 28, 5, 0, '#ff5fa2');
  } },
  latarnia: { w: 110, h: 190, rysuj() {
    const g = ctx.createRadialGradient(0, -148, 4, 0, -148, 52);
    g.addColorStop(0, 'rgba(255, 214, 110, 0.75)');
    g.addColorStop(1, 'rgba(255, 214, 110, 0)');
    kolo(0, -148, 52, g);
    linia([0, 0, 0, -128], '#2d2850', 7);
    elipsa(0, -3, 15, 5, '#f2f6ff');
    sciezka('M-11 -128 L-15 -160 H15 L11 -128 Z', '#ffe08a', '#2d2850', 4);
    sciezka('M-20 -160 L0 -176 L20 -160 Z', '#2d2850');
    sciezka('M-19 -163 Q0 -186 19 -163 Q0 -170 -19 -163 Z', '#ffffff');
  } },
  domek: { w: 220, h: 176, rysuj() {
    ramka(44, -156, 22, 46, 2, '#8a4a3c');
    ramka(40, -162, 30, 11, 5, '#ffffff');
    ramka(-80, -88, 160, 88, 3, '#8f5a38');
    for (const y of [-70, -52, -34, -16]) linia([-78, y, 78, y], '#7a4a2c', 2.4);
    wielokat([-82, -86, 0, -150, 82, -86], '#8f5a38');
    sciezka('M-104 -80 Q-108 -94 -94 -98 L0 -168 L94 -98 Q108 -94 104 -80 Q96 -74 86 -84 L0 -142 L-86 -84 Q-96 -74 -104 -80 Z', '#f2f6ff');
    for (const x of [-44, 44]) {
      ramka(x - 20, -64, 40, 34, 4, '#ffd76a');
      linia([x, -62, x, -32], '#6e4026', 4);
      linia([x - 18, -47, x + 18, -47], '#6e4026', 4);
      ramka(x - 24, -32, 48, 7, 3.5, '#ffffff');
    }
    sciezka('M-13 0 V-40 Q0 -54 13 -40 V0 Z', '#c4405a');
    kolo(8, -20, 2.4, '#ffd23f');
    kolo(0, -106, 10, '#ffd76a');
  } },
  zaspa: { w: 140, h: 44, rysuj: () => sciezka('M-68 0 C-60 -30 -30 -24 -20 -34 C0 -50 26 -36 34 -24 C52 -28 64 -14 68 0 Z', '#dbe7ff') },

  bramaStart: { w: 300, h: 190, rysuj: () => rysujBrame('START') },
  bramaMeta: { w: 300, h: 190, rysuj: () => rysujBrame('META') },
};

function rysujBrame(tekst) {
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) ramka(s * 134 - 7, -24 - i * 24, 14, 24, 0, i % 2 ? '#ffffff' : '#f04a5b');
  ramka(-146, -186, 292, 52, 10, '#2a2350');
  for (const y of [-186, -145]) for (let i = 0; i < 26; i++) ramka(-143 + i * 11, y + (i % 2 ? 5.5 : 0), 11, 5.5, 0, '#ffffff');
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 27px Rubik, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tekst, 0, -159);
}

// Każdy obrazek rysujemy raz na osobnym płótnie, a potem tylko go wklejamy (tak jest szybciej)
const gotoweObrazki = {};
const GESTOSC = 3;
function gotowyObrazek(nazwa) {
  if (!gotoweObrazki[nazwa]) {
    const o = OBRAZKI[nazwa];
    const c = document.createElement('canvas');
    c.width = o.w * GESTOSC;
    c.height = (o.h + 6) * GESTOSC;
    rysujNa(c.getContext('2d'), () => ustawione(c.width / 2, o.h * GESTOSC, GESTOSC, 0, o.rysuj));
    gotoweObrazki[nazwa] = c;
  }
  return gotoweObrazki[nazwa];
}

// Wkleja obrazek, który stoi w punkcie (x, y)
function wklej(nazwa, x, y, skala, kat = 0, sx = 1, sy = 1) {
  const o = OBRAZKI[nazwa];
  const c = gotowyObrazek(nazwa);
  if (kat) {
    ustawione(x, y - (o.h / 2) * skala, skala, kat, () => ctx.drawImage(c, -o.w / 2, -o.h / 2, o.w, o.h + 6));
  } else {
    ctx.drawImage(c, x - (o.w / 2) * skala * sx, y - o.h * skala * sy, o.w * skala * sx, (o.h + 6) * skala * sy);
  }
}


// =====================================================
//   KAFELKI W GARAŻU
// =====================================================

// Małe płótno z rysunkiem. co() rysuje w polu od -50 do 50
function miniatura(co) {
  const c = document.createElement('canvas');
  c.width = 210;
  c.height = 180;
  rysujNa(c.getContext('2d'), () => ustawione(105, 90, 1.75, 0, co));
  return c;
}

const srodek = (nazwa, s) => ustawione(0, (OBRAZKI[nazwa].h * s) / 2, s, 0, OBRAZKI[nazwa].rysuj);

const MINIATURY_TEMPA = {
  zolw() {
    for (const x of [-24, 14]) elipsa(x, 27, 8, 9, '#7cc46a');
    elipsa(38, 6, 13, 11, '#8fd67c');
    kolo(42, 3, 2.6, '#1d2352');
    linia([40, 11, 46, 9], '#1d2352', 2);
    sciezka('M-42 22 C-42 -28 30 -28 30 22 Z', '#3f9b5c');
    for (const [x, y, r] of [[-6, -4, 8], [-25, 9, 6], [14, 9, 6]]) kolo(x, y, r, '#6fc47f');
    ramka(-46, 18, 80, 8, 4, '#d9b368');
  },
  zajac() {
    ustawione(10, -10, 1, -0.75, () => elipsa(0, -20, 6, 20, '#e6d6c4'));
    ustawione(16, -10, 1, -0.45, () => elipsa(0, -20, 6, 20, '#f5e8da'));
    elipsa(-10, 12, 30, 17, '#f5e8da');
    kolo(-40, 6, 8, '#ffffff');
    linia([-26, 22, -44, 32], '#e6d6c4', 9);
    linia([10, 20, 32, 30], '#e6d6c4', 8);
    kolo(24, -4, 15, '#f5e8da');
    kolo(29, -7, 2.8, '#1d2352');
    kolo(39, -2, 3, '#ff7fa8');
  },
};

function miniaturaOzdoby(rodzaj, rzecz, pojazd) {
  return miniatura(() => {
    if (rzecz.id === 'brak') {
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.strokeStyle = '#8d82bd';
      ctx.lineWidth = 6;
      ctx.stroke();
      linia([-15, 15, 15, -15], '#8d82bd', 6);
    } else if (rodzaj === 'kolor') {
      const bez = { kolor: rzecz.id, naklejka: 'brak', gora: 'brak', pasazer: 'brak' };
      ustawione(0, pojazd === 'auto' ? 38 : 42, 0.9, 0, () => rysujPojazd(pojazd, bez, 0));
    } else if (rodzaj === 'naklejka') {
      ustawione(0, 0, 2.7, 0, NAKLEJKI[rzecz.id]);
    } else if (rodzaj === 'gora') {
      ustawione(0, 21, 1.65, 0, () => NA_GORZE[rzecz.id](0));
    } else if (rodzaj === 'pasazer') {
      ustawione(0, rzecz.id === 'jednorozec' ? 17 : 8, 1.8, 0, PASAZEROWIE[rzecz.id]);
    } else if (rzecz.id === 'tecza') {
      TECZA.forEach((k, i) => wielokat([-12 + i * 4, -36, -8 + i * 4, -36, -26 + i * 13, 38, -39 + i * 13, 38], k));
    } else {
      for (const [x, y, s] of [[-22, 14, 1.4], [4, -20, 1], [22, 12, 1.7]]) ustawione(x, y, s, 0, () => rysujDrobine(rzecz.id));
    }
  });
}

// Jedna drobinka śladu za pojazdem, promień około 10
function rysujDrobine(id) {
  if (id === 'serduszka') sciezka(SERCE, '#ff5f8f');
  else if (id === 'iskierki') rysujGwiazde(11, '#ffd93b');
  else if (id === 'babelki') {
    kolo(0, 0, 9, 'rgba(170, 230, 255, 0.45)');
    ctx.strokeStyle = '#d8f4ff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    kolo(-3, -3.5, 2.2, '#ffffff');
  } else kolo(0, 0, 9, id === 'snieg' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(225, 215, 200, 0.5)');
}
