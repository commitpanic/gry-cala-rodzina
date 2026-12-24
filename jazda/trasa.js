'use strict';

// =====================================================
//   JAZDA HELENKI – trasa
//   Układanie trasy i rysowanie drogi „w głąb ekranu”.
//
//   Jak to działa: droga jest pocięta na krótkie kawałki. Im dalej jest kawałek,
//   tym mniejszy go rysujemy (dzielimy przez odległość) – i już wygląda jak 3D!
//   Środek drogi to x = 0, lewy brzeg to -1, a prawy to 1.
// =====================================================

const KAWALEK = 0.5;         // długość jednego kawałka drogi (w metrach)
const ILE_KAWALKOW = 170;    // ile kawałków widać przed nami
const ODLEGLOSC = 2;         // jak daleko przed kamerą jedzie pojazd

const SCENERIE = {
  // auto: słoneczny tor wyścigowy
  auto: {
    niebo: ['#2f8fe6', '#8fd0fb', '#fff0cf'],
    mgla: '#cfe6df',
    ziemia: ['#5fbf5a', '#56b352'],
    brzeg: ['#f04a5b', '#ffffff'],
    droga: ['#5b5a70', '#565569'],
    pasy: '#f4f1ff',
    zakrety: 0.0032,
    gorki: 1.0,
    przyDrodze: ['drzewo', 'drzewo', 'topola', 'krzak', 'opony', 'flagi', 'trybuna'],
  },
  // sanki: wieczór na ośnieżonej górce
  sanki: {
    niebo: ['#141a4d', '#4a3f96', '#e58fb5'],
    mgla: '#a99fd8',
    ziemia: ['#c3d3f7', '#b9caf2'],
    brzeg: ['#8ea6e0', '#a3b8ea'],
    droga: ['#eef4ff', '#e4edff'],
    pasy: '#c5d5f8',
    zakrety: 0.0038,
    gorki: 2.1,
    przyDrodze: ['swierk', 'swierk', 'swierk2', 'swierk2', 'balwan', 'latarnia', 'domek', 'zaspa'],
  },
};

// Jak szerokie są rzeczy przy drodze (1 = połowa drogi)
const WIELKOSC = { drzewo: 1.5, topola: 1, krzak: 1, opony: 0.9, flagi: 0.8, trybuna: 3.4, swierk: 1.4, swierk2: 1.7, balwan: 0.8, latarnia: 0.9, domek: 2.6, zaspa: 1.3 };

const losowa = (a, b) => a + Math.random() * (b - a);
const losowyZ = (lista) => lista[Math.floor(Math.random() * lista.length)];


// =====================================================
//   UKŁADANIE TRASY
// =====================================================

// tempo = z listy TEMPA, sekundy = ile trwa jazda. Bez tempa: pusta droga do garażu
function ulozTrase(pojazd, rodzajPrzeszkod, tempo, sekundy) {
  const trasa = {
    pojazd,
    meta: tempo ? Math.round(tempo.predkosc * sekundy) : Infinity,
    fazy: [losowa(0, 6), losowa(0, 6), losowa(0, 6), losowa(0, 6)],
    rzeczy: [],       // przeszkody i gwiazdki: { typ, obraz, x, z, szer }
    ozdoby: [],       // to, co stoi przy drodze
  };
  if (tempo) {
    const p = PRZESZKODY[rodzajPrzeszkod];
    const pasy = [-0.64, 0, 0.64];
    let wolny = 1;    // pas, którym da się przejechać
    let poprzedni = '';
    for (let z = 24; z < trasa.meta - 8; z += tempo.odstep * losowa(0.9, 1.1)) {
      wolny = ogranicz(wolny + losowyZ([-1, 0, 1]), 0, 2);
      let zajete = [0, 1, 2].filter((nr) => nr !== wolny);
      if (Math.random() > tempo.podwojne) zajete = [losowyZ(zajete)];
      for (const nr of zajete) {
        const obraz = losowyZ(p.obrazki.filter((o) => o !== poprzedni));
        poprzedni = obraz;
        trasa.rzeczy.push({ typ: rodzajPrzeszkod, obraz, x: pasy[nr], z, szer: p.szer, faza: losowa(0, 6) });
      }
      // gwiazdki pokazują bezpieczną drogę
      if (Math.random() < 0.55) {
        for (let i = -1; i <= 1; i++) trasa.rzeczy.push({ typ: 'gwiazdka', obraz: 'gwiazdka', x: pasy[wolny], z: z + i * 1.8, szer: 0.27, faza: i });
      }
    }
    trasa.ozdoby.push({ obraz: 'bramaStart', x: 0, z: 6, szer: 2.9 }, { obraz: 'bramaMeta', x: 0, z: trasa.meta, szer: 2.9 });
  }
  // w garażu jedziemy w kółko, więc rzeczy przy drodze się powtarzają (patrz: widoczneRzeczy)
  trasa.okrag = tempo ? 0 : 300;
  const koniec = tempo ? trasa.meta + 150 : trasa.okrag;
  const lista = SCENERIE[pojazd].przyDrodze;
  for (let z = 1; z < koniec; z += 1.5) {
    for (const strona of [-1, 1]) {
      const obraz = losowyZ(lista);
      const szer = WIELKOSC[obraz] * losowa(0.9, 1.15);
      const duze = szer > 2;
      if (duze && Math.random() < 0.6) continue;
      const x = 1.35 + szer / 2 + (duze ? losowa(0.2, 1) : Math.random() ** 2 * 6);
      trasa.ozdoby.push({ obraz, x: strona * x, z: z + losowa(0, 1), szer });
    }
  }
  return trasa;
}

