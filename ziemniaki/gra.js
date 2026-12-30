'use strict';

// =====================================================
//   FRY! FRY! FRYTECZKI! – strzelanie do latających ziemniaków jak na Pegasusie
//   Pomysł: Kuba
// =====================================================
//
//  Zasady:
//   - Wyprawa: na każdym etapie traf tyle ziemniaków, ile trzeba, zanim skończy się czas.
//     Następny etap to nowa plansza, więcej ziemniaków i szybszy lot.
//   - Klasyka: ziemniaki wylatują falami, a po każdej fali zjawia się pies Łatek.
//   - Ziemniakom nic się nie dzieje: opadają na spadochronach.
//   - Kilka trafień bez pudła mnoży punkty: ×2, a potem ×3.
//
//  Ziemniaki i pies są w rysowanie.js, krajobrazy w plansze.js, a dźwięki w dzwieki.js.


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const POZIOMY = {
  latwy: {
    nazwa: 'Łatwy', predkosc: 48, zapas: 9, samoLadowanie: true,
    // wyprawa: ile ziemniaków trzeba trafić, o ile więcej co etap i ile leci naraz na ekranie
    cel: 8, celWiecej: 2, celNajwiecej: 26, naEkranie: 2, naEkranieWiecej: 0.5, naEkranieNajwiecej: 5,
    // klasyka i rzutki: ile celów w rundzie, ile naraz w kolejnych rundach, ile trzeba trafić
    celow: 10, naraz: [1, 2, 2], potrzeba: [4, 5, 6, 7], dodatkoweNaboje: 4, czasLotu: 10,
  },
  normalny: {
    nazwa: 'Normalny', predkosc: 82, zapas: 2, samoLadowanie: false,
    cel: 12, celWiecej: 2, celNajwiecej: 30, naEkranie: 4, naEkranieWiecej: 0.5, naEkranieNajwiecej: 8,
    celow: 12, naraz: [2, 2, 3, 3, 4], potrzeba: [7, 8, 9, 10], dodatkoweNaboje: 2, czasLotu: 7,
  },
};

const USTAWIENIA = {
  coIleRundTrudniej: 2,       // co tyle rund w klasyce trzeba trafić o jeden cel więcej
  przyspieszenie: 0.09,       // o ile szybciej jest na każdym następnym etapie
  bezbledna: 1000,            // premia za rundę, w której nic nie uciekło
  seria: [3, 6],              // tyle trafień z rzędu daje ×2 i ×3
  czasEtapu: 60,              // sekundy na jeden etap wyprawy
  zaSekunde: 20,              // punkty za każdą sekundę, która została
  magazynek: 8,               // naboje w wyprawie
  czasLadowania: 0.6,
  szansaNaBalon: 0.25,
  szansaNaKlucz: 0.08,        // czasem ziemniaki lecą w kluczu, czyli jeden za drugim w literę V
  zwolnienie: 6,              // tyle sekund działa niebieski balonik
  zaNiespodzianke: 200,
  zaWszystkieNiespodzianki: 1000,
  zapasDlaPalca: 6,           // palcem trudniej trafić, więc cel jest trochę większy
};

const PUNKTY = { zwykly: 100, obrany: 150, pieczony: 200, frytka: 250, garnek: 300, zloty: 500, rzutka: 100 };
// W wyprawie: im dalej ziemniak, tym jest mniejszy i więcej wart
const ODLEGLOSCI = [
  { skala: 1.5, razy: 0.5, predkosc: 1.25 },
  { skala: 1, razy: 1, predkosc: 1 },
  { skala: 0.6, razy: 2, predkosc: 0.75 },
];

const TRYBY = {
  wyprawa: { nazwa: 'Wyprawa', opis: 'Dużo ziemniaków naraz i nowa plansza na każdym etapie.' },
  klasyka: { nazwa: 'Klasyka', opis: 'Ziemniaki wylatują falami, a pies patrzy, jak Ci idzie.' },
  rzutki: { nazwa: 'Rzutki', opis: 'Talerze lecą w dal i robią się coraz mniejsze.' },
};

const KLUCZ_ZAPISU = 'kwa-pudlo-zapis';   // nie zmieniać, bo znikną rekordy! (nazwa z czasów, gdy latały tu kaczki)


// =====================================================
//   ZAPIS
// =====================================================
let zapis = { trafione: 0, rekordy: {}, tryb: 'wyprawa', poziom: 'normalny', gracze: 1, cisza: false };
try {
  zapis = { ...zapis, ...JSON.parse(localStorage.getItem(KLUCZ_ZAPISU) || '{}') };
} catch (e) {
  // przeglądarka nie pozwala czytać – gramy bez zapisu
}
if (!TRYBY[zapis.tryb]) zapis.tryb = 'wyprawa';
if (!POZIOMY[zapis.poziom]) zapis.poziom = 'normalny';

function zapisz() {
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {}
}
const kluczRekordu = () => `${zapis.tryb}-${zapis.poziom}`;


// =====================================================
//   STAN GRY
// =====================================================
const $ = (id) => document.getElementById(id);
const plotno = $('gra');
const ctx = plotno.getContext('2d');

let W = 320;
let H = 240;
let skalaEkranu = 1;
let swiatW = 320;             // szerokość łąki (w wyprawie większa niż ekran)
let kamera = 0;
let miejsce = 0;
let tlo = null;
let jakieTlo = '';             // żeby nie rysować od nowa tej samej planszy

// stan: menu, wejscie (pies węszy), runda (napis), lot, pies, wynik, okno
let stan = 'menu';
let zegar = 0;                // ile sekund trwa ten stan
let czas = 0;                 // ile sekund działa gra (do animacji)
let pauza = false;
let poOknie = null;           // co zrobić po kliknięciu dużego przycisku w oknie

let gracze = [];
let nr = 0;                   // który gracz teraz gra
let latajace = [];
let baloniki = [];
let czastki = [];
let napisy = [];
let naboje = 0;
let ladowanie = 0;
let wolno = 0;
let seria = 0;
let wyniki = [];              // true / false dla każdego celu w rundzie
let zlapane = [];             // ziemniaki, które pies zaraz pokaże
let piesX = 0;
let czasLotu = 0;
let zostalo = 0;
let naEtapie = 0;             // ile ziemniaków trafionych na tym etapie wyprawy
let premia = 0;
let doNastepnego = 0;
let niespodzianki = [];
let ostatnieHop = 0;

