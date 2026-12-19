'use strict';
// =====================================================
//   KOSMODROM – FIZYKA LOTU
//   Pomysł: Franek
// =====================================================
//
//  Liczy, jak leci rakieta: grawitacja Ziemi i Księżyca, powietrze,
//  ciąg silników i spalanie paliwa. Tutaj nic nie rysujemy.
//
//  Układ współrzędnych: środek Ziemi to (0, 0), oś y w górę.
//  Rakieta startuje z punktu (0, promień Ziemi), czyli z „czubka” Ziemi.
//  Kąt rakiety: 0 = w górę ekranu na starcie, dodatni = w prawo (zgodnie z zegarem).

// ---------- ŚWIAT (śmiało zmieniaj!) ----------
// Ziemia i Księżyc są mniejsze niż prawdziwe, żeby lot na orbitę trwał minuty, a nie godziny.
const SWIAT = {
  g0: 9.81,                 // grawitacja przy ziemi (m/s²)
  promien: 250000,          // promień Ziemi (m)
  atmosfera: 50000,         // na tej wysokości kończy się powietrze = granica kosmosu
  gestosc: 1.225,           // gęstość powietrza przy ziemi (kg/m³)
  skalaWysokosci: 5500,     // co tyle metrów powietrze robi się ok. 3 razy rzadsze
  obrot: 0.8,               // jak szybko obracasz rakietę strzałkami (radiany na sekundę)
  ksiezyc: {
    odleglosc: 1800000,     // od środka Ziemi do środka Księżyca (m)
    promien: 60000,         // promień Księżyca (m)
    grawitacja: 1.62,       // grawitacja na Księżycu (m/s²)
    katNaStarcie: 0.9,      // gdzie jest Księżyc, gdy zaczynasz lot
  },
};
SWIAT.gm = SWIAT.g0 * SWIAT.promien ** 2;
SWIAT.ksiezyc.gm = SWIAT.ksiezyc.grawitacja * SWIAT.ksiezyc.promien ** 2;
SWIAT.ksiezyc.omega = Math.sqrt(SWIAT.gm / SWIAT.ksiezyc.odleglosc ** 3);   // jak szybko krąży (rad/s)


// ---------- UKŁAD SŁONECZNY ----------
// Też dużo mniejszy niż prawdziwy, a planety są bliżej siebie – lot na Marsa trwa chwilę.
// Każde ciało ma „strefę wpływu” (soi): w środku liczy się tylko jego grawitacja.
// Wszystkie planety krążą po okręgach, w tę samą stronę co Księżyc i rakieta.
const JEDNOSTKA = 7e8;                 // odległość Ziemi od Słońca (m)
const SLONCE = {
  nazwa: 'Słońce', ikona: '☀️',
  promien: 1.2e7,
  gm: 6000 * 6000 * JEDNOSTKA,         // tak, żeby Ziemia leciała wokół Słońca 6 km/s
  atmosfera: 0, soi: Infinity,
};

