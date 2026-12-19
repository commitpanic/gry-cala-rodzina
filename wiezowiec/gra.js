'use strict';

// =====================================================
//   WIEŻOWIEC – ustaw piętra jedno na drugim
//   Pomysł: Kuba
// =====================================================
//
//  Zasady:
//   - Na linie dźwigu buja się piętro. Stuknij, a dźwig je puści.
//   - Piętro musi spaść na wieżę. Jak trafi za bardzo z boku, spadnie na ziemię.
//   - Im równiej stoi piętro, tym więcej mieszkańców się wprowadza.
//   - Jak cała wieża robi się krzywa, zaczyna się chwiać, a potem się zawala.
//   - Trzy razy „Idealnie!” z rzędu oddaje jedno stracone serce.
//   - Na samym końcu dźwig przywozi dach.
//   - Mieszkańcy całego miasta otwierają następne place budowy.
//
//  Budynki są w pliku etapy.js, a rysowanie w rysowanie.js.


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  zycia: 3,                // ile serc na jedną budowę
  grawitacja: 1700,        // jak szybko spada puszczone piętro
  przyspieszenie: 0.012,   // o ile szybciej buja się dźwig na każdym następnym piętrze
  zaprawa: 0.3,            // jak mocno cement trzyma krzywą wieżę (0 = wcale, 1 = bardzo mocno)
  // Jak daleko od środka można trafić (1 = całe piętro obok). Dalej niż „krzywo” = piętro spada.
  celnosc: { idealnie: 0.085, dobrze: 0.21, ujdzie: 0.35, krzywo: 0.5 },
  // Ilu mieszkańców wprowadza się po każdym trafieniu
  mieszkancyPietra: { idealnie: 6, dobrze: 4, ujdzie: 2, krzywo: 1 },
  mieszkancyDachu: { idealnie: 10, dobrze: 6, ujdzie: 4, krzywo: 2 },
  najwiekszaSeria: 3,      // za „Idealnie!” kilka razy z rzędu: +1, +2, +3 mieszkańców
  seriaNaSerce: 3,         // tyle razy „Idealnie!” z rzędu oddaje jedno stracone serce
  gwiazdki: [0, 0.42, 0.72],  // jaka część wszystkich możliwych mieszkańców daje 1, 2 i 3 gwiazdki
};

const NAPISY = {
  idealnie: { tekst: 'Idealnie!', kolor: '#5dd694' },
  dobrze: { tekst: 'Dobrze!', kolor: '#ffc933' },
  ujdzie: { tekst: 'Może być', kolor: '#ffb27a' },
  krzywo: { tekst: 'Krzywo!', kolor: '#ff8a80' },
};

const PROPORCJE = 0.84;        // wysokość piętra = szerokość × tyle
const ODSTEP = 118;            // jak wysoko nad wieżą wisi piętro
const KLUCZ_ZAPISU = 'wiezowiec-zapis';   // nie zmieniać, bo znikną zapisane budynki!


// =====================================================
//   STAN GRY
// =====================================================
const plotno = document.getElementById('gra');
const ctx = plotno.getContext('2d');
const maloRuchu = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let stan = 'miasto';           // 'miasto' | 'gra' | 'pauza' | 'final' | 'przegrana'
let zapis = wczytajZapis();    // { mieszkancy, budynki: { id: { mieszkancy, gwiazdki, x, m, dach } } }

let nrEtapu = 0;
let etap = ETAPY[0];
let wieza = [];                // piętra od dołu: { typ, x, ziarno, mieszkancy, wprowadzeni, ladowanie }
let element = null;            // to, co wisi na dźwigu albo właśnie spada
let faza = 'podjazd';          // 'podjazd' | 'bujanie' | 'spadanie' | 'chwila'
let fazaT = 0;
let zycia = USTAWIENIA.zycia;
let seria = 0;                 // ile razy z rzędu było „Idealnie!”
let gruz = [];                 // piętra, które spadają na ziemię
let goscie = [];               // mieszkańcy lecący na parasolkach
let efekty = [];               // kurz, iskry, napisy...
let dzwig = { x: 0, wozek: 0, lina: 200, kat: 0, bujanie: 0, dolY: 0 };
let kolysanieWiezy = 0;        // jak mocno teraz kołysze się wieża
let stabilnosc = 1;            // 1 = prościutka, 0 = zaraz się zawali
let wynik = null;              // podsumowanie po skończonej budowie
let podpowiedzStukania = false;

let czas = 0;
let koniecT = 0;               // ile sekund minęło od końca budowy
let trzesienie = 0;
let wyciszone = false;
let wybranyPlac = 0;           // plac budowy wybrany strzałkami
let drzeniePlacu = { nr: -1, t: 0 };