const cel = { x: 160, y: 100, dotyk: false, widac: 0, mysz: false };
const klawisze = new Set();

const wyprawa = () => zapis.tryb === 'wyprawa';
const poziom = () => POZIOMY[zapis.poziom];
const gracz = () => gracze[nr];
const ziemia = () => H - WYSOKOSC_LAKI;
const losuj = (a, b) => a + Math.random() * (b - a);
const wybierz = (lista) => lista[Math.floor(Math.random() * lista.length)];
const mnoznik = () => 1 + USTAWIENIA.seria.filter((ile) => seria >= ile).length;
const zListy = (lista, i) => lista[Math.min(lista.length - 1, i)];
// 12 ziemniaków, ale 22 ziemniaki
const odmien = (n) => (n % 10 >= 2 && n % 10 <= 4 && Math.floor(n / 10) % 10 !== 1 ? 'ziemniaki' : 'ziemniaków');
// Ile trzeba trafić w tej rundzie albo na tym etapie
const ilePotrzeba = () => {
  const p = poziom();
  if (wyprawa()) return Math.min(p.celNajwiecej, p.cel + (gracz().runda - 1) * p.celWiecej);
  return zListy(p.potrzeba, Math.floor((gracz().runda - 1) / USTAWIENIA.coIleRundTrudniej));
};
const ileTrafionych = () => (wyprawa() ? naEtapie : wyniki.filter(Boolean).length);
const zaliczone = () => ileTrafionych() >= ilePotrzeba();
const ileNaraz = () => zListy(poziom().naraz, gracz().runda - 1);
const szybciej = () => 1 + (gracz().runda - 1) * USTAWIENIA.przyspieszenie;
const niespodziankiPlanszy = () => PLANSZE[miejsce].niespodzianki.map(([co, x]) => ({ ...NIESPODZIANKI[co], x: x * swiatW }));

function ustawStan(nowy) {
  stan = nowy;
  zegar = 0;
  odswiezPasek();
}

function dopasuj() {
  const w = window.innerWidth || 320;
  const h = window.innerHeight || 240;
  skalaEkranu = Math.min(w / 200, h / 240);
  const stareW = W;
  const stareH = H;
  W = Math.round(w / skalaEkranu);
  H = Math.round(h / skalaEkranu);
  plotno.width = W * GESTOSC;
  plotno.height = H * GESTOSC;
  ctx.imageSmoothingQuality = 'high';
  const nowySwiat = wyprawa() && stan !== 'menu' ? Math.max(Math.round(W * 2.2), 900) : W;
  // po obróceniu telefonu wszystko zostaje na łące
  for (const p of [...latajace, ...baloniki]) {
    p.x *= nowySwiat / swiatW;
    p.y += H - stareH;
  }
  cel.x *= W / stareW;
  swiatW = nowySwiat;
  kamera = Math.min(kamera, swiatW - W);
  const jakie = [miejsce, W, H, swiatW].join();
  if (jakie !== jakieTlo) tlo = zrobTlo(PLANSZE[miejsce], W, H, swiatW);
  jakieTlo = jakie;
}


// =====================================================
//   PRZEBIEG GRY
// =====================================================
function wyczyscLake() {
  latajace = [];
  baloniki = [];
  czastki = [];
  napisy = [];
  zlapane = [];
  wolno = 0;
  ladowanie = 0;
}

function doMenu() {
  wyczyscLake();
  pauza = false;
  kamera = 0;
  $('okno').hidden = true;
  $('menu').hidden = false;
  ustawStan('menu');
  dopasuj();
  odswiezMenu();
}

function nowaGra() {
  Dzwiek.przygotuj();
  gracze = Array.from({ length: zapis.gracze }, () => ({ punkty: 0, runda: 1, odpadl: false, nowyRekord: false }));
  nr = 0;
  $('menu').hidden = true;
  $('okno').hidden = true;
  pauza = false;
  zacznijRunde(true);
}

function zacznijRunde(zPsem) {
  wyczyscLake();
  seria = 0;
  wyniki = [];
  premia = 0;
  naEtapie = 0;
  niespodzianki = [];
  miejsce = (gracz().runda - 1) % PLANSZE.length;
  if (wyprawa()) {
    zostalo = USTAWIENIA.czasEtapu;
    naboje = USTAWIENIA.magazynek;
    doNastepnego = 0;
    niespodzianki = PLANSZE[miejsce].niespodzianki.map(() => null);
  } else naboje = ileNaraz() + poziom().dodatkoweNaboje;
  ustawStan(zPsem && !wyprawa() ? 'wejscie' : 'runda');
  dopasuj();
  if (wyprawa()) kamera = (swiatW - W) / 2;
  if (zPsem) Dzwiek.start();
  else Dzwiek.runda();
}

function losujRodzaj() {
  const los = Math.random();
  const runda = gracz().runda;
  if (los < 0.06) return 'zloty';
  if (runda >= 2 && los < 0.16) return 'frytka';
  if (runda >= 2 && los < 0.26) return 'garnek';
  return wybierz(['zwykly', 'zwykly', 'obrany', 'pieczony']);
}

// Klasyczne tryby: wylatuje kilka ziemniaków (albo rzutek)
function wypusc() {
  const ile = Math.min(ileNaraz(), poziom().celow - wyniki.length);
  naboje = ile + poziom().dodatkoweNaboje;
  czasLotu = poziom().czasLotu;
  latajace = [];
  zlapane = [];
  for (let i = 0; i < ile; i++) {
    if (zapis.tryb === 'rzutki') {
      const strona = ile === 1 ? wybierz([-1, 1]) : (i % 2) * 2 - 1;
      latajace.push({ rodzaj: 'rzutka', stan: 'leci', x: W / 2, y: H, wiek: -i * 0.35, kierunek: strona * losuj(0.15, 0.95), wys: losuj(0.72, 0.95), tempo: (poziom().predkosc / 210) * szybciej(), skala: 1 });
      continue;
    }
    const rodzaj = losujRodzaj();
    const v = poziom().predkosc * szybciej() * (rodzaj === 'zloty' ? 1.35 : rodzaj === 'frytka' ? 1.15 : 1);
    const kat = losuj(0.7, 1.2);
    latajace.push({
      rodzaj, stan: 'leci', garnek: rodzaj === 'garnek', skala: rodzaj === 'frytka' ? 0.7 : 1,
      x: losuj(W * 0.25, W * 0.75), y: ziemia() + 12, v,
      vx: Math.cos(kat) * v * wybierz([-1, 1]), vy: -Math.sin(kat) * v, zwrot: losuj(0.8, 1.6), wiek: 0, razy: 1,
    });
  }
  if (Math.random() < USTAWIENIA.szansaNaBalon) dodajBalon(0, W);
  ustawStan('lot');
}