// odleglosc – od Słońca (w odległościach Ziemi), faza – gdzie planeta jest na starcie gry
const PLANETY = {
  merkury: { nazwa: 'Merkury', ikona: '🟤', dopelniacz: 'Merkurego', miejscownik: 'Merkurym', doCelu: 'na Merkurego',
    odleglosc: 0.5, faza: 2.0, promien: 90000, grawitacja: 3.0, atmosfera: 0,
    kolor: '#9c8f86', kolor2: '#7d716a' },
  wenus: { nazwa: 'Wenus', ikona: '🟡', dopelniacz: 'Wenus', miejscownik: 'Wenus', doCelu: 'na Wenus',
    odleglosc: 0.75, faza: 4.0, promien: 230000, grawitacja: 8.5, atmosfera: 60000, gestosc: 4, skalaWysokosci: 7000,
    kolor: '#e8c27a', kolor2: '#c9a35d', niebo: ['#e9b45a', '#fff0b8'] },
  ziemia: { nazwa: 'Ziemia', ikona: '🌍', dopelniacz: 'Ziemi', miejscownik: 'Ziemi', doCelu: 'na Ziemię',
    odleglosc: 1, faza: 0, promien: SWIAT.promien, grawitacja: SWIAT.g0, atmosfera: SWIAT.atmosfera,
    gestosc: SWIAT.gestosc, skalaWysokosci: SWIAT.skalaWysokosci,
    kolor: '#2a6fc9', kolor2: '#4caf50', niebo: ['#3a8ee6', '#a8ddff'] },
  mars: { nazwa: 'Mars', ikona: '🔴', dopelniacz: 'Marsa', miejscownik: 'Marsie', doCelu: 'na Marsa',
    odleglosc: 1.4, faza: 1.0, promien: 130000, grawitacja: 3.7, atmosfera: 30000, gestosc: 0.15, skalaWysokosci: 7000,
    kolor: '#c1502e', kolor2: '#a3401f', niebo: ['#c98a5a', '#f0c9a0'] },
  jowisz: { nazwa: 'Jowisz', ikona: '🟠', dopelniacz: 'Jowisza', miejscownik: 'Jowiszu', doCelu: 'do Jowisza',
    odleglosc: 2.4, faza: 3.0, promien: 1200000, grawitacja: 20, gazowa: true,
    kolor: '#d9a066', kolor2: '#a8683e' },
  saturn: { nazwa: 'Saturn', ikona: '🪐', dopelniacz: 'Saturna', miejscownik: 'Saturnie', doCelu: 'do Saturna',
    odleglosc: 3.4, faza: 5.0, promien: 1000000, grawitacja: 9, gazowa: true, pierscienie: true,
    kolor: '#e6cf8f', kolor2: '#c7ab66' },
  uran: { nazwa: 'Uran', ikona: '🟢', dopelniacz: 'Urana', miejscownik: 'Uranie', doCelu: 'do Urana',
    odleglosc: 4.6, faza: 0.5, promien: 600000, grawitacja: 8.7, gazowa: true,
    kolor: '#8fdbe0', kolor2: '#73c3c9' },
  neptun: { nazwa: 'Neptun', ikona: '🔵', dopelniacz: 'Neptuna', miejscownik: 'Neptunie', doCelu: 'do Neptuna',
    odleglosc: 6.0, faza: 2.6, promien: 580000, grawitacja: 11, gazowa: true,
    kolor: '#4a6fe0', kolor2: '#3553b8' },
};
const KOLEJNOSC_PLANET = ['merkury', 'wenus', 'ziemia', 'mars', 'jowisz', 'saturn', 'uran', 'neptun'];
for (const id of KOLEJNOSC_PLANET) {
  const p = PLANETY[id];
  p.id = id;
  p.a = p.odleglosc * JEDNOSTKA;
  p.gm = p.grawitacja * p.promien ** 2;
  p.n = Math.sqrt(SLONCE.gm / p.a ** 3);              // jak szybko krąży wokół Słońca (rad/s)
  p.v = Math.sqrt(SLONCE.gm / p.a);                   // z jaką prędkością (m/s)
  p.soi = p.a * (p.gm / SLONCE.gm) ** 0.4;            // strefa wpływu (m)
  p.atmosfera = p.atmosfera || 0;
}

// Ciało, wokół którego leci rakieta: 'ziemia', 'slonce', 'mars' ...
function cialo(id) {
  return id === 'slonce' ? SLONCE : PLANETY[id];
}

// Gdzie jest ciało względem Słońca w chwili t (pozycja i prędkość)
function pozycjaWUkladzie(id, t) {
  if (id === 'slonce') return { x: 0, y: 0, vx: 0, vy: 0 };
  if (id === 'ksiezyc') {
    const z = pozycjaWUkladzie('ziemia', t), k = pozycjaKsiezyca(t);
    return { x: z.x + k.x, y: z.y + k.y, vx: z.vx + k.vx, vy: z.vy + k.vy };
  }
  const p = PLANETY[id];
  const fi = p.faza + p.n * t;
  return { x: p.a * Math.sin(fi), y: p.a * Math.cos(fi), vx: p.v * Math.cos(fi), vy: -p.v * Math.sin(fi) };
}

// Gdzie jest ciało „id” widziane z ciała „ramka” (np. Mars widziany z Ziemi)
function pozycjaWRamce(id, ramka, t) {
  if (ramka === 'ziemia' && id === 'ksiezyc') return pozycjaKsiezyca(t);
  const a = pozycjaWUkladzie(id, t), b = pozycjaWUkladzie(ramka, t);
  return { x: a.x - b.x, y: a.y - b.y, vx: a.vx - b.vx, vy: a.vy - b.vy };
}

// Jak bardzo można przyspieszyć czas – gra i autopilot podają numer z tej listy
const PRZYSPIESZENIA_CZASU = [1, 5, 25, 100, 500, 2500, 10000, 50000, 200000];


// ---------- Pomocnicze ----------
function normalizujKat(a) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

// Księżyc krąży po okręgu w tę samą stronę, w którą leci rakieta na orbitę
function pozycjaKsiezyca(t) {
  const k = SWIAT.ksiezyc;
  const fi = k.katNaStarcie + k.omega * t;
  return {
    x: k.odleglosc * Math.sin(fi),
    y: k.odleglosc * Math.cos(fi),
    vx: k.odleglosc * k.omega * Math.cos(fi),
    vy: -k.odleglosc * k.omega * Math.sin(fi),
  };
}

function gestoscPowietrza(wys, ramka = 'ziemia') {
  const c = cialo(ramka);
  if (!c.atmosfera || wys >= c.atmosfera) return 0;
  return c.gestosc * Math.exp(-Math.max(0, wys) / c.skalaWysokosci);
}