const naStarcie = (z) => ogranicz((z - 8) / 20, 0, 1);   // na starcie droga jest prosta i płaska
const zakretW = (tr, z) => SCENERIE[tr.pojazd].zakrety * naStarcie(z) * Math.sin(z / 17 + tr.fazy[0]) * (0.6 + 0.4 * Math.sin(z / 41 + tr.fazy[1]));
const wysokoscW = (tr, z) => SCENERIE[tr.pojazd].gorki * naStarcie(z) * (Math.sin(z / 11 + tr.fazy[2]) + 0.5 * Math.sin(z / 6.3 + tr.fazy[3]));


// =====================================================
//   RYSOWANIE DROGI
// =====================================================

// Kolory znikają we mgle. Zapamiętujemy je, żeby nie liczyć ich w kółko
const pamiecMgly = {};
function weMgle(kolor, mgla, n) {
  const stopien = Math.round(ogranicz(n / ILE_KAWALKOW - 0.25, 0, 1) * 1.33 * 20);
  const klucz = kolor + mgla + stopien;
  if (!pamiecMgly[klucz]) pamiecMgly[klucz] = mieszaj(kolor, mgla, (stopien / 20) ** 1.3);
  return pamiecMgly[klucz];
}

// k = kamera: { W, H, gestosc (ile pikseli ekranu ma jeden piksel strony), horyzont, dol (gdzie stoi pojazd), skala (ile pikseli ma połowa drogi przy pojeździe) }
// z = gdzie jest pojazd, kameraX = o ile kamera jest z boku
function rysujTrase(tr, k, z, kameraX, t) {
  const s = SCENERIE[tr.pojazd];
  const { W, H } = k;
  const f = k.skala * ODLEGLOSC;
  const kameraZ = z - ODLEGLOSC;
  // za pojazdem droga jest płaska, żeby górka nigdy nie zasłoniła kamery
  const wysokosc = (pz) => wysokoscW(tr, Math.max(pz, z));
  const kameraY = wysokosc(z) + (k.dol - k.horyzont) / k.skala;

  rysujNiebo(tr.pojazd, s, k, t);
  ctx.fillStyle = s.mgla;
  ctx.fillRect(0, k.horyzont, W, H - k.horyzont);

  // 1. Liczymy, gdzie na ekranie jest początek każdego kawałka
  //    (całe piksele, bo inaczej między kawałkami widać cienkie kreski)
  const pierwszy = Math.floor(kameraZ / KAWALEK);
  const ulamek = kameraZ / KAWALEK - pierwszy;
  const punkty = [];
  let x = 0;
  let dx = -zakretW(tr, kameraZ) * ulamek;
  for (let n = 0; n <= ILE_KAWALKOW; n++) {
    const pz = (pierwszy + n) * KAWALEK;
    const skala = f / Math.max(0.6, pz - kameraZ);
    punkty.push({ x: W / 2 + skala * (x - kameraX), y: Math.round((k.horyzont + skala * (kameraY - wysokosc(pz))) * k.gestosc) / k.gestosc, s: skala });
    x += dx;
    dx += zakretW(tr, pz);
  }

  // 2. Rzeczy układamy od najdalszej do najbliższej
  const rzeczy = widoczneRzeczy(tr, kameraZ + 0.7, kameraZ + (ILE_KAWALKOW - 1) * KAWALEK);
  let nr = 0;

  // 3. Rysujemy od końca drogi do nas: bliższe zasłania dalsze
  for (let n = ILE_KAWALKOW - 1; n >= 0; n--) {
    const a = punkty[n];
    const b = punkty[n + 1];
    if (a.y > b.y && b.y < H) {
      const numer = pierwszy + n;
      const pasek = ((numer % 8) + 8) % 8 < 4 ? 0 : 1;
      const kolor = (c) => weMgle(c, s.mgla, n);
      const dol = a.y;
      const kawalek = (x1, x2, c) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(a.x + x1 * a.s, dol);
        ctx.lineTo(b.x + x1 * b.s, b.y);
        ctx.lineTo(b.x + x2 * b.s, b.y);
        ctx.lineTo(a.x + x2 * a.s, dol);
        ctx.fill();
      };
      ctx.fillStyle = kolor(s.ziemia[pasek]);
      ctx.fillRect(0, b.y, W, dol - b.y);
      kawalek(-1.13, 1.13, kolor(s.brzeg[((numer % 4) + 4) % 4 < 2 ? 0 : 1]));
      kawalek(-1, 1, kolor(s.droga[pasek]));
      if (tr.pojazd === 'auto') {
        if (pasek && n < 110) for (const p of [-0.33, 0.33]) kawalek(p - 0.014, p + 0.014, kolor(s.pasy));
      } else if (n < 110) {
        // ślady płóz na śniegu
        for (const p of [-0.62, -0.42, 0.1, 0.3]) kawalek(p - 0.016, p + 0.016, kolor(s.pasy));
      }
      // linia mety w kratkę
      const doMety = Math.floor(tr.meta / KAWALEK) - numer;
      if (doMety >= 0 && doMety < 2) for (let i = 0; i < 12; i++) kawalek(-1 + i / 6, -1 + (i + 1) / 6, (i + doMety) % 2 ? '#2a2540' : '#ffffff');
    }
    const pz = (pierwszy + n) * KAWALEK;
    while (nr < rzeczy.length && rzeczy[nr].z >= pz) {
      const r = rzeczy[nr++];
      const ile = (r.z - pz) / KAWALEK;
      // skalę liczymy dokładnie, żeby rzeczy nie skakały między kawałkami
      const skala = f / (r.z - kameraZ);
      const bok = (a.x - W / 2) / a.s + ((b.x - W / 2) / b.s - (a.x - W / 2) / a.s) * ile;
      const py = k.horyzont + skala * (kameraY - wysokosc(r.z));
      rysujRzecz(r.co, W / 2 + (bok + r.co.x) * skala, py, skala, n, t, W);
    }
  }
}

