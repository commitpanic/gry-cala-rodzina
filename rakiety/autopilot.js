'use strict';
// =====================================================
//   KOSMODROM – AUTOPILOT
//   Pomysł: Franek
// =====================================================
//
//  Autopilot sam prowadzi rakietę, żeby nawet mały pilot dał radę:
//   - startuje i leci w górę (słaba rakieta – prosto w górę, mocna – na orbitę),
//   - sam odrzuca puste stopnie,
//   - na orbicie czeka, aż wybierzesz: Księżyc, powrót do domu albo daleki kosmos,
//   - sam ląduje na Księżycu i sam otwiera spadochron nad Ziemią.
//  Gdy klikniesz strzałki, sterujesz sam (autopilot się wyłącza).

const AUTOPILOT = {
  zapasNaOrbite: 3000,      // od takiego zapasu prędkości (m/s) autopilot leci na orbitę, a nie prosto w górę
  wysokoscOrbity: 80000,    // tak wysoko chce dolecieć na orbitę (m)
  najnizszaOrbita: 60000,   // kończy krążenie, gdy najniższy punkt jest tak wysoko
  naKsiezyc: 1500,          // tyle zapasu prędkości trzeba z orbity na Księżyc (z lądowaniem)
  daleko: 650,              // tyle trzeba z orbity, żeby odlecieć daleko
};

function nowyAutopilot(lot, zapasNaStarcie) {
  return {
    etap: 'start',
    plan: zapasNaStarcie >= AUTOPILOT.zapasNaOrbite ? 'orbita' : 'pionowo',
    odrzucone: [],          // odrzucone stopnie – gra je narysuje
    zdarzenia: [],          // 'orbita', 'za-malo-paliwa', 'minelismy' ... – gra pokaże napis
    przyspieszenie: 0,      // ile chce przyspieszyć czas (numer w PRZYSPIESZENIA_CZASU)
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

// Wybór gracza na orbicie
function wybierzCel(lot, ap, cel) {
  if (ap.etap !== 'na-orbicie') return;
  if (cel === 'ksiezyc') ap.etap = 'ksiezyc-czekaj';
  else if (cel === 'dom') ap.etap = 'powrot';
  else if (cel === 'daleko') ap.etap = 'daleko';
}

// Ile autopilot może zrobić z zapasem, który został
function coMozna(lot) {
  const dv = zapasPredkosciLotu(lot);
  return { ksiezyc: dv >= AUTOPILOT.naKsiezyc, daleko: dv >= AUTOPILOT.daleko };
}

// Gdy gracz włącza autopilota w trakcie lotu – zgadujemy, co dalej
function wznowAutopilota(lot, ap) {
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy);
  const k = pozycjaKsiezyca(lot.t);
  const nadKsiezycem = Math.hypot(lot.x - k.x, lot.y - k.y) - SWIAT.ksiezyc.promien;
  if (nadKsiezycem < 400000) ap.etap = 'hamowanie';
  else if (!o.ucieczka && o.pe >= SWIAT.atmosfera) ap.etap = 'na-orbicie';
  else if (paliwoWSilnikach(lot) > 0 && predkoscPionowa(lot) > -20 && lot.wys < AUTOPILOT.wysokoscOrbity) ap.etap = 'wznoszenie';
  else ap.etap = 'opadanie';
  lot.trzymaj = null;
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
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy);
  const vr = predkoscPionowa(lot);
  const k = pozycjaKsiezyca(lot.t);
  const odKsiezyca = Math.hypot(lot.x - k.x, lot.y - k.y);
  const nadKsiezycem = odKsiezyca - SWIAT.ksiezyc.promien;
  const maPaliwo = paliwoWSilnikach(lot) > 0;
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

    case 'ksiezyc-czekaj': {
      // czekamy, aż Księżyc będzie w dobrym miejscu, i dopiero wtedy odpalamy
      lot.gaz = 0;
      lot.celKat = katPoziomu(lot);
      const r = Math.hypot(lot.x, lot.y);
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

    case 'do-ksiezyca':
      lot.gaz = 0;
      lot.celKat = null;
      lot.trzymaj = 'tyl';
      ap.przyspieszenie = nadKsiezycem > 700000 ? 4 : nadKsiezycem > 300000 ? 3 : 2;
      if (nadKsiezycem < 200000) ap.etap = 'hamowanie';
      // minęliśmy Księżyc daleko – hamujemy i tak (zaczyna przyciągać)
      if (nadKsiezycem > ap.najblizej + 2000 && ap.najblizej < 900000) ap.etap = 'hamowanie';
      if (nadKsiezycem > ap.najblizej + 2000 && ap.najblizej >= 900000) {
        ap.zdarzenia.push('minelismy');
        ap.etap = 'opadanie';
      }
      ap.najblizej = Math.min(ap.najblizej, nadKsiezycem);
      break;

    case 'hamowanie': {
      // zmieniamy ruch tak, żeby lecieć prosto na Księżyc, spokojnie (120 m/s)
      lot.trzymaj = null;
      const ux = (k.x - lot.x) / odKsiezyca, uy = (k.y - lot.y) / odKsiezyca;
      const ex = lot.vx - k.vx - ux * 120, ey = lot.vy - k.vy - uy * 120;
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
      // spadamy na Księżyc i hamujemy w ostatniej chwili, coraz delikatniej
      lot.celKat = null;
      lot.trzymaj = 'tyl';
      const v = Math.hypot(lot.vx - k.vx, lot.vy - k.vy);
      const { ciag } = silnikiStopnia(lot.stopnie[0], 0);
      const aMax = maPaliwo ? ciag / masaLotu(lot) : 0;
      const g = (SWIAT.ksiezyc.gm / (odKsiezyca * odKsiezyca));
      const zapasHamowania = 0.55 * Math.max(0.2, aMax - g);
      const dobraPredkosc = Math.max(1.5, Math.sqrt(2 * zapasHamowania * Math.max(0, nadKsiezycem - 4)));
      lot.gaz = aMax > 0 ? Math.min(1, Math.max(0, (g + (v - dobraPredkosc) * 1.5) / aMax)) : 0;
      ap.przyspieszenie = lot.gaz === 0 && nadKsiezycem > 25000 ? 3 : 1;
      break;
    }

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

    case 'daleko':
      lot.celKat = null;
      lot.trzymaj = 'przod';
      lot.gaz = 1;
      ap.przyspieszenie = 1;
      if (!maPaliwo) {
        lot.gaz = 0;
        ap.etap = 'odlot';
      }
      break;

    case 'odlot':
      lot.gaz = 0;
      ap.przyspieszenie = 4;
      break;

    case 'opadanie':
      lot.gaz = 0;
      lot.celKat = null;
      if (vr < 0 && lot.wys < SWIAT.atmosfera * 1.2) zostawKapsule(lot, ap);
      if (lot.wys > SWIAT.atmosfera) ap.przyspieszenie = 4;
      else if (lot.spadochron === 'otwarty') ap.przyspieszenie = lot.wys > 300 ? 3 : 1;
      else ap.przyspieszenie = 2;
      break;
  }
}

if (typeof module !== 'undefined') module.exports = { AUTOPILOT, nowyAutopilot, prowadz, wybierzCel };
