'use strict';

// =====================================================
//   CHOINKA HELENKI – zrób własne bombki i ubierz choinkę!
//   Pomysł: Hela
// =====================================================
//
//  Jak się gra:
//   - W pracowni wybierasz kształt bombki i dmuchasz szkło (trzymaj palec).
//   - Potem polewasz bombkę farbą, malujesz, sypiesz brokat i przyklejasz naklejki.
//   - Gotowa bombka trafia na półkę pod choinką. Możesz powiesić ją, ile razy chcesz.
//   - Choinkę ubierasz też w światełka, łańcuchy, gwiazdę na czubek i inne ozdoby.
//   - Przycisk „Pokaz!” gasi światło w pokoju, a choinka świeci i gra.
//   - Nie ma pośpiechu i nie da się przegrać!
//
//  Kolory, kształty i ozdoby są w pliku ozdoby.js
//  Rysowanie jest w pliku rysowanie.js, a dźwięki i mowa w dzwieki.js


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  podpowiedzPo: 5,        // po ilu sekundach bez ruchu pokazuje się rączka z podpowiedzią
  czasDmuchania: 2.6,     // ile sekund trzeba dmuchać, żeby bombka była największa
  najwiecejBombek: 40,    // ile bombek mieści się na półce
  najwiecejOzdob: 150,    // ile rzeczy może wisieć na choince
  najwiecejLancuchow: 16, // ile łańcuchów i światełek razem
  tempoMelodii: 0.5,      // ile sekund trwa jedna nuta w pokazie
};

const KLUCZ_ZAPISU = 'choinka-helenki-zapis';

const ogranicz = (v, min, max) => Math.max(min, Math.min(max, v));
const losowa = (a, b) => a + Math.random() * (b - a);
const losowyZ = (lista) => lista[Math.floor(Math.random() * lista.length)];


// =====================================================
//   ZAPIS: zrobione bombki i ubrana choinka
// =====================================================
function wczytajZapis() {
  const nowy = { zrobione: 0, bombki: [], choinka: null, wyciszone: false };
  try {
    const z = JSON.parse(localStorage.getItem(KLUCZ_ZAPISU));
    return z && typeof z === 'object' ? { ...nowy, ...z } : nowy;
  } catch (e) {
    return nowy;
  }
}

const zapis = wczytajZapis();
zapis.bombki = zapis.bombki.filter((b) => KSZTALTY[b.ksztalt]);
Dzwiek.ustawWyciszenie(zapis.wyciszone);

const bombkaNr = (id) => zapis.bombki.find((b) => b.id === id);

// Choinka: co na niej wisi. Miejsca liczymy od czubka choinki.
const choinka = { wiszace: [], girlandy: [], czubek: null };
if (zapis.choinka) {
  choinka.wiszace = zapis.choinka.wiszace
    .map((w) => nowaWiszaca(w.r, w.id, w.x, w.y))
    .filter((w) => (w.r === 'bombka' ? w.b : RYSUJ_OZDOBE[w.id]));
  choinka.girlandy = zapis.choinka.girlandy.filter((g) => (g.r === 'swiatelka' ? SWIATELKA : LANCUCHY)[g.id]);
  choinka.czubek = RYSUJ_CZUBEK[zapis.choinka.czubek] ? zapis.choinka.czubek : null;
}

function nowaWiszaca(r, id, x, y) {
  return { r, id, x, y, b: r === 'bombka' ? bombkaNr(id) : null, kat: 0, v: 0, pojawienie: 1 };
}

function zapisz() {
  // bombki z kosza znikają dopiero wtedy, gdy nie ma ich już na choince
  zapis.bombki = zapis.bombki.filter((b) => !b.wKoszu || choinka.wiszace.some((w) => w.b === b));
  zapis.choinka = {
    wiszace: choinka.wiszace.map((w) => ({ r: w.r, id: w.id, x: Math.round(w.x), y: Math.round(w.y) })),
    girlandy: choinka.girlandy.map((g) => ({ r: g.r, id: g.id, y: Math.round(g.y) })),
    czubek: choinka.czubek,
  };
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {
    // tryb prywatny: trudno, gra działa bez zapisu
  }
}


// =====================================================
//   STAN GRY
// =====================================================
let ekran = 'choinka';     // 'choinka' albo 'pracownia'
let czas = 0;
let bezczynnosc = 0;       // ile sekund nic nie robisz (wtedy pokazuje się podpowiedź)
let polecenie = '';        // napis w dymku Helenki
let dymekT = 0;            // jak długo dymek jeszcze będzie widać
let mowiT = 0;             // jak długo Helenka rusza jeszcze buzią
let przejscie = null;      // ściemnienie między ekranami: { t, akcja }
let pytanie = null;        // okienko „na pewno?”: { tekst, akcja }
let efekty = [];           // iskierki i gwiazdki
let przyciski = [];
let wcisnietyPrzycisk = null;
let trzymane = null;       // co trzyma ręka
let celPodpowiedzi = null; // miejsce na choince, które pokazuje rączka

// choinka
let zakladka = 'bombki';
let strona = 0;            // która strona bombek na półce
let pokaz = false;         // czy trwa pokaz świateł
let noc = 0;               // 0 = jasno, 1 = światło zgaszone
let bylPokaz = false;
let melodia = null;        // { nr, za }: która nuta i za ile sekund

// pracownia
let krok = 'ksztalt';      // 'ksztalt', 'dmuchanie', 'malowanie', 'gotowa'
let krokT = 0;
let robiona = null;        // bombka, którą teraz robisz
let farba = null;          // płótno z tym, co na niej namalowane
let historia = [];         // do cofania
let narzedzie = 'wiadro';
let kolor = KOLORY[0];
let dmuchniete = 0;        // 0 = kropelka szkła, 1 = wielka bombka
let dmucha = false;
let zalewanie = null;      // farba spływa z wiaderka: { kolor, t }
let maluje = null;         // pociągnięcie pędzla, które właśnie robisz

const wsk = { x: 0, y: 0, wcisniety: false, id: null, startX: 0, startY: 0, ruszony: false };


// =====================================================
//   ROZMIARY EKRANU
//   Gra jest rysowana w „wirtualnym” rozmiarze (np. 1200 na 800)
//   i potem powiększana albo pomniejszana do ekranu.
// =====================================================
const V = { dpr: 1, s: 1, ox: 0, oy: 0 };
const L = {};              // gdzie co stoi
const gotowe = {};         // obrazki narysowane raz: pokój, pracownia, choinka

function dopasujRozmiar() {
  const W = Math.max(1, window.innerWidth);
  const H = Math.max(1, window.innerHeight);
  V.dpr = Math.min(2, window.devicePixelRatio || 1);
  plotno.width = Math.round(W * V.dpr);
  plotno.height = Math.round(H * V.dpr);
  plotno.style.width = W + 'px';
  plotno.style.height = H + 'px';
  L.pion = H > W;
  L.w = L.pion ? 800 : ogranicz((800 * W) / H, 1000, 1800);
  L.h = L.pion ? ogranicz((800 * H) / W, 1000, 1800) : 800;
  V.s = Math.min(W / L.w, H / L.h);
  V.ox = (W - L.w * V.s) / 2;
  V.oy = (H - L.h * V.s) / 2;
  ulozMiejsca(W, H);

  const skala = V.s * V.dpr;
  gotowe.pokoj = naPlotnie(L.x1 - L.x0, L.y1 - L.y0, skala, () => rysujPokoj(L));
  gotowe.pracownia = naPlotnie(L.x1 - L.x0, L.y1 - L.y0, skala, () => rysujPracownie(L));
  gotowe.choinka = naPlotnie(560, 700, skala * L.ds, () => {
    ctx.translate(280, 30);
    rysujChoinke();
  });
}