const kamera = { s: 1, ziemia: 0, x: 0 };   // skala, gdzie na ekranie jest ziemia, środek w poziomie
const L = {};                  // rozmiary ekranu
let przyciski = [];            // przyciski na ekranie: { x, y, w, h, akcja }


// =====================================================
//   ROZMIARY EKRANU
// =====================================================
function ogranicz(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dopasujRozmiar() {
  const dpr = window.devicePixelRatio || 1;
  L.W = window.innerWidth;
  L.H = window.innerHeight;
  plotno.width = Math.round(L.W * dpr);
  plotno.height = Math.round(L.H * dpr);
  plotno.style.width = L.W + 'px';
  plotno.style.height = L.H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  L.hudH = 60;                              // górny pasek
  L.s = Math.min(L.H / 760, L.W / 400);     // ile pikseli ma jedna jednostka świata
  L.fs = ogranicz(Math.min(L.W / 26, L.H / 36), 12, 18);   // wielkość napisów
  if (stan !== 'miasto') Object.assign(kamera, celKamery());
}


// =====================================================
//   DŹWIĘK
// =====================================================
let audio = null;
let wzmacniacz = null;

function przygotujDzwiek() {
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio = new AC();
    wzmacniacz = audio.createGain();
    wzmacniacz.gain.value = 0.5;
    const kompresor = audio.createDynamicsCompressor();
    wzmacniacz.connect(kompresor);
    kompresor.connect(audio.destination);
  }
  if (audio.state !== 'running') {
    audio.resume();
    // iPhone włącza dźwięk dopiero wtedy, gdy coś zagra zaraz po dotknięciu – gramy chwilkę ciszy
    const cisza = audio.createBufferSource();
    cisza.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    cisza.connect(audio.destination);
    cisza.start(0);
  }
  return true;
}

// iPhone: dźwięk gra nawet wtedy, gdy telefon jest wyciszony przełącznikiem z boku
try {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
} catch (e) {
  // starszy iPhone – trudno
}
// iPhone pozwala włączyć dźwięk dopiero po puszczeniu palca (samo dotknięcie nie wystarcza)
for (const zdarzenie of ['touchend', 'click']) window.addEventListener(zdarzenie, () => przygotujDzwiek());

function pisk(czestotliwosc, dlugosc = 0.15, typ = 'sine', glosnosc = 0.15, opoznienie = 0) {
  if (wyciszone || !przygotujDzwiek()) return;
  const t = audio.currentTime + opoznienie;
  const osc = audio.createOscillator();
  osc.type = typ;
  osc.frequency.value = czestotliwosc;
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(glosnosc, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dlugosc);
  osc.connect(g);
  g.connect(wzmacniacz);
  osc.start(t);
  osc.stop(t + dlugosc + 0.02);
}

// Głuche „bum” – szum, czyli losowe drgania, przepuszczony przez filtr
function bum(glosnosc, dlugosc, jasnosc) {
  if (wyciszone || !przygotujDzwiek()) return;
  const t = audio.currentTime;
  const bufor = audio.createBuffer(1, Math.floor(audio.sampleRate * dlugosc), audio.sampleRate);
  const dane = bufor.getChannelData(0);
  for (let i = 0; i < dane.length; i++) dane[i] = (Math.random() * 2 - 1) * (1 - i / dane.length) ** 2;
  const zrodlo = audio.createBufferSource();
  zrodlo.buffer = bufor;
  const filtr = audio.createBiquadFilter();
  filtr.type = 'lowpass';
  filtr.frequency.value = jasnosc;
  const g = audio.createGain();
  g.gain.value = glosnosc;
  zrodlo.connect(filtr);
  filtr.connect(g);
  g.connect(wzmacniacz);
  zrodlo.start(t);
}

const GAMA = [523, 587, 659, 784, 880, 1047, 1175, 1319];   // nuty, które zawsze ładnie brzmią razem

function dzwiekLadowania(ocena) {
  bum(0.8, 0.22, 420);
  pisk(95, 0.2, 'triangle', 0.3);
  if (ocena === 'idealnie') {
    const n = Math.min(seria, 5) - 1;
    pisk(GAMA[n], 0.3, 'triangle', 0.16, 0.04);
    pisk(GAMA[n + 2], 0.4, 'triangle', 0.16, 0.12);
  } else if (ocena === 'dobrze') {
    pisk(523, 0.25, 'triangle', 0.12, 0.04);
  }
}

function dzwiekKraksy() {
  bum(1.1, 0.7, 900);
  pisk(70, 0.4, 'sawtooth', 0.12);
}