// Przyspieszenie od grawitacji w punkcie (x, y) w chwili t.
// Przy Ziemi liczy się Ziemia i Księżyc, gdzie indziej – tylko ciało, wokół którego lecimy.
function grawitacja(x, y, t, ramka = 'ziemia') {
  const gm = cialo(ramka).gm;
  const r2 = x * x + y * y;
  const r = Math.sqrt(r2);
  let ax = -gm * x / (r2 * r);
  let ay = -gm * y / (r2 * r);
  if (ramka === 'ziemia') {
    const k = pozycjaKsiezyca(t);
    const dx = x - k.x, dy = y - k.y;
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2);
    ax -= SWIAT.ksiezyc.gm * dx / (d2 * d);
    ay -= SWIAT.ksiezyc.gm * dy / (d2 * d);
  }
  return { ax, ay };
}


// =====================================================
//   RAKIETA Z PROJEKTU
// =====================================================
// projekt = lista części od góry do dołu (pod kapsułą), np. ['zbiornik-maly', 'statecznik', 'silnik-iskra']
// Rozdzielacz zaczyna nowy, niższy stopień (i odpada razem z nim).
// Zwraca stopnie od DOŁU: stopnie[0] odpala pierwszy.
function zbudujStopnie(projekt) {
  const odGory = [[]];
  for (const id of projekt) {
    if (!CZESCI[id]) continue;
    if (id === 'rozdzielacz') odGory.push([id]);
    else odGory[odGory.length - 1].push(id);
  }
  return odGory.reverse().map((czesci, i, wszystkie) => {
    const stopien = { czesci, masaSucha: 0, paliwo: 0, paliwoMax: 0, silniki: [], stateczniki: 0, wysokosc: 0, srednica: 0, kapsula: i === wszystkie.length - 1 };
    for (const id of czesci) {
      const c = CZESCI[id];
      stopien.masaSucha += c.masa;
      stopien.paliwo += c.paliwo || 0;
      stopien.wysokosc += c.wysokosc;
      if (c.rodzaj === 'silnik') stopien.silniki.push(c);
      if (id === 'statecznik') stopien.stateczniki++;
      stopien.srednica = Math.max(stopien.srednica, c.srednica);
    }
    stopien.paliwoMax = stopien.paliwo;
    return stopien;
  });
}

function masaKapsuly(dodatki) {
  let m = KAPSULA.masa;
  for (const id in DODATKI) if (dodatki[id]) m += DODATKI[id].masa;
  return m;
}

// Siła ciągu silników stopnia (kN) i ile paliwa spalają (ton na sekundę) przy pełnym gazie
function silnikiStopnia(stopien, gestosc) {
  let ciag = 0, spalanie = 0;
  for (const s of stopien.silniki) {
    ciag += s.ciag * (s.prozniowy ? Math.max(0.1, 1 - 0.6 * gestosc / SWIAT.gestosc) : 1);
    spalanie += s.ciag / s.wydech;
  }
  return { ciag, spalanie };
}

// Dane do warsztatu: dla każdego stopnia „zapas prędkości” (ile m/s może dodać) i moc startu
function policzStopnie(projekt, dodatki) {
  const stopnie = zbudujStopnie(projekt);
  const wynik = [];
  for (let i = 0; i < stopnie.length; i++) {
    let m0 = masaKapsuly(dodatki);
    for (let j = i; j < stopnie.length; j++) m0 += stopnie[j].masaSucha + stopnie[j].paliwo;
    const s = stopnie[i];
    const m1 = m0 - s.paliwo;
    const { ciag, spalanie } = silnikiStopnia(s, i === 0 ? SWIAT.gestosc : 0);
    const prozniaCiag = silnikiStopnia(s, 0).ciag;
    const dv = prozniaCiag > 0 && s.paliwo > 0 ? (prozniaCiag / spalanie) * Math.log(m0 / m1) : 0;
    wynik.push({
      dv,
      moc: ciag / (m0 * SWIAT.g0),            // > 1 znaczy, że stopień uniesie rakietę z ziemi
      czas: spalanie > 0 ? s.paliwo / spalanie : 0,
      masa: m0,
      maSilnik: s.silniki.length > 0,
      maPaliwo: s.paliwo > 0,
    });
  }
  return { stopnie, wynik, dv: wynik.reduce((a, w) => a + w.dv, 0) };
}


