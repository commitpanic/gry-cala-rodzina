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

function gestoscPowietrza(wys) {
  if (wys >= SWIAT.atmosfera) return 0;
  return SWIAT.gestosc * Math.exp(-Math.max(0, wys) / SWIAT.skalaWysokosci);
}

// Przyspieszenie od grawitacji Ziemi i Księżyca w punkcie (x, y) w chwili t
function grawitacja(x, y, t) {
  const r2 = x * x + y * y;
  const r = Math.sqrt(r2);
  let ax = -SWIAT.gm * x / (r2 * r);
  let ay = -SWIAT.gm * y / (r2 * r);
  const k = pozycjaKsiezyca(t);
  const dx = x - k.x, dy = y - k.y;
  const d2 = dx * dx + dy * dy;
  const d = Math.sqrt(d2);
  ax -= SWIAT.ksiezyc.gm * dx / (d2 * d);
  ay -= SWIAT.ksiezyc.gm * dy / (d2 * d);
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
    ciag += s.ciag * (s.prozniowy ? 1 - 0.6 * gestosc / SWIAT.gestosc : 1);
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
    stopnie: zbudujStopnie(projekt),
    dodatki: { ...dodatki },
    gaz: 1,                 // 0..1
    silniki: false,         // czy już odpaliłeś
    startowal: false,       // czy oderwała się od ziemi
    spadochron: dodatki.spadochron ? 'zlozony' : 'brak',   // zlozony / czeka / otwarty / brak
    trzymaj: null,          // null / 'przod' / 'tyl' – utrzymywanie kierunku względem ruchu
    celKat: null,           // kierunek ustawiany przez autopilota (albo null)
    otwarcie: 0,            // jak bardzo spadochron jest już otwarty (0..1)
    stan: 'start',          // start / lot / ziemia / ksiezyc / rozbita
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

// Jak bardzo można przyspieszyć czas (numer w PRZYSPIESZENIA_CZASU: 0 = wcale … 4 = najbardziej).
// Tuż nad powierzchnią – nigdy, z pracującym silnikiem – tylko trochę.
function najwiekszePrzyspieszenie(lot) {
  if (lot.stan !== 'lot' || !lot.startowal) return 0;
  const k = pozycjaKsiezyca(lot.t);
  const nadKsiezycem = Math.hypot(lot.x - k.x, lot.y - k.y) - SWIAT.ksiezyc.promien;
  if (nadKsiezycem < 3000 || lot.wys < 150) return 0;
  if (lot.ciagTeraz > 0) return lot.wys > 1000 ? 1 : 0;
  if (nadKsiezycem < 20000) return 1;
  if (lot.wys >= SWIAT.atmosfera) return 4;
  if (lot.spadochron === 'otwarty') return 3;
  if (lot.wys > 3000) return 2;
  return 0;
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
  const R = SWIAT.promien;
  lot.t += dt;
  const r = Math.hypot(lot.x, lot.y);
  const wys = r - R;
  const rho = gestoscPowietrza(wys);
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

  // ---------- grawitacja ----------
  const g = grawitacja(lot.x, lot.y, lot.t);
  ax += g.ax;
  ay += g.ay;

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
  lot.vx += ax * dt;
  lot.vy += ay * dt;
  lot.x += lot.vx * dt;
  lot.y += lot.vy * dt;

  // ---------- kontakt z Ziemią ----------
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
      lot.stan = wyladuj(lot, Math.hypot(lot.vx, lot.vy), Math.atan2(nx, ny)) ? 'ziemia' : 'rozbita';
      lot.vx = 0;
      lot.vy = 0;
      lot.zdarzenia.push(lot.stan === 'ziemia' ? 'ladowanie' : 'rozbicie');
    }
  }

  // ---------- kontakt z Księżycem ----------
  const k = pozycjaKsiezyca(lot.t);
  const dx = lot.x - k.x, dy = lot.y - k.y;
  const dk = Math.hypot(dx, dy);
  const nadKsiezycem = dk - SWIAT.ksiezyc.promien;
  if (nadKsiezycem <= 0) {
    const ok = wyladuj(lot, Math.hypot(lot.vx - k.vx, lot.vy - k.vy), Math.atan2(dx, dy));
    lot.x = k.x + dx / dk * SWIAT.ksiezyc.promien;
    lot.y = k.y + dy / dk * SWIAT.ksiezyc.promien;
    lot.vx = k.vx;
    lot.vy = k.vy;
    lot.stan = ok ? 'ksiezyc' : 'rozbita';
    lot.zdarzenia.push(ok ? 'ladowanie-ksiezyc' : 'rozbicie');
  }

  // ---------- liczniki ----------
  lot.wys = Math.max(0, Math.hypot(lot.x, lot.y) - R);
  if (lot.wys > 2) lot.startowal = true;
  lot.maxWys = Math.max(lot.maxWys, lot.wys);
  lot.maxPred = Math.max(lot.maxPred, v);
  lot.maxOdleglosc = Math.max(lot.maxOdleglosc, Math.hypot(lot.x, lot.y));
  if (lot.wys >= SWIAT.atmosfera) lot.bylWKosmosie = true;
  lot.najblizejKsiezyca = Math.min(lot.najblizejKsiezyca, Math.max(0, nadKsiezycem));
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

