'use strict';
// =====================================================
//   KOSMODROM – budujesz rakietę i lecisz w kosmos!
//   Pomysł: Franek
// =====================================================
//
//  Gra dla małych pilotów (od 5 lat):
//   - W warsztacie doklejasz części do rakiety: zbiorniki z paliwem, silniki,
//     skrzydełka i rozdzielacze. Na górze jest zawsze kapsuła z astronautą.
//   - Naciskasz START, a rakieta leci sama (autopilot). Puste kawałki odpadają same,
//     spadochron otwiera się sam.
//   - Na orbicie wybierasz, dokąd lecisz: na Księżyc, do domu albo na jedną z planet
//     (Merkury, Wenus, Mars, Jowisz, Saturn, Uran, Neptun).
//   - Za misje i wysokość dostajesz monety, a za monety kupujesz lepsze części.
//   - Starsi piloci mogą sterować klawiszami (wtedy autopilot się wyłącza).
//
//  Pliki: czesci.js (części i misje) · fizyka.js (jak leci rakieta)
//         autopilot.js (rakieta leci sama) · rysowanie.js · dzwieki.js · gra.js (ten plik)

const KLUCZ_ZAPISU = 'kosmodrom-zapis';
const KOLORY_STOPNI = ['#ff8c42', '#4cc9f0', '#c77dff', '#3ddc97', '#ffd23f', '#ff5a5f'];
const NAJWIECEJ_CZESCI = 24;
const WYPOSAZENIE = { spadochron: true, nogi: true };   // kapsuła ma to zawsze
const DOLOT_DO_ORBITY = 3100;   // ok. tyle zapasu prędkości zużywa start na orbitę (do drabinki w warsztacie)

const $ = (id) => document.getElementById(id);
const canvas = $('lot');
const ctx = canvas.getContext('2d');


// =====================================================
//   ZAPIS POSTĘPU (w przeglądarce)
// =====================================================
function nowyZapis() {
  return {
    monety: 0,
    odblokowane: {},
    misje: {},
    projekt: ['zbiornik-maly', 'statecznik', 'silnik-iskra'],
    wyciszone: false,
    rekord: 0,
    ukonczone: 0,        // ile misji zrobionych (pokazuje to strona główna)
  };
}

function wczytajZapis() {
  try {
    const z = JSON.parse(localStorage.getItem(KLUCZ_ZAPISU));
    if (z && typeof z === 'object') {
      const wynik = { ...nowyZapis(), ...z };
      wynik.projekt = (wynik.projekt || []).filter((id) => CZESCI[id]);
      return wynik;
    }
  } catch (e) {
    // zepsuty zapis – zaczynamy od nowa
  }
  return nowyZapis();
}

function zapisz() {
  zapis.ukonczone = MISJE.filter((m) => zapis.misje[m.id]).length;
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {
    // tryb prywatny – trudno, postęp zniknie po zamknięciu
  }
}

let zapis = wczytajZapis();
Dzwiek.ustawWyciszenie(zapis.wyciszone);

function odblokowana(id) {
  return CZESCI[id].cena === 0 || zapis.odblokowane[id] === true;
}


// =====================================================
//   POMOCNICZE
// =====================================================
function liczba(n, miejsca = 0) {
  return n.toLocaleString('pl-PL', { maximumFractionDigits: miejsca, minimumFractionDigits: miejsca });
}

function odleglosc(m) {
  if (!isFinite(m)) return '∞';
  m = Math.max(0, m);
  if (m < 1000) return `${Math.round(m)} m`;
  if (m < 10000) return `${liczba(m / 1000, 1)} km`;
  if (m < 1e9) return `${liczba(Math.round(m / 1000))} km`;
  return `${liczba(m / 1e9, 1)} mln km`;
}

function el(tag, klasa, tekst) {
  const e = document.createElement(tag);
  if (klasa) e.className = klasa;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}


// =====================================================
//   WARSZTAT
// =====================================================
let ekran = 'warsztat';         // warsztat / lot / pauza / koniec
let historia = [];              // do „Cofnij”
let zaznaczonaCzesc = null;     // nad którą częścią jest myszka w podglądzie
let miejscaCzesci = [];         // gdzie są części na podglądzie (do klikania)

function zmienProjekt(nowy) {
  historia.push(zapis.projekt.slice());
  if (historia.length > 50) historia.shift();
  zapis.projekt = nowy;
  zapisz();
  odswiezWarsztat();
}

function kafelekCzesci(id) {
  const c = CZESCI[id];
  const k = el('button', 'kafelek');
  k.type = 'button';
  k.title = c.opis;
  const ikona = el('canvas');
  ikona.width = 120;
  ikona.height = 130;
  rysujIkoneCzesci(ikona, id);
  k.append(ikona, el('b', '', c.nazwa));
  if (!odblokowana(id)) {
    k.classList.add('zablokowany');
    const staC = zapis.monety >= c.cena;
    k.classList.toggle('mozna-kupic', staC);
    k.append(el('span', 'cena', `${staC ? '🛒' : '🔒'} ${c.cena} 🪙`));
  }
  k.addEventListener('click', () => kliknietoCzesc(id));
  return k;
}

function kliknietoCzesc(id) {
  Dzwiek.przygotuj();
  const c = CZESCI[id];
  if (!odblokowana(id)) {
    if (zapis.monety < c.cena) {
      Dzwiek.klik();
      return;
    }
    zapis.monety -= c.cena;
    zapis.odblokowane[id] = true;
    Dzwiek.moneta();
    zapisz();
    odswiezWarsztat();
    return;
  }
  Dzwiek.klik();
  if (zapis.projekt.length >= NAJWIECEJ_CZESCI) return;
  zmienProjekt([...zapis.projekt, id]);
}

// Do którego stopnia (licząc od dołu, od 0) należy część numer i
function stopienCzesci(projekt, i) {
  let n = 0;
  for (let j = i + 1; j < projekt.length; j++) if (projekt[j] === 'rozdzielacz') n++;
  return n;
}

function rysujPodglad() {
  const cv = $('podglad');
  const dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (W === 0 || H === 0) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, W, H);

  const projekt = zapis.projekt;
  let wysokosc = KAPSULA.wysokosc + 0.5;
  let szerokosc = KAPSULA.srednica * 2;
  projekt.forEach((id, i) => {
    wysokosc += CZESCI[id].wysokosc;
    szerokosc = Math.max(szerokosc, srednicaCzesci(projekt, i) * (id === 'statecznik' ? 2.1 : 1));
  });
  const s = Math.min(42, (H - 40) / wysokosc, (W * 0.5) / szerokosc);
  const x0 = W / 2 - 16, y0 = H - 18;

  c.fillStyle = 'rgba(255, 255, 255, 0.12)';
  c.fillRect(20, y0 + 2, W - 40, 3);

  c.save();
  c.translate(x0, y0);
  miejscaCzesci = rysujRakiete(c, projekt, WYPOSAZENIE, s, { zaznaczona: zaznaczonaCzesc });
  c.restore();
  miejscaCzesci.forEach((m) => { m.dol += y0; m.gora += y0; m.x = x0; });

  // kolorowe nawiasy przy kawałkach rakiety (stopniach)
  const ileStopni = projekt.filter((id) => id === 'rozdzielacz').length + 1;
  if (ileStopni < 2) return;
  const xn = x0 + (szerokosc * s) / 2 + 14;
  for (let n = 0; n < ileStopni; n++) {
    const czesci = miejscaCzesci.filter((m) => (m.i === -1 ? ileStopni - 1 : stopienCzesci(projekt, m.i)) === n);
    if (czesci.length === 0) continue;
    const gora = Math.min(...czesci.map((m) => m.gora)) + 2;
    const dol = Math.max(...czesci.map((m) => m.dol)) - 2;
    const kolor = KOLORY_STOPNI[n % KOLORY_STOPNI.length];
    c.strokeStyle = kolor;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(xn - 6, gora);
    c.lineTo(xn, gora);
    c.lineTo(xn, dol);
    c.lineTo(xn - 6, dol);
    c.stroke();
    c.fillStyle = kolor;
    c.font = 'bold 16px "Segoe UI", sans-serif';
    c.textBaseline = 'middle';
    c.fillText(`${n + 1}`, xn + 7, (gora + dol) / 2);
  }
}