// =====================================================
//   LOT
// =====================================================
function nowyLot(projekt, dodatki) {
  return {
    x: 0, y: SWIAT.promien, vx: 0, vy: 0,   // (x, y) to DÓŁ rakiety
    kat: 0, t: 0,
    cialo: 'ziemia',        // wokół czego lecimy (x, y liczymy od jego środka)
    stopnie: zbudujStopnie(projekt),
    dodatki: { ...dodatki },
    gaz: 1,                 // 0..1
    silniki: false,         // czy już odpaliłeś
    startowal: false,       // czy oderwała się od ziemi
    spadochron: dodatki.spadochron ? 'zlozony' : 'brak',   // zlozony / czeka / otwarty / brak
    trzymaj: null,          // null / 'przod' / 'tyl' – utrzymywanie kierunku względem ruchu
    celKat: null,           // kierunek ustawiany przez autopilota (albo null)
    otwarcie: 0,            // jak bardzo spadochron jest już otwarty (0..1)
    stan: 'start',          // start / lot / ziemia / ksiezyc / planeta / rozbita
    ciagTeraz: 0,           // do rysowania płomienia (0..1 względem pełnego ciągu)
    wys: 0, maxWys: 0, maxPred: 0, maxOdleglosc: SWIAT.promien,
    bylWKosmosie: false, najblizejKsiezyca: Infinity,
    zdarzenia: [],          // gra je odbiera: 'spadochron', 'ladowanie', 'rozbicie' ...
  };
}

function masaLotu(lot) {
  let m = masaKapsuly(lot.dodatki);
  for (const s of lot.stopnie) m += s.masaSucha + s.paliwo;
  return m;
}

function maStateczniki(lot) {
  return lot.stopnie.some((s) => s.stateczniki > 0);
}

// Sama kapsuła (bez silników) leci jak kamień tarczą w dół – sama się ustawia
function samaKapsula(lot) {
  return lot.stopnie.length === 1 && lot.stopnie[0].silniki.length === 0;
}

function wysokoscRakiety(lot) {
  let h = KAPSULA.wysokosc;
  for (const s of lot.stopnie) h += s.wysokosc;
  return h;
}

// Opór powietrza: im grubsza rakieta, tym większy (m²)
function oporRakiety(lot) {
  let srednica = KAPSULA.srednica;
  for (const s of lot.stopnie) srednica = Math.max(srednica, s.srednica);
  return 0.45 * srednica * srednica;
}

// Do którego ciała jesteśmy bliżej: Ziemia czy Księżyc (żeby autopilot wiedział, względem czego lecieć)
function ruchWzgledny(lot) {
  if (lot.cialo !== 'ziemia') return { vx: lot.vx, vy: lot.vy, ksiezyc: false };
  const k = pozycjaKsiezyca(lot.t);
  const nadKsiezycem = Math.hypot(lot.x - k.x, lot.y - k.y) - SWIAT.ksiezyc.promien;
  if (nadKsiezycem < 400000) return { vx: lot.vx - k.vx, vy: lot.vy - k.vy, ksiezyc: true };
  return { vx: lot.vx, vy: lot.vy, ksiezyc: false };
}

function bezpiecznaPredkosc(lot) {
  if (lot.spadochron === 'otwarty') return LADOWANIE.zSpadochronem;
  if (lot.dodatki.nogi) return LADOWANIE.zNogami;
  return LADOWANIE.bezNiczego;
}

// Najbliższe powierzchnie: lista { wys, v } – jak wysoko nad nimi jesteśmy i jak szybko lecimy względem nich
function bliskiePowierzchnie(lot) {
  const c = cialo(lot.cialo);
  const lista = [{ wys: Math.hypot(lot.x, lot.y) - c.promien, v: Math.hypot(lot.vx, lot.vy) }];
  const dodaj = (id, R) => {
    const p = pozycjaWRamce(id, lot.cialo, lot.t);
    lista.push({ wys: Math.hypot(lot.x - p.x, lot.y - p.y) - R, v: Math.hypot(lot.vx - p.vx, lot.vy - p.vy) });
  };
  if (lot.cialo === 'ziemia') dodaj('ksiezyc', SWIAT.ksiezyc.promien);
  if (lot.cialo === 'slonce') for (const id of KOLEJNOSC_PLANET) dodaj(id, PLANETY[id].promien);
  return lista;
}

// Jak bardzo można przyspieszyć czas (numer w PRZYSPIESZENIA_CZASU: 0 = wcale … 8 = najbardziej).
// Tuż nad powierzchnią – nigdy, z pracującym silnikiem – tylko trochę, na spokojnej orbicie – bardzo.
function najwiekszePrzyspieszenie(lot) {
  if (lot.stan !== 'lot' || !lot.startowal) return 0;
  const lista = bliskiePowierzchnie(lot);
  const najnizej = Math.min(...lista.map((p) => p.wys));
  const naSpadochronie = przyspieszenieSpadochronu(lot);
  if (naSpadochronie > 0) return naSpadochronie;
  if (najnizej < 100) return 0;
  const wPowietrzu = gestoscPowietrza(lot.wys, lot.cialo) > 0;
  if (lot.ciagTeraz > 0) return najnizej > 20000 && !wPowietrzu ? 2 : 1;
  if (wPowietrzu) {
    return lot.wys > 3000 ? 2 : 0;
  }
  if (najnizej < 3000) return 0;
  if (najnizej < 20000) return 1;
  // spokojna orbita (nie spadnie i nie odleci) – można bardzo szybko
  const c = cialo(lot.cialo);
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy, lot.cialo);
  const daleko = lot.cialo === 'ziemia' ? SWIAT.ksiezyc.odleglosc - 500000 : c.soi * 0.8;
  if (lot.cialo !== 'slonce' && !o.ucieczka && o.pe > c.atmosfera + 2000 && o.ap + c.promien < daleko) return PRZYSPIESZENIA_CZASU.length - 1;
  // inaczej: tak, żeby do najbliższej powierzchni zostało dużo klatek
  let poziom = PRZYSPIESZENIA_CZASU.length - 1;
  for (const p of lista) {
    const mozna = (3 * p.wys) / Math.max(1, p.v);
    let l = 4;
    while (l + 1 < PRZYSPIESZENIA_CZASU.length && PRZYSPIESZENIA_CZASU[l + 1] <= mozna) l++;
    poziom = Math.min(poziom, l);
  }
  return poziom;
}

