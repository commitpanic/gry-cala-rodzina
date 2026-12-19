'use strict';
// =====================================================
//   KOSMODROM – AUTOPILOT
//   Pomysł: Franek
// =====================================================
//
//  Autopilot sam prowadzi rakietę, żeby nawet mały pilot dał radę:
//   - startuje i leci w górę (słaba rakieta – prosto w górę, mocna – na orbitę),
//   - sam odrzuca puste stopnie,
//   - na orbicie czeka, aż wybierzesz: Księżyc, powrót do domu albo planetę,
//   - sam ląduje na Księżycu i planetach, a przy wielkich planetach z gazu wchodzi na orbitę,
//   - sam otwiera spadochron.
//  Lot na planetę: czekamy, aż planeta będzie w dobrym miejscu, odpalamy na orbicie Ziemi,
//  wylatujemy w stronę Słońca, po drodze robimy małe poprawki kursu i przy planecie hamujemy.
//  Gdy klikniesz strzałki, sterujesz sam (autopilot się wyłącza).

const AUTOPILOT = {
  zapasNaOrbite: 3000,      // od takiego zapasu prędkości (m/s) autopilot leci na orbitę, a nie prosto w górę
  wysokoscOrbity: 80000,    // tak wysoko chce dolecieć na orbitę (m)
  najnizszaOrbita: 60000,   // kończy krążenie, gdy najniższy punkt jest tak wysoko
  naKsiezyc: 1500,          // tyle zapasu prędkości trzeba z orbity na Księżyc (z lądowaniem)
};

// Tyle zapasu prędkości (m/s) trzeba z orbity Ziemi, żeby autopilot doleciał do planety
// (i na niej wylądował albo wszedł na jej orbitę). Sprawdzone symulacją.
const NA_PLANETE = {
  merkury: 3600, wenus: 720, mars: 2100, jowisz: 1350, saturn: 1500, uran: 1750, neptun: 1950,
};

function nowyAutopilot(lot, zapasNaStarcie) {
  return {
    etap: 'start',
    plan: zapasNaStarcie >= AUTOPILOT.zapasNaOrbite ? 'orbita' : 'pionowo',
    odrzucone: [],          // odrzucone stopnie – gra je narysuje
    zdarzenia: [],          // 'orbita', 'za-malo-paliwa', 'minelismy' ... – gra pokaże napis
    przyspieszenie: 0,      // ile chce przyspieszyć czas (numer w PRZYSPIESZENIA_CZASU)
    cel: null,              // 'ksiezyc', 'dom' albo planeta, np. 'mars'
  };
}

// ---------- pomocnicze ----------
function katPionu(lot) {
  return Math.atan2(lot.x, lot.y);
}

// kierunek „poziomo do przodu” (w stronę, w którą krążymy wokół Ziemi)
function katPoziomu(lot) {
  const h = lot.x * lot.vy - lot.y * lot.vx;
  return katPionu(lot) + (h <= 0 ? Math.PI / 2 : -Math.PI / 2);
}

function predkoscPionowa(lot) {
  return (lot.x * lot.vx + lot.y * lot.vy) / Math.hypot(lot.x, lot.y);
}

function paliwoWSilnikach(lot) {
  return lot.stopnie.reduce((a, s) => a + (s.silniki.length ? s.paliwo : 0), 0);
}

function odrzuc(lot, ap) {
  const w = nastepnyKrok(lot);
  if (w && typeof w === 'object') ap.odrzucone.push(w);
}

// Pusty stopień odpada sam (także przy sterowaniu ręcznym)
function odrzucajPuste(lot, ap) {
  while (lot.stopnie.length > 1) {
    const s = lot.stopnie[0];
    const pusty = s.paliwo <= 0 || s.silniki.length === 0;
    const wyzejJestSilnik = lot.stopnie.slice(1).some((x) => x.silniki.length > 0 && x.paliwo > 0);
    if (!pusty || !wyzejJestSilnik) break;
    odrzuc(lot, ap);
  }
}

// Przed wejściem w powietrze zostawiamy samą kapsułę – i spadochron czeka
function zostawKapsule(lot, ap) {
  while (lot.stopnie.length > 1) odrzuc(lot, ap);
  if (lot.spadochron === 'zlozony') lot.spadochron = 'czeka';
}