function dzwiekWygranej() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => pisk(f, 0.35, 'triangle', 0.18, 0.15 + i * 0.13));
}

function dzwiekPrzegranej() {
  [392, 349, 311, 262].forEach((f, i) => pisk(f, 0.35, 'triangle', 0.16, 0.2 + i * 0.22));
}


// =====================================================
//   ZAPIS MIASTA (zapamiętywany w przeglądarce)
// =====================================================
function wczytajZapis() {
  try {
    const z = JSON.parse(localStorage.getItem(KLUCZ_ZAPISU));
    if (z && z.budynki) return z;
  } catch (e) {
    // nie da się odczytać – zaczynamy puste miasto
  }
  return { mieszkancy: 0, budynki: {} };
}

function zapiszMiasto() {
  zapis.mieszkancy = ETAPY.reduce((suma, e) => suma + (zapis.budynki[e.id]?.mieszkancy || 0), 0);
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {
    // nic się nie stało – miasto po prostu nie zostanie zapamiętane
  }
}

function otwarty(nr) {
  return nr < ETAPY.length && zapis.mieszkancy >= ETAPY[nr].potrzeba;
}

// Pierwszy otwarty plac, na którym nic jeszcze nie stoi (a jak wszystko stoi – ostatni otwarty)
function nastepnyPlac() {
  let ostatni = 0;
  for (let i = 0; i < ETAPY.length; i++) {
    if (!otwarty(i)) continue;
    if (!zapis.budynki[ETAPY[i].id]) return i;
    ostatni = i;
  }
  return ostatni;
}

// Ilu mieszkańców da się wprowadzić, gdy wszystko jest „Idealnie!”
function najwiecejMieszkancow(e) {
  let suma = USTAWIENIA.mieszkancyDachu.idealnie + Math.min(e.pietra, USTAWIENIA.najwiekszaSeria);
  for (let i = 0; i < e.pietra; i++) {
    suma += USTAWIENIA.mieszkancyPietra.idealnie + Math.min(i, USTAWIENIA.najwiekszaSeria);
  }
  return suma;
}


// =====================================================
//   WIEŻA
// =====================================================
function wysPietra() {
  return etap.szerokosc * PROPORCJE;
}

function wysElementu(typ) {
  return typ === 'dach' ? wysPietra() * DACHY[etap.dach].wysokosc : wysPietra();
}

// Na jakiej wysokości jest góra wieży (ziemia to 0, w górę liczby są ujemne)
function goraWiezy() {
  return wieza.reduce((y, p) => y - wysElementu(p.typ), 0);
}

// Wiatr: im wyżej piętro, tym mocniej się kołysze
function wychylenie(i) {
  const n = Math.max(1, wieza.length - 1);
  return kolysanieWiezy * (i / n) ** 1.6 * Math.sin(czas * 1.6);
}

function ilePieter() {
  return wieza.filter((p) => p.typ === 'pietro').length;
}

function ileMieszkancow() {
  return wieza.reduce((suma, p) => suma + p.mieszkancy, 0);
}

// Sprawdzamy każde miejsce styku pięter: czy środek ciężkości tego, co jest wyżej,
// leży nad podparciem? Wynik 1 = idealnie na środku, 0 = na samym brzegu, mniej = już poza nim.
function sprawdzStabilnosc() {
  const w = etap.szerokosc;
  let najslabsze = { wartosc: 1, od: 0, strona: 1 };
  for (let k = 1; k < wieza.length; k++) {
    const wyzej = wieza.slice(k);
    const srodek = wyzej.reduce((suma, p) => suma + p.x, 0) / wyzej.length;
    const lewy = Math.max(wieza[k - 1].x, wieza[k].x) - w / 2;
    const prawy = Math.min(wieza[k - 1].x, wieza[k].x) + w / 2;
    const wartosc = Math.min(srodek - lewy, prawy - srodek) / (w / 2);
    if (wartosc < najslabsze.wartosc) {
      najslabsze = { wartosc, od: k, strona: srodek > (lewy + prawy) / 2 ? 1 : -1 };
    }
  }
  return najslabsze;
}


// =====================================================
//   PRZEBIEG BUDOWY
// =====================================================
function nowaBudowa(nr) {
  przygotujDzwiek();
  nrEtapu = nr;
  wybranyPlac = nr;
  etap = ETAPY[nr];
  stan = 'gra';
  zycia = USTAWIENIA.zycia;
  seria = 0;
  gruz = [];
  goscie = [];
  efekty = [];
  wynik = null;
  kolysanieWiezy = 0;
  stabilnosc = 1;
  koniecT = 0;
  trzesienie = 0;
  podpowiedzStukania = nr === 0;
  // parter z drzwiami już stoi – to na nim układamy piętra
  wieza = [{ typ: 'parter', x: 0, ziarno: 1, mieszkancy: 0, wprowadzeni: 0, ladowanie: 1 }];
  dzwig.x = 0;
  dzwig.dolY = goraWiezy() - ODSTEP;
  nowyElement();
  Object.assign(kamera, celKamery());
}