function czescPodMyszka(e) {
  const cv = $('podglad');
  const r = cv.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  for (const m of miejscaCzesci) {
    if (m.i < 0) continue;
    if (y >= m.gora && y <= m.dol && Math.abs(x - m.x) <= Math.max(m.szer, 24)) return m.i;
  }
  return null;
}

function pokazDane() {
  const { stopnie, wynik, dv } = policzStopnie(zapis.projekt, WYPOSAZENIE);
  const dolny = wynik[0];
  const moc = dolny.moc;

  // ---------- czy się uniesie ----------
  const sila = $('sila');
  let ok = false;
  if (zapis.projekt.length === 0 || !dolny.maSilnik) sila.replaceChildren(el('span', 'buzia', '🔥'), el('b', '', 'Doklej silnik na dół!'));
  else if (!dolny.maPaliwo) sila.replaceChildren(el('span', 'buzia', '⛽'), el('b', '', 'Doklej zbiornik z paliwem nad silnikiem!'));
  else if (moc <= 1) sila.replaceChildren(el('span', 'buzia', '😟'), el('b', '', 'Za ciężka! Silnik jej nie podniesie.'));
  else {
    ok = true;
    sila.replaceChildren(el('span', 'buzia', moc > 1.6 ? '😃' : '🙂'), el('b', '', moc > 1.6 ? 'Super! Rakieta poleci!' : 'Poleci, ale powoli.'));
  }
  sila.classList.toggle('zla', !ok);

  // ---------- drabinka celów ----------
  const drabinka = $('drabinka');
  drabinka.replaceChildren(...[...CELE].reverse().map((cel) => {
    const doleci = ok && dv >= cel.dv;
    const w = el('div', 'szczebel' + (doleci ? ' doleci' : ''));
    const pasek = el('div', 'pasek');
    const ile = el('i');
    ile.style.width = `${ok ? Math.min(100, (dv / cel.dv) * 100) : 0}%`;
    pasek.append(ile);
    w.append(el('span', 'ikona', cel.ikona), el('span', 'nazwa', cel.nazwa), pasek, el('span', 'znak', doleci ? '✅' : ''));
    return w;
  }));

  // ---------- planety ----------
  const planety = KOLEJNOSC_PLANET.filter((id) => id !== 'ziemia').map((id) => ({ id, ...PLANETY[id], dv: DOLOT_DO_ORBITY + NA_PLANETE[id] }));
  const rzad = $('planety-warsztat');
  rzad.replaceChildren(...planety.map((p) => {
    const sp = el('span', 'planeta' + (ok && dv >= p.dv ? ' doleci' : ''), p.ikona);
    sp.title = p.nazwa;
    return sp;
  }));

  // ---------- rady ----------
  const uwagi = [];
  wynik.forEach((w, n) => {
    if (n > 0 && w.maPaliwo && !w.maSilnik && !stopnie[n].kapsula) uwagi.push(`🔥 Kawałek ${n + 1} ma paliwo, ale nie ma silnika.`);
  });
  if (zapis.projekt.length && !zapis.projekt.includes('statecznik')) uwagi.push('🪁 Bez skrzydełek rakieta się chwieje.');
  const wszystkieCele = [...CELE, ...planety.map((p) => ({ ikona: p.ikona, dv: p.dv }))].sort((a, b) => a.dv - b.dv);
  const nastepny = wszystkieCele.find((c) => dv < c.dv);
  if (!ok && dolny.maSilnik && dolny.maPaliwo) {
    if (stopnie[0].silniki.every((c) => c.prozniowy)) uwagi.push('🌟 Silnik Gwiazda działa tylko w kosmosie. Na dół daj Grom albo Tytan!');
    else uwagi.push('💪 Na dół daj mocniejszy silnik albo zabierz trochę zbiorników.');
  }
  if (ok && nastepny) uwagi.push(`💡 Żeby dolecieć do celu ${nastepny.ikona}, doklej więcej paliwa albo mocniejszy silnik.`);
  $('uwagi').replaceChildren(...uwagi.map((u) => el('div', 'uwaga', u)));
  $('przycisk-start').disabled = !ok;     // za ciężka rakieta nie oderwałaby się od ziemi
}

function pokazMisje() {
  const nastepna = MISJE.find((m) => !zapis.misje[m.id]);
  $('lista-misji').replaceChildren(...MISJE.map((m) => {
    const zrobiona = !!zapis.misje[m.id];
    const d = el('div', 'misja' + (zrobiona ? ' zrobiona' : '') + (m === nastepna ? ' nastepna' : ''));
    d.title = m.opis;
    d.append(el('span', 'ikona', m.ikona), el('b', '', m.nazwa), el('span', 'nagroda', zrobiona ? '✅' : `+${m.nagroda} 🪙`));
    return d;
  }));
}

function odswiezWarsztat() {
  $('monety').textContent = liczba(zapis.monety);
  $('przycisk-dzwiek').textContent = Dzwiek.wyciszone ? '🔇' : '🔊';
  $('lista-czesci').replaceChildren(...KOLEJNOSC_CZESCI.map(kafelekCzesci));
  pokazDane();
  pokazMisje();
  rysujPodglad();
}

function pokazWarsztat() {
  ekran = 'warsztat';
  Dzwiek.silnik(0);
  $('warsztat').classList.remove('ukryty');
  $('sterowanie').classList.add('ukryty');
  $('pauza').classList.add('ukryty');
  $('koniec').classList.add('ukryty');
  odswiezWarsztat();
}

$('podglad').addEventListener('mousemove', (e) => {
  const i = czescPodMyszka(e);
  if (i !== zaznaczonaCzesc) {
    zaznaczonaCzesc = i;
    rysujPodglad();
  }
});
$('podglad').addEventListener('mouseleave', () => {
  zaznaczonaCzesc = null;
  rysujPodglad();
});
$('podglad').addEventListener('click', (e) => {
  const i = czescPodMyszka(e);
  if (i === null) return;
  Dzwiek.klik();
  zaznaczonaCzesc = null;
  zmienProjekt(zapis.projekt.filter((_, j) => j !== i));
});
$('przycisk-cofnij').addEventListener('click', () => {
  if (historia.length === 0) return;
  zapis.projekt = historia.pop();
  zapisz();
  odswiezWarsztat();
});
$('przycisk-wyczysc').addEventListener('click', () => zmienProjekt([]));
$('przycisk-start').addEventListener('click', () => startLotu());
$('przycisk-dzwiek').addEventListener('click', () => przelaczDzwiek());

function przelaczDzwiek() {
  Dzwiek.przygotuj();
  Dzwiek.ustawWyciszenie(!Dzwiek.wyciszone);
  zapis.wyciszone = Dzwiek.wyciszone;
  zapisz();
  $('przycisk-dzwiek').textContent = Dzwiek.wyciszone ? '🔇' : '🔊';
  document.querySelector('#sterowanie [data-akcja="dzwiek"]').textContent = Dzwiek.wyciszone ? '🔇' : '🔊';
}