function ulozMiejsca(W, H) {
  const { w, h, pion } = L;
  // brzegi całego ekranu
  L.x0 = -V.ox / V.s;
  L.y0 = -V.oy / V.s;
  L.x1 = L.x0 + W / V.s;
  L.y1 = L.y0 + H / V.s;
  L.polka = h - (pion ? 170 : 142);

  // choinka: (cx, dy) = czubek, ds = powiększenie
  const gora = pion ? 270 : 108;
  const dol = L.polka - (pion ? 116 : 10);
  L.cx = w / 2;
  L.ds = Math.min((dol - gora) / CALA_WYS, (w - 70) / 500);
  L.dy = dol - CALA_WYS * L.ds;
  L.podloga = L.dy + 585 * L.ds;
  if (pion) {
    L.okno = { x: w - 116, y: L.dy + 130 * L.ds, s: 0.9 };
    L.kominek = null;
  } else {
    const prawy = L.cx + 235 * L.ds;
    L.okno = { x: (prawy + w) / 2, y: 250, s: 1 };
    const lewy = L.cx - 235 * L.ds - 115;
    L.kominek = lewy > 290 ? { x: 115 + lewy / 2, y: L.podloga + 10, s: Math.min(1.1, lewy / 310) } : null;
  }

  // pracownia: (bx, by) = środek bombki, bs = powiększenie
  L.bx = w / 2;
  L.bs = pion ? Math.min(2.7, (L.polka - 260) / 290) : 2.15;
  L.by = pion ? (240 + L.polka) / 2 + 5 * L.bs : 365;

  L.kosz = { x: w - 70, y: pion ? 150 : 160 };
}

// Miejsce na ekranie gry → miejsce na choince albo na bombce w pracowni
const naChoinke = (x, y) => ({ x: (x - L.cx) / L.ds, y: (y - L.dy) / L.ds });
const naBombke = (x, y) => ({ x: (x - L.bx) / L.bs, y: (y - L.by) / L.bs });
const zChoinki = (x, y) => ({ x: L.cx + x * L.ds, y: L.dy + y * L.ds });


// =====================================================
//   HELENKA MÓWI
// =====================================================
function powiedz(tekst, przerwij = true) {
  polecenie = tekst;
  dymekT = 6;
  mowiT = Dzwiek.wyciszone ? 0 : 0.6 + tekst.length * 0.055;
  Mowa.powiedz(tekst, 1.25, przerwij);
}

function przejdz(akcja) {
  if (!przejscie) przejscie = { t: 0, akcja };
}

function wroc() {
  if (przejscie) return;
  if (pytanie) {
    pytanie = null;
  } else if (pokaz) {
    koniecPokazu();
  } else if (ekran === 'pracownia') {
    if (krok === 'gotowa') return;
    const zacznieta = krok === 'malowanie' && (robiona.tlo || robiona.rzeczy.length > 0);
    if (zacznieta) zapytaj('Wyjść i zostawić tę bombkę?', () => przejdz(naEkranChoinki));
    else przejdz(naEkranChoinki);
  } else {
    window.location.href = '../index.html';
  }
}

function zapytaj(tekst, akcja) {
  pytanie = { tekst, akcja };
  powiedz(tekst);
}

function przelaczDzwiek() {
  zapis.wyciszone = !Dzwiek.wyciszone;
  Dzwiek.ustawWyciszenie(zapis.wyciszone);
  if (zapis.wyciszone) Mowa.ucisz();
  else Dzwiek.chwyt();
  zapisz();
}


// =====================================================
//   EFEKTY
// =====================================================
function dodajEfekt(e) {
  if (efekty.length < 260) efekty.push({ vx: 0, vy: 0, g: 0, t: 0, zycie: 1, r: 8, obrot: 0, vo: 0, kolor: '#ffffff', ...e });
}

function iskierki(x, y, ile, kolory = ['#ffc933', '#fff3a0', '#ffffff', '#ff8fbf']) {
  for (let i = 0; i < ile; i++) {
    const a = (i / ile) * Math.PI * 2;
    const v = losowa(90, 300);
    dodajEfekt({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 220, zycie: losowa(0.5, 0.95), r: losowa(7, 15), vo: losowa(-6, 6), kolor: losowyZ(kolory) });
  }
}

function aktualizujEfekty(dt) {
  for (const e of efekty) {
    e.t += dt;
    e.vy += e.g * dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.obrot += e.vo * dt;
  }
  efekty = efekty.filter((e) => e.t < e.zycie);
}

function rysujEfekty() {
  for (const e of efekty) {
    ctx.globalAlpha = Math.min(1, (1 - e.t / e.zycie) * 2, e.t * 12);
    rysujGwiazdke(e.x, e.y, e.r, e.kolor, e.obrot);
  }
  ctx.globalAlpha = 1;
}


// =====================================================
//   PRACOWNIA: robimy bombkę
// =====================================================
function naPracownie() {
  ekran = 'pracownia';
  trzymane = null;
  robiona = { ksztalt: 'kula', rozmiar: 1, tlo: null, rzeczy: [] };
  farba = nowaFarba();
  historia = [];
  narzedzie = 'wiadro';
  kolor = losowyZ(KOLORY.slice(0, 7));
  dmuchniete = 0;
  zalewanie = null;
  maluje = null;
  ustawKrok('ksztalt');
  powiedz('Jaki kształt ma mieć bombka?');
}

function nowaBombka() {
  if (bombkiNaPolce().length >= USTAWIENIA.najwiecejBombek) {
    Dzwiek.nieTo();
    powiedz('Półka jest pełna! Przeciągnij jedną bombkę do kosza.');
    return;
  }
  Dzwiek.pyk();
  przejdz(naPracownie);
}

function ustawKrok(k) {
  krok = k;
  krokT = 0;
  bezczynnosc = 0;
}

function wybierzKsztalt(id) {
  robiona.ksztalt = id;
  dmuchniete = 0;
  Dzwiek.szklo();
  ustawKrok('dmuchanie');
  powiedz('Dmuchaj! Trzymaj palec na szkle.');
}

function koniecDmuchania() {
  dmucha = false;
  Dzwiek.ustawPetle(null);
  Dzwiek.szklo();
  robiona.rozmiar = Math.round((0.65 + 0.35 * ogranicz((dmuchniete - 0.5) * 2, 0, 1)) * 100) / 100;
  ustawKrok('malowanie');
  iskierki(L.bx, L.by, 14, ['#ffffff', '#bfe4ff']);
  powiedz(NARZEDZIA.wiadro.mow);
}

function wezNarzedzie(id) {
  narzedzie = id;
  bezczynnosc = 0;
  Dzwiek.chwyt();
  powiedz(NARZEDZIA[id].mow);
}

function polej() {
  historia.push({ co: 'tlo', tlo: robiona.tlo });
  zalewanie = { kolor: robiona.tlo, t: 0 };
  robiona.tlo = kolor;
  Dzwiek.chlup();
}

function wybierzKolor(k) {
  kolor = k;
  if (narzedzie === 'wiadro') polej();
  else Dzwiek.pyk();
}

function zacznijMalowac(p) {
  maluje = narzedzie === 'brokat'
    ? { t: 'b', k: kolor, p: [] }
    : { t: 'p', k: kolor, g: NARZEDZIA[narzedzie].grubosc, p: [] };
  robiona.rzeczy.push(maluje);
  historia.push({ co: 'rzecz' });
  dodajPunkt(p);
  Dzwiek.ustawPetle(narzedzie === 'brokat' ? 'brokat' : 'pedzel');
}