// Na spadochronie spada się powoli, więc czas sam przyspiesza – całe opadanie trwa kilka sekund.
// Dopiero tuż nad ziemią zwalnia, żeby było widać lądowanie.
function przyspieszenieSpadochronu(lot) {
  if (lot.stan !== 'lot' || lot.spadochron !== 'otwarty' || lot.ciagTeraz > 0) return 0;
  if (gestoscPowietrza(lot.wys, lot.cialo) <= 0) return 0;
  if (lot.otwarcie < 1) return 1;        // widać, jak spadochron się otwiera
  if (lot.wys > 1500) return 4;
  if (lot.wys > 300) return 3;
  if (lot.wys > 40) return 2;
  return lot.wys > 6 ? 1 : 0;
}

function moznaPrzyspieszyc(lot) {
  return najwiekszePrzyspieszenie(lot) > 0;
}

// Spacja: odpal silniki / odrzuć dolny stopień / otwórz spadochron.
// Zwraca, co się stało (do dźwięku i napisów), albo null.
function nastepnyKrok(lot) {
  if (lot.stan !== 'start' && lot.stan !== 'lot') return null;
  if (!lot.silniki) {
    lot.silniki = true;
    lot.stan = 'lot';
    return 'start';
  }
  if (lot.stopnie.length > 1) {
    const odpada = lot.stopnie.shift();
    // rakieta „przesuwa się w górę” o długość odrzuconego stopnia
    const ox = lot.x, oy = lot.y;
    lot.x += Math.sin(lot.kat) * odpada.wysokosc;
    lot.y += Math.cos(lot.kat) * odpada.wysokosc;
    lot.vx += Math.sin(lot.kat) * 2;
    lot.vy += Math.cos(lot.kat) * 2;
    return { stopien: odpada, x: ox, y: oy, vx: lot.vx - Math.sin(lot.kat) * 4, vy: lot.vy - Math.cos(lot.kat) * 4, kat: lot.kat };
  }
  if (lot.spadochron === 'zlozony') {
    lot.spadochron = 'czeka';
    return 'spadochron-czeka';
  }
  return null;
}