// =====================================================
//   LOT
// =====================================================
let lot = null;
let ap = null;                          // autopilot
let zoomGracza = 1;
let przyspieszenieGracza = null;        // numer w PRZYSPIESZENIA_CZASU wybrany przyciskiem ⏩ (null = tylko autopilot)
let tor = { punkty: [], najblizej: { odleglosc: Infinity } };
let torZa = 0;
let czastki = [];                       // dym i wybuchy
let szczatki = [];                      // odrzucone kawałki rakiety
let napisy = [];                        // komunikaty na środku ekranu
let zdobyteWLocie = [];
let koniecZa = null;                    // ile sekund do okienka końca lotu
let czasGry = 0;
const klawisze = new Set();
const kamera = { x: 0, y: SWIAT.promien, kat: 0, s: 6, W: 0, H: 0, cy: 0 };

function startLotu() {
  Dzwiek.przygotuj();
  const { dv } = policzStopnie(zapis.projekt, WYPOSAZENIE);
  lot = nowyLot(zapis.projekt, WYPOSAZENIE);
  ap = nowyAutopilot(lot, dv);
  przyspieszenieGracza = null;
  zoomGracza = 1;
  czastki = [];
  szczatki = [];
  napisy = [];
  zdobyteWLocie = [];
  koniecZa = null;
  tor = { punkty: [], najblizej: { odleglosc: Infinity } };
  ekran = 'lot';
  $('warsztat').classList.add('ukryty');
  $('pauza').classList.add('ukryty');
  $('koniec').classList.add('ukryty');
  $('sterowanie').classList.remove('ukryty');
  odswiezPrzyciski();
}

function napis(tekst, sekundy = 2.5, kolor = '#ffffff') {
  napisy = napisy.filter((n) => n.tekst !== tekst);
  napisy.push({ tekst, czas: sekundy, kolor });
  if (napisy.length > 3) napisy.shift();
}

function listaCzesciLotu() {
  return [...lot.stopnie].reverse().flatMap((s) => s.czesci);
}

function odpal() {
  if (!lot || lot.stan !== 'start') return;
  nastepnyKrok(lot);
  napis('3… 2… 1… START! 🚀', 2, '#ffe81f');
  odswiezPrzyciski();
}

function dodajSzczatki(w) {
  szczatki.push({ czesci: w.stopien.czesci, x: w.x, y: w.y, vx: w.vx, vy: w.vy, kat: w.kat, obrot: (Math.random() - 0.5) * 0.6, wiek: 0 });
  Dzwiek.rozdzielenie();
}

// Ręczne sterowanie (klawiatura) wyłącza autopilota
function przejmijSterowanie() {
  if (!lot || lot.stan !== 'lot' || ap.etap === 'reczny') return;
  ap.etap = 'reczny';
  lot.celKat = null;
  napis('🕹️ Sterujesz sam! (Q – autopilot)', 2.5);
  odswiezPrzyciski();
}

function wlaczAutopilota() {
  if (!lot || lot.stan !== 'lot' || ap.etap !== 'reczny') return;
  wznowAutopilota(lot, ap);
  przyspieszenieGracza = null;
  napis('🤖 Autopilot prowadzi!', 2);
  odswiezPrzyciski();
}

let pokazPlanety = false;     // czy na orbicie widać przyciski z planetami

function wybierz(cel) {
  if (!lot || ap.etap !== 'na-orbicie') return;
  Dzwiek.klik();
  if (cel === 'planety' || cel === 'wstecz') {
    pokazPlanety = cel === 'planety';
    odswiezPrzyciski();
    return;
  }
  const mozna = coMozna(lot);
  if ((cel === 'ksiezyc' && !mozna.ksiezyc) || (PLANETY[cel] && !mozna.planety[cel])) {
    napis('⛽ Za mało paliwa! Zbuduj większą rakietę.', 3, '#ffd23f');
    return;
  }
  wybierzCel(lot, ap, cel);
  pokazPlanety = false;
  if (cel === 'ksiezyc') napis('Lecimy na Księżyc! 🌙', 2.5, '#ffe81f');
  else if (cel === 'dom') napis('Wracamy do domu! 🏠', 2.5, '#ffe81f');
  else napis(`Lecimy ${PLANETY[cel].doCelu}! ${PLANETY[cel].ikona}`, 2.5, '#ffe81f');
  odswiezPrzyciski();
}

// Przyciski z planetami (robimy je raz, z listy planet)
for (const id of KOLEJNOSC_PLANET) {
  if (id === 'ziemia') continue;
  const p = PLANETY[id];
  const b = el('button');
  b.type = 'button';
  b.dataset.cel = id;
  b.append(el('span', '', p.ikona), p.nazwa);
  b.addEventListener('click', () => wybierz(id));
  $('lista-planet').append(b);
}

// Przycisk ⏩: każde kliknięcie – szybciej, a po najszybszym znowu normalnie
function przelaczCzas() {
  if (!lot || lot.stan !== 'lot') return;
  const najwiecej = najwiekszePrzyspieszenie(lot);
  if (najwiecej === 0) {
    napis('🐢 Teraz trzeba powoli!', 2);
    return;
  }
  const teraz = PRZYSPIESZENIA_CZASU.indexOf(lot.przyspieszenieTeraz || 1);
  przyspieszenieGracza = teraz >= najwiecej ? 0 : teraz + 1;
  Dzwiek.klik();
  const autopilotChce = ap.etap === 'reczny' ? przyspieszenieSpadochronu(lot) : ap.przyspieszenie;
  const ile = PRZYSPIESZENIA_CZASU[Math.min(najwiecej, Math.max(przyspieszenieGracza, autopilotChce))];
  napis(ile === 1 ? '▶️ Normalnie' : `⏩ ${liczba(ile)} razy szybciej!`, 1.5, '#4cc9f0');
}

// Na przycisku widać, ile razy szybciej leci teraz czas
let pokazanePrzyspieszenie = null;
function pokazPrzyspieszenie(mnoznik) {
  if (mnoznik === pokazanePrzyspieszenie) return;
  pokazanePrzyspieszenie = mnoznik;
  const b = document.querySelector('#sterowanie [data-akcja="czas"]');
  b.textContent = mnoznik === 1 ? '⏩' : `⏩ ×${liczba(mnoznik)}`;
  b.classList.toggle('wlaczony', mnoznik > 1);
}

function pauza() {
  if (ekran !== 'lot') return;
  ekran = 'pauza';
  Dzwiek.silnik(0);
  $('pauza').classList.remove('ukryty');
}

function wznow() {
  ekran = 'lot';
  $('pauza').classList.add('ukryty');
}