function dodajPunkt(p) {
  const x = Math.round(p.x * 10) / 10;
  const y = Math.round(p.y * 10) / 10;
  const ile = maluje.p.length;
  // punkty nie leżą zbyt gęsto, żeby zapis był mały
  const odstep = (maluje.t === 'b' ? 13 : 4) + ile / 300;
  if (ile && Math.hypot(x - maluje.p[ile - 2], y - maluje.p[ile - 1]) < odstep) return;
  maluje.p.push(x, y);
  domalujNaFarbie(farba, maluje, ile);
}

function przyklej(id, p) {
  const naklejka = { t: 'n', id, x: czyPasek(id) ? 0 : Math.round(p.x), y: Math.round(p.y), o: czyPasek(id) ? 0 : Math.round(losowa(-20, 20)) / 100 };
  robiona.rzeczy.push(naklejka);
  historia.push({ co: 'rzecz' });
  domalujNaFarbie(farba, naklejka, 0);
  Dzwiek.naklejka();
}

function cofnij() {
  const h = historia.pop();
  if (!h) return;
  Dzwiek.zdejmij();
  if (h.co === 'tlo') {
    robiona.tlo = h.tlo;
    zalewanie = null;
  } else {
    robiona.rzeczy.pop();
    farba = nowaFarba();
    for (const r of robiona.rzeczy) domalujNaFarbie(farba, r, 0);
  }
}

function bombkaGotowa() {
  if (krok !== 'malowanie') return;
  zalewanie = null;
  ustawKrok('gotowa');
  Dzwiek.brawo();
  iskierki(L.bx, L.by, 30);
  powiedz(losowyZ(['Jaka śliczna bombka!', 'Piękna bombka!', 'Ale cudna bombka!']));
  robiona.id = 1 + zapis.bombki.reduce((m, b) => Math.max(m, b.id), 0);
  zapis.bombki.push(robiona);
  zapis.zrobione++;
  zapisz();
}

function aktualizujPracownie(dt) {
  krokT += dt;
  if (krok === 'dmuchanie') {
    if (dmucha) {
      dmuchniete = Math.min(1, dmuchniete + dt / USTAWIENIA.czasDmuchania);
      bezczynnosc = 0;
      if (dmuchniete === 1) koniecDmuchania();
    }
  }
  if (zalewanie) {
    zalewanie.t += dt / 0.8;
    if (zalewanie.t >= 1) {
      zalewanie = null;
      if (historia.length === 1) powiedz('Pięknie! Teraz weź pędzel, brokat albo naklejki!');
    }
  }
  if (krok === 'gotowa' && krokT > 2.2) przejdz(naEkranChoinki);
}


// =====================================================
//   CHOINKA: wieszamy ozdoby
// =====================================================
function naEkranChoinki() {
  ekran = 'choinka';
  zakladka = 'bombki';
  strona = 0;
  trzymane = null;
  dmucha = false;
  robiona = null;
  farba = null;
  Dzwiek.ustawPetle(null);
  bezczynnosc = 0;
  powitanie();
}

function powitanie() {
  if (bombkiNaPolce().length === 0) powiedz('Zrób swoją własną bombkę! Stuknij w plusik.');
  else if (choinka.wiszace.length === 0) powiedz('Powieś bombkę na choince!');
  else powiedz('Ubieramy choinkę!');
}

// Najnowsze bombki są pierwsze
const bombkiNaPolce = () => zapis.bombki.filter((b) => !b.wKoszu).reverse();

function zmienZakladke(z) {
  zakladka = z;
  strona = 0;
  bezczynnosc = 0;
  Dzwiek.pyk();
  powiedz(ZAKLADKI[z].mow);
}

// Środek ozdoby (a nie miejsce, w którym jest zaczepiona)
const srodekOzdoby = (w) => ({ x: w.x, y: w.y - goraOzdoby(w) * skalaOzdoby(w) });

function czyNaChoince(p) {
  return p.y > -10 && p.y < WYS_CHOINKI + 45 && Math.abs(p.x) < polowaChoinki(p.y) + 22;
}

// Jak wisi łańcuch na wysokości y: w środku opada niżej niż po bokach
function girlanda(y) {
  const w = polowaChoinki(y) * 0.98;
  return (t) => {
    const k = t * 2 - 1;
    return [k * w, y - 10 + (1 - k * k) * (12 + w * 0.13) + k * 7];
  };
}

// Puste miejsce na choince, jak najdalej od innych ozdób
function wolneMiejsce() {
  let najlepsze = null;
  for (let i = 0; i < 90; i++) {
    const y = 70 + Math.sqrt(Math.random()) * 450;
    const x = losowa(-1, 1) * (polowaChoinki(y) - 28);
    let odleglosc = 200;
    for (const w of choinka.wiszace) {
      const s = srodekOzdoby(w);
      odleglosc = Math.min(odleglosc, Math.hypot(s.x - x, s.y - y));
    }
    if (!najlepsze || odleglosc > najlepsze.odleglosc) najlepsze = { x, y, odleglosc };
  }
  return najlepsze;
}

function wolnaWysokosc() {
  let najlepsza = { y: 300, odleglosc: -1 };
  for (let y = 95; y <= 505; y += 10) {
    const odleglosc = choinka.girlandy.reduce((m, g) => Math.min(m, Math.abs(g.y - y)), 150 - Math.abs(y - 300) / 10);
    if (odleglosc > najlepsza.odleglosc) najlepsza = { y, odleglosc };
  }
  return najlepsza.y;
}

const miesciSieJeszcze = (r) => (r === 'swiatelka' || r === 'lancuchy'
  ? choinka.girlandy.length < USTAWIENIA.najwiecejLancuchow
  : choinka.wiszace.length < USTAWIENIA.najwiecejOzdob);

// co = { r: 'bombka' | 'ozdoba' | 'swiatelka' | 'lancuchy' | 'czubek', id }, p = miejsce na choince
function powies(co, p) {
  if (co.r === 'czubek') {
    choinka.czubek = co.id;
    Dzwiek.czubek();
    const c = zChoinki(0, -18);
    iskierki(c.x, c.y, 18);
  } else if (!miesciSieJeszcze(co.r)) {
    Dzwiek.nieTo();
    powiedz('Ojej, na choince nie ma już miejsca!');
    return;
  } else if (co.r === 'bombka' || co.r === 'ozdoba') {
    const w = nowaWiszaca(co.r, co.id, p.x, 0);
    w.y = ogranicz(p.y, 25, WYS_CHOINKI + 20) + goraOzdoby(w) * skalaOzdoby(w);
    w.v = losowa(2, 4) * losowyZ([-1, 1]);
    w.pojawienie = co.stara ? 1 : 0;
    choinka.wiszace.push(w);
    Dzwiek.powies();
    const e = zChoinki(p.x, p.y);
    iskierki(e.x, e.y, 8);
  } else {
    choinka.girlandy.push({ r: co.r, id: co.id, y: ogranicz(p.y, 45, 535) });
    Dzwiek.szelest();
  }
  bezczynnosc = 0;
  zapisz();
}

// Co jest pod palcem na choince: ozdoba, czubek albo łańcuch
function naChoinceW(p) {
  for (let i = choinka.wiszace.length - 1; i >= 0; i--) {
    const w = choinka.wiszace[i];
    const s = srodekOzdoby(w);
    if (Math.hypot(s.x - p.x, s.y - p.y) < 100 * skalaOzdoby(w) + 5) return { r: w.r, id: w.id, stara: w };
  }
  if (choinka.czubek && Math.hypot(p.x, p.y + 18) < 50) return { r: 'czubek', id: choinka.czubek, stara: choinka };
  for (let i = choinka.girlandy.length - 1; i >= 0; i--) {
    const g = choinka.girlandy[i];
    const w = polowaChoinki(g.y) * 0.98;
    if (Math.abs(p.x) > w + 12) continue;
    const [, gy] = girlanda(g.y)(ogranicz((p.x / w + 1) / 2, 0, 1));
    if (Math.abs(gy + 4 - p.y) < 20) return { r: g.r, id: g.id, stara: g };
  }
  return null;
}