function dodajBalon(od, doX) {
  baloniki.push({ rodzaj: wybierz(['naboje', 'zegar']), x: losuj(od + 25, doX - 25), y: ziemia() + 10, faza: losuj(0, 6) });
}

// Wyprawa (i tło menu): ziemniaki przelatują w poprzek łąki
function dodajPrzelot() {
  const wMenu = stan === 'menu';
  const o = wybierz(ODLEGLOSCI);
  const rodzaj = wMenu ? wybierz(['zwykly', 'obrany', 'pieczony']) : losujRodzaj();
  const wPrawo = Math.random() < 0.5;
  const v = (wMenu ? 45 : poziom().predkosc * szybciej()) * o.predkosc * (rodzaj === 'zloty' ? 1.4 : 1) * losuj(0.85, 1.2);
  // ziemniak wzbija się z trawy albo wlatuje zza brzegu ekranu
  const zTrawy = !wMenu && Math.random() < 0.45;
  const klucz = !wMenu && !zTrawy && o.skala <= 1 && Math.random() < USTAWIENIA.szansaNaKlucz ? 3 : 1;
  const baza = losuj(Math.min(44, H * 0.2), ziemia() - 35);
  for (let i = 0; i < klucz; i++) {
    const rzad = Math.ceil(i / 2);
    const start = wPrawo ? kamera - 30 - rzad * 26 * o.skala : kamera + W + 30 + rzad * 26 * o.skala;
    const naWysokosci = Math.max(30, baza + (i % 2 ? -1 : 1) * rzad * 16 * o.skala);
    latajace.push({
      rodzaj: klucz > 1 ? 'zwykly' : rodzaj, stan: 'leci', przelot: true, garnek: klucz === 1 && rodzaj === 'garnek', razy: o.razy,
      skala: rodzaj === 'frytka' && klucz === 1 ? o.skala * 0.75 : o.skala,
      x: zTrawy ? losuj(kamera + 20, kamera + W - 20) : start,
      y: zTrawy ? ziemia() + 14 : naWysokosci,
      baza: naWysokosci, vx: wPrawo ? v : -v, wiek: klucz > 1 ? 0 : losuj(0, 5), machanie: losuj(0, 1),
    });
  }
}

function koniecLotu() {
  piesX = zlapane.length ? Math.max(55, Math.min(W - 55, zlapane[0].x)) : W / 2;
  if (zapis.tryb === 'rzutki' && zlapane.length) {
    ustawStan('przerwa');
    return;
  }
  ustawStan('pies');
  if (zlapane.length) Dzwiek.brawo();
  else Dzwiek.smiech();
}

function poPsie() {
  if (wyniki.length < poziom().celow) {
    wypusc();
    return;
  }
  if (ileTrafionych() === poziom().celow) {
    premia = USTAWIENIA.bezbledna;
    gracz().punkty += premia;
    Dzwiek.bonus();
  }
  ustawStan('wynik');
}

// Po rundzie: grasz dalej, gra drugi gracz albo koniec
function poRundzie() {
  const teraz = gracz();
  if (zaliczone()) teraz.runda++;
  else teraz.odpadl = true;
  sprawdzRekord(teraz);

  let nastepny = nr;
  for (let i = 1; i <= gracze.length; i++) {
    const kandydat = (nr + i) % gracze.length;
    if (!gracze[kandydat].odpadl) {
      nastepny = kandydat;
      break;
    }
  }
  if (gracze[nastepny].odpadl) {
    koniecGry();
  } else if (nastepny !== nr) {
    nr = nastepny;
    pokazOkno(`Gracz ${nr + 1}`, `Teraz Twoja kolej!\n${gracze.map((g, i) => `Gracz ${i + 1}: ${g.punkty}`).join('\n')}`, 'Gram!', () => zacznijRunde(false));
  } else {
    zacznijRunde(false);
  }
}

function sprawdzRekord(g) {
  const klucz = kluczRekordu();
  if (g.punkty > (zapis.rekordy[klucz] || 0)) {
    zapis.rekordy[klucz] = g.punkty;
    g.nowyRekord = true;
  }
  zapisz();
}

function koniecGry() {
  Dzwiek.koniec();
  let tytul = 'Koniec gry';
  let tekst;
  if (gracze.length === 2) {
    const [a, b] = gracze.map((g) => g.punkty);
    tytul = a === b ? 'Remis!' : `Wygrywa gracz ${a > b ? 1 : 2}!`;
    tekst = `Gracz 1: ${a}\nGracz 2: ${b}`;
  } else {
    tekst = `Punkty: ${gracz().punkty}`;
    tekst += `\n${wyprawa() ? 'Etap' : 'Runda'}: ${gracz().runda} (${PLANSZE[miejsce].nazwa})`;
  }
  tekst += gracze.some((g) => g.nowyRekord) ? '\n\nNowy rekord!' : `\n\nRekord: ${zapis.rekordy[kluczRekordu()] || 0}`;
  pokazOkno(tytul, tekst, 'Jeszcze raz', nowaGra);
}

function pokazOkno(tytul, tekst, przycisk, akcja) {
  ustawStan('okno');
  wypelnijOkno(tytul, tekst, przycisk, akcja);
}

function wypelnijOkno(tytul, tekst, przycisk, akcja) {
  $('okno-tytul').textContent = tytul;
  $('okno-tekst').textContent = tekst;
  $('okno-tak').textContent = przycisk;
  poOknie = akcja;
  $('okno').hidden = false;
  $('okno-tak').focus({ preventScroll: true });
  odswiezPasek();
}