function odswiezPrzyciski() {
  if (!lot) return;
  document.querySelector('#sterowanie [data-akcja="start"]').classList.toggle('ukryty', lot.stan !== 'start');
  document.querySelector('#sterowanie [data-akcja="czas"]').classList.toggle('ukryty', lot.stan !== 'lot');
  const wybor = $('wybor-celu');
  const naOrbicie = ap.etap === 'na-orbicie' && lot.stan === 'lot';
  if (!naOrbicie) pokazPlanety = false;
  wybor.classList.toggle('ukryty', !naOrbicie || pokazPlanety);
  $('wybor-planety').classList.toggle('ukryty', !naOrbicie || !pokazPlanety);
  if (naOrbicie) {
    const mozna = coMozna(lot);
    wybor.querySelector('[data-cel="ksiezyc"]').classList.toggle('brak-paliwa', !mozna.ksiezyc);
    wybor.querySelector('[data-cel="planety"]').classList.toggle('brak-paliwa', !Object.values(mozna.planety).some(Boolean));
    for (const b of $('lista-planet').children) b.classList.toggle('brak-paliwa', !mozna.planety[b.dataset.cel]);
  }
  document.querySelector('#sterowanie [data-akcja="autopilot"]').classList.toggle('ukryty', ap.etap !== 'reczny' || lot.stan !== 'lot');
  document.querySelector('#sterowanie [data-akcja="dzwiek"]').textContent = Dzwiek.wyciszone ? '🔇' : '🔊';
}

// ---------- misje ----------
function sprawdzMisje() {
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy, lot.cialo);
  const warunki = {
    start: lot.maxWys >= 500,
    chmury: lot.maxWys >= 4000,
    kosmos: lot.bylWKosmosie,
    powrot: lot.bylWKosmosie && lot.stan === 'ziemia',
    orbita: lot.stan === 'lot' && lot.cialo === 'ziemia' && !o.ucieczka && o.pe >= SWIAT.atmosfera,
    ksiezyc: lot.najblizejKsiezyca <= 200000,
    ladowanie: lot.stan === 'ksiezyc',
    daleko: lot.maxOdleglosc >= 4000000,
  };
  // planety: na skalistych lądujemy, wokół gazowych krążymy
  for (const id of KOLEJNOSC_PLANET) {
    if (id === 'ziemia' || lot.cialo !== id) continue;
    warunki[id] = PLANETY[id].gazowa ? lot.stan === 'lot' && !o.ucieczka && o.pe > 0 : lot.stan === 'planeta';
  }
  for (const m of MISJE) {
    if (zapis.misje[m.id] || !warunki[m.id]) continue;
    zapis.misje[m.id] = true;
    zapis.monety += m.nagroda;
    zdobyteWLocie.push(m);
    napis(`🏅 ${m.nazwa}! +${m.nagroda} 🪙`, 4.5, '#3ddc97');
    Dzwiek.sukces();
    zapisz();
  }
}

// ---------- zdarzenia z fizyki i autopilota ----------
function obsluzZdarzenia() {
  for (const w of ap.odrzucone) dodajSzczatki(w);
  ap.odrzucone.length = 0;
  const cel = PLANETY[ap.cel];
  for (const z of ap.zdarzenia) {
    if (z === 'orbita') napis('Jesteśmy na orbicie! 🛰️ Dokąd lecimy?', 4, '#ffe81f');
    else if (z === 'za-malo-paliwa') napis(lot.cialo === 'ziemia' ? '⛽ Paliwo się skończyło – wracamy na Ziemię' : '⛽ Paliwo się skończyło!', 3.5, '#ffd23f');
    else if (z === 'minelismy') {
      napis(cel ? `Minęliśmy ${cel.dopelniacz} 😮` : 'Minęliśmy Księżyc 😮', 3, '#ffd23f');
      if (ap.etap === 'odlot') koniecZa = 3;
    } else if (z === 'odlot-planeta' && cel) napis(`🔥 Lecimy ${cel.doCelu}!`, 3, '#ffe81f');
    else if (z === 'orbita-planety' && cel) {
      Dzwiek.sukces();
      napis(`Krążymy wokół ${cel.dopelniacz}! ${cel.ikona}`, 4, '#3ddc97');
      koniecZa = 4;
    }
  }
  ap.zdarzenia.length = 0;
  for (const z of lot.zdarzenia) {
    if (z === 'spadochron') {
      Dzwiek.spadochron();
      napis('🪂 Spadochron!', 2);
    } else if (z === 'ladowanie') {
      Dzwiek.ladowanie();
      napis('Wylądowaliśmy! 🎉', 3, '#3ddc97');
      koniecZa = 2.2;
    } else if (z === 'ladowanie-ksiezyc') {
      Dzwiek.ladowanie();
      napis('Jesteśmy na Księżycu! 🌙', 3, '#3ddc97');
      koniecZa = 2.5;
    } else if (z === 'ladowanie-planeta') {
      Dzwiek.ladowanie();
      napis(`Jesteśmy na ${PLANETY[lot.cialo].miejscownik}! ${PLANETY[lot.cialo].ikona}`, 3, '#3ddc97');
      koniecZa = 2.5;
    } else if (z === 'rozbicie') {
      Dzwiek.wybuch();
      wybuch(lot.x, lot.y);
      koniecZa = 2.2;
    } else if (z.startsWith('wylot:') || z.startsWith('przylot:')) {
      // inna strefa wpływu = inne współrzędne: stare kawałki i dym znikają
      szczatki = [];
      czastki = [];
      tor = { punkty: [], najblizej: { odleglosc: Infinity } };
      torZa = 0;
      if (z === 'wylot:ziemia') napis('Pa, pa, Ziemio! 👋 Lecimy między planety', 3.5, '#ffe81f');
      else if (z.startsWith('przylot:') && PLANETY[lot.cialo] && lot.cialo !== 'ziemia') napis(`Jesteśmy przy ${PLANETY[lot.cialo].miejscownik}! ${PLANETY[lot.cialo].ikona}`, 3.5, '#ffe81f');
    }
  }
  lot.zdarzenia.length = 0;
  odswiezPrzyciski();
}

function wybuch(x, y) {
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 5 + Math.random() * 45;
    czastki.push({
      x, y, vx: Math.sin(a) * v, vy: Math.cos(a) * v,
      zycie: 1 + Math.random() * 1.5, max: 2.5, r: 1 + Math.random() * 3,
      kolor: ['#ffe81f', '#ff8c42', '#ff5a5f', '#8d94a3'][i % 4], ogien: true,
    });
  }
}