function zdejmijStara() {
  const s = trzymane.stara;
  if (trzymane.r === 'czubek') choinka.czubek = null;
  else if (trzymane.r === 'bombka' || trzymane.r === 'ozdoba') choinka.wiszace = choinka.wiszace.filter((w) => w !== s);
  else choinka.girlandy = choinka.girlandy.filter((g) => g !== s);
}

// Gdzie wyląduje to, co trzymasz (albo null, kiedy ręka jest poza choinką)
function miejsceTrzymanego() {
  const p = naChoinke(wsk.x, wsk.y);
  if (wsk.y > L.polka) return null;
  if (trzymane.r === 'czubek') return Math.abs(p.x) < polowaChoinki(p.y) + 70 && p.y > -110 ? { x: 0, y: -18 } : null;
  if (trzymane.r === 'swiatelka' || trzymane.r === 'lancuchy') {
    return p.y > 0 && p.y < 590 && Math.abs(p.x) < polowaChoinki(p.y) + 60 ? { x: 0, y: ogranicz(p.y, 45, 535) } : null;
  }
  return czyNaChoince(p) ? p : null;
}

const nadKoszem = () => trzymane && trzymane.r === 'bombka' && !trzymane.stara && Math.hypot(wsk.x - L.kosz.x, wsk.y - L.kosz.y) < 75;

function puscTrzymane() {
  const co = trzymane;
  const cel = miejsceTrzymanego();
  const kosz = nadKoszem();
  trzymane = null;
  if (kosz) {
    zapytaj('Wyrzucić tę bombkę do kosza?', () => {
      bombkaNr(co.id).wKoszu = true;
      strona = 0;
      Dzwiek.zdejmij();
      zapisz();
    });
  } else if (cel) {
    powies(co, cel);
  } else {
    // poza choinką: ozdoba wraca na półkę
    Dzwiek.zdejmij();
    zapisz();
  }
}

// Samo stuknięcie w ozdobę na półce: wiesza się sama w wolnym miejscu
function powiesSama(co) {
  if (co.r === 'czubek') powies(co, { x: 0, y: -18 });
  else if (co.r === 'bombka' || co.r === 'ozdoba') powies(co, wolneMiejsce());
  else powies(co, { x: 0, y: wolnaWysokosc() });
}

function stuknijOzdobe(co) {
  if (co.r === 'bombka' || co.r === 'ozdoba') {
    co.stara.v += 7 * losowyZ([-1, 1]);
    Dzwiek.dzyn();
  } else {
    Dzwiek.szelest();
  }
}

function zacznijPokaz() {
  if (pokaz) return;
  pokaz = true;
  bylPokaz = true;
  trzymane = null;
  dymekT = 0;
  Mowa.ucisz();
  Dzwiek.czubek();
  melodia = { nr: 0, za: 1.6 };
}

function koniecPokazu() {
  pokaz = false;
  melodia = null;
  bezczynnosc = 0;
  Dzwiek.pyk();
}

function odNowa() {
  if (choinka.wiszace.length + choinka.girlandy.length === 0 && !choinka.czubek) {
    powitanie();
    return;
  }
  zapytaj('Zdjąć wszystko z choinki?', () => {
    for (const w of choinka.wiszace.slice(0, 40)) {
      const e = zChoinki(w.x, w.y);
      iskierki(e.x, e.y, 4);
    }
    choinka.wiszace = [];
    choinka.girlandy = [];
    choinka.czubek = null;
    Dzwiek.szelest();
    zapisz();
    powitanie();
  });
}

function aktualizujChoinke(dt) {
  noc = ogranicz(noc + (pokaz ? dt : -dt) / 1.2, 0, 1);
  for (const w of choinka.wiszace) {
    w.pojawienie = Math.min(1, w.pojawienie + dt * 4);
    w.v += (-w.kat * 42 - w.v * 2.2) * dt;       // huśtanie jak na sprężynce
    w.kat += w.v * dt * 0.5;
  }
  if (melodia && !document.hidden) {
    melodia.za -= dt;
    if (melodia.za <= 0) {
      const [nuta, ile] = MELODIA[melodia.nr];
      Dzwiek.pozytywka(NUTY[nuta]);
      melodia.za += ile * USTAWIENIA.tempoMelodii;
      melodia.nr = (melodia.nr + 1) % MELODIA.length;
      if (choinka.wiszace.length) losowyZ(choinka.wiszace).v += losowa(-3, 3);
    }
  }
  if (pokaz && Math.random() < dt * 9) {
    dodajEfekt({ x: L.cx + losowa(-330, 330), y: losowa(L.dy - 40, L.polka), vy: -losowa(12, 45), vx: losowa(-10, 10), zycie: losowa(1.5, 3), r: losowa(3, 8), vo: losowa(-2, 2), kolor: losowyZ(['#fff3a0', '#ffffff', '#ffd257']) });
  }
}


// =====================================================
//   PÓŁKA I PRZYCISKI
// =====================================================
// Co leży teraz na półce: [{ x, y, r, rodzaj, id }]
function przegrodki() {
  const y = L.polka + 14 + (L.h - L.polka - 14) / 2;
  const rozloz = (lista, od, doCz) => {
    const odstep = Math.min(112, (doCz - od) / Math.max(1, lista.length));
    const srodek = (od + doCz) / 2;
    return lista.map((m, i) => ({ ...m, x: srodek + (i - (lista.length - 1) / 2) * odstep, y, r: Math.min(50, odstep / 2 - 5) }));
  };
  if (ekran === 'pracownia') {
    if (krok === 'ksztalt') return rozloz(Object.keys(KSZTALTY).map((id) => ({ rodzaj: 'ksztalt', id })), 10, L.w - 10);
    if (krok !== 'malowanie') return [];
    if (narzedzie === 'naklejki') return rozloz(NAKLEJKI.map((id) => ({ rodzaj: 'naklejka', id })), 8, L.w - 8);
    return rozloz(KOLORY.map((id) => ({ rodzaj: 'kolor', id })), 8, L.w - 8);
  }
  if (zakladka === 'bombki') {
    const n = naStronie();
    return bombkiNaPolce().slice(strona * n, strona * n + n)
      .map((b, i) => ({ rodzaj: 'bombka', id: b.id, b, x: 245 + i * 104, y, r: 48 }));
  }
  const listy = { swiatelka: Object.keys(SWIATELKA), lancuchy: Object.keys(LANCUCHY), czubek: CZUBKI, ozdoby: OZDOBY };
  return rozloz(listy[zakladka].map((id) => ({ rodzaj: zakladka === 'ozdoby' ? 'ozdoba' : zakladka, id })), 10, L.w - 10);
}

const naStronie = () => Math.floor((L.w - 190 - 80) / 104);