// Wybór gracza na orbicie: 'ksiezyc', 'dom' albo planeta (np. 'mars')
function wybierzCel(lot, ap, cel) {
  if (ap.etap !== 'na-orbicie') return;
  ap.cel = cel;
  if (cel === 'ksiezyc') ap.etap = 'ksiezyc-czekaj';
  else if (cel === 'dom') ap.etap = 'powrot';
  else if (PLANETY[cel]) {
    ap.etap = 'planeta-czekaj';
    ap.korekty = 0;
  }
}

// Dokąd autopilot da radę dolecieć z paliwem, które zostało
function coMozna(lot) {
  const dv = zapasPredkosciLotu(lot);
  const planety = {};
  for (const id in NA_PLANETE) planety[id] = dv >= NA_PLANETE[id];
  return { ksiezyc: dv >= AUTOPILOT.naKsiezyc, planety };
}

// Największe przyspieszenie silników teraz (w próżni), m/s²
function przyspieszenieSilnikow(lot) {
  if (paliwoWSilnikach(lot) <= 0) return 0;
  return silnikiStopnia(lot.stopnie[0], 0).ciag / masaLotu(lot);
}

// Na czym lądujemy: Księżyc (gdy lecimy wokół Ziemi) albo ciało, wokół którego lecimy
function celLadowania(lot, ap) {
  if (lot.cialo === 'ziemia' && ap.cel !== 'dom') {
    const k = pozycjaKsiezyca(lot.t);
    return { x: k.x, y: k.y, vx: k.vx, vy: k.vy, R: SWIAT.ksiezyc.promien, gm: SWIAT.ksiezyc.gm };
  }
  const c = cialo(lot.cialo);
  return { x: 0, y: 0, vx: 0, vy: 0, R: c.promien, gm: c.gm };
}

// Jak blisko planety chcemy przelecieć (odległość od środka, m)
function celowyPerycentrum(id) {
  const p = PLANETY[id];
  if (p.gazowa) return 1.6 * p.promien;
  if (p.gestosc > 1) return p.promien + 0.15 * p.atmosfera;     // gęste powietrze samo wyhamuje
  return 1.2 * p.promien;
}

// Lot Hohmanna: ile trwa przelot z Ziemi do planety (s)
function czasPrzelotu(id) {
  const a = (PLANETY.ziemia.a + PLANETY[id].a) / 2;
  return Math.PI * Math.sqrt(a ** 3 / SLONCE.gm);
}

// Z jaką prędkością trzeba wylecieć ze strefy Ziemi (m/s)
function predkoscWylotu(id) {
  const z = PLANETY.ziemia, p = PLANETY[id];
  return z.v * Math.abs(Math.sqrt((2 * p.a) / (z.a + p.a)) - 1);
}

// Lot bez silnika wokół Słońca – do przewidywania (pół kroku, ruch, pół kroku)
function lecWokolSlonca(s, doT) {
  let { x, y, vx, vy, t } = s;
  while (t < doT - 1e-6) {
    const r = Math.hypot(x, y);
    const h = Math.min(doT - t, (0.004 * r) / Math.max(50, Math.hypot(vx, vy)));
    let g = grawitacja(x, y, t, 'slonce');
    vx += g.ax * h / 2;
    vy += g.ay * h / 2;
    x += vx * h;
    y += vy * h;
    t += h;
    g = grawitacja(x, y, t, 'slonce');
    vx += g.ax * h / 2;
    vy += g.ay * h / 2;
  }
  return { x, y, vx, vy, t };
}

// Kiedy i jak blisko przelecimy obok planety (bez poprawek)
function najblizejPlanety(s, id, doT) {
  let st = { ...s };
  let naj = null;
  while (st.t < doT) {
    const r = Math.hypot(st.x, st.y);
    const krokT = Math.min(doT - st.t, (0.004 * r) / Math.max(50, Math.hypot(st.vx, st.vy)));
    st = lecWokolSlonca(st, st.t + Math.max(1, krokT));
    const p = pozycjaWUkladzie(id, st.t);
    const rx = st.x - p.x, ry = st.y - p.y, ux = st.vx - p.vx, uy = st.vy - p.vy;
    const d = Math.hypot(rx, ry);
    if (!naj || d < naj.d) naj = { d, t: st.t, rx, ry, ux, uy };
    else if (d > naj.d * 1.5 && naj.d < PLANETY[id].soi) break;
  }
  // dokładniej: zakładamy ruch po prostej w pobliżu najbliższego punktu
  const u2 = naj.ux * naj.ux + naj.uy * naj.uy;
  const dt = u2 > 0 ? -(naj.rx * naj.ux + naj.ry * naj.uy) / u2 : 0;
  return { t: naj.t + dt, rx: naj.rx + naj.ux * dt, ry: naj.ry + naj.uy * dt, ux: naj.ux, uy: naj.uy };
}