// Jeden mały krok fizyki. obrot: -1 (w lewo), 0, 1 (w prawo)
function krok(lot, dt, obrot) {
  if (lot.stan !== 'lot') return;
  const c = cialo(lot.cialo);
  const R = c.promien;
  const t0 = lot.t;
  lot.t += dt;
  const r = Math.hypot(lot.x, lot.y);
  const wys = r - R;
  const rho = gestoscPowietrza(wys, lot.cialo);
  const masa = masaLotu(lot);
  let ax = 0, ay = 0;

  // ---------- silniki ----------
  const stopien = lot.stopnie[0];
  lot.ciagTeraz = 0;
  if (lot.gaz > 0 && stopien.paliwo > 0 && stopien.silniki.length > 0) {
    const { ciag, spalanie } = silnikiStopnia(stopien, rho);
    let ileSpalic = spalanie * lot.gaz * dt;
    let F = ciag * lot.gaz;
    if (ileSpalic > stopien.paliwo) {
      F *= stopien.paliwo / ileSpalic;
      ileSpalic = stopien.paliwo;
    }
    stopien.paliwo -= ileSpalic;
    if (stopien.paliwo < 1e-6) {
      stopien.paliwo = 0;
      lot.zdarzenia.push('koniec-paliwa');
    }
    ax += (F / masa) * Math.sin(lot.kat);
    ay += (F / masa) * Math.cos(lot.kat);
    lot.ciagTeraz = lot.gaz;
  }

  // ---------- powietrze ----------
  const v = Math.hypot(lot.vx, lot.vy);
  if (rho > 0 && v > 0.5) {
    const kierunekRuchu = Math.atan2(lot.vx, lot.vy);
    const roznica = normalizujKat(kierunekRuchu - lot.kat);
    let opor = oporRakiety(lot) * (1 + 2.5 * Math.abs(Math.sin(roznica)));
    if (lot.spadochron === 'otwarty') opor += 400 * lot.otwarcie * lot.otwarcie;
    // hamowanie nigdy nie może zawrócić rakiety (dlatego „min”)
    const hamowanie = Math.min((0.5 * rho * v * v * opor) / (masa * 1000), (0.5 * v) / dt);
    ax -= hamowanie * lot.vx / v;
    ay -= hamowanie * lot.vy / v;

    // powietrze obraca rakietę
    const q = 0.5 * rho * v * v;
    const sila = q / (q + 3000);
    if (lot.spadochron === 'otwarty' || samaKapsula(lot)) {
      // kapsuła ustawia się tarczą do przodu (czubek do tyłu)
      lot.kat += normalizujKat(kierunekRuchu + Math.PI - lot.kat) * Math.min(1, 3 * sila * dt + (lot.spadochron === 'otwarty' ? 2 * dt : 0));
    } else if (maStateczniki(lot)) {
      lot.kat += roznica * sila * 2.5 * dt;                      // stateczniki prostują rakietę
    } else {
      lot.kat += (-roznica * 0.8 + (Math.random() - 0.5) * 0.5) * sila * dt;   // bez nich rakieta się chwieje
    }
  }

  // ---------- spadochron czeka na dobre warunki ----------
  if (lot.spadochron === 'czeka' && rho > 0 && wys < 8000 && (lot.vx * lot.x + lot.vy * lot.y) < 0) {
    lot.spadochron = 'otwarty';
    lot.zdarzenia.push('spadochron');
  }
  // spadochron otwiera się powoli (ok. 2 sekundy)
  if (lot.spadochron === 'otwarty') lot.otwarcie = Math.min(1, lot.otwarcie + dt / 2);

  // ---------- sterowanie ----------
  if (obrot !== 0) {
    lot.trzymaj = null;
    lot.kat += obrot * SWIAT.obrot * dt;
  } else if (lot.celKat !== null && lot.celKat !== undefined) {
    // autopilot podał kierunek, w który ma patrzeć rakieta
    const d = normalizujKat(lot.celKat - lot.kat);
    lot.kat += Math.sign(d) * Math.min(Math.abs(d), 1.5 * dt);
  } else if (lot.trzymaj) {
    const w = ruchWzgledny(lot);
    if (Math.hypot(w.vx, w.vy) > 1) {
      let cel = Math.atan2(w.vx, w.vy);
      if (lot.trzymaj === 'tyl') cel += Math.PI;
      const d = normalizujKat(cel - lot.kat);
      lot.kat += Math.sign(d) * Math.min(Math.abs(d), 1.5 * dt);
    }
  }
  lot.kat = normalizujKat(lot.kat);

  // ---------- ruch ----------
  if (ax === 0 && ay === 0) {
    // bez silnika i bez powietrza liczymy dokładniej (pół kroku, ruch, pół kroku)
    const g1 = grawitacja(lot.x, lot.y, t0, lot.cialo);
    lot.vx += g1.ax * dt / 2;
    lot.vy += g1.ay * dt / 2;
    lot.x += lot.vx * dt;
    lot.y += lot.vy * dt;
    const g2 = grawitacja(lot.x, lot.y, lot.t, lot.cialo);
    lot.vx += g2.ax * dt / 2;
    lot.vy += g2.ay * dt / 2;
  } else {
    const g = grawitacja(lot.x, lot.y, lot.t, lot.cialo);
    lot.vx += (ax + g.ax) * dt;
    lot.vy += (ay + g.ay) * dt;
    lot.x += lot.vx * dt;
    lot.y += lot.vy * dt;
  }

  // ---------- kontakt z powierzchnią ----------
  const r2 = Math.hypot(lot.x, lot.y);
  if (r2 <= R) {
    const nx = lot.x / r2, ny = lot.y / r2;
    lot.x = nx * R;
    lot.y = ny * R;
    if (!lot.startowal) {
      // jeszcze stoi na wyrzutni (za słaby ciąg) – nic się nie dzieje
      lot.vx = 0;
      lot.vy = 0;
    } else {
      let ok = false;
      if (lot.cialo === 'slonce') lot.powod = 'slonce';
      else if (c.gazowa) lot.powod = 'chmury';
      else ok = wyladuj(lot, Math.hypot(lot.vx, lot.vy), Math.atan2(nx, ny));
      lot.stan = !ok ? 'rozbita' : lot.cialo === 'ziemia' ? 'ziemia' : 'planeta';
      lot.vx = 0;
      lot.vy = 0;
      lot.zdarzenia.push(!ok ? 'rozbicie' : lot.cialo === 'ziemia' ? 'ladowanie' : 'ladowanie-planeta');
    }
  }

  // ---------- kontakt z Księżycem ----------
  let nadKsiezycem = Infinity;
  if (lot.cialo === 'ziemia' && lot.stan === 'lot') {
    const k = pozycjaKsiezyca(lot.t);
    const dx = lot.x - k.x, dy = lot.y - k.y;
    const dk = Math.hypot(dx, dy);
    nadKsiezycem = dk - SWIAT.ksiezyc.promien;
    if (nadKsiezycem <= 0) {
      const ok = wyladuj(lot, Math.hypot(lot.vx - k.vx, lot.vy - k.vy), Math.atan2(dx, dy));
      lot.x = k.x + dx / dk * SWIAT.ksiezyc.promien;
      lot.y = k.y + dy / dk * SWIAT.ksiezyc.promien;
      lot.vx = k.vx;
      lot.vy = k.vy;
      lot.stan = ok ? 'ksiezyc' : 'rozbita';
      lot.zdarzenia.push(ok ? 'ladowanie-ksiezyc' : 'rozbicie');
    }
  }

  // ---------- strefy wpływu: przejście do innego ciała ----------
  if (lot.stan === 'lot') sprawdzStrefe(lot);

  // ---------- liczniki ----------
  lot.wys = Math.max(0, Math.hypot(lot.x, lot.y) - cialo(lot.cialo).promien);
  if (lot.wys > 2) lot.startowal = true;
  lot.maxPred = Math.max(lot.maxPred, v);
  if (lot.cialo === 'ziemia') {
    lot.maxWys = Math.max(lot.maxWys, lot.wys);
    lot.maxOdleglosc = Math.max(lot.maxOdleglosc, Math.hypot(lot.x, lot.y));
    if (lot.wys >= SWIAT.atmosfera) lot.bylWKosmosie = true;
    lot.najblizejKsiezyca = Math.min(lot.najblizejKsiezyca, Math.max(0, nadKsiezycem));
  } else {
    const z = pozycjaWRamce('ziemia', lot.cialo, lot.t);
    lot.maxOdleglosc = Math.max(lot.maxOdleglosc, Math.hypot(lot.x - z.x, lot.y - z.y));
  }
}