function odswiezPrzyciski() {
  const p = [];
  przyciski = p;
  if (pytanie) {
    const y = L.h / 2 + 50;
    p.push({ id: 'nie', x: L.w / 2 - 125, y, w: 210, h: 84, tekst: 'Nie', kolor: KOLOR.rozowy, akcja: () => { pytanie = null; Dzwiek.pyk(); } });
    p.push({ id: 'tak', x: L.w / 2 + 125, y, w: 210, h: 84, tekst: 'Tak', akcja: () => { const { akcja } = pytanie; pytanie = null; akcja(); } });
    return;
  }
  if (pokaz) {
    p.push({ id: 'wroc', x: 54, y: 54, r: 34, ikona: 'wstecz', akcja: wroc });
    return;
  }
  p.push({ id: 'wroc', x: 54, y: 54, r: 34, ikona: ekran === 'choinka' ? 'dom' : 'wstecz', akcja: wroc });
  p.push({ id: 'dzwiek', x: 138, y: 54, r: 34, ikona: Dzwiek.wyciszone ? 'cisza' : 'glosno', akcja: przelaczDzwiek });

  if (ekran === 'choinka') {
    if (trzymane && wsk.ruszony) return;
    p.push({ id: 'pokaz', x: L.w - 108, y: 56, w: 184, h: 70, tekst: 'Pokaz!', kolor: KOLOR.zolty, akcja: zacznijPokaz });
    p.push({ id: 'odNowa', x: L.w - 246, y: 54, r: 34, ikona: 'odNowa', akcja: odNowa });
    Object.keys(ZAKLADKI).forEach((z, i) => {
      const m = L.pion ? { x: L.w / 2 + (i - 2) * 112, y: L.polka - 58 } : { x: 62, y: 162 + i * 96 };
      p.push({ id: 'zak-' + z, ...m, r: 42, wybrany: z === zakladka, rysuj: () => rysujIkoneZakladki(z), akcja: () => zmienZakladke(z) });
    });
    if (zakladka === 'bombki') {
      const y = L.polka + 14 + (L.h - L.polka - 14) / 2;
      const lista = bombkiNaPolce();
      const puls = lista.length === 0 ? Math.sin(czas * 4) * 4 : 0;
      p.push({ id: 'plus', x: 66, y, r: 48 + puls, rysuj: () => { kolo(0, 0, 34, KOLOR.zielony); IKONY.plus('#ffffff'); }, akcja: nowaBombka });
      const stron = Math.ceil(lista.length / naStronie());
      if (strona > 0) p.push({ id: 'wczesniej', x: 156, y, r: 28, ikona: 'wczesniej', akcja: () => { strona--; Dzwiek.pyk(); } });
      if (strona < stron - 1) p.push({ id: 'dalej', x: L.w - 38, y, r: 28, ikona: 'dalej', akcja: () => { strona++; Dzwiek.pyk(); } });
    }
    return;
  }

  // pracownia
  if (krok === 'dmuchanie' && dmuchniete >= 0.5 && !dmucha) {
    p.push({ id: 'gotowe', x: L.w - 118, y: L.polka - 56, w: 204, h: 78, tekst: 'Już!', akcja: koniecDmuchania });
  }
  if (krok === 'malowanie') {
    Object.keys(NARZEDZIA).forEach((n, i) => {
      const y = (L.pion ? L.by - 192 : 162) + i * 96;
      p.push({ id: 'narz-' + n, x: 62, y, r: 42, wybrany: n === narzedzie, ciemny: true, rysuj: () => RYSUJ_NARZEDZIE[n](kolor), akcja: () => wezNarzedzie(n) });
    });
    if (historia.length) p.push({ id: 'cofnij', x: L.w - 58, y: 54, r: 34, ikona: 'cofnij', akcja: cofnij });
    p.push({ id: 'gotowe', x: L.w - 118, y: L.polka - 56, w: 204, h: 78, tekst: 'Gotowe!', akcja: bombkaGotowa });
  }
}

function rysujIkoneZakladki(z) {
  if (z === 'bombki') {
    ustawione(0, 4, 0.2, 0, () => {
      rysujKapturek(-100);
      rysujBombke({ ksztalt: 'kula', tlo: '#e5263f' }, null);
    });
  } else if (z === 'ozdoby') {
    ustawione(1, 0, 0.23, 0, RYSUJ_OZDOBE.laska);
  } else if (z === 'czubek') {
    ustawione(0, 1, 0.45, 0, RYSUJ_CZUBEK.gwiazda);
  } else {
    rysujKawalek(z, z === 'swiatelka' ? 'kolorowe' : 'czerwony', 0.6);
  }
}

// Kawałek łańcucha albo światełek na półce
function rysujKawalek(r, id, skala) {
  const f = (t) => {
    const k = t * 2 - 1;
    return [k * 44, (r === 'swiatelka' ? -14 : -8) + (1 - k * k) * 20];
  };
  ctx.save();
  ctx.scale(skala, skala);
  if (r === 'swiatelka') rysujSwiatelka(id, f, czas);
  else rysujLancuch(id, f);
  ctx.restore();
}

function rysujNaPolce(m) {
  if (m.rodzaj === 'kolor') {
    const wybrany = m.id === kolor;
    kolo(m.x, m.y, m.r * (wybrany ? 1 : 0.88), wybrany ? KOLOR.zolty : KOLOR.slot);
    kolo(m.x, m.y, m.r * 0.78, m.id);
    elipsa(m.x - m.r * 0.28, m.y - m.r * 0.34, m.r * 0.2, m.r * 0.12, 'rgba(255, 255, 255, 0.6)', -0.6);
    return;
  }
  rysujPrzegrodke(m, false);
  ctx.save();
  ctx.translate(m.x, m.y);
  if (m.rodzaj === 'ksztalt') {
    ctx.scale(m.r / 135, m.r / 135);
    rysujBombke({ ksztalt: m.id, tlo: null }, null);
  } else if (m.rodzaj === 'naklejka') {
    ctx.beginPath();
    ctx.rect(-m.r + 3, -m.r + 3, m.r * 2 - 6, m.r * 2 - 6);
    ctx.clip();
    const s = (m.r / 38) * (czyPasek(m.id) ? 0.8 : 1);
    ctx.scale(s, s);
    RYSUJ_NAKLEJKE[m.id]();
  } else if (m.rodzaj === 'bombka') {
    ctx.translate(0, 8);
    ctx.scale(0.36, 0.36);
    ctx.translate(0, KSZTALTY[m.b.ksztalt].gora - 34);
    rysujWiszace({ r: 'bombka', b: m.b });
  } else if (m.rodzaj === 'ozdoba') {
    ctx.scale(m.r / 122, m.r / 122);
    RYSUJ_OZDOBE[m.id]();
  } else if (m.rodzaj === 'czubek') {
    ctx.scale(m.r / 66, m.r / 66);
    RYSUJ_CZUBEK[m.id]();
  } else {
    rysujKawalek(m.rodzaj, m.id, m.r / 56);
  }
  ctx.restore();
}

function przegrodkaW(x, y) {
  return przegrodki().find((m) => Math.abs(x - m.x) < m.r + 5 && Math.abs(y - m.y) < m.r + 14);
}

// Stuknięcie w coś na półce (palcem albo klawiszem z cyfrą)
function stuknijPrzegrodke(m) {
  if (m.rodzaj === 'ksztalt') wybierzKsztalt(m.id);
  else if (m.rodzaj === 'kolor') wybierzKolor(m.id);
  else if (m.rodzaj === 'naklejka') przyklej(m.id, { x: losowa(-45, 45), y: losowa(-40, 50) });
  else powiesSama({ r: m.rodzaj, id: m.id, b: m.b });
}