// Poprawka kursu: o ile zmienić prędkość, żeby przelecieć obok planety w dobrej odległości.
// Zwraca prędkość, którą chcemy mieć ({ vx, vy }), albo null, gdy poprawka nie jest potrzebna.
function policzPoprawke(lot, ap) {
  const p = PLANETY[ap.cel];
  const s0 = { x: lot.x, y: lot.y, vx: lot.vx, vy: lot.vy, t: lot.t };
  const ca = najblizejPlanety(s0, ap.cel, Math.max(ap.tOdlotu + 2 * ap.czasLotu, lot.t + 0.5 * ap.czasLotu));
  ap.tPrzylotu = ca.t;
  const u = Math.max(1, Math.hypot(ca.ux, ca.uy));
  const ux = ca.ux / u, uy = ca.uy / u;
  const rpc = celowyPerycentrum(ap.cel);
  const b = rpc * Math.sqrt(1 + (2 * p.gm) / (rpc * u * u));
  // celujemy z boku planety (z tej strony, z której i tak przelecimy)
  let nx = ca.rx - (ca.rx * ux + ca.ry * uy) * ux, ny = ca.ry - (ca.rx * ux + ca.ry * uy) * uy;
  let nn = Math.hypot(nx, ny);
  if (nn < 1) { nx = uy; ny = -ux; nn = 1; }
  const celX = (nx / nn) * b, celY = (ny / nn) * b;
  const blad = (dvx, dvy) => {
    const s = lecWokolSlonca({ ...s0, vx: s0.vx + dvx, vy: s0.vy + dvy }, ca.t);
    const pp = pozycjaWUkladzie(ap.cel, ca.t);
    return [s.x - pp.x - celX, s.y - pp.y - celY];
  };
  let dvx = 0, dvy = 0;
  for (let i = 0; i < 4; i++) {
    const f = blad(dvx, dvy);
    if (Math.hypot(f[0], f[1]) < 0.1 * b) break;
    const e = 0.5;
    const fx = blad(dvx + e, dvy), fy = blad(dvx, dvy + e);
    const a11 = (fx[0] - f[0]) / e, a12 = (fy[0] - f[0]) / e;
    const a21 = (fx[1] - f[1]) / e, a22 = (fy[1] - f[1]) / e;
    const det = a11 * a22 - a12 * a21;
    if (Math.abs(det) < 1e-12) break;
    dvx += (-f[0] * a22 + f[1] * a12) / det;
    dvy += (-a11 * f[1] + a21 * f[0]) / det;
    const ile = Math.hypot(dvx, dvy);
    if (ile > 1000) { dvx *= 1000 / ile; dvy *= 1000 / ile; }
  }
  if (Math.hypot(dvx, dvy) < 0.5) return null;
  return { vx: s0.vx + dvx, vy: s0.vy + dvy };
}

// Gdy gracz włącza autopilota w trakcie lotu – zgadujemy, co dalej
function wznowAutopilota(lot, ap) {
  lot.trzymaj = null;
  ap.poprawka = null;
  if (lot.cialo === 'slonce') {
    ap.etap = PLANETY[ap.cel] && ap.tOdlotu !== undefined ? 'planeta-poprawka' : 'odlot';
    return;
  }
  if (lot.cialo !== 'ziemia') {
    ap.cel = lot.cialo;
    ap.etap = 'planeta-przy';
    ap.hUstawione = false;
    return;
  }
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy);
  const k = pozycjaKsiezyca(lot.t);
  const nadKsiezycem = Math.hypot(lot.x - k.x, lot.y - k.y) - SWIAT.ksiezyc.promien;
  if (nadKsiezycem < 400000) { ap.cel = 'ksiezyc'; ap.etap = 'hamowanie'; }
  else if (!o.ucieczka && o.pe >= SWIAT.atmosfera) ap.etap = 'na-orbicie';
  else if (paliwoWSilnikach(lot) > 0 && predkoscPionowa(lot) > -20 && lot.wys < AUTOPILOT.wysokoscOrbity) ap.etap = 'wznoszenie';
  else { ap.cel = 'dom'; ap.etap = 'opadanie'; }
}