// ---------- jedna klatka lotu ----------
function aktualizujLot(dt) {
  const reczny = ap.etap === 'reczny';
  if (reczny) {
    const wiecej = klawisze.has('ArrowUp') || klawisze.has('KeyW');
    const mniej = klawisze.has('ArrowDown') || klawisze.has('KeyS');
    if (wiecej) lot.gaz = Math.min(1, lot.gaz + dt * 0.8);
    if (mniej) lot.gaz = Math.max(0, lot.gaz - dt * 0.8);
  }
  const lewo = klawisze.has('ArrowLeft') || klawisze.has('KeyA');
  const prawo = klawisze.has('ArrowRight') || klawisze.has('KeyD');

  // ile przyspieszyć czas: autopilot sam przyspiesza, a przycisk ⏩ może dodać jeszcze więcej
  const chce = Math.max(przyspieszenieGracza || 0, reczny ? przyspieszenieSpadochronu(lot) : ap.przyspieszenie);
  const poziom = Math.min(chce, najwiekszePrzyspieszenie(lot));
  if (reczny && przyspieszenieGracza > poziom) przyspieszenieGracza = poziom;
  const mnoznik = PRZYSPIESZENIA_CZASU[poziom];
  const obrot = reczny ? ((prawo ? 1 : 0) - (lewo ? 1 : 0)) / mnoznik : 0;

  let zostalo = dt * mnoznik;
  let ile = 0;
  let bylCiag = lot.ciagTeraz > 0;
  while (zostalo > 1e-9 && lot.stan === 'lot' && ile < 20000) {
    prowadz(lot, ap);
    const h = Math.min(zostalo, maksymalnyKrok(lot));
    krok(lot, h, obrot);
    zostalo -= h;
    ile++;
    // silnik właśnie ruszył albo coś się stało – reszta klatki w normalnym tempie
    if (mnoznik > 1 && ((lot.ciagTeraz > 0 && !bylCiag) || lot.zdarzenia.length || ap.zdarzenia.length)) break;
    bylCiag = lot.ciagTeraz > 0;
  }
  obsluzZdarzenia();
  sprawdzMisje();
  // silnik nie podnosi rakiety – nie czekamy w nieskończoność
  if (lot.stan === 'lot' && lot.t > 6 && lot.maxWys < 2 && koniecZa === null) {
    lot.zaCiezka = true;
    napis('😟 Za ciężka! Silnik jej nie podniesie.', 3, '#ffd23f');
    koniecZa = 2.5;
  }
  lot.przyspieszenieTeraz = mnoznik;
  pokazPrzyspieszenie(mnoznik);

  // tor lotu na mapie
  torZa -= dt;
  if (torZa <= 0 && lot.stan === 'lot' && lot.startowal) {
    tor = przewidzTor(lot, 900, ap.cel);
    torZa = 0.25;
  }

  // dym z silnika (tylko w powietrzu)
  const wPowietrzu = gestoscPowietrza(lot.wys, lot.cialo) > 0;
  if (lot.ciagTeraz > 0 && wPowietrzu && mnoznik === 1) {
    const ile = Math.ceil(lot.ciagTeraz * 2);
    for (let i = 0; i < ile; i++) {
      czastki.push({
        x: lot.x - Math.sin(lot.kat) * 3 + (Math.random() - 0.5) * 2,
        y: lot.y - Math.cos(lot.kat) * 3 + (Math.random() - 0.5) * 2,
        vx: lot.vx * 0.3 - Math.sin(lot.kat) * 25 + (Math.random() - 0.5) * 12,
        vy: lot.vy * 0.3 - Math.cos(lot.kat) * 25 + (Math.random() - 0.5) * 12,
        zycie: 2 + Math.random() * 2, max: 4, r: 1 + Math.random() * 1.2, kolor: '#e8e8ee', ogien: false,
      });
    }
  }
  for (const c of czastki) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    // dym nie wchodzi pod ziemię – rozpływa się po niej
    const r = Math.hypot(c.x, c.y);
    const Rc = cialo(lot.cialo).promien;
    if (r < Rc) {
      c.x *= Rc / r;
      c.y *= Rc / r;
      const vr = (c.vx * c.x + c.vy * c.y) / Rc;
      c.vx -= vr * c.x / Rc * 1.3;
      c.vy -= vr * c.y / Rc * 1.3;
    }
    c.vx *= 1 - 0.8 * dt;
    c.vy *= 1 - 0.8 * dt;
    c.zycie -= dt;
  }
  czastki = czastki.filter((c) => c.zycie > 0);
  if (czastki.length > 600) czastki.splice(0, czastki.length - 600);

  // odrzucone kawałki spadają
  for (const s of szczatki) {
    const g = grawitacja(s.x, s.y, lot.t, lot.cialo);
    const rho = gestoscPowietrza(Math.hypot(s.x, s.y) - cialo(lot.cialo).promien, lot.cialo);
    const v = Math.hypot(s.vx, s.vy);
    const hamowanie = Math.min(0.9, rho * v * 0.003 * dt * mnoznik);
    s.vx = (s.vx + g.ax * dt * mnoznik) * (1 - hamowanie);
    s.vy = (s.vy + g.ay * dt * mnoznik) * (1 - hamowanie);
    s.x += s.vx * dt * mnoznik;
    s.y += s.vy * dt * mnoznik;
    s.kat += s.obrot * dt;
    s.wiek += dt * mnoznik;
    if (Math.hypot(s.x, s.y) < cialo(lot.cialo).promien || mnoznik > 500) s.wiek = 1e9;
  }
  szczatki = szczatki.filter((s) => s.wiek < 120);

  Dzwiek.silnik(mnoznik > 5 ? lot.ciagTeraz * 0.5 : lot.ciagTeraz, !wPowietrzu);

  if (koniecZa !== null) {
    koniecZa -= dt;
    if (koniecZa <= 0) pokazKoniec();
  }
}

function pokazKoniec() {
  if (!lot) return;
  koniecZa = null;
  ekran = 'koniec';
  Dzwiek.silnik(0);
  $('sterowanie').classList.add('ukryty');
  $('pauza').classList.add('ukryty');

  const zaWysokosc = Math.min(MONETY_ZA_KM_NAJWIECEJ, Math.floor(lot.maxWys / 1000));
  zapis.monety += zaWysokosc;
  const nowyRekord = lot.maxWys > zapis.rekord && lot.maxWys > 100;
  zapis.rekord = Math.max(zapis.rekord, lot.maxWys);
  zapisz();

  let obrazek = '🚀', tytul = 'Koniec lotu', opis = '';
  const o = orbita(lot.x, lot.y, lot.vx, lot.vy, lot.cialo);
  const p = PLANETY[lot.cialo];
  if (lot.stan === 'ziemia') {
    obrazek = '🎉';
    tytul = 'Udane lądowanie!';
    opis = 'Astronauta wraca do domu i macha do kamery! 👋';
  } else if (lot.stan === 'ksiezyc') {
    obrazek = '🌙';
    tytul = 'Jesteś na Księżycu!';
    opis = 'Astronauta wychodzi z rakiety i wbija flagę! 🚩';
  } else if (lot.stan === 'planeta') {
    obrazek = p.ikona;
    tytul = `Jesteś na ${p.miejscownik}!`;
    opis = lot.cialo === 'wenus' ? 'Gorąco tu i żółto od chmur! Astronauta wbija flagę 🚩'
      : lot.cialo === 'mars' ? 'Wszędzie czerwony piasek! Astronauta wbija flagę 🚩'
      : 'Astronauta wychodzi z rakiety i wbija flagę! 🚩';
  } else if (lot.zaCiezka) {
    obrazek = '😟';
    tytul = 'Rakieta nie wystartowała';
    opis = 'Była za ciężka. Na dół daj mocniejszy silnik albo zabierz trochę zbiorników.';
  } else if (lot.stan === 'rozbita') {
    obrazek = '😅';
    tytul = lot.powod === 'chmury' ? 'Ups! Wpadłeś w chmury' : 'Ups! Twarde lądowanie';
    opis = 'Nic się nie stało – astronauta ma poduszkę i jest cały! Następnym razem weź więcej paliwa.';
  } else if (lot.stan === 'lot' && p && p.gazowa && !o.ucieczka) {
    obrazek = p.ikona;
    tytul = `Krążysz wokół ${p.dopelniacz}!`;
    opis = p.pierscienie ? 'Z okienka widać wielkie pierścienie! 💫' : 'Z okienka widać wielkie chmury i burze! ⛈️';
  } else if (lot.stan === 'lot' && lot.cialo === 'slonce') {
    obrazek = '🌌';
    tytul = 'Lecisz między planetami';
    opis = 'Kapsuła leci dalej wokół Słońca ☀️';
  } else if (lot.stan === 'lot' && lot.cialo === 'ziemia' && o.ucieczka) {
    obrazek = '🌌';
    tytul = 'Pa, pa, Ziemio!';
    opis = 'Kapsuła leci daleko w kosmos, między gwiazdy!';
  } else if (lot.stan === 'lot' && lot.cialo === 'ziemia' && o.pe >= SWIAT.atmosfera) {
    obrazek = '🛰️';
    tytul = 'Kapsuła krąży wokół Ziemi';
    opis = 'Zostawiasz ją na orbicie jak satelitę.';
  } else {
    opis = 'Lot przerwany.';
  }
  $('koniec-obrazek').textContent = obrazek;
  $('koniec-tytul').textContent = tytul;
  $('koniec-opis').textContent = opis;

  const pole = (ikona, wartosc) => {
    const d = el('div');
    d.append(el('span', '', ikona), el('b', '', wartosc));
    return d;
  };
  $('koniec-dane').replaceChildren(
    pole('⬆️ Najwyżej', odleglosc(lot.maxWys) + (nowyRekord ? ' 🏆' : '')),
    pole('🪙 Monety', `+${zaWysokosc + zdobyteWLocie.reduce((a, m) => a + m.nagroda, 0)}`),
  );
  $('koniec-misje').replaceChildren(...zdobyteWLocie.map((m) => el('div', 'misja-zdobyta', `🏅 ${m.ikona} ${m.nazwa}`)));
  $('koniec').classList.remove('ukryty');
}