// =====================================================
//   PODPOWIEDŹ: rączka pokazuje, co można zrobić
// =====================================================
// Zwraca { z, na }: skąd i dokąd jedzie rączka (samo z = stuknij tutaj)
function podpowiedz() {
  const przycisk = (id) => ({ z: przyciski.find((b) => b.id === id) });
  const polka = przegrodki();
  if (ekran === 'pracownia') {
    const bombka = { x: L.bx, y: L.by };
    if (krok === 'ksztalt') return { z: polka[0] };
    if (krok === 'dmuchanie') return { z: bombka, trzymaj: true };
    if (krok !== 'malowanie') return null;
    if (!robiona.tlo && narzedzie === 'wiadro') return { z: polka[3] };
    if (robiona.rzeczy.length > 2) return przycisk('gotowe');
    if (narzedzie === 'wiadro') return przycisk('narz-pedzel');
    if (narzedzie === 'naklejki') return { z: polka[0], na: bombka };
    return { z: { x: L.bx - 100, y: L.by - 30 }, na: { x: L.bx + 100, y: L.by + 40 } };
  }
  if (bombkiNaPolce().length === 0 && choinka.wiszace.length === 0) return zakladka === 'bombki' ? przycisk('plus') : przycisk('zak-bombki');
  const ma = (r) => choinka.girlandy.some((g) => g.r === r);
  let trzeba = null;
  if (choinka.wiszace.length < 3) trzeba = 'bombki';
  else if (!ma('swiatelka')) trzeba = 'swiatelka';
  else if (!ma('lancuchy')) trzeba = 'lancuchy';
  else if (!choinka.czubek) trzeba = 'czubek';
  if (!trzeba) return bylPokaz ? null : przycisk('pokaz');
  if (zakladka !== trzeba) return przycisk('zak-' + trzeba);
  if (!polka.length) return przycisk('plus');
  if (!celPodpowiedzi) {
    celPodpowiedzi = trzeba === 'czubek' ? { x: 0, y: -18 } : trzeba === 'bombki' ? wolneMiejsce() : { x: 0, y: wolnaWysokosc() };
  }
  return { z: polka[0], na: zChoinki(celPodpowiedzi.x, celPodpowiedzi.y) };
}

function rysujPodpowiedz() {
  if (bezczynnosc < USTAWIENIA.podpowiedzPo || wsk.wcisniety || pokaz || pytanie || przejscie) {
    celPodpowiedzi = null;
    return;
  }
  const p = podpowiedz();
  if (!p || !p.z) return;
  const t = ((bezczynnosc - USTAWIENIA.podpowiedzPo) % 2.4) / 2.4;
  ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 8);
  if (p.na) {
    const k = ogranicz((t - 0.2) / 0.55, 0, 1);
    const g = k * k * (3 - 2 * k);
    rysujRaczke(p.z.x + (p.na.x - p.z.x) * g, p.z.y + (p.na.y - p.z.y) * g, 1.1);
  } else {
    const wcisk = p.trzymaj ? (t > 0.25 && t < 0.85 ? 1 : 0) : Math.max(0, Math.sin(t * Math.PI * 4));
    if (p.trzymaj && wcisk) {
      kolo(p.z.x, p.z.y, 24 + t * 50);
      obrys('rgba(255, 255, 255, 0.7)', 5);
    }
    rysujRaczke(p.z.x, p.z.y + 8 - wcisk * 8, 1.1 - wcisk * 0.1);
  }
  ctx.globalAlpha = 1;
}


// =====================================================
//   RYSOWANIE EKRANÓW
// =====================================================
const wklejCalyEkran = (p) => ctx.drawImage(p, L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0);

function rysuj() {
  odswiezPrzyciski();
  ctx.setTransform(V.dpr * V.s, 0, 0, V.dpr * V.s, V.dpr * V.ox, V.dpr * V.oy);
  if (ekran === 'choinka') rysujEkranChoinki();
  else rysujEkranPracowni();
  if (pytanie) rysujPytanie();
  if (przejscie) {
    ctx.fillStyle = `rgba(20, 11, 30, ${1 - Math.abs(przejscie.t / 0.3 - 1)})`;
    ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0);
  }
}

function rysujWszystkiePrzyciski() {
  for (const b of przyciski) {
    const wcisniety = wcisnietyPrzycisk && wcisnietyPrzycisk.id === b.id;
    if (b.tekst) rysujDuzyPrzycisk(b, wcisniety);
    else rysujPrzyciskOkragly(b, wcisniety);
  }
}

function rysujHelenkeZDymkiem() {
  const mruga = czas % 3.7 < 0.13;
  let h;
  let d;
  if (L.pion) {
    h = { x: 66, y: 162 };
    d = { x: 320, y: 162, szer: 370 };
  } else if (ekran === 'choinka') {
    h = { x: L.w - 70, y: L.polka - 66 };
    d = { x: L.w - 134, y: L.polka - 196, szer: 244 };
  } else {
    h = { x: L.w - 70, y: L.by + 62 };
    d = { x: L.w - 126, y: L.by - 78, szer: 232 };
  }
  rysujHelenke(h.x, h.y, 1, mowiT, mruga);
  if (dymekT <= 0) return;
  ctx.globalAlpha = Math.min(1, dymekT * 3);
  const linijki = zawin(polecenie, 24, d.szer - 34);
  const wys = linijki.length * 29 + 26;
  rysujDymek(d.x, d.y, d.szer, wys, L.pion ? h.x + 54 : h.x, L.pion ? h.y + 10 : h.y - 66);
  linijki.forEach((l, i) => napis(l, d.x, d.y + (i - (linijki.length - 1) / 2) * 29 + 1, 24, KOLOR.atrament));
  ctx.globalAlpha = 1;
}

// ---------- pokój z choinką ----------
function rysujEkranChoinki() {
  const n = noc * noc * (3 - 2 * noc);
  const ruszone = trzymane && wsk.ruszony;
  ctx.save();
  // w czasie pokazu kamera trochę się przybliża
  const powiekszenie = 1 + n * 0.1;
  ctx.translate(L.cx, L.dy);
  ctx.scale(powiekszenie, powiekszenie);
  ctx.translate(-L.cx, -L.dy + n * 8);

  wklejCalyEkran(gotowe.pokoj);
  rysujOkno(L.okno, czas);
  if (L.kominek) rysujKominek(L.kominek, czas);
  ctx.drawImage(gotowe.choinka, L.cx - 280 * L.ds, L.dy - 30 * L.ds, 560 * L.ds, 700 * L.ds);

  ustawione(L.cx, L.dy, L.ds, 0, () => {
    for (const g of choinka.girlandy) {
      if (g.r === 'lancuchy') rysujLancuch(g.id, girlanda(g.y));
      else rysujSwiatelka(g.id, girlanda(g.y), czas);
    }
    for (const w of choinka.wiszace) {
      const p = w.pojawienie;
      const skok = p < 1 ? Math.sin(p * Math.PI * 0.5) * (1 + Math.sin(p * Math.PI) * 0.35) : 1;
      ustawione(w.x, w.y, skalaOzdoby(w) * skok, w.kat, () => rysujWiszace(w));
    }
    if (choinka.czubek) ustawione(0, -18, 0.95, 0, RYSUJ_CZUBEK[choinka.czubek]);
  });

  // gasimy światło, a potem dodajemy blask lampek
  if (n > 0) {
    ctx.fillStyle = `rgba(8, 4, 28, ${n * 0.56})`;
    ctx.fillRect(L.x0 - 50, L.y0 - 50, L.x1 - L.x0 + 100, L.y1 - L.y0 + 100);
  }
  ctx.globalCompositeOperation = 'lighter';
  if (L.kominek) rysujPoswiate(L.kominek.x, L.kominek.y - 60, 260 + Math.sin(czas * 6) * 8, '#ff7a2b', 0.28 + n * 0.25);
  if (L.kominek) for (const s of [-96, 96]) rysujPoswiate(L.kominek.x + s * L.kominek.s, L.kominek.y - 303 * L.kominek.s, 34 + n * 22, '#ffd257', 0.3 + n * 0.5);
  ustawione(L.cx, L.dy, L.ds, 0, () => {
    for (const g of choinka.girlandy) {
      if (g.r === 'swiatelka') rysujBlaskSwiatelek(g.id, girlanda(g.y), czas, n);
      else if (n > 0) blaskLancucha(g, n);
    }
    choinka.wiszace.forEach((w, i) => rysujBlyski(w, i, n));
    if (choinka.czubek) rysujPoswiate(0, -18, 75 + n * 95 + Math.sin(czas * 2) * 6, choinka.czubek === 'sniezynka' ? '#8fd8ff' : choinka.czubek === 'rozowa' ? '#ff8fbf' : '#ffd257', 0.3 + n * 0.5);
  });
  ctx.globalCompositeOperation = 'source-over';
  if (ruszone) rysujTrzymane();
  ctx.restore();

  if (n < 1) {
    ctx.save();
    ctx.translate(0, n * 300);
    rysujPolke(L);
    przegrodki().forEach(rysujNaPolce);
    ctx.restore();
  }
  if (!pokaz && n < 0.5) rysujHelenkeZDymkiem();
  if (trzymane && ruszone) {
    if (trzymane.r === 'bombka' && !trzymane.stara) rysujKosz(L.kosz.x, L.kosz.y, nadKoszem());
    if (!miejsceTrzymanego()) rysujWPowietrzu();
  }
  rysujWszystkiePrzyciski();
  rysujEfekty();
  rysujPodpowiedz();
}