function ustawPauze(tak) {
  if (stan === 'menu' || stan === 'okno' || pauza === tak) return;
  pauza = tak;
  klawisze.clear();
  if (tak) wypelnijOkno('Pauza', '', 'Gram dalej', () => ustawPauze(false));
  else {
    $('okno').hidden = true;
    odswiezPasek();
  }
}


// =====================================================
//   STRZELANIE
// =====================================================
function przeladuj() {
  if (stan !== 'lot' || pauza || !wyprawa() || ladowanie > 0 || naboje >= USTAWIENIA.magazynek) return;
  ladowanie = USTAWIENIA.czasLadowania;
  Dzwiek.przeladuj();
  odswiezPasek();
}

function strzel() {
  if (pauza) return;
  if (stan === 'wejscie') {
    ustawStan('runda');      // nie chcesz czekać na psa? Stuknij!
    return;
  }
  if (stan !== 'lot' || ladowanie > 0) return;
  if (naboje <= 0) {
    Dzwiek.pusto();
    if (wyprawa()) napis('Przeładuj!', cel.x + kamera, cel.y - 12, '#ffd23f');
    return;
  }
  naboje--;
  cel.widac = 0.5;
  Dzwiek.strzal();
  const x = cel.x + kamera;
  const y = cel.y;
  czastki.push({ rodzaj: 'huk', x, y, vx: 0, vy: 0, zycie: 0.12 });
  if (!trafCos(x, y)) seria = 0;
  if (naboje === 0 && wyprawa() && poziom().samoLadowanie) przeladuj();
  odswiezPasek();
}

// Etap wyprawy zaliczony: zostałe sekundy zamieniają się w punkty
function koniecEtapu() {
  premia = Math.ceil(zostalo) * USTAWIENIA.zaSekunde;
  gracz().punkty += premia;
  ustawStan('wynik');
  Dzwiek.runda();
}

// Szuka celu pod celownikiem. Zwraca true, jeśli coś trafiliśmy.
function trafCos(x, y) {
  const zapas = poziom().zapas + (cel.dotyk ? USTAWIENIA.zapasDlaPalca : 0);
  let najlepszy = null;
  let najblizej = 1;
  const sprawdz = (co, rx, ry, akcja) => {
    const d = Math.hypot((co.x - x) / (rx + zapas), (co.y - y) / (ry + zapas));
    if (d <= najblizej) {
      najblizej = d;
      najlepszy = akcja;
    }
  };
  for (const p of latajace) {
    if (p.stan !== 'leci' || p.wiek < 0) continue;
    if (p.rodzaj === 'rzutka') sprawdz(p, 10 * p.skala + 2, 6 * p.skala + 2, () => trafRzutke(p));
    else sprawdz(p, 15 * p.skala, 12 * p.skala, () => trafZiemniaka(p));
  }
  for (const b of baloniki) sprawdz({ x: b.x, y: b.y - 6 }, 10, 11, () => trafBalon(b));
  if (!najlepszy && wyprawa()) {
    niespodziankiPlanszy().forEach((n, i) => {
      if (niespodzianki[i] === null) sprawdz({ x: n.x, y: ziemia() + n.y }, n.r, n.r, () => trafNiespodzianke(i));
    });
  }
  if (!najlepszy) return false;
  najlepszy();
  return true;
}

function dodajPunkty(ile, x, y) {
  seria++;
  const razem = Math.round(ile * mnoznik());
  gracz().punkty += razem;
  napis(mnoznik() > 1 ? `${razem} ×${mnoznik()}` : `${razem}`, x, y, '#ffffff');
}

function trafZiemniaka(p) {
  if (p.garnek) {
    // garnek spada, nabój wraca, a ziemniak leci dalej
    p.garnek = false;
    naboje++;
    seria++;
    czastki.push({ rodzaj: 'garnek', x: p.x, y: p.y - 10, vx: -p.vx * 0.4, vy: -70, zycie: 2 });
    napis('Brzdęk!', p.x, p.y - 14, '#ffd23f');
    Dzwiek.brzdek();
    return;
  }
  p.stan = 'zdziwiony';
  p.wiek = 0;
  zapis.trafione++;
  dodajPunkty(PUNKTY[p.rodzaj] * p.razy, p.x, p.y - 16);
  for (let i = 0; i < 9; i++) {
    czastki.push({ rodzaj: 'obierka', kolor: wybierz(['#ffffff', KOLORY_ZIEMNIAKOW[p.rodzaj].skorka[1], KOLORY_ZIEMNIAKOW[p.rodzaj].srodek]), x: p.x, y: p.y, vx: losuj(-60, 60), vy: losuj(-70, 10), zycie: losuj(0.8, 1.6) });
  }
  if (!wyprawa()) {
    wyniki.push(true);
    zlapane.push(p);
  } else {
    naEtapie++;
    if (zaliczone()) koniecEtapu();
  }
  Dzwiek.trafienie();
}

function trafRzutke(p) {
  p.stan = 'koniec';
  dodajPunkty(PUNKTY.rzutka * (p.wiek * p.tempo > 0.5 ? 2 : 1), p.x, p.y - 12);
  for (let i = 0; i < 10; i++) czastki.push({ rodzaj: 'okruch', kolor: wybierz(['#ff9d2e', '#ffffff', '#c8322b']), x: p.x, y: p.y, vx: losuj(-80, 80), vy: losuj(-80, 30), zycie: losuj(0.4, 0.9) });
  wyniki.push(true);
  zlapane.push(p);
  Dzwiek.brzdek();
}

function trafBalon(b) {
  baloniki.splice(baloniki.indexOf(b), 1);
  if (b.rodzaj === 'naboje') {
    naboje += 4;             // 3 w prezencie i jeden za ten strzał
    napis('+3 naboje', b.x, b.y - 14, '#ffd23f');
  } else {
    wolno = USTAWIENIA.zwolnienie;
    naboje++;
    napis('Wolniej!', b.x, b.y - 14, '#8fd4ff');
  }
  Dzwiek.bonus();
}

function trafNiespodzianke(i) {
  const n = niespodziankiPlanszy()[i];
  niespodzianki[i] = 0;
  dodajPunkty(USTAWIENIA.zaNiespodzianke, n.x, ziemia() + n.y - 22);
  Dzwiek.niespodzianka();
  if (niespodzianki.every((t) => t !== null)) {
    gracz().punkty += USTAWIENIA.zaWszystkieNiespodzianki;
    napis(`Wszystkie! +${USTAWIENIA.zaWszystkieNiespodzianki}`, kamera + W / 2, H * 0.35, '#ffd23f');
  }
}