// Dźwig przywozi następne piętro, a kiedy wszystkie już stoją – dach
function nowyElement() {
  const typ = ilePieter() >= etap.pietra ? 'dach' : 'pietro';
  element = { typ, x: 0, y: 0, kat: 0, vy: 0, ziarno: 1 + Math.floor(Math.random() * 9999) };
  faza = 'podjazd';
  fazaT = 0;
  dzwig.bujanie = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2;   // zaczyna od boku
  if (typ === 'dach') {
    napis('Teraz dach!', dzwig.x, goraWiezy() - 30, '#ffffff', true);
    [659, 784, 988].forEach((f, i) => pisk(f, 0.2, 'triangle', 0.12, i * 0.09));
  }
}

function aktualizujDzwig(dt) {
  // dźwig dojeżdża nad szczyt wieży
  const szczyt = wieza[wieza.length - 1];
  const gladko = 1 - Math.exp(-4 * dt);
  dzwig.x += (szczyt.x - dzwig.x) * gladko;
  dzwig.dolY += (goraWiezy() - ODSTEP - dzwig.dolY) * gladko;

  const okres = etap.okres * Math.max(0.7, 1 - ilePieter() * USTAWIENIA.przyspieszenie);
  dzwig.bujanie += (dt * Math.PI * 2) / okres;

  // Połowę ruchu robi wózek, a drugą połowę wychylona lina
  const bok = etap.rozmach * Math.sin(dzwig.bujanie);
  const opuszczone = faza === 'podjazd' ? 1 - (1 - Math.min(1, fazaT / 0.5)) ** 3 : 1;
  const wys = element ? wysElementu(element.typ) : wysPietra();
  const pelnaLina = Math.max(90, dzwig.dolY - wys / 2 - goraDzwigu());
  dzwig.wozek = dzwig.x + bok / 2;
  dzwig.kat = Math.asin(ogranicz(bok / 2 / pelnaLina, -0.9, 0.9)) * opuszczone;
  dzwig.lina = pelnaLina * opuszczone;

  if (element && (faza === 'podjazd' || faza === 'bujanie')) {
    element.x = dzwig.wozek + Math.sin(dzwig.kat) * dzwig.lina;
    element.y = goraDzwigu() + Math.cos(dzwig.kat) * dzwig.lina;
    element.kat = -dzwig.kat;
  }
}

// Na jakiej wysokości świata jest ramię dźwigu (zawsze tuż pod górnym paskiem)
function goraDzwigu() {
  return (L.hudH + 18 - kamera.ziemia) / kamera.s;
}

function pusc() {
  if (stan !== 'gra' || faza !== 'bujanie') return;
  faza = 'spadanie';
  element.vy = 60;
  podpowiedzStukania = false;
  pisk(660, 0.07, 'square', 0.05);
  pisk(440, 0.1, 'square', 0.05, 0.05);
}

function aktualizujGre(dt) {
  fazaT += dt;
  const celKolysania =
    (etap.kolysanie * ilePieter()) / etap.pietra + (1 - stabilnosc) * 9 * Math.min(1, ilePieter() / 3);
  kolysanieWiezy += (celKolysania - kolysanieWiezy) * (1 - Math.exp(-2 * dt));

  aktualizujDzwig(dt);

  if (faza === 'podjazd' && fazaT >= 0.5) {
    faza = 'bujanie';
  } else if (faza === 'spadanie') {
    element.vy += USTAWIENIA.grawitacja * dt;
    element.y += element.vy * dt;
    element.kat *= Math.exp(-12 * dt);
    if (element.y + wysElementu(element.typ) / 2 >= goraWiezy()) wyladuj();
  } else if (faza === 'chwila' && fazaT >= 0.3) {
    nowyElement();
  }
}

function ocenTrafienie(odchylka) {
  const c = USTAWIENIA.celnosc;
  if (odchylka <= c.idealnie) return 'idealnie';
  if (odchylka <= c.dobrze) return 'dobrze';
  if (odchylka <= c.ujdzie) return 'ujdzie';
  if (odchylka <= c.krzywo) return 'krzywo';
  return 'pudlo';
}