function blaskLancucha(g, n) {
  rowneOdstepy(girlanda(g.y), 46).forEach((q, i) => {
    const moc = Math.pow(Math.max(0, Math.sin(czas * 1.7 + i * 2.6 + g.y)), 8);
    rysujPoswiate(q.x, q.y, 13, '#ffffff', moc * n);
  });
}

// Brokat na bombkach błyszczy
function rysujBlyski(w, nr, n) {
  if (w.r !== 'bombka') return;
  const brokat = w.b.rzeczy.filter((r) => r.t === 'b');
  if (!brokat.length) return;
  const s = srodekOzdoby(w);
  const sk = skalaOzdoby(w);
  for (let i = 0; i < 4; i++) {
    const p = brokat[i % brokat.length].p;
    const j = Math.floor((p.length / 2) * ((i * 0.37 + 0.1) % 1)) * 2;
    const moc = Math.pow(Math.max(0, Math.sin(czas * 2.4 + i * 1.9 + nr)), 10);
    if (moc > 0.05 && Math.hypot(p[j], p[j + 1]) < 95) rysujPoswiate(s.x + p[j] * sk, s.y + p[j + 1] * sk, 9 + n * 4, '#ffffff', moc);
  }
}

// Ozdoba w ręce, kiedy jest już nad choinką: widać, gdzie zawiśnie
function rysujTrzymane() {
  const cel = miejsceTrzymanego();
  if (!cel) return;
  ustawione(L.cx, L.dy, L.ds, 0, () => {
    if (trzymane.r === 'czubek') ustawione(0, -18, 1.05, 0, RYSUJ_CZUBEK[trzymane.id]);
    else if (trzymane.r === 'lancuchy') rysujLancuch(trzymane.id, girlanda(cel.y));
    else if (trzymane.r === 'swiatelka') rysujSwiatelka(trzymane.id, girlanda(cel.y), czas);
    else {
      const sk = skalaOzdoby(trzymane) * 1.15;
      ustawione(cel.x, cel.y + goraOzdoby(trzymane) * sk, sk, Math.sin(czas * 6) * 0.08, () => rysujWiszace(trzymane));
    }
  });
}

// Ozdoba w ręce, kiedy jest poza choinką
function rysujWPowietrzu() {
  ctx.save();
  ctx.translate(wsk.x, wsk.y);
  if (trzymane.r === 'czubek') RYSUJ_CZUBEK[trzymane.id]();
  else if (trzymane.r === 'lancuchy' || trzymane.r === 'swiatelka') rysujKawalek(trzymane.r, trzymane.id, 1.5);
  else {
    const sk = skalaOzdoby(trzymane) * L.ds * 1.15;
    ctx.scale(sk, sk);
    ctx.translate(0, goraOzdoby(trzymane));
    rysujWiszace(trzymane);
  }
  ctx.restore();
}

// ---------- pracownia ----------
function rysujEkranPracowni() {
  wklejCalyEkran(gotowe.pracownia);
  const gora = KSZTALTY[robiona.ksztalt].gora;
  const szklo = krok === 'ksztalt' || krok === 'dmuchanie';

  if (szklo) {
    // gorące szkło na końcu rurki
    const d = krok === 'ksztalt' ? 0 : dmuchniete;
    const s = L.bs * (0.24 + 0.76 * Math.sqrt(d)) * (dmucha ? 1 + Math.sin(czas * 30) * 0.006 : 1);
    const yRurki = L.by + gora * s;
    ramka(L.bx - 9, L.y0 - 20, 18, yRurki - L.y0 + 26, 6, '#8e99b0');
    ramka(L.bx - 9, L.y0 - 20, 6, yRurki - L.y0 + 26, 3, '#dfe6f2');
    ramka(L.bx - 15, yRurki - 8, 30, 16, 6, '#b0713a');
    ctx.globalCompositeOperation = 'lighter';
    rysujPoswiate(L.bx, L.by, 190 * s, '#ff8a2b', 0.75 * (1 - d * 0.85));
    ctx.globalCompositeOperation = 'source-over';
    ustawione(L.bx, L.by, s, 0, () => {
      rysujBombke(robiona, null);
      ctx.globalAlpha = (1 - d) * 0.7;
      ctx.fillStyle = '#ff9a3c';
      ctx.fill(KSZTALTY[robiona.ksztalt].sciezka);
      ctx.globalAlpha = 1;
    });
    if (krok === 'dmuchanie') {
      // pasek: ile już nadmuchane
      const y = L.polka + 14 + (L.h - L.polka - 14) / 2;
      rysujPolke(L);
      ramka(L.w / 2 - 250, y - 24, 500, 48, 24, KOLOR.slot);
      ramka(L.w / 2 - 242, y - 16, Math.max(32, 484 * d), 32, 16, d >= 0.5 ? KOLOR.zielony : '#ff8a2b');
    }
  } else {
    const kolysanie = krok === 'gotowa' ? Math.sin(krokT * 6) * 0.09 * Math.exp(-krokT * 0.8) : 0;
    const yHaka = L.y0 - 40;
    // wstążka, na której wisi bombka
    ustawione(L.bx, yHaka, 1, kolysanie, () => {
      const yUszka = L.by - yHaka + (gora - 34) * L.bs;
      ramka(-4, 0, 8, yUszka, 0, '#e5263f');
      ustawione(0, L.by - yHaka, L.bs, 0, () => {
        rysujBombke(robiona, farba, zalewanie ? { kolor: zalewanie.kolor, ile: zalewanie.t } : null);
        rysujKapturek(gora);
      });
    });
  }

  if (krok !== 'dmuchanie') {
    rysujPolke(L);
    przegrodki().forEach(rysujNaPolce);
  }
  rysujHelenkeZDymkiem();
  rysujWszystkiePrzyciski();
  rysujEfekty();
  if (trzymane && wsk.ruszony) ustawione(wsk.x, wsk.y, L.bs, 0, RYSUJ_NAKLEJKE[trzymane.id]);
  if (maluje) ustawione(wsk.x + 26, wsk.y - 34, 1.7, narzedzie === 'brokat' ? Math.sin(czas * 30) * 0.15 : 0, () => RYSUJ_NARZEDZIE[narzedzie](kolor));
  rysujPodpowiedz();
}

function rysujPytanie() {
  ctx.fillStyle = 'rgba(12, 6, 24, 0.65)';
  ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0);
  ramka(L.w / 2 - 275, L.h / 2 - 135, 550, 260, 30, KOLOR.kremowy);
  const linijki = zawin(pytanie.tekst, 34, 480);
  linijki.forEach((l, i) => napis(l, L.w / 2, L.h / 2 - 66 + (i - (linijki.length - 1) / 2) * 42, 34, KOLOR.atrament));
  rysujWszystkiePrzyciski();
}


// =====================================================
//   STEROWANIE: palec i myszka
// =====================================================
function naWirtualne(e) {
  return { x: (e.clientX - V.ox) / V.s, y: (e.clientY - V.oy) / V.s };
}