function widoczneRzeczy(tr, od, doZ) {
  const lista = [];
  for (const co of tr.rzeczy) if (co.z > od && co.z < doZ && !co.zniknela) lista.push({ co, z: co.z });
  for (const co of tr.ozdoby) {
    let z = co.z;
    if (tr.okrag) z += Math.ceil((od - co.z) / tr.okrag) * tr.okrag;
    if (z > od && z < doZ) lista.push({ co, z });
  }
  return lista.sort((a, b) => b.z - a.z);
}

function rysujRzecz(r, x, y, skala, n, t, W) {
  const s = (r.szer * skala) / OBRAZKI[r.obraz].w;
  if (x + r.szer * skala < 0 || x - r.szer * skala > W) return;
  ctx.globalAlpha = ogranicz((ILE_KAWALKOW - n) / 25, 0, 1);
  if (r.typ) elipsa(x, y, r.szer * skala * 0.45, r.szer * skala * 0.08, 'rgba(20, 12, 45, 0.28)');
  if (r.lot) {                                    // mebel odlatuje po stuknięciu
    ctx.globalAlpha *= ogranicz(2 - r.lot.t * 1.6, 0, 1);
    wklej(r.obraz, x, y - r.lot.y * skala, s, r.lot.kat);
  } else if (r.typ === 'gwiazdka') {
    wklej(r.obraz, x, y - (0.06 + Math.sin(t * 4 + r.faza) * 0.03) * skala, s, 0, 0.35 + 0.65 * Math.abs(Math.cos(t * 2.4 + r.faza * 0.5)), 1);
  } else if (r.typ === 'krople') {                // krople podskakują jak żelki
    const skok = Math.abs(Math.sin(t * 3.4 + r.faza));
    const sciska = 1 - 0.16 * (1 - Math.min(1, skok * 3));
    wklej(r.obraz, x, y - skok * 0.13 * skala, s, 0, 2 - sciska, sciska);
  } else {
    wklej(r.obraz, x, y, s);
  }
  ctx.globalAlpha = 1;
}


// =====================================================
//   NIEBO I WIDOK W ODDALI
// =====================================================
let przesuniecieTla = 0;    // na zakrętach tło przesuwa się w bok

const gwiazdyNaNiebie = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() ** 1.4, r: losowa(0.6, 1.9), f: losowa(0, 6) }));