function wyladuj() {
  const spod = wieza[wieza.length - 1];
  const gora = goraWiezy();
  const w = etap.szerokosc;
  const roznica = element.x - (spod.x + wychylenie(wieza.length - 1));
  const ocena = ocenTrafienie(Math.abs(roznica) / w);

  if (ocena === 'pudlo') {
    pudlo(roznica);
    return;
  }

  // Trafione! „Idealnie” wyrównuje piętro co do milimetra.
  const pietro = {
    typ: element.typ,
    x: spod.x + (ocena === 'idealnie' ? 0 : roznica),
    ziarno: element.ziarno,
    mieszkancy: 0,
    wprowadzeni: 0,
    ladowanie: 0,
  };
  wieza.push(pietro);
  element = null;

  seria = ocena === 'idealnie' ? seria + 1 : 0;
  const premia = ocena === 'idealnie' ? Math.min(seria - 1, USTAWIENIA.najwiekszaSeria) : 0;
  const tabela = pietro.typ === 'dach' ? USTAWIENIA.mieszkancyDachu : USTAWIENIA.mieszkancyPietra;
  pietro.mieszkancy = tabela[ocena] + premia;

  dzwiekLadowania(ocena);
  kurz(pietro.x, gora, w);
  if (ocena === 'idealnie') {
    efekty.push({ typ: 'ramka', x: pietro.x, y: gora - wysElementu(pietro.typ) / 2, w, h: wysElementu(pietro.typ), t: 0, dlugosc: 0.6 });
  }

  // Czy wieża to wytrzyma?
  const s = sprawdzStabilnosc();
  if (s.wartosc < -USTAWIENIA.zaprawa) {
    zawal(s.od, s.strona);
    return;
  }
  stabilnosc = ogranicz(s.wartosc, 0, 1);

  zaprosMieszkancow(pietro);
  const n = NAPISY[ocena];
  napis(premia > 0 ? `${n.tekst} ×${seria}` : n.tekst, pietro.x, goraWiezy() - 22, n.kolor, true);
  if (seria > 0 && seria % USTAWIENIA.seriaNaSerce === 0 && zycia < USTAWIENIA.zycia) {
    zycia++;
    efekty.push({ typ: 'serce', x: pietro.x, y: goraWiezy() - 60, t: 0, dlugosc: 1.2 });
    [784, 988, 1319].forEach((f, i) => pisk(f, 0.25, 'triangle', 0.14, 0.25 + i * 0.09));
  }
  if (stabilnosc < 0.15 && pietro.typ !== 'dach') {
    napis('Uwaga, chwieje się!', pietro.x, goraWiezy() - 52, '#ff8a80', false, 1.6);
  }

  if (pietro.typ === 'dach') {
    zakonczBudowe();
  } else {
    faza = 'chwila';
    fazaT = 0;
  }
}

function pudlo(roznica) {
  const strona = Math.sign(roznica) || 1;
  const zahaczylo = Math.abs(roznica) < etap.szerokosc;
  gruz.push({
    typ: element.typ, x: element.x, y: element.y, kat: element.kat, ziarno: element.ziarno, wprowadzeni: 0,
    vx: strona * (zahaczylo ? 130 : 20), vy: zahaczylo ? -90 : element.vy, vk: strona * (zahaczylo ? 3.2 : 0.8),
  });
  if (zahaczylo) kurz(element.x - strona * 30, goraWiezy(), 40);
  napis('Ojej, spadło!', dzwig.x, goraWiezy() - 24, '#ff8a80', true);
  element = null;
  seria = 0;
  bum(0.6, 0.2, 700);
  stracSerce();
}

// Wieża się wali: wszystko od piętra nr „od” w górę spada na bok
function zawal(od, strona) {
  let y = 0;
  wieza.forEach((p, i) => {
    const wys = wysElementu(p.typ);
    if (i >= od) {
      gruz.push({
        typ: p.typ, x: p.x + wychylenie(i), y: y - wys / 2, kat: 0, ziarno: p.ziarno, wprowadzeni: 0,
        vx: strona * (70 + 34 * (i - od)), vy: -50 - 12 * (i - od), vk: strona * (0.9 + 0.25 * (i - od)),
      });
      p.zawalone = true;
      // mieszkańcy spokojnie odlatują na parasolkach
      for (let j = 0; j < Math.min(3, p.wprowadzeni); j++) odlot(p.x, y - wys / 2, p.ziarno + j);
    }
    y -= wys;
  });
  wieza = wieza.slice(0, od);
  element = null;
  seria = 0;
  stabilnosc = ogranicz(sprawdzStabilnosc().wartosc, 0, 1);
  trzesienie = 0.5;
  dzwiekKraksy();
  napis('Zawaliło się!', dzwig.x, goraWiezy() - 60, '#ff8a80', true, 1.6);
  stracSerce();
}