// =====================================================
//   RYSOWANIE KLATKI
// =====================================================
// Najbliższe ciało (do kamery i wskaźnika wysokości): { id, x, y, wys }
function najblizszeCialo() {
  const ramka = lot.cialo;
  const kandydaci = [ramka];
  if (ramka === 'ziemia') kandydaci.push('ksiezyc');
  if (ramka === 'slonce') kandydaci.push(...KOLEJNOSC_PLANET);
  let naj = null;
  for (const id of kandydaci) {
    const p = id === ramka ? { x: 0, y: 0 } : pozycjaWRamce(id, ramka, lot.t);
    const R = id === 'ksiezyc' ? SWIAT.ksiezyc.promien : cialo(id).promien;
    const wys = Math.hypot(lot.x - p.x, lot.y - p.y) - R;
    if (!naj || wys < naj.wys) naj = { id, x: p.x, y: p.y, wys };
  }
  return naj;
}

function ustawKamere(W, H) {
  kamera.W = W;
  kamera.H = H;
  if (!lot || ekran === 'warsztat') {
    kamera.x = 0;
    kamera.y = SWIAT.promien + 12;
    kamera.kat = 0;
    kamera.s = Math.max(4, Math.min(9, H / 45));
    kamera.cy = H * 0.5;
    return;
  }
  const naj = najblizszeCialo();
  // powierzchnia najbliższego ciała jest zawsze ok. 30% ekranu pod rakietą
  kamera.s = Math.max(1e-12, Math.min(80, ((H * 0.3) / (naj.wys + 25)) * zoomGracza));
  if (lot.cialo === 'ziemia') {
    const k = pozycjaKsiezyca(lot.t);
    const nadKsiezycem = Math.hypot(lot.x - k.x, lot.y - k.y) - SWIAT.ksiezyc.promien;
    const katZiemi = Math.atan2(lot.x, lot.y);
    const katKsiezyca = Math.atan2(lot.x - k.x, lot.y - k.y);
    const blisko = Math.min(1, Math.max(0, (400000 - nadKsiezycem) / 250000));
    kamera.kat = katZiemi + normalizujKat(katKsiezyca - katZiemi) * blisko;
  } else {
    // „góra” ekranu to kierunek od najbliższego ciała (zmienia się płynnie)
    const cel = Math.atan2(lot.x - naj.x, lot.y - naj.y);
    kamera.kat = normalizujKat(kamera.kat + normalizujKat(cel - kamera.kat) * 0.08);
  }
  kamera.x = lot.x;
  kamera.y = lot.y;
  kamera.cy = H * 0.58;
}

// Kolor nieba zależy od tego, nad czym lecimy
function niebo() {
  const c = cialo(lot.cialo);
  if (c.niebo && c.atmosfera) {
    const wys = lot.wys;
    return { wys, kolory: c.niebo, grubosc: c.atmosfera, wysGwiazd: wys * (SWIAT.atmosfera / c.atmosfera) };
  }
  return { wys: 1e12, kolory: ['#02030a', '#05061a'], grubosc: 1, wysGwiazd: 1e12 };
}

function rysujScene(W, H) {
  const wLocie = lot && ekran !== 'warsztat';
  const ramka = wLocie ? lot.cialo : 'ziemia';
  const t = wLocie ? lot.t : 0;
  const n = wLocie ? niebo() : { wys: 0, kolory: PLANETY.ziemia.niebo, grubosc: SWIAT.atmosfera, wysGwiazd: 0 };
  rysujNiebo(ctx, W, H, n.wys, n.kolory, n.grubosc);
  rysujGwiazdy(ctx, W, H, n.wysGwiazd, kamera.kat, czasGry);
  const sl = pozycjaWRamce('slonce', ramka, t);
  rysujSlonce(ctx, kamera, sl.x, sl.y);
  const podpisy = [['☀️ Słońce', sl.x, sl.y, SLONCE.promien]];
  for (const id of KOLEJNOSC_PLANET) {
    const p = id === ramka ? { x: 0, y: 0 } : pozycjaWRamce(id, ramka, t);
    if (id === 'ziemia') {
      // Ziemię i Księżyc rysujemy „z przesuniętej kamery” – jakby Ziemia była w środku świata
      const kamZ = { ...kamera, x: kamera.x - p.x, y: kamera.y - p.y };
      rysujKsiezyc(ctx, kamZ, t);
      rysujZiemie(ctx, kamZ);
      if (ramka === 'ziemia') {
        if (n.wys < 25000) rysujChmury(ctx, kamZ);
        rysujWyrzutnie(ctx, kamZ);
      }
      const k = pozycjaKsiezyca(t);
      podpisy.push(['🌙 Księżyc', p.x + k.x, p.y + k.y, SWIAT.ksiezyc.promien]);
    } else {
      rysujPlanete(ctx, kamera, id, p.x, p.y);
    }
    podpisy.push([`${PLANETY[id].ikona} ${PLANETY[id].nazwa}`, p.x, p.y, PLANETY[id].promien]);
  }
  if (wLocie && lot.wys > 100000) for (const [tekst, x, y, R] of podpisy) podpiszCialo(ctx, kamera, tekst, x, y, R);
}