function napis(tekst, x, y, kolor) {
  napisy.push({ tekst, x, y, kolor, zycie: 1.1 });
}


// =====================================================
//   RUCH
// =====================================================
function krok(dt) {
  czas += dt;
  if (pauza) return;
  zegar += dt;
  ruszCelownik(dt);
  wolno = Math.max(0, wolno - dt);
  const dtCelow = wolno > 0 ? dt * 0.45 : dt;

  for (const p of latajace) ruszCel(p, dtCelow);
  if (stan === 'lot' && !wyprawa()) {
    // cel uciekł – pudło
    for (const p of latajace) if (p.stan === 'uciekl' && !p.policzona) { p.policzona = true; wyniki.push(false); odswiezPasek(); }
  }
  latajace = latajace.filter((p) => p.stan !== 'koniec' && p.stan !== 'uciekl');

  for (const b of baloniki) {
    b.y -= 26 * dtCelow;
    b.x += Math.sin(czas * 2 + b.faza) * 12 * dt;
  }
  baloniki = baloniki.filter((b) => b.y > -20);
  for (const c of czastki) {
    c.zycie -= dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    if (c.rodzaj === 'obierka') { c.vx *= 1 - 2 * dt; c.vy += (24 - c.vy) * 2 * dt; }
    else if (c.rodzaj !== 'huk') c.vy += 220 * dt;
  }
  czastki = czastki.filter((c) => c.zycie > 0);
  for (const n of napisy) { n.zycie -= dt; n.y -= 14 * dt; }
  napisy = napisy.filter((n) => n.zycie > 0);

  if (stan === 'menu') {
    doNastepnego -= dt;
    if (doNastepnego <= 0 && latajace.length < 7) { dodajPrzelot(); doNastepnego = losuj(0.6, 1.8); }
  } else if (stan === 'wejscie' && zegar > 2.6) ustawStan('runda');
  else if (stan === 'runda' && zegar > 1.6) {
    if (wyprawa()) ustawStan('lot');
    else wypusc();
  } else if (stan === 'lot') {
    if (wyprawa()) krokWyprawy(dt, dtCelow);
    else {
      czasLotu -= dtCelow;
      if (latajace.length === 0) { baloniki = []; koniecLotu(); }
    }
  } else if (stan === 'pies' && zegar > 1.7) poPsie();
  else if (stan === 'przerwa' && zegar > 0.6) poPsie();
  else if (stan === 'wynik' && zegar > 3) poRundzie();
  niespodzianki = niespodzianki.map((t) => (t === null ? null : t + dt));
}

function krokWyprawy(dt, dtCelow) {
  const przed = Math.ceil(zostalo);
  zostalo -= dt;
  if (ladowanie > 0) {
    ladowanie -= dt;
    if (ladowanie <= 0) { ladowanie = 0; naboje = USTAWIENIA.magazynek; odswiezPasek(); }
  }
  doNastepnego -= dtCelow;
  // im dalszy etap, tym więcej ziemniaków lata naraz
  const p = poziom();
  const maByc = Math.min(p.naEkranieNajwiecej, p.naEkranie + (gracz().runda - 1) * p.naEkranieWiecej);
  const widac = latajace.filter((k) => k.stan === 'leci' && k.x > kamera - 60 && k.x < kamera + W + 60).length;
  if (doNastepnego <= 0 && widac + 1 <= maByc && latajace.length < 40) {
    dodajPrzelot();
    if (Math.random() < 0.05 && baloniki.length === 0) dodajBalon(kamera, kamera + W);
    doNastepnego = losuj(0.5, 1.3) / Math.max(1, maByc / 3);
  }
  if (Math.ceil(zostalo) !== przed) odswiezPasek();
  if (zostalo <= 0) {
    zostalo = 0;
    ustawStan('wynik');
    Dzwiek.smiech();
  }
}

function ruszCel(p, dt) {
  p.wiek += dt;
  if (p.rodzaj === 'rzutka') {
    // rzutka leci w głąb: im dalej, tym jest mniejsza
    const t = p.wiek * p.tempo;
    if (t < 0) return;
    p.skala = Math.max(0.22, 1.5 / (1 + t * 3.2));
    p.x = W / 2 + p.kierunek * W * 0.42 * Math.min(1, t * 1.25);
    p.y = ziemia() + 20 - Math.sin(Math.min(1, t) * Math.PI * 0.78) * p.wys * ziemia();
    if (t >= 1) p.stan = 'uciekl';
    return;
  }
  if (p.stan === 'leci') {
    if (stan === 'lot' && czas - ostatnieHop > 1.4 && Math.random() < 0.02) { Dzwiek.hop(); ostatnieHop = czas; }
    if (p.przelot) {
      p.x += p.vx * dt;
      const doCelu = p.baza + Math.sin(p.wiek * 1.7) * 12;
      p.y += Math.max(-90, Math.min(90, (doCelu - p.y) * 2)) * dt;
      if (p.x < -45 || p.x > swiatW + 45) p.stan = 'koniec';
      return;
    }
    const ucieka = czasLotu <= 0 || naboje <= 0;
    if (ucieka) p.vy = -Math.abs(p.v) * 1.5;
    p.zwrot -= dt;
    if (p.zwrot <= 0 && !ucieka) {
      const kat = losuj(0.25, 1.1);
      p.vx = Math.cos(kat) * p.v * wybierz([-1, 1]);
      p.vy = Math.sin(kat) * p.v * wybierz([-1, 1]);
      p.zwrot = losuj(0.5, 1.5);
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 16) p.vx = Math.abs(p.vx);
    if (p.x > W - 16) p.vx = -Math.abs(p.vx);
    if (!ucieka && p.y < 40) p.vy = Math.abs(p.vy);
    if (p.y > ziemia() - 24 && p.wiek > 0.8) p.vy = -Math.abs(p.vy);
    if (p.y < -22) p.stan = 'uciekl';
  } else if (p.stan === 'zdziwiony') {
    if (p.wiek > 0.45) { p.stan = 'opada'; p.wiek = 0; }
  } else if (p.stan === 'opada') {
    p.y += 85 * dt;
    p.x += Math.sin(p.wiek * 4) * 22 * dt;
    if (p.y > ziemia() + 48) p.stan = 'koniec';
  }
}