function przyciskW(x, y) {
  return przyciski.find((b) => (b.tekst ? Math.abs(x - b.x) < b.w / 2 + 6 && Math.abs(y - b.y) < b.h / 2 + 8 : Math.hypot(x - b.x, y - b.y) < b.r + 6));
}

plotno.addEventListener('pointerdown', (e) => {
  if (wsk.wcisniety) return;      // drugi palec nic nie robi
  e.preventDefault();
  Object.assign(wsk, naWirtualne(e), { wcisniety: true, id: e.pointerId, ruszony: false });
  wsk.startX = wsk.x;
  wsk.startY = wsk.y;
  bezczynnosc = 0;
  try {
    plotno.setPointerCapture(e.pointerId);
  } catch (err) {
    // trudno, zadziała i bez tego
  }
  if (przejscie) return;
  odswiezPrzyciski();
  wcisnietyPrzycisk = przyciskW(wsk.x, wsk.y) || null;
  if (wcisnietyPrzycisk || pytanie || pokaz) return;

  const m = przegrodkaW(wsk.x, wsk.y);
  if (ekran === 'choinka') {
    if (m) trzymane = { r: m.rodzaj, id: m.id, b: m.b };
    else if (wsk.y < L.polka) {
      const co = naChoinceW(naChoinke(wsk.x, wsk.y));
      if (co) trzymane = { ...co, b: co.stara.b };
    }
  } else if (krok === 'dmuchanie') {
    dmucha = true;
    Dzwiek.ustawPetle('dmuchanie');
  } else if (m && m.rodzaj === 'naklejka') {
    trzymane = { r: 'naklejka', id: m.id };
  } else if (m) {
    stuknijPrzegrodke(m);
  } else if (krok === 'malowanie' && wsk.y < L.polka) {
    const p = naBombke(wsk.x, wsk.y);
    if (Math.hypot(p.x, p.y) > 150) return;
    if (narzedzie === 'wiadro') polej();
    else if (narzedzie !== 'naklejki') zacznijMalowac(p);
  }
});

plotno.addEventListener('pointermove', (e) => {
  if (wsk.wcisniety && e.pointerId !== wsk.id) return;
  if (!wsk.wcisniety) return;
  // telefon czasem skleja kilka ruchów w jeden, a my chcemy gładką kreskę
  const ruchy = maluje && e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const r of ruchy.length ? ruchy : [e]) {
    Object.assign(wsk, naWirtualne(r));
    if (maluje) dodajPunkt(naBombke(wsk.x, wsk.y));
  }
  bezczynnosc = 0;
  if (!wsk.ruszony && Math.hypot(wsk.x - wsk.startX, wsk.y - wsk.startY) > 12) {
    wsk.ruszony = true;
    if (trzymane) {
      Dzwiek.chwyt();
      if (trzymane.stara) zdejmijStara();
    }
  }
});

function puscPalec(e, anulowane) {
  if (e.pointerId !== wsk.id) return;
  if (!anulowane) Object.assign(wsk, naWirtualne(e));
  wsk.wcisniety = false;
  wsk.id = null;
  const b = wcisnietyPrzycisk;
  wcisnietyPrzycisk = null;
  if (dmucha) dmucha = false;
  if (dmuchniete < 1 || krok !== 'dmuchanie') Dzwiek.ustawPetle(null);
  maluje = null;
  if (b) {
    const teraz = przyciskW(wsk.x, wsk.y);
    if (!anulowane && teraz && teraz.id === b.id) teraz.akcja();
    return;
  }
  if (pokaz && !anulowane && !pytanie) {
    if (noc > 0.8) koniecPokazu();
    return;
  }
  if (!trzymane) return;
  if (trzymane.r === 'naklejka') {
    const co = trzymane;
    trzymane = null;
    const p = naBombke(wsk.x, wsk.y);
    if (!wsk.ruszony) stuknijPrzegrodke({ rodzaj: 'naklejka', id: co.id });
    else if (Math.hypot(p.x, p.y) < 135) przyklej(co.id, p);
    else Dzwiek.zdejmij();
  } else if (wsk.ruszony) {
    puscTrzymane();
  } else {
    const co = trzymane;
    trzymane = null;
    if (co.stara) stuknijOzdobe(co);
    else if (!anulowane) powiesSama(co);
  }
}

plotno.addEventListener('pointerup', (e) => puscPalec(e, false));
plotno.addEventListener('pointercancel', (e) => puscPalec(e, true));
plotno.addEventListener('contextmenu', (e) => e.preventDefault());


// =====================================================
//   STEROWANIE: klawiatura
// =====================================================
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  bezczynnosc = 0;
  const nr = e.key === '0' ? 10 : parseInt(e.key, 10);
  const spacja = e.code === 'Space' || e.code === 'Enter';
  if (spacja) e.preventDefault();
  if (e.code === 'KeyM') {
    przelaczDzwiek();
  } else if (e.code === 'Escape' || e.code === 'KeyQ') {
    wroc();
  } else if (przejscie || wsk.wcisniety) {
    // poczekaj, aż ekran się zmieni albo puścisz palec
  } else if (pytanie) {
    if (spacja) przyciski.find((b) => b.id === 'tak').akcja();
  } else if (pokaz) {
    if (spacja) koniecPokazu();
  } else if (ekran === 'pracownia' && spacja) {
    if (krok === 'dmuchanie') {
      dmucha = true;
      Dzwiek.ustawPetle('dmuchanie');
    } else bombkaGotowa();
  } else if (spacja) {
    zacznijPokaz();
  } else if (e.code === 'KeyN' && ekran === 'choinka') {
    nowaBombka();
  } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
    // następna zakładka albo następne narzędzie
    const lista = Object.keys(ekran === 'choinka' ? ZAKLADKI : NARZEDZIA);
    const teraz = lista.indexOf(ekran === 'choinka' ? zakladka : narzedzie);
    const nowe = lista[(teraz + (e.code === 'ArrowDown' ? 1 : lista.length - 1)) % lista.length];
    if (ekran === 'choinka') zmienZakladke(nowe);
    else if (krok === 'malowanie') wezNarzedzie(nowe);
  } else if (nr >= 1) {
    const m = przegrodki()[nr - 1];
    if (m) stuknijPrzegrodke(m);
  }
});

window.addEventListener('keyup', (e) => {
  if ((e.code === 'Space' || e.code === 'Enter') && dmucha) {
    dmucha = false;
    Dzwiek.ustawPetle(null);
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  Mowa.ucisz();
  Dzwiek.ustawPetle(null);
  dmucha = false;
});

window.addEventListener('resize', dopasujRozmiar);


// =====================================================
//   START
// =====================================================
function aktualizuj(dt) {
  czas += dt;
  bezczynnosc += dt;
  mowiT = Math.max(0, mowiT - dt);
  dymekT = Math.max(0, dymekT - dt);
  if (przejscie) {
    const przed = przejscie.t;
    przejscie.t += dt;
    if (przed < 0.3 && przejscie.t >= 0.3) przejscie.akcja();
    if (przejscie.t >= 0.6) przejscie = null;
  }
  if (ekran === 'choinka') aktualizujChoinke(dt);
  else aktualizujPracownie(dt);
  aktualizujEfekty(dt);
}

let poprzednia = 0;
function klatka(teraz) {
  const dt = Math.min(0.05, (teraz - poprzednia) / 1000 || 0);
  poprzednia = teraz;
  aktualizuj(dt);
  rysuj();
  requestAnimationFrame(klatka);
}

// Płótno samo nie prosi o czcionkę, więc wczytujemy ją tutaj
if (document.fonts) document.fonts.load('700 30px Rubik', 'ąż').catch(() => {});

dopasujRozmiar();
powitanie();
requestAnimationFrame(klatka);