function rysujNiebo(pojazd, s, k, t) {
  const { W, horyzont: h } = k;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, s.niebo[0]);
  g.addColorStop(0.6, s.niebo[1]);
  g.addColorStop(1, s.niebo[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, h + 1);
  const m = Math.min(W, k.H) / 700;

  // pasmo gór: wzor(x) mówi, jak wysoka jest góra w tym miejscu
  const gory = (kolor, wysokosc, ruch, wzor) => {
    ctx.beginPath();
    ctx.moveTo(0, h + 1);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, h - wysokosc * m * wzor((x / m + przesuniecieTla * ruch) / 100));
    ctx.lineTo(W, h + 1);
    ctx.fillStyle = kolor;
    ctx.fill();
  };
  const modulo = (a, b) => ((a % b) + b) % b;

  if (pojazd === 'auto') {
    kolo(W * 0.78, h * 0.34, 62 * m, 'rgba(255, 244, 190, 0.45)');
    kolo(W * 0.78, h * 0.34, 42 * m, '#fff3b0');
    for (let i = 0; i < 5; i++) {
      const x = modulo(i * 330 * m + t * 6 - przesuniecieTla * 0.25 * m, W + 300 * m) - 150 * m;
      const y = h * (0.24 + ((i * 37) % 40) / 100);
      ustawione(x, y, m * (0.8 + (i % 3) * 0.25), 0, () => {
        for (const [cx, cy, r] of [[-38, 4, 20], [-10, -8, 28], [24, -2, 23], [46, 7, 15]]) kolo(cx, cy, r, '#ffffff');
        ramka(-56, 4, 116, 18, 9, '#ffffff');
      });
    }
    gory('#9cc9d9', 70, 0.35, (x) => 0.65 + 0.25 * Math.sin(x * 0.9) + 0.14 * Math.sin(x * 2.3 + 1));
    gory('#86c49b', 40, 0.7, (x) => 0.6 + 0.3 * Math.sin(x * 1.5 + 2) + 0.12 * Math.sin(x * 4.1));
  } else {
    for (const q of gwiazdyNaNiebie) {
      ctx.globalAlpha = (0.55 + 0.45 * Math.sin(t * 1.6 + q.f)) * (1 - q.y * 0.7);
      kolo(q.x * W, q.y * h * 0.8, q.r * Math.max(1, m), '#ffffff');
    }
    ctx.globalAlpha = 1;
    // zorza polarna: falujące zielone wstęgi
    for (let i = 0; i < 2; i++) {
      const wys = h * 0.34;
      const zorza = ctx.createLinearGradient(0, h * 0.08, 0, h * 0.62);
      zorza.addColorStop(0, 'rgba(110, 255, 205, 0)');
      zorza.addColorStop(0.75, i ? 'rgba(130, 190, 255, 0.24)' : 'rgba(110, 255, 205, 0.32)');
      zorza.addColorStop(1, 'rgba(110, 255, 205, 0)');
      ctx.beginPath();
      const fala = (x) => h * (0.12 + i * 0.1) + Math.sin(x / (150 * m) + t * 0.35 + i * 2) * h * 0.06;
      const koniec = Math.ceil(W / 20) * 20;
      for (let x = 0; x <= koniec; x += 20) ctx.lineTo(x, fala(x));
      for (let x = koniec; x >= 0; x -= 20) ctx.lineTo(x, fala(x) + wys);
      ctx.fillStyle = zorza;
      ctx.fill();
    }
    kolo(W * 0.24, h * 0.36, 50 * m, 'rgba(255, 246, 214, 0.18)');
    kolo(W * 0.24, h * 0.36, 32 * m, '#fff6d6');
    kolo(W * 0.24 + 10 * m, h * 0.36 - 6 * m, 6 * m, '#eadfb4');
    kolo(W * 0.24 - 9 * m, h * 0.36 + 9 * m, 4 * m, '#eadfb4');
    const zeby = (x) => Math.abs(modulo(x, 2) - 1);
    const szczyty = (x) => 0.35 + 0.5 * zeby(x * 0.8) + 0.22 * zeby(x * 1.9 + 0.6);
    gory('#6d62b0', 118, 0.3, szczyty);
    // śnieg na szczytach: te same góry, ale tylko to, co wystaje wysoko
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, h - 88 * m);
    ctx.clip();
    gory('#efeaff', 118, 0.3, szczyty);
    ctx.restore();
    gory('#8478c4', 52, 0.6, (x) => 0.55 + 0.3 * Math.sin(x * 1.3) + 0.2 * Math.sin(x * 3.1 + 1));
  }
}