function ruszCelownik(dt) {
  const v = 190 * dt;
  const w = (a, b) => (klawisze.has(a) || klawisze.has(b) ? 1 : 0);
  const dx = w('ArrowRight', 'KeyD') - w('ArrowLeft', 'KeyA');
  const dy = w('ArrowDown', 'KeyS') - w('ArrowUp', 'KeyW');
  if (dx || dy) {
    cel.x = Math.max(0, Math.min(W, cel.x + dx * v));
    cel.y = Math.max(0, Math.min(H, cel.y + dy * v));
    cel.widac = 2;
    cel.dotyk = false;
  }
  cel.widac = Math.max(0, cel.widac - dt);
  // celownik przy brzegu ekranu przesuwa łąkę (palcem przesuwa się ją przeciąganiem)
  if (wyprawa() && stan === 'lot' && !cel.dotyk && (cel.mysz || dx)) {
    const brzeg = W * 0.16;
    const sila = cel.x < brzeg ? -(1 - cel.x / brzeg) : cel.x > W - brzeg ? 1 - (W - cel.x) / brzeg : 0;
    przesunKamere(sila * 330 * dt);
  }
}

function przesunKamere(o) {
  kamera = Math.max(0, Math.min(swiatW - W, kamera + o));
}


// =====================================================
//   RYSOWANIE KLATKI
// =====================================================
function rysujCel(p) {
  if (p.rodzaj === 'rzutka') {
    if (p.wiek < 0) return;
    const rozmiar = Math.max(1, Math.round(p.skala * 8)) / 8;
    postaw(ctx, zapamietaj(`rzutka-${rozmiar}`, () => obrazek(24, 16, (q) => {
      q.kolo(12, 8, 10, 5.4, odcienie('#ff8a2e'));
      q.kolo(12, 6.8, 6, 2.6, ['#ffb060', '#ffe0a0']);
    }, rozmiar)), p.x, p.y);
    return;
  }
  const x = p.x - kamera;
  if (x < -70 || x > W + 70) return;
  const wLewo = p.vx < 0;
  if (p.stan === 'leci') {
    const klatka = [0, 1, 2, 1][Math.floor((p.wiek + (p.machanie || 0)) * 11) % 4];
    postaw(ctx, ziemniak(p.rodzaj, klatka, p.skala, p.garnek), x, p.y, wLewo);
  } else {
    if (p.stan === 'opada') postaw(ctx, spadochron(p.skala), x, p.y - 34 * p.skala);
    postaw(ctx, ziemniak(p.rodzaj, 3, p.skala), x, p.y, wLewo);
  }
}

function rysujPsa() {
  const G = ziemia();
  if (stan === 'wejscie' && zegar > 2) {
    // skok w trawę
    const t = (zegar - 2) / 0.6;
    postaw(ctx, piesIdzie(1), W * 0.5 + t * 18, G + 14 - Math.sin(t * Math.PI) * 46 + t * 26);
  }
  // po nieudanym etapie wyprawy Łatek też się śmieje
  const smieje = wyprawa() && stan === 'wynik' && !zaliczone();
  if (stan === 'pies' || smieje) {
    const koniec = smieje ? 3 : 1.7;
    const wysun = Math.min(1, zegar * 5, (koniec - zegar) * 5);
    const y = G + 38 - wysun * 62;
    if (zlapane.length && !smieje) {
      zlapane.slice(0, 2).forEach((p, i) => postaw(ctx, ziemniak(p.rodzaj, 3, p.skala), piesX + (zlapane.length === 1 ? 27 : i ? 28 : -28), y - 6, i === 0 && zlapane.length > 1));
      postaw(ctx, pies('duma'), piesX, y);
    } else {
      postaw(ctx, pies(Math.floor(zegar * 8) % 2 ? 'smiech1' : 'smiech2'), piesX, y + (Math.floor(zegar * 8) % 2));
    }
  }
}