function rysujCzastki(skalaRakiety) {
  for (const c of czastki) {
    const [sx, sy] = naEkran(kamera, c.x, c.y);
    if (sx < -50 || sx > kamera.W + 50 || sy < -50 || sy > kamera.H + 50) continue;
    const zycie = c.zycie / c.max;
    ctx.globalAlpha = Math.max(0, Math.min(1, zycie * (c.ogien ? 1.5 : 0.7)));
    ctx.fillStyle = c.kolor;
    const r = Math.max(1.5, c.r * Math.min(skalaRakiety, 8) * (c.ogien ? 1 : 0.6 + (1 - zycie) * 1.6));
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// odrzucony kawałek – same części, bez kapsuły
function rysujKawalek(czesci, s) {
  let y = 0;
  for (let i = czesci.length - 1; i >= 0; i--) {
    const id = czesci[i];
    const c = CZESCI[id];
    const w = srednicaCzesci(czesci, i) * s;
    const h = c.wysokosc * s;
    ctx.save();
    ctx.translate(0, y);
    if (c.rodzaj === 'zbiornik') rysujZbiornik(ctx, id, w, h);
    else if (c.rodzaj === 'silnik') rysujSilnik(ctx, id, w, h);
    else if (id === 'statecznik') rysujStatecznik(ctx, w, h);
    else rysujRozdzielacz(ctx, w, h);
    ctx.restore();
    y -= h;
  }
}

function rysujLot(W, H) {
  const sr = Math.max(kamera.s, 6);           // rakietę zawsze widać, nawet z daleka
  rysujCzastki(sr);
  for (const s of szczatki) {
    ctx.save();
    ustawLokalnie(ctx, kamera, s.x, s.y, s.kat);
    rysujKawalek(s.czesci, sr);
    ctx.restore();
  }
  if (lot.stan !== 'rozbita') {
    ctx.save();
    ustawLokalnie(ctx, kamera, lot.x, lot.y, lot.kat);
    rysujRakiete(ctx, listaCzesciLotu(), lot.dodatki, sr, {
      plomien: lot.ciagTeraz,
      proznia: gestoscPowietrza(lot.wys, lot.cialo) < 0.3,
      czas: czasGry,
      spadochron: lot.spadochron,
    });
    ctx.restore();
  }
  rysujWskazniki(W, H);
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(5, 8, 25, 0.72)';
  ctx.strokeStyle = 'rgba(180, 200, 255, 0.3)';
  ctx.lineWidth = 1.5;
  zaokraglonyProstokat(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
}

// Co teraz robi rakieta – duży napis u góry (dla dziecka)
function coSieDzieje() {
  if (lot.stan === 'start') return '👇 Naciśnij START!';
  if (lot.stan !== 'lot') return '';
  const vr = (lot.x * lot.vx + lot.y * lot.vy) / Math.hypot(lot.x, lot.y);
  const p = PLANETY[ap.cel];
  switch (ap.etap) {
    case 'wznoszenie': return '🚀 Lecimy w górę!';
    case 'do-szczytu': return '⬆️ Coraz wyżej…';
    case 'krazenie': return '💨 Rozpędzamy się na orbitę!';
    case 'na-orbicie': return '🛰️ Orbita! Dokąd lecimy?';
    case 'ksiezyc-czekaj': return '🌙 Czekamy na Księżyc…';
    case 'ksiezyc-odpal': return '🔥 Lecimy na Księżyc!';
    case 'do-ksiezyca': return '🌙 W drodze na Księżyc…';
    case 'hamowanie': return '🔥 Hamujemy!';
    case 'ladowanie': return p ? `👀 Lądujemy na ${p.miejscownik}…` : '👀 Lądujemy na Księżycu…';
    case 'powrot': return '🏠 Wracamy do domu!';
    case 'odlot': return '🌌 Lecimy między planetami';
    case 'reczny': return '🕹️ Sterujesz sam';
    case 'opadanie':
      if (lot.spadochron === 'otwarty') return '🪂 Spadochron!';
      if (lot.cialo !== 'ziemia' && PLANETY[lot.cialo]) return `⬇️ Spadamy ${PLANETY[lot.cialo].doCelu}…`;
      return vr > 0 ? '⬆️ Jeszcze trochę w górę…' : '⬇️ Spadamy na Ziemię…';
    case 'planeta-czekaj': return `⏳ Czekamy, aż ${p.nazwa} będzie blisko…`;
    case 'planeta-celuj': return `🎯 Celujemy w ${p.dopelniacz}…`;
    case 'planeta-odpal': return `🔥 Lecimy ${p.doCelu}!`;
    case 'planeta-wylot': return '👋 Uciekamy od Ziemi…';
    case 'planeta-poprawka': return '🎯 Mała poprawka kursu';
    case 'planeta-lot': return `🚀 W drodze ${p.doCelu}…`;
    case 'planeta-przy': return `${p.ikona} ${p.nazwa} coraz bliżej!`;
    case 'planeta-orbita': return `🔥 Hamujemy przy ${p.miejscownik}!`;
    case 'krazy': return `${p.ikona} Krążymy wokół ${p.dopelniacz}!`;
    default: return '';
  }
}

// Drabinka: jak wysoko jest rakieta (☁️ ✨ 🛰️ 🌙) – im wyżej, tym ciekawiej
function rysujDrabinke(x, y, wys) {
  const h = Math.min(320, kamera.H - y - 140);
  if (h < 140) return;
  const szczeble = [
    { ikona: '🏠', w: 0 },
    { ikona: '☁️', w: 4000 },
    { ikona: '✨', w: SWIAT.atmosfera },
    { ikona: '🛰️', w: AUTOPILOT.wysokoscOrbity },
    { ikona: '🌙', w: SWIAT.ksiezyc.odleglosc - SWIAT.promien },
  ];
  const skala = (m) => Math.log10(1 + Math.max(0, m) / 100) / Math.log10(1 + szczeble[4].w / 100);
  panel(x, y, 64, h + 24);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 12);
  ctx.lineTo(x + 22, y + 12 + h);
  ctx.stroke();
  ctx.font = '20px "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const s of szczeble) {
    const yy = y + 12 + h - skala(s.w) * h;
    ctx.globalAlpha = wys >= s.w ? 1 : 0.45;
    ctx.fillText(s.ikona, x + 46, yy);
  }
  ctx.globalAlpha = 1;
  // rakietka
  const yr = y + 12 + h - Math.min(1, skala(wys)) * h;
  ctx.fillStyle = '#ffe81f';
  ctx.beginPath();
  ctx.arc(x + 22, yr, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '14px "Segoe UI Emoji", sans-serif';
  ctx.fillText('🚀', x + 22, yr);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// Pasek podróży na planetę: 🌍 na dole, planeta na górze, rakietka pośrodku
function rysujPodroz(x, y, p) {
  const h = Math.min(320, kamera.H - y - 140);
  if (h < 140) return;
  let ile = 0;
  if (lot.cialo === p.id || lot.stan !== 'lot') ile = 1;
  else if (lot.cialo === 'slonce') {
    const koniec = ap.tPrzylotu || ap.tOdlotu + ap.czasLotu;
    ile = Math.min(0.97, Math.max(0.05, (lot.t - ap.tOdlotu) / Math.max(1, koniec - ap.tOdlotu)));
  }
  panel(x, y, 64, h + 24);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 26);
  ctx.lineTo(x + 32, y + h - 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '26px "Segoe UI Emoji", sans-serif';
  ctx.fillText(p.ikona, x + 32, y + 16);
  ctx.fillText('🌍', x + 32, y + h + 8);
  const yr = y + h - 2 - ile * (h - 28);
  ctx.fillStyle = '#ffe81f';
  ctx.beginPath();
  ctx.arc(x + 32, yr, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '16px "Segoe UI Emoji", sans-serif';
  ctx.fillText('🚀', x + 32, yr);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function rysujWskazniki(W, H) {
  // ---------- wysokość i paliwo ----------
  const x = 12, y = 12, w = Math.min(230, W * 0.4);
  panel(x, y, w, 92);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.min(30, w / 7)}px "Segoe UI", sans-serif`;
  // wysokość nad najbliższym ciałem (a w drodze między planetami – dokąd lecimy)
  const naj = najblizszeCialo();
  const celPlaneta = PLANETY[ap.cel];
  let wysokoscTeraz;
  if (lot.cialo === 'slonce' && celPlaneta) wysokoscTeraz = `➡️ ${celPlaneta.ikona} ${celPlaneta.nazwa}`;
  else if (naj.id === 'ziemia') wysokoscTeraz = `⬆️ ${odleglosc(naj.wys)}`;
  else wysokoscTeraz = `${naj.id === 'ksiezyc' ? '🌙' : cialo(naj.id).ikona} ${odleglosc(naj.wys)}`;
  ctx.fillText(wysokoscTeraz, x + 12, y + 38);
  // paliwo w całej rakiecie
  let paliwo = 0, paliwoMax = 0;
  for (const s of lot.stopnie) if (s.silniki.length) { paliwo += s.paliwo; paliwoMax += s.paliwoMax; }
  const ile = paliwoMax > 0 ? paliwo / paliwoMax : 0;
  ctx.font = '22px "Segoe UI Emoji", sans-serif';
  ctx.fillText('⛽', x + 10, y + 76);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  zaokraglonyProstokat(ctx, x + 44, y + 60, w - 58, 18, 9);
  ctx.fill();
  if (ile > 0) {
    ctx.fillStyle = ile > 0.25 ? '#ffd23f' : '#ff5a5f';
    zaokraglonyProstokat(ctx, x + 44, y + 60, Math.max(18, (w - 58) * ile), 18, 9);
    ctx.fill();
  }

  if (celPlaneta && ap.tOdlotu !== undefined) rysujPodroz(x, y + 104, celPlaneta);
  else if (lot.cialo === 'ziemia') rysujDrabinke(x, y + 104, Math.max(lot.wys, lot.stan === 'ksiezyc' ? 1e9 : 0));

  // ---------- mapa (w drodze między planetami – większa) ----------
  const pm = Math.min(lot.cialo === 'slonce' ? 150 : 90, W * (lot.cialo === 'slonce' ? 0.2 : 0.15), H * (lot.cialo === 'slonce' ? 0.25 : 0.16));
  rysujMape(ctx, W - pm - 18, pm + 18, pm, lot, tor, ap.cel);

  // ---------- co się dzieje (duży napis) ----------
  const tekst = coSieDzieje();
  ctx.textAlign = 'center';
  if (tekst) {
    ctx.font = `bold ${Math.min(34, W / 18)}px "Segoe UI", sans-serif`;
    const szer = ctx.measureText(tekst).width + 40;
    const yt = Math.max(60, H * 0.09);
    ctx.fillStyle = 'rgba(5, 8, 25, 0.6)';
    zaokraglonyProstokat(ctx, W / 2 - szer / 2, yt - 34, szer, 50, 25);
    ctx.fill();
    ctx.fillStyle = '#ffe81f';
    ctx.fillText(tekst, W / 2, yt + 2);
  }

  // ---------- komunikaty ----------
  let yn = Math.max(130, H * 0.2);
  for (const n of napisy) {
    ctx.globalAlpha = Math.min(1, n.czas * 2);
    ctx.font = `bold ${Math.min(26, W / 24)}px "Segoe UI", sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.strokeText(n.tekst, W / 2, yn);
    ctx.fillStyle = n.kolor;
    ctx.fillText(n.tekst, W / 2, yn);
    yn += 36;
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function rysuj() {
  const dpr = window.devicePixelRatio || 1;
  const W = window.innerWidth, H = window.innerHeight;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ustawKamere(W, H);
  rysujScene(W, H);
  if (ekran === 'warsztat' || !lot) {
    ctx.save();
    ustawLokalnie(ctx, kamera, 0, SWIAT.promien, 0);
    rysujRakiete(ctx, zapis.projekt, WYPOSAZENIE, kamera.s, {});
    ctx.restore();
  } else {
    rysujLot(W, H);
  }
}

let ostatniCzas = performance.now();
function petla(teraz) {
  const dt = Math.min(0.05, Math.max(0, (teraz - ostatniCzas) / 1000));
  ostatniCzas = teraz;
  czasGry += dt;
  if (ekran === 'lot' && lot) aktualizujLot(dt);
  if (ekran === 'lot' || ekran === 'koniec') {
    for (const n of napisy) n.czas -= dt;
    napisy = napisy.filter((n) => n.czas > 0);
  }
  rysuj();
  requestAnimationFrame(petla);
}


// =====================================================
//   KLAWIATURA, MYSZ I PRZYCISKI
// =====================================================
const KLAWISZE_LOTU = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'];

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (ekran === 'lot') {
    if (KLAWISZE_LOTU.includes(e.code) || e.code === 'Space') e.preventDefault();
    if (KLAWISZE_LOTU.includes(e.code)) {
      klawisze.add(e.code);
      if (lot.stan === 'lot') przejmijSterowanie();
    }
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      if (lot.stan === 'start') odpal();
      else if (ap.etap === 'reczny') {
        const w = nastepnyKrok(lot);
        if (w && typeof w === 'object') dodajSzczatki(w);
      }
    } else if (e.code === 'Digit1') wybierz('ksiezyc');
    else if (e.code === 'Digit2') wybierz('dom');
    else if (e.code === 'Digit3') wybierz('planety');
    else if (e.code === 'KeyQ') wlaczAutopilota();
    else if (e.code === 'KeyR' || e.code === 'KeyF') {
      przejmijSterowanie();
      if (ap.etap === 'reczny') lot.trzymaj = lot.trzymaj === (e.code === 'KeyR' ? 'przod' : 'tyl') ? null : (e.code === 'KeyR' ? 'przod' : 'tyl');
    } else if (e.code === 'KeyT') {
      przelaczCzas();
    } else if (e.code === 'KeyZ' || e.code === 'KeyX') {
      przejmijSterowanie();
      if (ap.etap === 'reczny') lot.gaz = e.code === 'KeyZ' ? 1 : 0;
    } else if (e.code === 'KeyP' || e.code === 'Escape') pauza();
    else if (e.code === 'KeyM') przelaczDzwiek();
    else if (e.code === 'Equal' || e.code === 'NumpadAdd') zoomGracza = Math.min(30, zoomGracza * 1.5);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoomGracza = Math.max(0.02, zoomGracza / 1.5);
  } else if (ekran === 'pauza') {
    if (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Space') {
      e.preventDefault();
      wznow();
    }
  } else if (ekran === 'koniec') {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      startLotu();
    } else if (e.code === 'Escape') pokazWarsztat();
  } else if (ekran === 'warsztat') {
    if (e.code === 'KeyM') przelaczDzwiek();
    if (e.code === 'Enter' && !$('przycisk-start').disabled) startLotu();
  }
});
window.addEventListener('keyup', (e) => klawisze.delete(e.code));
window.addEventListener('blur', () => klawisze.clear());

canvas.addEventListener('wheel', (e) => {
  if (ekran !== 'lot') return;
  e.preventDefault();
  zoomGracza = Math.max(0.02, Math.min(30, zoomGracza * Math.exp(-e.deltaY * 0.0015)));
}, { passive: false });

function akcja(nazwa) {
  Dzwiek.przygotuj();
  if (nazwa === 'start') odpal();
  else if (nazwa === 'autopilot') wlaczAutopilota();
  else if (nazwa === 'czas') przelaczCzas();
  else if (nazwa === 'dzwiek') przelaczDzwiek();
  else if (nazwa === 'pauza') pauza();
  else if (nazwa === 'wznow') wznow();
  else if (nazwa === 'jeszcze-raz') startLotu();
  else if (nazwa === 'zakoncz') pokazKoniec();
  else if (nazwa === 'do-warsztatu') pokazWarsztat();
}
for (const b of document.querySelectorAll('[data-akcja]')) {
  b.addEventListener('click', () => akcja(b.dataset.akcja));
}
for (const b of document.querySelectorAll('[data-cel]')) {
  b.addEventListener('click', () => wybierz(b.dataset.cel));
}

window.addEventListener('resize', () => {
  if (ekran === 'warsztat') rysujPodglad();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauza();
});


// ---------- start ----------
pokazWarsztat();
requestAnimationFrame(petla);