function stracSerce() {
  zycia--;
  if (zycia <= 0) {
    stan = 'przegrana';
    koniecT = 0;
    dzwiekPrzegranej();
    return;
  }
  faza = 'chwila';
  fazaT = -0.5;   // chwila przerwy, żeby zobaczyć, co się stało
}

function zakonczBudowe() {
  stan = 'final';
  koniecT = 0;
  const mieszkancy = ileMieszkancow();
  const czesc = mieszkancy / najwiecejMieszkancow(etap);
  const gwiazdki = USTAWIENIA.gwiazdki.filter((prog) => czesc >= prog).length;
  const stary = zapis.budynki[etap.id];
  const bylOtwarty = otwarty(nrEtapu + 1);

  // W mieście zostaje zawsze najlepszy budynek
  const lepszy = !stary || mieszkancy > stary.mieszkancy;
  if (lepszy) {
    const pietra = wieza.slice(0, -1);
    zapis.budynki[etap.id] = {
      mieszkancy,
      gwiazdki,
      x: pietra.map((p) => Math.round(p.x)),
      m: pietra.map((p) => p.mieszkancy),
      dach: Math.round(wieza[wieza.length - 1].x),
    };
    zapiszMiasto();
  }
  const jestNastepny = nrEtapu + 1 < ETAPY.length;
  wynik = {
    mieszkancy,
    gwiazdki,
    rekord: Boolean(stary) && lepszy,
    najlepszy: zapis.budynki[etap.id].mieszkancy,
    nastepnyOtwarty: otwarty(nrEtapu + 1),
    nowyPlac: !bylOtwarty && otwarty(nrEtapu + 1),
    brakuje: jestNastepny ? Math.max(0, ETAPY[nrEtapu + 1].potrzeba - zapis.mieszkancy) : 0,
  };
  dzwiekWygranej();
}


// =====================================================
//   MIESZKAŃCY NA PARASOLKACH
// =====================================================
function zaprosMieszkancow(pietro) {
  const strona = Math.random() < 0.5 ? -1 : 1;
  const zasieg = Math.min(330, L.W / L.s / 2 + 20);
  for (let i = 0; i < pietro.mieszkancy; i++) {
    const bok = i % 2 === 0 ? strona : -strona;
    goscie.push({
      pietro,
      nr: i,
      ziarno: pietro.ziarno + i,
      x: 0,
      y: 0,
      odX: pietro.x + bok * (zasieg * (0.75 + Math.random() * 0.25)),
      odY: goraWiezy() - 60 - Math.random() * 160,
      t: -0.15 - i * 0.11,
      dlugosc: 1.1 + Math.random() * 0.3,
      odlatuje: false,
    });
  }
}

function odlot(x, y, ziarno) {
  goscie.push({
    pietro: null, nr: 0, ziarno, x, y, t: 0, odlatuje: true,
    vx: (Math.random() - 0.5) * 220, vy: -70 - Math.random() * 60,
  });
}

// Dokąd leci mieszkaniec: do swojego okna, a na dachu – na imprezę
function celGoscia(g) {
  const i = wieza.indexOf(g.pietro);
  let dol = 0;
  for (let k = 0; k < i; k++) dol -= wysElementu(wieza[k].typ);
  const wys = wysElementu(g.pietro.typ);
  const x = g.pietro.x + wychylenie(i);
  if (g.pietro.typ === 'dach') return { x: x + ((g.nr % 5) - 2) * etap.szerokosc * 0.17, y: dol - wys * 0.55 };
  const okno = miejsceOkna(kolejneOkno(g.pietro.ziarno, g.nr), etap.szerokosc, wys);
  return { x: x + okno.x, y: dol - wys / 2 + okno.y };
}

function aktualizujGosci(dt) {
  for (const g of goscie) {
    g.t += dt;
    if (!g.odlatuje && g.pietro.zawalone) {
      g.odlatuje = true;
      g.vx = (Math.random() - 0.5) * 220;
      g.vy = -80;
      if (g.t < 0) g.koniec = true;   // jeszcze nie wyleciał z domu
      g.t = 0;
    }
    if (g.odlatuje) {
      g.x += (g.vx + Math.sin(g.t * 3) * 30) * dt;
      g.y += g.vy * dt;
      if (g.t > 3) g.koniec = true;
      continue;
    }
    if (g.t < 0) continue;
    const f = Math.min(1, g.t / g.dlugosc);
    const cel = celGoscia(g);
    const lagodnie = f * f * (3 - 2 * f);
    g.x = g.odX + (cel.x - g.odX) * lagodnie;
    g.y = g.odY + (cel.y - g.odY) * f ** 1.5 + Math.sin(g.t * 5 + g.nr) * 8 * (1 - f);
    if (f >= 1) {
      g.pietro.wprowadzeni++;
      g.koniec = true;
      pisk(GAMA[g.nr % GAMA.length] * 1.5, 0.09, 'sine', 0.06);
      efekty.push({ typ: 'napis', tekst: '+1', x: cel.x, y: cel.y - 14, kolor: '#ffffff', rozmiar: 13, t: 0, dlugosc: 0.6 });
    }
  }
  goscie = goscie.filter((g) => !g.koniec);
}