// Napis na płótnie z ciemnym obrysem
function tekst(t, x, y, kolor, rozmiar = 16) {
  ctx.font = `700 ${rozmiar * 0.78 * GESTOSC}px "Rubik", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3 * GESTOSC;
  ctx.strokeStyle = OBRYS;
  ctx.strokeText(t, Math.round(x * GESTOSC), Math.round(y * GESTOSC));
  ctx.fillStyle = kolor;
  ctx.fillText(t, Math.round(x * GESTOSC), Math.round(y * GESTOSC));
}

// Śnieg, spadające liście albo świetliki
function rysujOpad(rodzaj, k) {
  if (!rodzaj) return;
  for (let i = 0; i < 60; i++) {
    const wiatr = Math.sin(czas * 1.3 + i) * 8;
    const x = (((przypadek(i) * W + wiatr - k * 0.8) % W) + W) % W;
    const y = (przypadek(i + 60) * H + czas * (14 + (i % 3) * 8)) % H;
    if (rodzaj === 'snieg') plamka(ctx, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#ffffff');
    else if (rodzaj === 'liscie' && i < 26) plamka(ctx, x, y, wiatr > 0 ? 3 : 1.5, wiatr > 0 ? 1.5 : 2.5, ['#e8662e', '#f7b53a', '#b83a2c'][i % 3]);
    else if (rodzaj === 'swietliki' && i < 24 && Math.sin(czas * 2 + i * 1.7) > 0.1) {
      const nisko = ziemia() - 50 + przypadek(i + 9) * 70 + Math.cos(czas + i) * 6;
      plamka(ctx, x - 1, nisko - 1, 3, 3, '#6f9a3c');
      plamka(ctx, x, nisko, 1, 1, '#f4ffb0');
    }
  }
}

function rysuj() {
  const m = PLANSZE[miejsce];
  const G = ziemia();
  const k = Math.round(kamera * GESTOSC) / GESTOSC;
  const warstwa = (nazwa) => ctx.drawImage(tlo[nazwa], -Math.round(kamera * RUCH_WARSTW[nazwa] * GESTOSC), 0);
  warstwa('niebo');
  for (let i = 0; i < 6; i++) {
    const szer = W + 120;
    postaw(ctx, obrazekChmury(miejsce, i), ((przypadek(i + 20) * szer + czas * (2 + i) - k * 0.12) % szer + szer) % szer - 60, 28 + przypadek(i + 40) * G * 0.4);
  }
  warstwa('dal');
  warstwa('srodek');
  warstwa('laka');
  if (wyprawa() && stan !== 'menu' && niespodzianki.length) {
    niespodziankiPlanszy().forEach((n, i) => {
      const x = n.x - k;
      if (x > -60 && x < W + 60) n.rysuj(ctx, x, G, niespodzianki[i], czas);
    });
  }
  // najpierw dalekie (małe) ziemniaki, potem bliskie
  for (const p of [...latajace].sort((a, b) => a.skala - b.skala)) rysujCel(p);
  for (const b of baloniki) postaw(ctx, balon(b.rodzaj), b.x - k, b.y);
  rysujPsa();
  warstwa('przod');
  if (stan === 'wejscie' && zegar <= 2) postaw(ctx, piesIdzie(Math.floor(zegar * 7) % 2), -25 + (zegar / 2) * (W * 0.5 + 25), G + 14);

  rysujOpad(m.opad, k);
  for (const c of czastki) {
    const x = c.x - k;
    if (c.rodzaj === 'huk') {
      postaw(ctx, zapamietaj('huk', () => obrazek(26, 26, (q) => {
        const gwiazda = (r) => Array.from({ length: 16 }, (_, i) => [13 + Math.cos((i * Math.PI) / 8) * (i % 2 ? r * 0.45 : r), 13 + Math.sin((i * Math.PI) / 8) * (i % 2 ? r * 0.45 : r)]);
        q.wielokat(gwiazda(12), '#ff8a2e');
        q.wielokat(gwiazda(9), '#ffd23f');
        q.wielokat(gwiazda(5), '#ffffff');
      })), x, c.y);
    } else if (c.rodzaj === 'garnek') postaw(ctx, obrazekGarnka(), x, c.y);
    else {
      const macha = c.rodzaj === 'obierka' && Math.sin(c.zycie * 9 + c.vx) > 0;
      plamka(ctx, x, c.y, macha ? 1.5 : 3.5, macha ? 3 : 1.5, c.kolor);
    }
  }
  for (const n of napisy) tekst(n.tekst, Math.max(34, Math.min(W - 34, n.x - k)), Math.max(48, n.y), n.kolor);

  if (stan === 'runda') {
    tekst(`${wyprawa() ? 'Etap' : 'Runda'} ${gracz().runda}`, W / 2, H * 0.3, '#ffd23f', 32);
    tekst(m.nazwa, W / 2, H * 0.3 + 19, '#ffffff', 20);
    tekst(wyprawa() ? `Traf ${ilePotrzeba()} ${odmien(ilePotrzeba())}` : `Traf ${ilePotrzeba()} z ${poziom().celow}`, W / 2, H * 0.3 + 37, '#ffffff');
  } else if (stan === 'wynik') {
    const dobrze = zaliczone();
    tekst(!dobrze ? (wyprawa() ? 'Koniec czasu!' : 'Za mało!') : wyprawa() ? 'Etap zaliczony!' : premia ? 'Bezbłędnie!' : 'Brawo!', W / 2, H * 0.3, dobrze ? '#ffd23f' : '#ff9d8f', 32);
    tekst(premia ? `Premia ${premia}` : `Trafione: ${ileTrafionych()} z ${ilePotrzeba()}`, W / 2, H * 0.3 + 19, '#ffffff', 20);
  }
  if (wolno > 0) tekst('Wolniej!', W / 2, 50, '#8fd4ff');

  if (!pauza && stan !== 'menu' && stan !== 'okno' && (cel.mysz || cel.widac > 0)) {
    postaw(ctx, zapamietaj('celownik', () => obrazek(31, 31, (q) => {
      for (let i = 0; i < 80; i++) {
        const kat = (i / 40) * Math.PI;
        if (Math.abs(Math.sin(kat * 2)) > 0.3) q.prost(15 + Math.cos(kat) * 10, 15 + Math.sin(kat) * 10, 1, 1, '#ffffff');
      }
      for (const [a, b, w, h] of [[2, 15, 9, 1], [20, 15, 9, 1], [15, 2, 1, 9], [15, 20, 1, 9]]) q.prost(a, b, w, h, '#ffffff');
      q.prost(14.5, 14.5, 2, 2, '#ff4136');
    })), cel.x, cel.y);
  }
}


// =====================================================
//   PASKI I MENU
// =====================================================
function odswiezPasek() {
  const wGrze = stan !== 'menu' && stan !== 'okno';
  $('pasek').hidden = !wGrze || pauza;
  $('pauza').hidden = !wGrze || pauza;
  $('info').hidden = !wGrze || pauza;
  if (!wGrze) return;

  const komplet = wyprawa() ? USTAWIENIA.magazynek : ileNaraz() + poziom().dodatkoweNaboje;
  $('luski').innerHTML = Array.from({ length: Math.max(komplet, naboje) }, (_, i) => `<i class="${i < naboje ? '' : 'zuzyta'}"></i>`).join('');
  $('podpis-naboi').textContent = ladowanie > 0 ? 'Ładuję...' : wyprawa() && naboje === 0 ? 'Przeładuj!' : wyprawa() ? 'Przeładuj' : 'Naboje';
  $('naboje').disabled = !wyprawa();
  $('naboje').classList.toggle('puste', wyprawa() && naboje === 0);

  $('zegar').hidden = !wyprawa();
  if (wyprawa()) {
    $('ikony').textContent = `${naEtapie} z ${ilePotrzeba()}`;
    $('podpis-trafien').textContent = 'Ziemniaki';
    $('sekundy').textContent = Math.ceil(zostalo);
    $('zegar').classList.toggle('malo', zostalo <= 10);
  } else {
    const lecace = stan === 'lot' ? latajace.filter((p) => p.stan === 'leci').length : 0;
    $('ikony').innerHTML = Array.from({ length: poziom().celow }, (_, i) => `<i class="${i < wyniki.length ? (wyniki[i] ? 'tak' : 'nie') : i < wyniki.length + lecace ? 'teraz' : ''}"></i>`).join('');
    $('podpis-trafien').textContent = `Potrzeba ${ilePotrzeba()}`;
  }
  $('punkty').textContent = gracz().punkty;
  const info = [];
  if (gracze.length > 1) info.push(`Gracz ${nr + 1}`);
  info.push(`${wyprawa() ? 'Etap' : 'Runda'} ${gracz().runda}`);
  if (mnoznik() > 1) info.push(`Seria ×${mnoznik()}`);
  $('info').textContent = info.join(' · ');
}

function przyciskWyboru(rodzic, pole, wartosc, nazwa) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = nazwa;
  b.dataset.pole = pole;
  b.dataset.wartosc = wartosc;
  b.addEventListener('click', () => {
    zapis[pole] = wartosc;
    zapisz();
    odswiezMenu();
  });
  $(rodzic).append(b);
}

function odswiezMenu() {
  for (const b of document.querySelectorAll('#menu [data-pole]')) {
    b.setAttribute('aria-pressed', String(zapis[b.dataset.pole]) === b.dataset.wartosc ? 'true' : 'false');
  }
  const r = zapis.rekordy[kluczRekordu()];
  $('rekord').textContent = `${TRYBY[zapis.tryb].opis}${r ? ` Rekord: ${r}` : ''}`;
}

for (const [id, t] of Object.entries(TRYBY)) przyciskWyboru('tryby', 'tryb', id, t.nazwa);
for (const [id, p] of Object.entries(POZIOMY)) przyciskWyboru('poziomy', 'poziom', id, p.nazwa);
przyciskWyboru('gracze', 'gracze', 1, '1 gracz');
przyciskWyboru('gracze', 'gracze', 2, '2 graczy');

function ustawCisze(tak) {
  zapis.cisza = tak;
  Dzwiek.ustawWyciszenie(tak);
  $('glos').classList.toggle('cisza', tak);
  $('glos').setAttribute('aria-label', tak ? 'Włącz dźwięk' : 'Wycisz dźwięk');
}

function wroc() {
  if (stan === 'menu') window.location.href = '../index.html';
  else doMenu();
}


// =====================================================
//   STEROWANIE
// =====================================================
$('start').addEventListener('click', nowaGra);
$('okno-tak').addEventListener('click', () => {
  $('okno').hidden = true;
  poOknie();
});
$('okno-menu').addEventListener('click', doMenu);
$('wroc').addEventListener('click', wroc);
$('pauza').addEventListener('click', () => ustawPauze(true));
$('naboje').addEventListener('click', przeladuj);
$('glos').addEventListener('click', () => { ustawCisze(!zapis.cisza); zapisz(); });

let ciagniecie = null;        // palec na ekranie w wyprawie

function ustawCel(e) {
  cel.x = e.clientX / skalaEkranu;
  cel.y = e.clientY / skalaEkranu;
  cel.dotyk = e.pointerType === 'touch';
  cel.mysz = !cel.dotyk;
}

plotno.addEventListener('pointermove', (e) => {
  if (ciagniecie && e.pointerId === ciagniecie.id) {
    if (Math.abs(e.clientX - ciagniecie.start) > 12) ciagniecie.przesuwa = true;
    if (ciagniecie.przesuwa && !pauza) przesunKamere((ciagniecie.x - e.clientX) / skalaEkranu * 1.4);
    ciagniecie.x = e.clientX;
    return;
  }
  if (e.pointerType !== 'touch') ustawCel(e);
});

plotno.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  Dzwiek.przygotuj();
  if (e.button === 2) {
    przeladuj();
    return;
  }
  if (e.button !== 0) return;
  // palcem: stuknięcie strzela, a przeciągnięcie przesuwa łąkę
  if (e.pointerType === 'touch' && wyprawa() && stan === 'lot') {
    ciagniecie = { id: e.pointerId, start: e.clientX, x: e.clientX, przesuwa: false };
    return;
  }
  ustawCel(e);
  strzel();
});

window.addEventListener('pointerup', (e) => {
  if (!ciagniecie || e.pointerId !== ciagniecie.id) return;
  const stuk = !ciagniecie.przesuwa;
  ciagniecie = null;
  if (stuk) {
    ustawCel(e);
    strzel();
  }
});
window.addEventListener('pointercancel', () => { ciagniecie = null; });
plotno.addEventListener('pointerleave', () => { cel.mysz = false; });
plotno.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const naPrzycisku = e.target.tagName === 'BUTTON';
  if (e.code === 'KeyM' && !e.repeat) $('glos').click();
  else if (e.code === 'KeyQ' && !e.repeat && (stan === 'menu' || stan === 'okno' || pauza)) wroc();
  else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (stan === 'menu' && e.code === 'Escape') wroc();
    else ustawPauze(!pauza);
  } else if (stan === 'menu') {
    const tryb = Object.keys(TRYBY)[Number(e.key) - 1];
    if (tryb) { zapis.tryb = tryb; zapisz(); odswiezMenu(); }
    else if ((e.code === 'Space' || e.code === 'Enter') && !naPrzycisku && !e.repeat) { e.preventDefault(); nowaGra(); }
  } else if (stan !== 'okno' && !pauza) {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) { cel.dotyk = false; strzel(); }
    } else if (e.code === 'KeyR') przeladuj();
    else if (/^(Arrow|Key[WASD]$)/.test(e.code)) { e.preventDefault(); klawisze.add(e.code); }
  }
});
window.addEventListener('keyup', (e) => klawisze.delete(e.code));

// Gdy przełączysz kartę albo okno – gra sama się pauzuje
window.addEventListener('blur', () => ustawPauze(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) ustawPauze(true); });
let czekaNaRozmiar = 0;       // przy ciągnięciu okna rysujemy planszę dopiero na końcu
window.addEventListener('resize', () => {
  clearTimeout(czekaNaRozmiar);
  czekaNaRozmiar = setTimeout(dopasuj, 120);
});


// =====================================================
//   START
// =====================================================
ustawCisze(zapis.cisza);
miejsce = Math.floor(Math.random() * PLANSZE.length);   // w menu za każdym razem inna plansza
doMenu();
let poprzednio = performance.now();
function petla(teraz) {
  const dt = Math.min(0.05, Math.max(0, (teraz - poprzednio) / 1000));
  poprzednio = teraz;
  krok(dt);
  rysuj();
  requestAnimationFrame(petla);
}
requestAnimationFrame(petla);