// Gdy rakieta wylatuje ze strefy wpływu planety, leci wokół Słońca – i na odwrót
function sprawdzStrefe(lot) {
  if (lot.cialo === 'slonce') {
    for (const id of KOLEJNOSC_PLANET) {
      const p = pozycjaWUkladzie(id, lot.t);
      if (Math.hypot(lot.x - p.x, lot.y - p.y) < PLANETY[id].soi) {
        zmienRamke(lot, id);
        return;
      }
    }
  } else if (Math.hypot(lot.x, lot.y) > cialo(lot.cialo).soi * 1.02) {
    zmienRamke(lot, 'slonce');
  }
}

function zmienRamke(lot, nowa) {
  const stara = pozycjaWRamce(lot.cialo, nowa, lot.t);   // gdzie jest stare ciało widziane z nowego
  lot.zdarzenia.push(nowa === 'slonce' ? 'wylot:' + lot.cialo : 'przylot:' + nowa);
  lot.x += stara.x;
  lot.y += stara.y;
  lot.vx += stara.vx;
  lot.vy += stara.vy;
  lot.cialo = nowa;
}

// Czy lądowanie jest udane: nie za szybko i rakieta nie leży na boku
function wyladuj(lot, predkosc, katPionu) {
  lot.predkoscLadowania = predkosc;
  const pochylenie = Math.abs(normalizujKat(lot.kat - katPionu));
  if (predkosc > bezpiecznaPredkosc(lot)) {
    lot.powod = 'za-szybko';
    return false;
  }
  if (pochylenie > (lot.dodatki.nogi ? 1.0 : 0.6) && lot.spadochron !== 'otwarty') {
    lot.powod = 'przewrocona';
    return false;
  }
  lot.kat = katPionu;
  return true;
}

// Ile sekund może mieć jeden krok fizyki (gra może przyspieszać czas – wtedy robi wiele kroków)
function maksymalnyKrok(lot) {
  const stopien = lot.stopnie[0];
  const silnikPracuje = lot.gaz > 0 && stopien.paliwo > 0 && stopien.silniki.length > 0;
  if (lot.ciagTeraz > 0 || silnikPracuje || gestoscPowietrza(lot.wys, lot.cialo) > 0) return 0.02;
  const c = cialo(lot.cialo);
  const r = Math.hypot(lot.x, lot.y);
  let odleglosc = r;
  if (lot.cialo === 'ziemia') {
    const k = pozycjaKsiezyca(lot.t);
    odleglosc = Math.min(odleglosc, Math.hypot(lot.x - k.x, lot.y - k.y));
  }
  const v = Math.max(50, Math.hypot(lot.vx, lot.vy));
  let h = (0.006 * odleglosc) / v;
  // nie przeskakujemy granicy strefy wpływu
  if (lot.cialo === 'slonce') {
    for (const id of KOLEJNOSC_PLANET) {
      const p = pozycjaWUkladzie(id, lot.t);
      const d = Math.hypot(lot.x - p.x, lot.y - p.y) - PLANETY[id].soi;
      const vw = Math.max(50, Math.hypot(lot.vx - p.vx, lot.vy - p.vy));
      h = Math.min(h, Math.max(2, (0.3 * d) / vw));
    }
  } else {
    h = Math.min(h, Math.max(2, (0.3 * (c.soi - r)) / v));
  }
  return Math.max(0.02, h);
}