// =====================================================
//   EFEKTY: kurz, iskry, napisy, fajerwerki
// =====================================================
function napis(tekst, x, y, kolor, duzy, dlugosc = 1.1) {
  efekty.push({ typ: 'napis', tekst, x, y, kolor, rozmiar: duzy ? 26 : 17, t: 0, dlugosc });
}

function kurz(x, y, szer) {
  for (let i = 0; i < 10; i++) {
    const strona = i % 2 === 0 ? 1 : -1;
    efekty.push({
      typ: 'kurz', x: x + strona * szer * (0.3 + Math.random() * 0.2), y,
      vx: strona * (30 + Math.random() * 90), vy: -10 - Math.random() * 40,
      r: 4 + Math.random() * 7, t: 0, dlugosc: 0.5 + Math.random() * 0.3,
    });
  }
}

function fajerwerk() {
  const gora = goraWiezy();
  const zasieg = L.W / kamera.s / 2;
  const x = kamera.x + (Math.random() - 0.5) * zasieg * 1.5;
  const y = gora * (0.45 + Math.random() * 0.6);
  const kolor = ['#ffc933', '#5cc0f5', '#ff8fbf', '#5dd694', '#ffffff'][Math.floor(Math.random() * 5)];
  const moc = 130 / kamera.s;
  for (let i = 0; i < 26; i++) {
    const kat = (i / 26) * Math.PI * 2;
    const v = moc * (0.65 + Math.random() * 0.35);
    efekty.push({ typ: 'iskra', x, y, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, g: moc * 0.7, kolor, r: 3 / kamera.s, t: 0, dlugosc: 1.1 });
  }
  pisk(200 + Math.random() * 200, 0.25, 'triangle', 0.05);
}

function aktualizujEfekty(dt) {
  for (const e of efekty) {
    e.t += dt;
    if (e.vx !== undefined) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += (e.g || 0) * dt;
    }
  }
  efekty = efekty.filter((e) => e.t < e.dlugosc);
  for (const p of wieza) p.ladowanie = Math.min(1, p.ladowanie + dt * 4);
  trzesienie = Math.max(0, trzesienie - dt);
  drzeniePlacu.t = Math.max(0, drzeniePlacu.t - dt);

  for (const b of gruz) {
    b.vy += USTAWIENIA.grawitacja * 0.7 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.kat += b.vk * dt;
    if (b.y > -wysPietra() * 0.4) {
      // uderzenie w ziemię: kurz i kawałki cegieł
      b.koniec = true;
      kurz(b.x, 0, etap.szerokosc);
      for (let i = 0; i < 12; i++) {
        efekty.push({
          typ: 'cegla', x: b.x + (Math.random() - 0.5) * 80, y: -10 - Math.random() * 40,
          vx: (Math.random() - 0.5) * 320, vy: -120 - Math.random() * 260, g: 1100,
          kolor: i % 3 === 0 ? etap.akcent : etap.sciana, r: 5 + Math.random() * 5, t: 0, dlugosc: 0.8,
        });
      }
      bum(0.6, 0.35, 500);
      trzesienie = Math.max(trzesienie, 0.2);
    }
  }
  gruz = gruz.filter((b) => !b.koniec);
}


// =====================================================
//   KAMERA
// =====================================================
function celKamery() {
  if (stan === 'final') {
    // Na koniec oddalamy widok, żeby było widać cały budynek
    const dol = L.H - wysokoscPanelu - 34;
    const skala = Math.min(L.s, (dol - L.hudH - 24) / -goraWiezy());
    return { s: skala, ziemia: dol, x: wieza[0].x };
  }
  const s = L.s;
  // Dopóki wieża jest niska, widać ziemię. Potem kamera jedzie w górę za budową.
  const ziemia = L.H * 0.87;
  const miejsceNaDzwig = L.hudH + (18 + 100 + wysElementu(element ? element.typ : 'pietro') + ODSTEP) * s;
  return { s, ziemia: Math.max(ziemia, miejsceNaDzwig - goraWiezy() * s), x: wieza[wieza.length - 1].x * 0.8 };
}