// =====================================================
//   JEDEN KROK AUTOPILOTA (wołany przed każdym krokiem fizyki)
// =====================================================
function prowadz(lot, ap) {
  if (lot.stan !== 'lot' || ap.etap === 'reczny') {
    if (ap.etap === 'reczny') odrzucajPuste(lot, ap);
    return;
  }
  odrzucajPuste(lot, ap);
  const c = cialo(lot.cialo);
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy, lot.cialo);
  const vr = predkoscPionowa(lot);
  const r = Math.hypot(lot.x, lot.y);
  const maPaliwo = paliwoWSilnikach(lot) > 0;
  const naj = PRZYSPIESZENIA_CZASU.length - 1;
  ap.przyspieszenie = 0;
  lot.trzymaj = null;

  switch (ap.etap) {
    case 'start':
      ap.etap = 'wznoszenie';
      break;

    case 'wznoszenie': {
      lot.gaz = 1;
      if (lot.wys > 1500) ap.przyspieszenie = 1;
      if (ap.plan === 'pionowo') {
        lot.celKat = katPionu(lot);
      } else {
        // powoli kładziemy rakietę na bok – im wyżej, tym bardziej
        const t = Math.min(1, Math.max(0, (lot.wys - 600) / 42000));
        let pochylenie = (Math.PI / 2) * Math.pow(t, 0.55);
        // ciężka rakieta, która wolno się wznosi, leci bardziej w górę (żeby nie utknąć w powietrzu)
        if (lot.wys < SWIAT.atmosfera) pochylenie *= Math.min(1, Math.max(0.35, (vr - 40) / 260));
        lot.celKat = katPionu(lot) + pochylenie;
        if (o.ap >= AUTOPILOT.wysokoscOrbity) {
          lot.gaz = 0;
          ap.etap = 'do-szczytu';
        }
      }
      if (!maPaliwo) {
        lot.gaz = 0;
        ap.etap = 'opadanie';
        if (ap.plan === 'orbita') ap.zdarzenia.push('za-malo-paliwa');
      }
      break;
    }

    case 'do-szczytu': {
      // lecimy bez silnika do najwyższego punktu, potem rozpędzamy się poziomo.
      // W powietrzu rakieta zwalnia – wtedy dopalamy, żeby szczyt został wysoko.
      lot.celKat = katPoziomu(lot) - (Math.PI / 2 - 0.35) * Math.max(0, Math.min(1, (SWIAT.atmosfera - lot.wys) / 20000)) * (katPoziomu(lot) > katPionu(lot) ? 1 : -1);
      lot.gaz = lot.wys < SWIAT.atmosfera && o.ap < AUTOPILOT.wysokoscOrbity - 3000 && maPaliwo ? 1 : 0;
      const doSzczytu = vr / SWIAT.g0;
      ap.przyspieszenie = lot.gaz ? 1 : doSzczytu > 200 ? 3 : 2;
      if (vr < 25 && lot.wys > SWIAT.atmosfera * 0.9) ap.etap = 'krazenie';
      if (vr < -50 && lot.wys < SWIAT.atmosfera) ap.etap = 'opadanie';
      break;
    }

    case 'krazenie':
      lot.celKat = katPoziomu(lot);
      lot.gaz = 1;
      ap.przyspieszenie = 1;
      if (!o.ucieczka && o.pe >= Math.min(AUTOPILOT.najnizszaOrbita, lot.wys - 3000) && o.pe >= SWIAT.atmosfera + 1500) {
        lot.gaz = 0;
        ap.etap = 'na-orbicie';
        ap.zdarzenia.push('orbita');
      } else if (!maPaliwo) {
        lot.gaz = 0;
        ap.etap = 'opadanie';
        ap.zdarzenia.push('za-malo-paliwa');
      }
      break;

    case 'na-orbicie':
      lot.gaz = 0;
      lot.celKat = katPoziomu(lot);
      ap.przyspieszenie = 1;
      break;

    // ---------- KSIĘŻYC ----------
    case 'ksiezyc-czekaj': {
      // czekamy, aż Księżyc będzie w dobrym miejscu, i dopiero wtedy odpalamy
      lot.gaz = 0;
      lot.celKat = katPoziomu(lot);
      const k = pozycjaKsiezyca(lot.t);
      const D = SWIAT.ksiezyc.odleglosc;
      const czasLotu = Math.PI * Math.sqrt(((r + D) / 2) ** 3 / SWIAT.gm);
      const potrzebnyKat = normalizujKat(Math.PI - SWIAT.ksiezyc.omega * czasLotu);
      const katKsiezyca = Math.atan2(k.x, k.y);
      const roznica = normalizujKat(katKsiezyca - katPionu(lot) - potrzebnyKat);
      if (Math.abs(roznica) < 0.01 && roznica < 0) ap.etap = 'ksiezyc-odpal';
      ap.przyspieszenie = Math.abs(roznica) > 0.4 ? 4 : Math.abs(roznica) > 0.06 ? 3 : 1;
      break;
    }

    case 'ksiezyc-odpal':
      lot.celKat = katPoziomu(lot);
      lot.gaz = 1;
      ap.przyspieszenie = 1;
      if (o.ucieczka || o.ap + SWIAT.promien >= SWIAT.ksiezyc.odleglosc - 15000) {
        lot.gaz = 0;
        ap.etap = 'do-ksiezyca';
        ap.najblizej = Infinity;
      }
      if (!maPaliwo) ap.etap = 'do-ksiezyca';
      break;

    case 'do-ksiezyca': {
      const k = pozycjaKsiezyca(lot.t);
      const nadKsiezycem = Math.hypot(lot.x - k.x, lot.y - k.y) - SWIAT.ksiezyc.promien;
      lot.gaz = 0;
      lot.celKat = null;
      lot.trzymaj = 'tyl';
      ap.przyspieszenie = nadKsiezycem > 700000 ? 4 : nadKsiezycem > 300000 ? 3 : 2;
      if (nadKsiezycem < 200000) ap.etap = 'hamowanie';
      // minęliśmy Księżyc daleko – hamujemy i tak (zaczyna przyciągać)
      if (nadKsiezycem > ap.najblizej + 2000 && ap.najblizej < 900000) ap.etap = 'hamowanie';
      if (nadKsiezycem > ap.najblizej + 2000 && ap.najblizej >= 900000) {
        ap.zdarzenia.push('minelismy');
        ap.cel = 'dom';
        ap.etap = 'opadanie';
      }
      ap.najblizej = Math.min(ap.najblizej, nadKsiezycem);
      break;
    }

    // ---------- LĄDOWANIE (Księżyc i planety bez gęstego powietrza) ----------
    case 'hamowanie': {
      // zmieniamy ruch tak, żeby lecieć prosto w dół, spokojnie (120 m/s)
      const cel = celLadowania(lot, ap);
      const d = Math.hypot(cel.x - lot.x, cel.y - lot.y);
      const ux = (cel.x - lot.x) / d, uy = (cel.y - lot.y) / d;
      const ex = lot.vx - cel.vx - ux * 120, ey = lot.vy - cel.vy - uy * 120;
      const blad = Math.hypot(ex, ey);
      lot.celKat = Math.atan2(-ex, -ey);
      const patrzy = Math.abs(normalizujKat(lot.celKat - lot.kat)) < 0.25;
      lot.gaz = patrzy ? Math.min(1, blad / 30) : 0;
      ap.przyspieszenie = 1;
      if (blad < 8 || !maPaliwo) {
        lot.gaz = 0;
        ap.etap = 'ladowanie';
      }
      break;
    }

    case 'ladowanie': {
      // spadamy i hamujemy w ostatniej chwili, coraz delikatniej
      const cel = celLadowania(lot, ap);
      const d = Math.hypot(cel.x - lot.x, cel.y - lot.y);
      const nad = d - cel.R;
      lot.celKat = null;
      lot.trzymaj = 'tyl';
      const v = Math.hypot(lot.vx - cel.vx, lot.vy - cel.vy);
      const aMax = przyspieszenieSilnikow(lot);
      const g = cel.gm / (d * d);
      const zapasHamowania = 0.55 * Math.max(0.2, aMax - g);
      const dobraPredkosc = Math.max(1.5, Math.sqrt(2 * zapasHamowania * Math.max(0, nad - 4)));
      lot.gaz = aMax > 0 ? Math.min(1, Math.max(0, (g + (v - dobraPredkosc) * 1.5) / aMax)) : 0;
      ap.przyspieszenie = lot.gaz > 0 ? 1 : Math.max(przyspieszenieSpadochronu(lot), nad > 25000 ? 3 : nad > 1500 ? 2 : 1);
      break;
    }

    // ---------- POWRÓT NA ZIEMIĘ ----------
    case 'powrot':
      // hamujemy, żeby spaść w powietrze, potem zostaje sama kapsuła
      lot.celKat = null;
      lot.trzymaj = 'tyl';
      lot.gaz = Math.abs(normalizujKat(Math.atan2(lot.vx, lot.vy) + Math.PI - lot.kat)) < 0.2 ? 1 : 0;
      ap.przyspieszenie = 1;
      if (o.pe < 25000 || !maPaliwo) {
        lot.gaz = 0;
        zostawKapsule(lot, ap);
        ap.etap = 'opadanie';
      }
      break;

    case 'opadanie':
      // spadamy w powietrze (na Ziemi albo na Wenus) – zostaje sama kapsuła ze spadochronem
      lot.gaz = 0;
      lot.celKat = null;
      if (c.atmosfera && vr < 0 && lot.wys < c.atmosfera * 1.2) zostawKapsule(lot, ap);
      if (lot.wys > c.atmosfera) ap.przyspieszenie = naj;
      else if (lot.spadochron === 'otwarty') ap.przyspieszenie = przyspieszenieSpadochronu(lot);
      else ap.przyspieszenie = 2;
      break;

    // ---------- PLANETY ----------
    case 'planeta-czekaj': {
      // czekamy na orbicie Ziemi, aż planeta będzie w dobrym miejscu
      lot.gaz = 0;
      lot.celKat = katPoziomu(lot);
      const p = PLANETY[ap.cel], z = PLANETY.ziemia;
      const potrzebny = normalizujKat(Math.PI - p.n * czasPrzelotu(ap.cel));
      const pz = pozycjaWUkladzie('ziemia', lot.t), pp = pozycjaWUkladzie(ap.cel, lot.t);
      const roznica = normalizujKat(Math.atan2(pp.x, pp.y) - Math.atan2(pz.x, pz.y) - potrzebny);
      const tempo = p.n - z.n;
      const okres = (2 * Math.PI) / Math.abs(tempo);
      const zaIle = ((((-roznica / tempo) % okres) + okres) % okres);
      ap.czekanie = zaIle;
      if (zaIle < 900 || zaIle > okres - 300) ap.etap = 'planeta-celuj';
      ap.przyspieszenie = zaIle > 40000 ? naj : zaIle > 6000 ? 6 : 4;
      break;
    }

    case 'planeta-celuj': {
      // czekamy na właściwe miejsce na orbicie Ziemi, żeby wylecieć w dobrą stronę
      lot.gaz = 0;
      lot.celKat = katPoziomu(lot);
      const p = PLANETY[ap.cel];
      ap.vWylotu = predkoscWylotu(ap.cel);
      const pz = pozycjaWUkladzie('ziemia', lot.t);
      const katZiemi = Math.atan2(pz.x, pz.y);
      const kierunek = katZiemi + (p.a > PLANETY.ziemia.a ? Math.PI / 2 : -Math.PI / 2);
      const vNieskonczonosc = Math.sqrt(Math.max(1, ap.vWylotu ** 2 - (2 * SWIAT.gm) / PLANETY.ziemia.soi));
      const e = 1 + (r * vNieskonczonosc * vNieskonczonosc) / SWIAT.gm;
      const nu = Math.acos(-1 / e);
      const v = Math.hypot(lot.vx, lot.vy);
      const aMax = Math.max(0.1, przyspieszenieSilnikow(lot));
      const czasOdpalania = Math.max(0, Math.sqrt(vNieskonczonosc ** 2 + (2 * SWIAT.gm) / r) - v) / aMax;
      const omega = v / r;
      const kreci = lot.x * lot.vy - lot.y * lot.vx < 0 ? 1 : -1;     // 1 = zgodnie z zegarem
      const katOdpalenia = kierunek - kreci * (nu + (omega * czasOdpalania) / 2);
      let brakuje = kreci * normalizujKat(katOdpalenia - katPionu(lot));
      if (brakuje < 0) brakuje += 2 * Math.PI;
      if (brakuje < 0.02 || brakuje > 2 * Math.PI - 0.005) {
        ap.etap = 'planeta-odpal';
        ap.tOdlotu = lot.t;
        ap.czasLotu = czasPrzelotu(ap.cel);
        ap.zdarzenia.push('odlot-planeta');
      }
      ap.przyspieszenie = brakuje / omega > 30 ? 4 : 2;
      break;
    }

    case 'planeta-odpal': {
      // pełny gaz do przodu, aż będziemy dość szybcy, żeby uciec od Ziemi w stronę planety
      lot.celKat = null;
      lot.trzymaj = 'przod';
      lot.gaz = 1;
      ap.przyspieszenie = 2;
      // prędkość, z jaką dolecimy do granicy strefy Ziemi
      const energia = (lot.vx ** 2 + lot.vy ** 2) / 2 - SWIAT.gm / r + SWIAT.gm / PLANETY.ziemia.soi;
      const vWylotu = energia > 0 ? Math.sqrt(2 * energia) : 0;
      if (vWylotu >= ap.vWylotu || !maPaliwo || lot.cialo !== 'ziemia') {
        lot.gaz = 0;
        ap.etap = 'planeta-wylot';
      }
      break;
    }

    case 'planeta-wylot':
      // lecimy do granicy strefy Ziemi
      lot.gaz = 0;
      lot.celKat = null;
      ap.przyspieszenie = naj;
      if (lot.cialo === 'slonce') ap.etap = 'planeta-poprawka';
      break;

    case 'planeta-poprawka': {
      // mała poprawka kursu (wokół Słońca), żeby trafić obok planety
      if (lot.cialo !== 'slonce') { ap.poprawka = null; ap.etap = lot.cialo === ap.cel ? 'planeta-przy' : 'planeta-lot'; break; }
      if (!ap.poprawka) {
        ap.poprawka = policzPoprawke(lot, ap);
        ap.ostatniCzas = lot.t;
        ap.korekty = (ap.korekty || 0) + 1;
        if (!ap.poprawka) { ap.etap = 'planeta-lot'; break; }
      }
      // prędkość, którą chcemy mieć, też zmienia się od przyciągania Słońca
      const g = grawitacja(lot.x, lot.y, lot.t, 'slonce');
      ap.poprawka.vx += g.ax * (lot.t - ap.ostatniCzas);
      ap.poprawka.vy += g.ay * (lot.t - ap.ostatniCzas);
      ap.ostatniCzas = lot.t;
      const ex = ap.poprawka.vx - lot.vx, ey = ap.poprawka.vy - lot.vy;
      const blad = Math.hypot(ex, ey);
      lot.celKat = Math.atan2(ex, ey);
      const aMax = przyspieszenieSilnikow(lot);
      const patrzy = Math.abs(normalizujKat(lot.celKat - lot.kat)) < 0.1;
      lot.gaz = patrzy && aMax > 0 ? Math.min(1, blad / aMax) : 0;
      ap.przyspieszenie = blad > 20 ? 2 : 1;
      if (blad < 0.3 || !maPaliwo) {
        lot.gaz = 0;
        ap.poprawka = null;
        ap.etap = 'planeta-lot';
      }
      break;
    }

    case 'planeta-lot':
      // lecimy wokół Słońca do planety
      lot.gaz = 0;
      lot.celKat = null;
      ap.przyspieszenie = naj;
      if (lot.cialo === ap.cel) {
        ap.etap = 'planeta-przy';
        ap.hUstawione = false;
      } else if (lot.cialo === 'slonce' && ap.korekty < 2 && ap.tPrzylotu - lot.t < 0.35 * (ap.tPrzylotu - ap.tOdlotu)) {
        ap.etap = 'planeta-poprawka';
      } else if (lot.t > ap.tOdlotu + 2.2 * ap.czasLotu) {
        ap.zdarzenia.push('minelismy');
        ap.etap = 'odlot';
      }
      break;

    case 'planeta-przy': {
      // jesteśmy w strefie planety: najpierw ustawiamy, jak blisko przelecimy, potem hamujemy
      if (lot.cialo !== ap.cel) { ap.etap = lot.cialo === 'slonce' ? 'odlot' : 'planeta-przy'; break; }
      lot.gaz = 0;
      lot.celKat = null;
      ap.przyspieszenie = naj;
      const p = PLANETY[ap.cel];
      const v = Math.hypot(lot.vx, lot.vy);
      const aMax = przyspieszenieSilnikow(lot);
      if (!ap.hUstawione) {
        const rpc = celowyPerycentrum(ap.cel);
        const energia = (v * v) / 2 - p.gm / r;
        const hCel = rpc * Math.sqrt(Math.max(0, 2 * (energia + p.gm / rpc)));
        const h = lot.x * lot.vy - lot.y * lot.vx;
        const brak = hCel - Math.abs(h);
        if (Math.abs(brak) < 0.03 * hCel || aMax === 0 || r < 3 * rpc) {
          ap.hUstawione = true;
        } else {
          // pchamy w bok (prostopadle do kierunku na planetę)
          const znak = (h >= 0 ? 1 : -1) * (brak > 0 ? 1 : -1);
          lot.celKat = Math.atan2((-lot.y * znak) / r, (lot.x * znak) / r);
          const patrzy = Math.abs(normalizujKat(lot.celKat - lot.kat)) < 0.1;
          lot.gaz = patrzy ? Math.min(1, Math.abs(brak) / (r * aMax)) : 0;
          ap.przyspieszenie = 1;
          break;
        }
      }
      if (p.gazowa) {
        if (r < celowyPerycentrum(ap.cel) * 1.25 || (vr > 0 && r < p.soi * 0.5)) ap.etap = 'planeta-orbita';
      } else if (p.gestosc > 1) {
        if (lot.wys < p.atmosfera * 1.5) {
          zostawKapsule(lot, ap);
          ap.etap = 'opadanie';
        }
      } else {
        // kiedy zacząć hamować: gdy do ziemi zostało niewiele więcej czasu niż trwa hamowanie
        const doZiemi = lot.wys / Math.max(1, -vr);
        const czasHamowania = aMax > 0 ? v / aMax : Infinity;
        if (doZiemi < 1.6 * czasHamowania + 30 || lot.wys < 0.3 * p.promien) {
          if (p.atmosfera && lot.spadochron === 'zlozony') lot.spadochron = 'czeka';
          ap.etap = 'hamowanie';
        }
        if (doZiemi < 4 * czasHamowania + 200) ap.przyspieszenie = Math.min(ap.przyspieszenie, 3);
      }
      break;
    }

    case 'planeta-orbita': {
      // hamujemy przy planecie z gazu, żeby zacząć ją okrążać
      const p = PLANETY[ap.cel];
      lot.celKat = null;
      lot.trzymaj = 'tyl';
      const patrzy = Math.abs(normalizujKat(Math.atan2(lot.vx, lot.vy) + Math.PI - lot.kat)) < 0.2;
      lot.gaz = patrzy ? 1 : 0;
      ap.przyspieszenie = 2;
      if (!o.ucieczka && o.ap < p.soi * 0.25) {
        lot.gaz = 0;
        ap.etap = 'krazy';
        ap.zdarzenia.push('orbita-planety');
      } else if (!maPaliwo) {
        lot.gaz = 0;
        ap.zdarzenia.push('za-malo-paliwa');
        ap.etap = 'odlot';
      }
      break;
    }

    case 'krazy':
      lot.gaz = 0;
      lot.celKat = null;
      lot.trzymaj = 'przod';
      ap.przyspieszenie = 3;
      break;

    case 'odlot':
      lot.gaz = 0;
      lot.celKat = null;
      ap.przyspieszenie = naj;
      break;
  }
}

if (typeof module !== 'undefined') module.exports = { AUTOPILOT, NA_PLANETE, nowyAutopilot, prowadz, wybierzCel, coMozna };