// =====================================================
//   ORBITA I PRZEWIDYWANY TOR LOTU
// =====================================================
// Najwyższy i najniższy punkt lotu wokół ciała (wysokości nad powierzchnią, w metrach). Bez Księżyca i powietrza.
function orbita(x, y, vx, vy, ramka = 'ziemia') {
  const c = cialo(ramka);
  const r = Math.hypot(x, y);
  const v2 = vx * vx + vy * vy;
  const energia = v2 / 2 - c.gm / r;
  const h = x * vy - y * vx;
  const e = Math.sqrt(Math.max(0, 1 + (2 * energia * h * h) / (c.gm * c.gm)));
  const p = (h * h) / c.gm;
  const pe = p / (1 + e) - c.promien;
  if (energia >= 0 || e >= 1) return { pe, ap: Infinity, ucieczka: true };
  const a = -c.gm / (2 * energia);
  return { pe, ap: a * (1 + e) - c.promien, ucieczka: false };
}

// Tor lotu bez silników na najbliższy czas: lista punktów + gdzie będzie najbliżej Księżyca (albo planety „cel”)
function przewidzTor(lot, ilePunktow = 900, cel = null) {
  const ramka = lot.cialo;
  const c = cialo(ramka);
  let { x, y, vx, vy, t } = lot;
  const punkty = [[x, y]];
  let najblizej = { odleglosc: Infinity, x: 0, y: 0, kx: 0, ky: 0 };
  let kat = 0;
  const celSlonca = ramka === 'slonce' && cel && PLANETY[cel] ? cel : null;
  for (let i = 0; i < ilePunktow; i++) {
    const r = Math.hypot(x, y);
    let blisko = r;
    let kx = 0, ky = 0, kvx = 0, kvy = 0, kR = 0;
    if (ramka === 'ziemia') {
      const k = pozycjaKsiezyca(t);
      kx = k.x; ky = k.y; kvx = k.vx; kvy = k.vy; kR = SWIAT.ksiezyc.promien;
    } else if (celSlonca) {
      const k = pozycjaWUkladzie(celSlonca, t);
      kx = k.x; ky = k.y; kvx = k.vx; kvy = k.vy; kR = PLANETY[celSlonca].promien;
    }
    const dk = kR ? Math.hypot(x - kx, y - ky) : Infinity;
    if (ramka === 'ziemia') blisko = Math.min(r, dk);
    const blizej = dk < 400000;
    const v = Math.max(30, Math.hypot(vx - (blizej ? kvx : 0), vy - (blizej ? kvy : 0)));
    const dt = Math.max(0.5, Math.min(ramka === 'ziemia' ? 120 : 1e5, (0.02 * blisko) / v));
    const g = grawitacja(x, y, t, ramka);
    vx += g.ax * dt;
    vy += g.ay * dt;
    const px = x, py = y;
    x += vx * dt;
    y += vy * dt;
    t += dt;
    kat += Math.abs(normalizujKat(Math.atan2(x, y) - Math.atan2(px, py)));
    if (kR) {
      const nad = Math.hypot(x - kx, y - ky) - kR;
      if (nad < najblizej.odleglosc) najblizej = { odleglosc: nad, x, y, kx, ky };
      if (nad < 0) break;
      if (celSlonca && nad + kR < PLANETY[celSlonca].soi) { punkty.push([x, y]); break; }
    }
    punkty.push([x, y]);
    const rn = Math.hypot(x, y);
    if (rn < c.promien || rn > c.soi) break;
    if (kat > 2 * Math.PI + 0.05) break;
  }
  return { punkty, najblizej };
}

// Ile jeszcze prędkości rakieta może dodać z paliwem, które jej zostało (w kosmosie)
function zapasPredkosciLotu(lot) {
  let dv = 0;
  for (let i = 0; i < lot.stopnie.length; i++) {
    let m0 = masaKapsuly(lot.dodatki);
    for (let j = i; j < lot.stopnie.length; j++) m0 += lot.stopnie[j].masaSucha + lot.stopnie[j].paliwo;
    const s = lot.stopnie[i];
    const { ciag, spalanie } = silnikiStopnia(s, 0);
    if (ciag > 0 && s.paliwo > 0) dv += (ciag / spalanie) * Math.log(m0 / (m0 - s.paliwo));
  }
  return dv;
}

// Żeby fizykę dało się sprawdzić poza przeglądarką (node)
if (typeof module !== 'undefined') {
  module.exports = { SWIAT, PLANETY, SLONCE, zbudujStopnie, policzStopnie, nowyLot, krok, nastepnyKrok, orbita, przewidzTor, maksymalnyKrok, pozycjaKsiezyca, masaLotu };
}