function aktualizujKamere(dt) {
  const cel = celKamery();
  const gladko = 1 - Math.exp(-(stan === 'final' ? 2.2 : 4) * dt);
  kamera.s += (cel.s - kamera.s) * gladko;
  kamera.ziemia += (cel.ziemia - kamera.ziemia) * gladko;
  kamera.x += (cel.x - kamera.x) * gladko;
}


// =====================================================
//   STEROWANIE
// =====================================================
function idzDoMenu() {
  window.location.href = '../index.html';
}

function idzDoMiasta() {
  stan = 'miasto';
  wybranyPlac = nastepnyPlac();
}

function wybierzPlac(nr) {
  wybranyPlac = nr;
  if (otwarty(nr)) {
    nowaBudowa(nr);
  } else {
    przygotujDzwiek();
    drzeniePlacu = { nr, t: 0.4 };
    pisk(180, 0.2, 'square', 0.06);
  }
}

function przelaczPauze() {
  if (stan === 'gra') stan = 'pauza';
  else if (stan === 'pauza') stan = 'gra';
}

// Panel po budowie pokazuje się chwilę później, żeby nie kliknąć go przez przypadek
function panelGotowy() {
  return koniecT > (stan === 'final' ? 2.4 : 1.2);
}

function akcjaGlowna() {
  if (stan === 'miasto') wybierzPlac(wybranyPlac);
  else if (stan === 'gra') pusc();
  else if (stan === 'pauza') stan = 'gra';
  else if (panelGotowy()) {
    if (stan === 'final' && wynik.nastepnyOtwarty) nowaBudowa(nrEtapu + 1);
    else nowaBudowa(nrEtapu);
  }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter' || (stan === 'gra' && e.code === 'ArrowDown')) {
    e.preventDefault();
    if (!e.repeat) akcjaGlowna();
    return;
  }
  if (e.repeat) return;
  if (e.code === 'KeyM') {
    wyciszone = !wyciszone;
  } else if (e.code === 'KeyP' || e.code === 'Escape') {
    przelaczPauze();
  } else if (e.code === 'KeyQ' && stan !== 'gra') {
    if (stan === 'miasto') idzDoMenu();
    else idzDoMiasta();
  } else if (e.code === 'KeyR' && stan !== 'gra' && stan !== 'miasto') {
    nowaBudowa(nrEtapu);
  } else if (stan === 'miasto') {
    const kolumny = ukladMiasta().kolumny;
    const ruch = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -kolumny, ArrowDown: kolumny }[e.code];
    const nowy = wybranyPlac + ruch;
    if (ruch && nowy >= 0 && nowy < ETAPY.length) {
      e.preventDefault();
      wybranyPlac = nowy;
    }
  }
});

plotno.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  przygotujDzwiek();
  // od końca, bo ostatnie przyciski są narysowane na wierzchu
  for (const p of [...przyciski].reverse()) {
    if (e.clientX >= p.x && e.clientX <= p.x + p.w && e.clientY >= p.y && e.clientY <= p.y + p.h) {
      p.akcja();
      return;
    }
  }
  if (stan === 'gra') pusc();
  else if (stan === 'pauza') stan = 'gra';
});

plotno.addEventListener('contextmenu', (e) => e.preventDefault());

// Gdy przełączysz kartę albo okno – gra sama się pauzuje
function pauzaPrzyWyjsciu() {
  if (stan === 'gra') stan = 'pauza';
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauzaPrzyWyjsciu();
});
window.addEventListener('blur', pauzaPrzyWyjsciu);
window.addEventListener('resize', dopasujRozmiar);


// =====================================================
//   GŁÓWNA PĘTLA
// =====================================================
let licznikFajerwerkow = 0;

function aktualizuj(dt) {
  if (stan === 'pauza') return;
  czas += dt;
  if (stan === 'gra') aktualizujGre(dt);
  if (stan === 'final' || stan === 'przegrana') koniecT += dt;
  if (stan === 'final') {
    licznikFajerwerkow -= dt;
    if (licznikFajerwerkow <= 0 && koniecT > 0.8 && !maloRuchu) {
      licznikFajerwerkow = 0.55;
      fajerwerk();
    }
  }
  aktualizujEfekty(dt);
  if (stan !== 'miasto') {
    aktualizujGosci(dt);
    aktualizujKamere(dt);
  }
}

let poprzednio = 0;
function klatka(teraz) {
  const dt = Math.min(0.04, (teraz - poprzednio) / 1000);
  poprzednio = teraz;
  aktualizuj(dt);
  rysuj();
  requestAnimationFrame(klatka);
}

dopasujRozmiar();
wybranyPlac = nastepnyPlac();
requestAnimationFrame((t) => {
  poprzednio = t;
  klatka(t);
});