// Ile kroków fizyki zrobić w czasie dt (gra może przyspieszać czas)
function maksymalnyKrok(lot) {
  if (lot.ciagTeraz > 0 || lot.wys < SWIAT.atmosfera) return 0.02;
  const k = pozycjaKsiezyca(lot.t);
  const odKsiezyca = Math.hypot(lot.x - k.x, lot.y - k.y);
  const odleglosc = Math.min(Math.hypot(lot.x, lot.y), odKsiezyca);
  const v = Math.max(50, Math.hypot(lot.vx, lot.vy));
  return Math.max(0.02, Math.min(5, 0.004 * odleglosc / v));
}


// =====================================================
//   ORBITA I PRZEWIDYWANY TOR LOTU
// =====================================================
// Najwyższy i najniższy punkt lotu wokół Ziemi (wysokości w metrach). Bez Księżyca i powietrza.
function orbita(x, y, vx, vy) {
  const r = Math.hypot(x, y);
  const v2 = vx * vx + vy * vy;
  const energia = v2 / 2 - SWIAT.gm / r;
  const h = x * vy - y * vx;
  const e = Math.sqrt(Math.max(0, 1 + (2 * energia * h * h) / (SWIAT.gm * SWIAT.gm)));
  const p = (h * h) / SWIAT.gm;
  const pe = p / (1 + e) - SWIAT.promien;
  if (energia >= 0 || e >= 1) return { pe, ap: Infinity, ucieczka: true };
  const a = -SWIAT.gm / (2 * energia);
  return { pe, ap: a * (1 + e) - SWIAT.promien, ucieczka: false };
}

// Tor lotu bez silników na najbliższy czas: lista punktów + gdzie będzie najbliżej Księżyca
function przewidzTor(lot, ilePunktow = 900) {
  let { x, y, vx, vy, t } = lot;
  const punkty = [[x, y]];
  let najblizej = { odleglosc: Infinity, x: 0, y: 0, kx: 0, ky: 0 };
  let uplynelo = 0;
  for (let i = 0; i < ilePunktow; i++) {
    const k = pozycjaKsiezyca(t);
    const r = Math.hypot(x, y);
    const dk = Math.hypot(x - k.x, y - k.y);
    const v = Math.max(30, Math.hypot(vx - (dk < 400000 ? k.vx : 0), vy - (dk < 400000 ? k.vy : 0)));
    const dt = Math.max(0.5, Math.min(120, 0.02 * Math.min(r, dk) / v));
    const g = grawitacja(x, y, t);
    vx += g.ax * dt;
    vy += g.ay * dt;
    x += vx * dt;
    y += vy * dt;
    t += dt;
    uplynelo += dt;
    const nad = Math.hypot(x - k.x, y - k.y) - SWIAT.ksiezyc.promien;
    if (nad < najblizej.odleglosc) najblizej = { odleglosc: nad, x, y, kx: k.x, ky: k.y };
    punkty.push([x, y]);
    if (Math.hypot(x, y) < SWIAT.promien || nad < 0) break;
    if (uplynelo > 40000 || Math.hypot(x, y) > 6000000) break;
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
  module.exports = { SWIAT, zbudujStopnie, policzStopnie, nowyLot, krok, nastepnyKrok, orbita, przewidzTor, maksymalnyKrok, pozycjaKsiezyca, masaLotu };
}
