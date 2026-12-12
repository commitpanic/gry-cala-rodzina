'use strict';

// =====================================================
//   SPŁYW PONTONEM – płyniesz rzeką i łapiesz kulki
//   Pomysł: Seweryn
// =====================================================
//
//  Zasady:
//   - Płyniesz pontonem w dół rzeki. Sterujesz w lewo i w prawo.
//   - Łap kulki: czerwona = 1 pkt, żółta = 3 pkt.
//   - Kulki złapane jedna po drugiej to KOMBO: od 5 kulek punkty ×2,
//     od 10 ×3, od 20 ×4. Przepuszczona kulka albo zderzenie psuje kombo.
//   - Omijaj kamienie, kłody i wiry. Zderzenie zabiera serce.
//   - Brzeg nie boli – ponton się od niego odbija.
//   - Turbo (Spacja): mocne wiosłowanie, ale pasek turbo się zużywa.
//   - Znajdźki: magnes przyciąga kulki, bańka chroni przed jednym
//     zderzeniem, złote serce daje dodatkowe życie.
//   - Za metą zaczyna się nowy poziom: inna kraina i szybsza rzeka.


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  zycia: 3,                 // ile serc na start
  najwiecejZyc: 5,          // więcej serc mieć nie można
  predkoscNaStart: 42,      // jak szybko płynie ponton na poziomie 1 (pikseli gry na sekundę)
  przyrostPredkosci: 7,     // o ile szybciej płynie na każdym kolejnym poziomie
  predkoscNajwieksza: 105,  // szybciej rzeka nie popłynie nigdy
  predkoscNaBoki: 78,       // jak szybko ponton skręca w lewo i w prawo
  turbo: 1.75,              // ile razy szybciej płyniesz z turbo
  turboZuzycie: 0.45,       // ile paska turbo ubywa na sekundę (1 = cały pasek)
  turboLadowanie: 0.2,      // ile paska wraca na sekundę, gdy nie wiosłujesz mocno
  dlugoscPoziomu: 1800,     // ile pikseli rzeki jest od startu do mety
  punktyCzerwona: 1,        // czerwona kulka
  punktyZolta: 3,           // żółta kulka
  punktyZaMete: 10,         // dopłynięcie do mety
  czasMagnesu: 10,          // ile sekund działa magnes
  zasiegMagnesu: 70,        // z jak daleka magnes przyciąga kulki
  czasOchrony: 2,           // ile sekund po zderzeniu nic ci nie grozi
  kombo: [[5, 2], [10, 3], [20, 4]],   // [od ilu kulek z rzędu, jaki mnożnik]
  glosnoscMuzyki: 1,        // 1 = normalnie, 0.5 = ciszej, 2 = głośniej
};

// ---------- KRAINY – co poziom inna (potem wszystko od nowa, ale szybciej) ----------
//  ozdoby: co rośnie na brzegu i jak często ([nazwa, ile razy częściej])
const KRAINY = [
  {
    nazwa: 'Las',
    muzyka: 'las', instrument: 'square', tempo: 150,   // melodia z MELODIE, czym gra i jak szybko
    woda: '#3a8fd6', glebia: '#3283ca', smuga: '#7cc0f2', piana: '#e6f6ff',
    brzeg: '#4fbf55', brzeg2: '#3d9e46', brzeg3: '#79d97a', piasek: '#d9c27e',
    kamien: { k: OBRYS, g: '#8e96a3', l: '#c5ccd6', G: '#5b6270' },
    drzewo: { k: OBRYS, g: '#3fae4a', l: '#86e07f', G: '#26803a', b: '#7a4a22' },
    sosna: { k: OBRYS, g: '#2f8a4a', l: '#5fc06a', G: '#1d6034', b: '#6b4423' },
    krzak: { k: OBRYS, g: '#3fae4a', l: '#86e07f', G: '#26803a' },
    kwiaty: ['#ffd23f', '#ff8fa3', '#ffffff', '#c77dff'],
    ozdoby: [['sosna', 3], ['drzewo', 3], ['krzak', 2], ['kwiat', 3]],
  },
  {
    nazwa: 'Kanion',
    muzyka: 'kanion', instrument: 'square', tempo: 132,   // melodia z MELODIE, czym gra i jak szybko
    woda: '#2fa6b5', glebia: '#2898a8', smuga: '#7fdbe0', piana: '#effcff',
    brzeg: '#d9814a', brzeg2: '#b8613a', brzeg3: '#f0a56a', piasek: '#f2cf8a',
    kamien: { k: OBRYS, g: '#b0705a', l: '#e09a7a', G: '#7a4436' },
    skala: { k: OBRYS, g: '#c46a3c', l: '#ee9a62', G: '#8a4426' },
    kaktus: { k: OBRYS, g: '#3fae4a', l: '#7ee07f', G: '#2a7a36' },
    krzak: { k: OBRYS, g: '#a8a050', l: '#d6cc78', G: '#7a7436' },
    kwiaty: ['#ff5a5f', '#ffd23f'],
    ozdoby: [['kaktus', 3], ['skala', 2], ['kamyk', 2], ['krzak', 1], ['kwiat', 0.6]],
  },
  {
    nazwa: 'Dżungla',
    muzyka: 'dzungla', instrument: 'triangle', tempo: 168,   // melodia z MELODIE, czym gra i jak szybko
    woda: '#2f9a86', glebia: '#288c79', smuga: '#72d4bc', piana: '#e8fff6',
    brzeg: '#2e8f3e', brzeg2: '#22722f', brzeg3: '#4fb85a', piasek: '#bfa868',
    kamien: { k: OBRYS, g: '#6e7a6a', l: '#a2b09a', G: '#465244' },
    drzewo: { k: OBRYS, g: '#1f7a34', l: '#4fb85a', G: '#155a26', b: '#6b4423' },
    krzak: { k: OBRYS, g: '#2fa848', l: '#6fd87a', G: '#1f7a34' },
    kwiaty: ['#ff5a5f', '#ff9f1c', '#c77dff', '#ff7eb6'],
    ozdoby: [['palma', 3], ['drzewo', 2], ['krzak', 3], ['kwiat', 2]],
  },
  {
    nazwa: 'Kraina lodu',
    muzyka: 'lod', instrument: 'sine', tempo: 116,   // melodia z MELODIE, czym gra i jak szybko
    woda: '#4a7fd0', glebia: '#4274c4', smuga: '#9cc4f4', piana: '#ffffff',
    brzeg: '#eef6ff', brzeg2: '#c8dcf2', brzeg3: '#ffffff', piasek: '#a9c4e2',
    kamien: { k: OBRYS, g: '#8a98b0', l: '#ffffff', G: '#5a6680' },
    sosna: { k: OBRYS, g: '#2f7a4a', l: '#ffffff', G: '#1f5a36', b: '#6b4423' },
    kwiaty: ['#9fd6f5'],
    ozdoby: [['sosna', 4], ['balwan', 1], ['zaspa', 2]],
    kra: true,   // zamiast kłód pływają kry lodowe
  },
  {
    nazwa: 'Cukierkowa kraina',
    muzyka: 'cukierki', instrument: 'square', tempo: 176,   // melodia z MELODIE, czym gra i jak szybko
    woda: '#8a7dff', glebia: '#8072f5', smuga: '#c2b9ff', piana: '#fff0ff',
    brzeg: '#ffb3d9', brzeg2: '#f28cc2', brzeg3: '#ffd6ec', piasek: '#fff1c4',
    kamien: { k: OBRYS, g: '#c77dff', l: '#e8c4ff', G: '#8a4fc6' },
    drzewo: { k: OBRYS, g: '#ff8fc8', l: '#ffd0ea', G: '#e0609e', b: '#ffffff' },   // wata cukrowa
    kwiaty: ['#ffd23f', '#4cc9f0', '#ffffff'],
    ozdoby: [['lizak', 3], ['babeczka', 2], ['drzewo', 2], ['kwiat', 1.5]],
  },
];

const KOLORY_BABECZEK = [
  { k: OBRYS, r: '#e63946', w: '#ffffff', p: '#ff7eb6', P: '#e0609e', b: '#4cc9f0', B: '#2e9fd0' },
  { k: OBRYS, r: '#e63946', w: '#ffffff', p: '#ffd23f', P: '#e0a81a', b: '#ff7eb6', B: '#e0609e' },
  { k: OBRYS, r: '#e63946', w: '#ffffff', p: '#7a4a22', P: '#5a3418', b: '#a3e635', B: '#7ab82a' },
];
const KOLORY_LIZAKOW = [['#ff5a5f', '#ffffff'], ['#4cc9f0', '#ffffff'], ['#a3e635', '#ffd23f'], ['#c77dff', '#ff7eb6']];


// =====================================================
//   STAN GRY
// =====================================================
const plotno = document.getElementById('gra');
const ctx = plotno.getContext('2d');
// Świat rysujemy na małym, ukrytym płótnie, a potem powiększamy je
// bez rozmazywania – dlatego wszystko jest z dużych, wyraźnych pikseli.
const bufor = document.createElement('canvas');
const b = bufor.getContext('2d');

const U = USTAWIENIA;
const DL = U.dlugoscPoziomu;

let stan = 'start';           // 'start' | 'gra' | 'pauza' | 'koniec'
let punkty = 0;
let zycia = U.zycia;
let poziom = 1;
let rekord = wczytajRekord();
let nowyRekord = false;
let kombo = 0;                // ile kulek złapanych z rzędu
let najdluzszeKombo = 0;
let kulkiZlapane = 0;

let ponton = nowyPonton();
let obiekty = [];             // kulki, kamienie, kłody, wiry i znajdźki na rzece
let czastki = [];             // krople wody, iskierki...
let napisy = [];              // „+3”, „KOMBO ×2!”...
let nastepnyWzor = 0;         // w którym miejscu rzeki postawimy następne kulki albo przeszkody
let nastepnaMoc = 0;          // w którym miejscu rzeki pojawi się następna znajdźka

let magnes = 0;               // ile sekund jeszcze działa magnes
let banka = false;            // czy ponton jest w bańce ochronnej
let ochrona = 0;              // ile sekund po zderzeniu jeszcze nic ci nie grozi
let turboPaliwo = 1;          // pasek turbo: 1 = pełny, 0 = pusty
let turboWlaczone = false;
let wWirze = false;

const wcisniete = { lewo: false, prawo: false, turbo: false };
let celPalca = null;          // dokąd ma płynąć ponton (palec albo myszka)
let dotykSter = null;
let dotykTurbo = null;
let dotykowe = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

let czas = 0;
let koniecOd = 0;
let trzesienie = 0;
let napisPoziomu = 0;         // ile sekund jeszcze widać „Poziom 2 – Kanion”
let przeplyw = 0;             // jak daleko odpłynęły fale na wodzie
let wyciszone = false;        // M – wszystkie dźwięki wyłączone
let muzykaWlaczona = true;    // N – muzyka włączona
wczytajUstawieniaDzwieku();
let kamI = 0;                 // miejsce na rzece, które jest na samym dole ekranu

const L = {};                 // rozmiary ekranu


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

  L.hudH = L.H < 420 ? 46 : 56;
  L.fs = ogranicz(Math.min(L.W / 30, L.H / 34), 11, 20);
  L.R = ogranicz(Math.min(L.W, L.H) * 0.09, 32, 54);      // przycisk TURBO na telefonie

  // Każdy piksel gry to całe piksele ekranu (wtedy obraz jest ostry).
  // Chcemy widzieć mniej więcej 150 pikseli gry wszerz albo 250 w górę.
  const skala = Math.max(1, Math.floor(Math.min((L.W * dpr) / 150, (L.H * dpr) / 250)));
  L.skala = skala / dpr;
  L.bw = Math.ceil(L.W / L.skala);
  L.bh = Math.ceil(L.H / L.skala);
  bufor.width = L.bw;
  bufor.height = L.bh;
  b.imageSmoothingEnabled = false;
  L.odDolu = Math.max(42, Math.round(L.bh * 0.24));      // jak wysoko nad dołem ekranu płynie ponton
}

// Miejsce na rzece -> piksel na małym płótnie
function bx(x) {
  return Math.round(L.bw / 2 + x);
}

function by(y) {
  return Math.round(L.bh - (y - kamI));
}

// Piksel na ekranie -> miejsce na rzece (dla palca i myszki)
function xNaRzece(ekranX) {
  return ekranX / L.skala - L.bw / 2;
}

// Zawsze ta sama „losowa” liczba dla tego samego n (od 0 do 1)
function losowe(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function losowa(min, max) {
  return min + Math.random() * (max - min);
}

function losowaCalkowita(min, max) {
  return Math.floor(losowa(min, max + 1));
}

// Losowanie z wagami: [['kulki', 5], ['kamien', 3]] – kulki wypadają częściej
function wylosujWage(lista, r = Math.random()) {
  const suma = lista.reduce((s, [, w]) => s + w, 0);
  let x = r * suma;
  for (const [nazwa, w] of lista) {
    x -= w;
    if (x < 0) return nazwa;
  }
  return lista[0][0];
}


// =====================================================
//   RZEKA – jak się wije i jak jest szeroka
// =====================================================
function nrKrainy(y) {
  return Math.max(0, Math.floor(y / DL));
}

function kraina(y) {
  return KRAINY[nrKrainy(y) % KRAINY.length];
}

function predkoscPoziomu(p) {
  return Math.min(U.predkoscNajwieksza, U.predkoscNaStart + (p - 1) * U.przyrostPredkosci);
}

function szerokoscRzeki(y) {
  const zwezenie = Math.min(22, (Math.max(0, y) / DL) * 4);   // co poziom rzeka jest trochę węższa
  const baza = ogranicz(L.bw * 0.5, 96, 132) - zwezenie;
  const fala = 12 * Math.sin(y * 0.0093 + 0.7) + 6 * Math.sin(y * 0.021 + 2);
  return Math.max(70, Math.min(baza + fala, L.bw - 20));
}

function srodekRzeki(y) {
  const zapas = ogranicz((L.bw - szerokoscRzeki(y)) / 2 - 14, 0, 70);
  const zakret = 0.6 * Math.sin(y * 0.005 + 1.3) + 0.3 * Math.sin(y * 0.011 + 0.4) + 0.1 * Math.sin(y * 0.023 + 2.1);
  return zakret * zapas;
}

function polowaRzeki(y) {
  return szerokoscRzeki(y) / 2;
}

// Gdzie na rzece jest rzecz (rzeczy pamiętają, jak daleko są od środka rzeki)
function xObiektu(o) {
  return srodekRzeki(o.y) + o.dx;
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
    try {
      audio = new AC();
    } catch (e) {
      return false;
    }
    wzmacniacz = audio.createGain();
    wzmacniacz.gain.value = 0.45;
    const kompresor = audio.createDynamicsCompressor();
    wzmacniacz.connect(kompresor);
    kompresor.connect(audio.destination);
  }
  if (audio.state !== 'running') {
    const obietnica = audio.resume();
    if (obietnica && obietnica.catch) obietnica.catch(() => {});
    // iPhone włącza dźwięk dopiero wtedy, gdy coś zagra zaraz po dotknięciu – gramy chwilkę ciszy
    const cisza = audio.createBufferSource();
    cisza.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    cisza.connect(audio.destination);
    cisza.start(0);
  }
  return true;
}

// ---------- iPhone ----------
// iPhone: dźwięk gra nawet wtedy, gdy telefon jest wyciszony przełącznikiem z boku (nowe iPhone'y)
try {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
} catch (e) {
  // starszy iPhone – niżej jest sztuczka z cichym odtwarzaczem
}

const toIPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);   // iPad udaje komputer Mac

// Starszy iPhone wycisza dźwięki gry przełącznikiem z boku. Sztuczka: zwykły odtwarzacz
// gra w kółko pół sekundy ciszy i wtedy iPhone traktuje stronę jak muzykę, a nie jak dzwonek.
let cichyOdtwarzacz = null;

function plikCiszy() {
  const probki = 4000;                               // pół sekundy (8000 próbek na sekundę)
  const dane = new Uint8Array(44 + probki);
  const v = new DataView(dane.buffer);
  const napis = (miejsce, tekst) => [...tekst].forEach((z, i) => v.setUint8(miejsce + i, z.charCodeAt(0)));
  napis(0, 'RIFF');
  v.setUint32(4, 36 + probki, true);
  napis(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);                          // zwykły dźwięk (PCM)
  v.setUint16(22, 1, true);                          // jeden głośnik (mono)
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);                          // 8 bitów
  napis(36, 'data');
  v.setUint32(40, probki, true);
  dane.fill(128, 44);                                // 128 = cisza
  return new Blob([dane], { type: 'audio/wav' });
}

function wlaczCichyOdtwarzacz() {
  if (!toIPhone || navigator.audioSession || wyciszone) return;
  if (!cichyOdtwarzacz) {
    cichyOdtwarzacz = document.createElement('audio');
    cichyOdtwarzacz.src = URL.createObjectURL(plikCiszy());
    cichyOdtwarzacz.loop = true;
    cichyOdtwarzacz.preload = 'auto';
    cichyOdtwarzacz.setAttribute('playsinline', '');
    cichyOdtwarzacz.setAttribute('x-webkit-airplay', 'deny');
  }
  if (cichyOdtwarzacz.paused) {
    const obietnica = cichyOdtwarzacz.play();
    if (obietnica && obietnica.catch) obietnica.catch(() => {});
  }
}

function zatrzymajCichyOdtwarzacz() {
  if (cichyOdtwarzacz && !cichyOdtwarzacz.paused) cichyOdtwarzacz.pause();
}

// iPhone pozwala włączyć dźwięk dopiero po puszczeniu palca (samo dotknięcie nie wystarcza)
function odblokujDzwiek() {
  wlaczCichyOdtwarzacz();   // najpierw cichy odtwarzacz, żeby iPhone od razu przełączył się na „muzykę”
  przygotujDzwiek();
}
for (const zdarzenie of ['touchend', 'click', 'keydown']) window.addEventListener(zdarzenie, odblokujDzwiek);

// Gdy wracasz do gry (np. po telefonie albo z innej aplikacji), budzimy dźwięk.
// Gdy wychodzisz – zatrzymujemy, żeby iPhone nie pokazywał odtwarzacza na ekranie blokady.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    zatrzymajCichyOdtwarzacz();
  } else if (audio && audio.state !== 'running') {
    const obietnica = audio.resume();
    if (obietnica && obietnica.catch) obietnica.catch(() => {});
  }
});
window.addEventListener('pagehide', zatrzymajCichyOdtwarzacz);

// ---------- Włączanie i wyłączanie (zapamiętywane w przeglądarce) ----------
function wczytajUstawieniaDzwieku() {
  try {
    const u = JSON.parse(localStorage.getItem('splyw-pontonem-dzwiek') || '{}');
    wyciszone = u.wyciszone === true;
    muzykaWlaczona = u.muzyka !== false;
  } catch (e) {
    // trudno – zostaje wszystko włączone
  }
}

function zapiszUstawieniaDzwieku() {
  try {
    localStorage.setItem('splyw-pontonem-dzwiek', JSON.stringify({ wyciszone, muzyka: muzykaWlaczona }));
  } catch (e) {
    // trudno – po prostu nie zapamiętamy
  }
}

function przelaczDzwiek() {
  wyciszone = !wyciszone;
  if (wyciszone) zatrzymajCichyOdtwarzacz();
  else odblokujDzwiek();
  zapiszUstawieniaDzwieku();
}

function przelaczMuzyke() {
  muzykaWlaczona = !muzykaWlaczona;
  if (muzykaWlaczona) odblokujDzwiek();
  zapiszUstawieniaDzwieku();
}

// Jeden dźwięk o stałej wysokości. kiedy = dokładny czas w zegarze dźwięku.
function ton(czestotliwosc, dlugosc, typ, glosnosc, kiedy, wyjscie = wzmacniacz) {
  const osc = audio.createOscillator();
  osc.type = typ;
  osc.frequency.value = czestotliwosc;
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, kiedy);
  g.gain.exponentialRampToValueAtTime(glosnosc, kiedy + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, kiedy + dlugosc);
  osc.connect(g);
  g.connect(wyjscie);
  osc.start(kiedy);
  osc.stop(kiedy + dlugosc + 0.02);
}

function pisk(czestotliwosc, dlugosc = 0.15, typ = 'square', glosnosc = 0.12, opoznienie = 0) {
  slizg(czestotliwosc, czestotliwosc, dlugosc, typ, glosnosc, opoznienie);
}

function slizg(od, doCz, dlugosc = 0.15, typ = 'sine', glosnosc = 0.1, opoznienie = 0) {
  if (wyciszone || !przygotujDzwiek()) return;
  const t = audio.currentTime + opoznienie;
  const osc = audio.createOscillator();
  osc.type = typ;
  osc.frequency.setValueAtTime(od, t);
  osc.frequency.exponentialRampToValueAtTime(doCz, t + dlugosc);
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(glosnosc, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dlugosc);
  osc.connect(g);
  g.connect(wzmacniacz);
  osc.start(t);
  osc.stop(t + dlugosc + 0.02);
}

// Szum (jak plusk albo huk) – to losowe drgania przepuszczone przez filtr
function szum(dlugosc, typFiltra, od, doCz, glosnosc) {
  if (wyciszone || !przygotujDzwiek()) return;
  const t = audio.currentTime;
  const dzwiek = audio.createBuffer(1, Math.floor(audio.sampleRate * dlugosc), audio.sampleRate);
  const dane = dzwiek.getChannelData(0);
  for (let i = 0; i < dane.length; i++) dane[i] = (Math.random() * 2 - 1) * (1 - i / dane.length);
  const zrodlo = audio.createBufferSource();
  zrodlo.buffer = dzwiek;
  const filtr = audio.createBiquadFilter();
  filtr.type = typFiltra;
  filtr.frequency.setValueAtTime(od, t);
  filtr.frequency.exponentialRampToValueAtTime(doCz, t + dlugosc);
  const g = audio.createGain();
  g.gain.setValueAtTime(glosnosc, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dlugosc);
  zrodlo.connect(filtr);
  filtr.connect(g);
  g.connect(wzmacniacz);
  zrodlo.start(t);
}

// Każda następna kulka w kombo gra wyżej (po kolei dźwięki gamy)
const GAMA = [0, 2, 4, 7, 9];
function dzwiekKulki(zolta, k) {
  const krok = Math.min(k - 1, 14);
  const polTony = 12 * Math.floor(krok / 5) + GAMA[krok % 5];
  const f = 523 * Math.pow(2, polTony / 12);
  pisk(f, 0.09, 'square', 0.06);
  if (zolta) pisk(f * 1.5, 0.14, 'triangle', 0.09, 0.06);
}

function dzwiekKomba() {
  [784, 988, 1175, 1568].forEach((f, i) => pisk(f, 0.1, 'square', 0.06, i * 0.06));
}

function dzwiekUderzenia() {
  szum(0.35, 'lowpass', 900, 150, 0.5);
  slizg(320, 70, 0.35, 'square', 0.09);
}

function dzwiekBrzegu() {
  szum(0.15, 'lowpass', 700, 200, 0.25);
  slizg(180, 110, 0.12, 'sine', 0.08);
}

function dzwiekTurbo() {
  szum(0.4, 'bandpass', 700, 2600, 0.35);
  slizg(220, 520, 0.25, 'triangle', 0.06);
}

function dzwiekMagnesu() {
  slizg(300, 1400, 0.3, 'sawtooth', 0.04);
  pisk(1568, 0.15, 'triangle', 0.08, 0.25);
}

function dzwiekBanki() {
  slizg(300, 900, 0.12, 'sine', 0.14);
  slizg(450, 1300, 0.12, 'sine', 0.12, 0.12);
}

function dzwiekPekniecia() {
  pisk(1400, 0.04, 'square', 0.08);
  szum(0.2, 'highpass', 3000, 1500, 0.3);
}

function dzwiekSerca() {
  [659, 784, 988, 1319].forEach((f, i) => pisk(f, 0.14, 'triangle', 0.12, i * 0.08));
}

function dzwiekWiru() {
  slizg(700, 140, 0.7, 'sine', 0.1);
}

function dzwiekPoziomu() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => pisk(f, 0.13, 'square', 0.07, i * 0.09));
}

function dzwiekKonca() {
  [392, 330, 262, 196].forEach((f, i) => pisk(f, 0.3, 'triangle', 0.18, 0.2 + i * 0.25));
}


// =====================================================
//   MUZYKA – każda kraina ma swoją melodię
// =====================================================
//  Nuty: litera, (#), oktawa, a po dwukropku – ile ósemek trwa. R = cisza.
//  Tak jak na pianinie: C D E F G A H (B to H z bemolem). Kreska | to koniec taktu
//  (w takcie jest 8 ósemek). Możesz napisać własną melodię!
const MELODIE = {
  las: {
    nuty: 'E5:2 G5:2 C6:2 G5:2 | A5:2 G5:1 E5:1 G5:4 | F5:2 A5:2 G5:2 E5:2 | D5:2 E5:1 D5:1 C5:4 | ' +
          'E5:1 F5:1 G5:2 G5:2 A5:1 G5:1 | F5:2 E5:2 D5:4 | E5:2 G5:1 F5:1 E5:2 D5:2 | C5:6 R:2',
    bas: 'C3:2 G3:2 E3:2 G3:2 | F2:2 C3:2 C3:2 G3:2 | F2:2 A2:2 C3:2 A2:2 | G2:2 D3:2 G2:2 H2:2 | ' +
         'C3:2 G3:2 E3:2 G3:2 | F2:2 A2:2 G2:2 H2:2 | C3:2 E3:2 G2:2 H2:2 | C3:2 G2:2 C3:4',
  },
  kanion: {
    nuty: 'A4:1 A4:1 E5:2 D5:1 C5:1 D5:2 | E5:3 G5:1 E5:4 | D5:1 D5:1 C5:2 A4:1 G4:1 A4:2 | C5:3 D5:1 A4:4 | ' +
          'A4:1 C5:1 E5:2 A5:2 G5:1 E5:1 | G5:2 E5:2 D5:4 | C5:1 D5:1 E5:2 D5:2 C5:1 G4:1 | A4:6 R:2',
    bas: 'A2:2 E3:1 E3:1 A2:2 E3:1 E3:1 | A2:2 E3:1 E3:1 C3:2 E3:1 E3:1 | D3:2 A3:1 A3:1 D3:2 A3:1 A3:1 | ' +
         'F2:2 C3:1 C3:1 E2:2 H2:1 H2:1 | A2:2 E3:1 E3:1 A2:2 E3:1 E3:1 | C3:2 G3:1 G3:1 G2:2 D3:1 D3:1 | ' +
         'F2:2 C3:1 C3:1 E2:2 H2:1 H2:1 | A2:2 E3:1 E3:1 A2:4',
  },
  dzungla: {
    nuty: 'G5:1 R:1 G5:1 A5:1 H5:1 R:1 D6:2 | H5:1 A5:1 G5:1 E5:1 G5:4 | E5:1 R:1 E5:1 G5:1 A5:1 R:1 H5:2 | ' +
          'A5:1 G5:1 E5:1 D5:1 E5:4 | D5:1 E5:1 G5:1 A5:1 H5:2 A5:1 G5:1 | E5:2 G5:1 E5:1 D5:4 | ' +
          'E5:1 G5:1 A5:1 H5:1 D6:2 H5:1 A5:1 | G5:6 R:2',
    bas: 'G2:1 R:1 D3:1 G3:1 G2:1 R:1 D3:1 G3:1 | E2:1 R:1 H2:1 E3:1 G2:1 R:1 D3:1 G3:1 | ' +
         'C3:1 R:1 G3:1 C3:1 C3:1 R:1 G3:1 C3:1 | D3:1 R:1 A2:1 D3:1 C3:1 R:1 G2:1 C3:1 | ' +
         'G2:1 R:1 D3:1 G3:1 G2:1 R:1 D3:1 G3:1 | C3:1 R:1 G3:1 C3:1 D3:1 R:1 A2:1 D3:1 | ' +
         'C3:1 R:1 G2:1 C3:1 D3:1 R:1 A2:1 D3:1 | G2:1 D3:1 G2:2 R:4',
  },
  lod: {
    nuty: 'H5:2 A5:1 G5:1 F#5:2 G5:2 | A5:2 F#5:2 D5:4 | E5:2 F#5:1 G5:1 A5:2 H5:2 | A5:6 R:2 | ' +
          'D6:2 H5:1 A5:1 G5:2 A5:2 | H5:2 G5:2 E5:4 | F#5:2 G5:1 A5:1 G5:2 F#5:2 | E5:6 R:2',
    bas: 'E3:4 H2:4 | D3:4 A2:4 | C3:4 G2:4 | D3:4 F#3:4 | G2:4 D3:4 | E3:4 H2:4 | C3:4 D3:4 | E3:4 H2:4',
  },
  cukierki: {
    nuty: 'C5:1 F5:1 A5:1 F5:1 C6:2 A5:2 | B5:1 A5:1 G5:1 F5:1 G5:4 | C5:1 E5:1 G5:1 E5:1 B5:2 G5:2 | ' +
          'A5:1 G5:1 F5:1 E5:1 F5:4 | A5:1 A5:1 B5:1 C6:1 D6:2 C6:2 | B5:1 A5:1 G5:1 A5:1 B5:4 | ' +
          'G5:1 A5:1 B5:1 G5:1 E5:2 G5:2 | F5:6 R:2',
    bas: 'F2:2 C3:2 F2:2 C3:2 | C3:2 G2:2 C3:2 E2:2 | C3:2 G2:2 C3:2 G2:2 | F2:2 C3:2 F2:2 A2:2 | ' +
         'D3:2 A2:2 F2:2 A2:2 | G2:2 D3:2 C3:2 E3:2 | C3:2 G2:2 C3:2 E3:2 | F2:2 C3:2 F2:4',
  },
};

function czestotliwoscNuty(nazwa) {
  const m = /^([A-H])(#?)(\d)$/.exec(nazwa);
  if (!m) return 0;
  const polozenie = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11, B: 10 }[m[1]] + (m[2] ? 1 : 0);
  const midi = (parseInt(m[3], 10) + 1) * 12 + polozenie;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function rozbierzNuty(tekst) {
  return tekst.split(/\s+/).filter((t) => t && t !== '|').map((t) => {
    const [n, d] = t.split(':');
    return [n === 'R' ? 0 : czestotliwoscNuty(n), parseFloat(d) || 1];
  });
}
for (const m of Object.values(MELODIE)) {
  m.nuty = rozbierzNuty(m.nuty);
  m.bas = rozbierzNuty(m.bas);
}

let muzyka = null;   // co teraz gra: { nazwa, instrument, tempo, iN, iB, tN, tB }

function wlaczMuzyke(k, opoznienie = 0) {
  if (!k) {
    muzyka = null;
    return;
  }
  // co 5 poziomów (gdy krainy wracają od początku) melodia gra trochę szybciej
  const tempo = k.tempo * (1 + Math.min(0.3, Math.floor((poziom - 1) / KRAINY.length) * 0.1));
  muzyka = { nazwa: k.muzyka, instrument: k.instrument, tempo, iN: 0, iB: 0, tN: -1, tB: -1, start: opoznienie };
}

// Nuty planujemy trochę do przodu (0,2 sekundy), żeby muzyka nie zacinała się nawet na wolnym telefonie
function grajMuzyke() {
  if (!muzyka || !muzykaWlaczona || wyciszone || !audio || audio.state !== 'running') return;
  const m = MELODIE[muzyka.nazwa];
  if (!m) return;
  const teraz = audio.currentTime;
  const osemka = 30 / muzyka.tempo;
  const g = U.glosnoscMuzyki;
  if (muzyka.tN < teraz - 0.25) {     // na początku i po pauzie zaczynamy melodię od nowa
    muzyka.tN = muzyka.tB = teraz + 0.08 + muzyka.start;
    muzyka.iN = muzyka.iB = 0;
    muzyka.start = 0;
  }
  while (muzyka.tN < teraz + 0.2) {
    const [f, d] = m.nuty[muzyka.iN];
    if (f) ton(f, d * osemka * 0.85, muzyka.instrument, (muzyka.instrument === 'sine' ? 0.06 : 0.026) * g, muzyka.tN);
    muzyka.tN += d * osemka;
    muzyka.iN = (muzyka.iN + 1) % m.nuty.length;
  }
  while (muzyka.tB < teraz + 0.2) {
    const [f, d] = m.bas[muzyka.iB];
    if (f) ton(f, d * osemka * 0.8, 'triangle', 0.07 * g, muzyka.tB);
    muzyka.tB += d * osemka;
    muzyka.iB = (muzyka.iB + 1) % m.bas.length;
  }
}


// =====================================================
//   REKORD (zapamiętywany w przeglądarce)
// =====================================================
function wczytajRekord() {
  try {
    return parseInt(localStorage.getItem('splyw-pontonem-rekord'), 10) || 0;
  } catch (e) {
    return 0;
  }
}

function zapiszRekord(wynik) {
  try {
    localStorage.setItem('splyw-pontonem-rekord', String(wynik));
  } catch (e) {
    // nic się nie stało – rekord po prostu nie zostanie zapamiętany
  }
}


// =====================================================
//   PONTON
// =====================================================
function nowyPonton() {
  return {
    x: 0, y: 0,
    vx: 0,          // jak szybko płynie w bok
    v: 30,          // jak szybko płynie w dół rzeki
    kat: 0,         // przechylenie przy skręcaniu
    obrot: 0,       // obrót po zderzeniu albo w wirze
    krecenie: 0,    // jak szybko się jeszcze kręci
    wioslo: 0,      // ruch wiosła
  };
}

// Ponton to dwa kółka: przód i tył (tak sprawdzamy zderzenia)
const PROMIEN_PONTONU = 7;
function kolkaPontonu() {
  return [[ponton.x, ponton.y + 5], [ponton.x, ponton.y - 5]];
}

function zderzenieZKolem(x, y, r) {
  return kolkaPontonu().some(([px, py]) => Math.hypot(px - x, py - y) < r + PROMIEN_PONTONU);
}

function zderzenieZProstokatem(x, y, polSzer, polWys) {
  return kolkaPontonu().some(([px, py]) => {
    const nx = ogranicz(px, x - polSzer, x + polSzer);
    const ny = ogranicz(py, y - polWys, y + polWys);
    return Math.hypot(px - nx, py - ny) < PROMIEN_PONTONU;
  });
}

function sterujPontonem(dt) {
  const maxVx = U.predkoscNaBoki;
  const kierunek = (wcisniete.prawo ? 1 : 0) - (wcisniete.lewo ? 1 : 0);
  let celVx = kierunek * maxVx;
  if (kierunek === 0 && celPalca !== null) celVx = ogranicz((celPalca - ponton.x) * 5, -maxVx, maxVx);
  ponton.vx += ogranicz(celVx - ponton.vx, -330 * dt, 330 * dt);

  // Turbo – działa, dopóki trzymasz i jest coś w pasku
  const chceTurbo = wcisniete.turbo || dotykTurbo !== null;
  if (chceTurbo && turboPaliwo > 0) {
    if (!turboWlaczone) dzwiekTurbo();
    turboWlaczone = true;
    turboPaliwo = Math.max(0, turboPaliwo - U.turboZuzycie * dt);
  } else {
    turboWlaczone = false;
    if (!chceTurbo) turboPaliwo = Math.min(1, turboPaliwo + U.turboLadowanie * dt);
  }

  let celV = predkoscPoziomu(poziom) * (turboWlaczone ? U.turbo : 1);
  if (wWirze) celV *= 0.6;
  ponton.v += (celV - ponton.v) * Math.min(1, dt * 3);
}

function plynPontonem(dt) {
  const staraY = ponton.y;
  ponton.y += ponton.v * dt;
  // nurt niesie ponton razem z zakrętami rzeki
  ponton.x += (srodekRzeki(ponton.y) - srodekRzeki(staraY)) * 0.85;
  ponton.x += ponton.vx * dt;

  // Brzeg: ponton się odbija (to nie boli)
  const sr = srodekRzeki(ponton.y);
  const wzgl = ponton.x - sr;
  const granica = polowaRzeki(ponton.y) - 9;
  if (Math.abs(wzgl) > granica) {
    const strona = Math.sign(wzgl);
    ponton.x = sr + strona * granica;
    if (Math.sign(ponton.vx) === strona) {
      if (Math.abs(ponton.vx) > 30 && stan === 'gra') {
        dzwiekBrzegu();
        chlapnij(ponton.x + strona * 9, ponton.y, 6, kraina(ponton.y).piana);
      }
      ponton.vx = -ponton.vx * 0.35;
    }
  }

  // przechylenie przy skręcaniu i kręcenie się po zderzeniu
  const celKat = (ponton.vx / U.predkoscNaBoki) * 0.3;
  ponton.kat += (celKat - ponton.kat) * Math.min(1, dt * 8);
  ponton.obrot += ponton.krecenie * dt;
  ponton.krecenie *= Math.pow(0.15, dt);
  if (Math.abs(ponton.krecenie) < 0.3) {
    // ponton wraca dziobem w dół rzeki najkrótszą drogą
    const reszta = Math.atan2(Math.sin(ponton.obrot), Math.cos(ponton.obrot));
    ponton.obrot = reszta * Math.pow(0.02, dt);
  }
  ponton.wioslo += dt * (turboWlaczone ? 15 : 7);

  if (turboWlaczone && Math.random() < dt * 30) {
    const s = Math.random() < 0.5 ? -1 : 1;
    czastki.push(nowaKropla(ponton.x + s * 7, ponton.y - 12, s * losowa(5, 20), -losowa(10, 30), kraina(ponton.y).piana));
  }
}


// =====================================================
//   RZECZY NA RZECE – kulki, przeszkody, znajdźki
// =====================================================
function dodajKulke(y, dx, zolta) {
  obiekty.push({ typ: 'kulka', y, dx, zolta, faza: Math.random() * 6.3 });
}

function dodajKamien(y, dx, duzy) {
  obiekty.push({ typ: 'kamien', y, dx, duzy, r: duzy ? 7 : 5 });
}

// Wzory: jak rozstawić rzeczy na kawałku rzeki. Każdy mówi, ile miejsca zajął.
const WZORY = {
  // wężyk kulek
  kulki(y) {
    const p = polowaRzeki(y) - 12;
    const n = losowaCalkowita(4, 7);
    const fala = losowa(0.2, 1) * p;
    const srodek = losowa(-1, 1) * (p - fala);
    const faza = losowa(0, 6.3);
    for (let i = 0; i < n; i++) {
      const zolta = i === n - 1 ? Math.random() < 0.35 : Math.random() < 0.12;
      dodajKulke(y + i * 12, srodek + Math.sin(faza + i * 0.55) * fala, zolta);
    }
    return n * 12;
  },

  // jeden kamień, czasem z kulką obok
  kamien(y) {
    const p = polowaRzeki(y) - 10;
    const duzy = Math.random() < 0.4;
    const dx = losowa(-p, p);
    dodajKamien(y, dx, duzy);
    if (Math.random() < 0.5) dodajKulke(y, dx + (dx > 0 ? -1 : 1) * (duzy ? 21 : 18), Math.random() < 0.5);
    return 18;
  },

  // dwa kamienie, a między nimi żółta kulka
  kamienie(y) {
    const d = polowaRzeki(y) * 0.5;
    dodajKamien(y, -d + losowa(-5, 5), Math.random() < 0.5);
    dodajKamien(y + losowa(-4, 4), d + losowa(-5, 5), Math.random() < 0.5);
    dodajKulke(y, losowa(-4, 4), true);
    return 20;
  },

  // kłoda (albo kra lodowa), która pływa z boku na bok
  kloda(y) {
    const p = polowaRzeki(y);
    const dl = Math.round(Math.min(losowa(24, 38), p * 2 - 44));
    const zakres = p - dl / 2 - 4;
    const vx = (Math.random() < 0.5 ? -1 : 1) * losowa(5, 9 + nrKrainy(y) * 2);
    obiekty.push({ typ: 'kloda', y, dx: losowa(-zakres, zakres), dl, vx, kra: !!kraina(y).kra, ziarno: Math.random() * 100 });
    return 14;
  },

  // wir, a obok kusząca żółta kulka
  wir(y) {
    const p = polowaRzeki(y) - 18;
    const dx = losowa(-p, p);
    obiekty.push({ typ: 'wir', y: y + 14, dx, r: 26 });
    dodajKulke(y + 14, dx + (dx > 0 ? -1 : 1) * 21, true);
    return 34;
  },

  // slalom: kamienie na zmianę z lewej i z prawej, między nimi kulki
  slalom(y) {
    const p = polowaRzeki(y);
    let strona = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < 3; i++) {
      const yy = y + i * 36;
      dodajKamien(yy, strona * p * 0.45, true);
      dodajKulke(yy, -strona * p * 0.3, i === 2);
      strona = -strona;
    }
    return 80;
  },

  // znajdźka
  moc(y) {
    const rodzaj = wylosujWage([['magnes', 3], ['banka', banka ? 1 : 3], ['serce', zycia < U.najwiecejZyc ? 2 : 0]]);
    const p = polowaRzeki(y) - 12;
    obiekty.push({ typ: 'moc', rodzaj, y: y + 6, dx: losowa(-p, p), faza: Math.random() * 6.3 });
    return 14;
  },
};

// Stawiamy nowe rzeczy przed pontonem, zanim wpłyną na ekran
function generujRzeke() {
  while (nastepnyWzor < kamI + L.bh + 80) {
    const y = nastepnyWzor;
    const pozycja = y - nrKrainy(y) * DL;               // jak daleko od ostatniej mety
    const p = nrKrainy(y) + 1;
    const spokojnie = y < 180 || pozycja < 40 || pozycja > DL - 40;
    let rodzaj;
    if (y >= nastepnaMoc && !spokojnie) {
      rodzaj = 'moc';
      nastepnaMoc = y + losowa(380, 620);
    } else if (spokojnie) {
      rodzaj = 'kulki';
    } else {
      rodzaj = wylosujWage([
        ['kulki', 5],
        ['kamien', 3],
        ['kamienie', p >= 2 ? 2 : 0.6],
        ['kloda', 2],
        ['wir', p >= 2 ? 1.4 : 0],
        ['slalom', p >= 3 ? 1.2 : 0],
      ]);
    }
    const zajete = WZORY[rodzaj](y);
    nastepnyWzor = y + zajete + losowa(20, 38) * Math.max(0.6, 1 - (p - 1) * 0.06);
  }
}

function mnoznik() {
  let m = 1;
  for (const [od, ile] of U.kombo) if (kombo >= od) m = ile;
  return m;
}

function dodajNapis(tekst, x, y, kolor, rozmiar = 1) {
  napisy.push({ tekst, x, y, kolor, rozmiar, zycie: 1.1 });
}

function zlapKulke(o) {
  o.usun = true;
  const przed = mnoznik();
  kombo++;
  najdluzszeKombo = Math.max(najdluzszeKombo, kombo);
  kulkiZlapane++;
  const m = mnoznik();
  const pkt = (o.zolta ? U.punktyZolta : U.punktyCzerwona) * m;
  punkty += pkt;
  const x = xObiektu(o);
  dodajNapis(`+${pkt}`, x, o.y + 6, o.zolta ? '#ffd23f' : '#ff6b6b', o.zolta ? 1.2 : 1);
  if (m > przed) {
    dodajNapis(`KOMBO ×${m}!`, ponton.x, ponton.y + 22, '#3ddc97', 1.5);
    dzwiekKomba();
  }
  dzwiekKulki(o.zolta, kombo);
  const kolor = o.zolta ? '#ffd23f' : '#ff3b3b';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    czastki.push(nowaKropla(x, o.y, Math.cos(a) * 35, Math.sin(a) * 35, i % 2 ? kolor : '#ffffff', 0.4));
  }
}

function wezMoc(o) {
  o.usun = true;
  const x = xObiektu(o);
  if (o.rodzaj === 'magnes') {
    magnes = U.czasMagnesu;
    dodajNapis('Magnes!', x, o.y + 8, '#ff6b6b', 1.4);
    dzwiekMagnesu();
  } else if (o.rodzaj === 'banka') {
    banka = true;
    dodajNapis('Bańka!', x, o.y + 8, '#9ff0ff', 1.4);
    dzwiekBanki();
  } else {
    if (zycia < U.najwiecejZyc) {
      zycia++;
      dodajNapis('+1 serce!', x, o.y + 8, '#ffd23f', 1.4);
    } else {
      punkty += 5;
      dodajNapis('+5', x, o.y + 8, '#ffd23f', 1.4);
    }
    dzwiekSerca();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    czastki.push(nowaKropla(x, o.y, Math.cos(a) * 45, Math.sin(a) * 45, i % 2 ? '#ffffff' : '#ffd23f', 0.5));
  }
}

// Zderzenie z przeszkodą
function uderzenie(o, x) {
  if (ochrona > 0) return;
  const odskok = Math.sign(ponton.x - x) || (Math.random() < 0.5 ? -1 : 1);
  if (banka) {
    banka = false;
    ochrona = 1;
    ponton.vx = odskok * 60;
    dodajNapis('Bańka cię uratowała!', ponton.x, ponton.y + 20, '#9ff0ff', 1.1);
    dzwiekPekniecia();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      czastki.push(nowaKropla(ponton.x + Math.cos(a) * 15, ponton.y + Math.sin(a) * 15, Math.cos(a) * 40, Math.sin(a) * 40, '#c8f6ff', 0.45));
    }
    return;
  }
  zycia--;
  if (kombo >= 3) dodajNapis('kombo przepadło', ponton.x, ponton.y + 30, '#a9a3d9', 0.9);
  kombo = 0;
  ochrona = U.czasOchrony;
  ponton.vx = odskok * 60;
  ponton.v *= 0.4;
  ponton.krecenie = odskok * 14;
  trzesienie = 0.35;
  dodajNapis('-1 ❤', ponton.x, ponton.y + 18, '#ff4d6d', 1.3);
  dzwiekUderzenia();
  chlapnij(ponton.x, ponton.y + 10, 14, kraina(ponton.y).piana);
  if (zycia <= 0) koniecGry();
}

function aktualizujObiekty(dt) {
  wWirze = false;
  for (const o of obiekty) {
    if (o.usun) continue;
    if (o.typ === 'kloda') {
      o.dx += o.vx * dt;
      const zakres = polowaRzeki(o.y) - o.dl / 2 - 2;
      if (Math.abs(o.dx) > zakres) {
        o.dx = Math.sign(o.dx) * zakres;
        o.vx = -o.vx;
      }
    }
    const x = xObiektu(o);
    const odleglosc = Math.hypot(x - ponton.x, o.y - ponton.y);

    if (o.typ === 'kulka') {
      if (magnes > 0 && odleglosc < U.zasiegMagnesu && o.y > ponton.y - 12) {
        // magnes ciągnie kulkę do pontonu
        const krok = Math.min(odleglosc, 160 * dt);
        const nx = x + ((ponton.x - x) / odleglosc) * krok;
        o.y += ((ponton.y - o.y) / odleglosc) * krok;
        o.dx = nx - srodekRzeki(o.y);
      }
      if (Math.hypot(xObiektu(o) - ponton.x, o.y - ponton.y) < 12) zlapKulke(o);
      else if (!o.minieta && o.y < ponton.y - 14) {
        // przepuszczona kulka psuje kombo
        o.minieta = true;
        if (kombo >= 3) dodajNapis('kombo przepadło', ponton.x, ponton.y + 26, '#a9a3d9', 0.9);
        kombo = 0;
      }
    } else if (o.typ === 'moc') {
      if (odleglosc < 13) wezMoc(o);
    } else if (o.typ === 'kamien') {
      if (zderzenieZKolem(x, o.y, o.r)) uderzenie(o, x);
    } else if (o.typ === 'kloda') {
      if (zderzenieZProstokatem(x, o.y, o.dl / 2, 3.5)) uderzenie(o, x);
    } else if (o.typ === 'wir') {
      if (odleglosc < o.r && ochrona <= 0) {
        // wir wciąga ponton do środka i kręci nim
        wWirze = true;
        if (!o.slychac) {
          o.slychac = true;
          dzwiekWiru();
        }
        const sila = 1 - odleglosc / o.r;
        ponton.vx += (Math.sign(x - ponton.x) * 230 * sila) * dt;
        ponton.krecenie += sila * 25 * dt;
        if (odleglosc < 5) {
          uderzenie(o, x);
          ponton.vx = (Math.sign(ponton.x - x) || 1) * 95;
        }
      }
    }
  }
  obiekty = obiekty.filter((o) => !o.usun && o.y > kamI - 40);
}


// =====================================================
//   KROPLE, ISKIERKI I NAPISY
// =====================================================
function nowaKropla(x, y, vx, vy, kolor, zycie = 0.5) {
  return { x, y, vx, vy, kolor, zycie, max: zycie };
}

function chlapnij(x, y, ile, kolor) {
  for (let i = 0; i < ile; i++) {
    czastki.push(nowaKropla(x + losowa(-3, 3), y + losowa(-3, 3), losowa(-40, 40), losowa(-25, 45), i % 3 ? kolor : '#ffffff', losowa(0.3, 0.6)));
  }
}

function aktualizujEfekty(dt) {
  for (const c of czastki) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vx *= Math.pow(0.1, dt);
    c.vy *= Math.pow(0.1, dt);
    c.zycie -= dt;
  }
  czastki = czastki.filter((c) => c.zycie > 0);
  for (const n of napisy) {
    n.zycie -= dt;
    n.y += 18 * dt;
  }
  napisy = napisy.filter((n) => n.zycie > 0);
  if (trzesienie > 0) trzesienie = Math.max(0, trzesienie - dt);
  if (napisPoziomu > 0) napisPoziomu = Math.max(0, napisPoziomu - dt);
}


// =====================================================
//   GRA – start, poziomy, koniec
// =====================================================
function nowaGra() {
  punkty = 0;
  zycia = U.zycia;
  poziom = 1;
  kombo = 0;
  najdluzszeKombo = 0;
  kulkiZlapane = 0;
  nowyRekord = false;
  ponton = nowyPonton();
  ponton.x = srodekRzeki(0);
  obiekty = [];
  czastki = [];
  napisy = [];
  magnes = 0;
  banka = false;
  ochrona = 0;
  turboPaliwo = 1;
  turboWlaczone = false;
  nastepnyWzor = 70;
  nastepnaMoc = 420;
  napisPoziomu = 2.5;
  kamI = Math.round(ponton.y - L.odDolu);
  stan = 'gra';
  wlaczMuzyke(kraina(ponton.y));
}

function nowyPoziom() {
  poziom++;
  punkty += U.punktyZaMete;
  napisPoziomu = 3;
  turboPaliwo = 1;
  dodajNapis(`Meta! +${U.punktyZaMete}`, ponton.x, ponton.y + 20, '#ffffff', 1.4);
  dzwiekPoziomu();
  wlaczMuzyke(kraina(ponton.y), 0.7);   // nowa kraina = nowa melodia (po fanfarze)
  const kolory = ['#ff5a5f', '#ffd23f', '#3ddc97', '#4cc9f0', '#c77dff', '#ffffff'];
  for (let i = 0; i < 40; i++) {
    czastki.push(nowaKropla(ponton.x + losowa(-50, 50), ponton.y + losowa(0, 30), losowa(-30, 30), losowa(-20, 40), kolory[i % kolory.length], losowa(0.8, 1.4)));
  }
}

function koniecGry() {
  stan = 'koniec';
  koniecOd = czas;
  magnes = 0;
  turboWlaczone = false;
  wlaczMuzyke(null);
  if (punkty > rekord) {
    rekord = punkty;
    nowyRekord = true;
    zapiszRekord(rekord);
  }
  dzwiekKonca();
}

function aktualizujGre(dt) {
  sterujPontonem(dt);
  plynPontonem(dt);
  kamI = Math.round(ponton.y - L.odDolu);
  if (nrKrainy(ponton.y) + 1 > poziom) nowyPoziom();
  generujRzeke();
  aktualizujObiekty(dt);
  if (magnes > 0) magnes = Math.max(0, magnes - dt);
  if (ochrona > 0) ochrona = Math.max(0, ochrona - dt);
}

// Na ekranie startowym i po końcu gry ponton sam spokojnie płynie
function aktualizujDryf(dt) {
  turboWlaczone = false;
  wWirze = false;
  ponton.vx += ((srodekRzeki(ponton.y + 30) - ponton.x) * 2 - ponton.vx) * Math.min(1, dt * 2);
  ponton.v += ((stan === 'start' ? 30 : 15) - ponton.v) * Math.min(1, dt);
  plynPontonem(dt);
  kamI = Math.round(ponton.y - L.odDolu);
}


// =====================================================
//   STEROWANIE
// =====================================================
let przyciski = [];   // gdzie na ekranie są przyciski z okienka (żeby dało się je kliknąć)

function idzDoMenu() {
  window.location.href = '../index.html';
}

// Który przycisk jest pod palcem albo myszką
function przyciskPod(x, y) {
  return przyciski.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) || null;
}

function elementMenu(fs) {
  return { przyciski: [{ tekst: '← Menu gier (Q)', akcja: idzDoMenu }], rozmiar: fs * 0.9 };
}

// Przyciski do muzyki i dźwięku – na telefonie nie ma klawiszy M i N
function elementDzwieku(fs) {
  return {
    przyciski: [
      { tekst: muzykaWlaczona && !wyciszone ? '🎵 Muzyka: tak (N)' : '🎵 Muzyka: nie (N)', akcja: przelaczMuzyke, wylaczony: !muzykaWlaczona || wyciszone },
      { tekst: wyciszone ? '🔇 Dźwięk: nie (M)' : '🔊 Dźwięk: tak (M)', akcja: przelaczDzwiek, wylaczony: wyciszone },
    ],
    rozmiar: fs * 0.85,
  };
}

function akcjaGlowna() {
  if (stan === 'start') nowaGra();
  else if (stan === 'pauza') stan = 'gra';
  else if (stan === 'koniec' && czas - koniecOd > 1) nowaGra();   // sekunda przerwy, żeby nie zacząć przez przypadek
}

function przelaczPauze() {
  if (stan === 'gra') stan = 'pauza';
  else if (stan === 'pauza') stan = 'gra';
}

const KLAWISZE = {
  ArrowLeft: 'lewo', KeyA: 'lewo',
  ArrowRight: 'prawo', KeyD: 'prawo',
  Space: 'turbo', ArrowUp: 'turbo', KeyW: 'turbo',
};

window.addEventListener('keydown', (e) => {
  const co = KLAWISZE[e.code];
  if (co || e.code === 'Enter') e.preventDefault();
  if (e.code === 'Escape' || e.code === 'KeyP') {
    przelaczPauze();
    return;
  }
  if (e.code === 'KeyM') {
    przelaczDzwiek();
    return;
  }
  if (e.code === 'KeyN') {
    przelaczMuzyke();
    return;
  }
  if (e.code === 'KeyQ' && stan !== 'gra') {
    idzDoMenu();
    return;
  }
  if (stan !== 'gra') {
    if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) akcjaGlowna();
    else if (co && co !== 'turbo' && stan === 'start') nowaGra();
    if (stan !== 'gra') return;
  }
  if (co) wcisniete[co] = true;
});

window.addEventListener('keyup', (e) => {
  const co = KLAWISZE[e.code];
  if (co) wcisniete[co] = false;
});

// Gdzie jest przycisk TURBO (na telefonie)
function przyciskTurbo() {
  return { x: L.W - L.R - 18, y: L.H - L.R - 18, r: L.R };
}

function wPrzyciskuTurbo(x, y) {
  if (!dotykowe) return false;
  const p = przyciskTurbo();
  return Math.hypot(x - p.x, y - p.y) < p.r * 1.25;
}

// Palec albo myszka: trzymaj tam, dokąd ma płynąć ponton
plotno.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  przygotujDzwiek();
  if (e.pointerType === 'touch') dotykowe = true;
  if (stan !== 'gra') {
    const p = przyciskPod(e.clientX, e.clientY);
    if (p) p.akcja();
    else akcjaGlowna();
    return;
  }
  if (e.clientY < L.hudH) {   // stuknięcie w górny pasek = pauza
    przelaczPauze();
    return;
  }
  if (wPrzyciskuTurbo(e.clientX, e.clientY)) {
    dotykTurbo = e.pointerId;
  } else {
    dotykSter = e.pointerId;
    celPalca = xNaRzece(e.clientX);
  }
  try {
    plotno.setPointerCapture(e.pointerId);
  } catch (err) {
    // trudno – zadziała i bez tego
  }
});

plotno.addEventListener('pointermove', (e) => {
  if (e.pointerId === dotykSter) celPalca = xNaRzece(e.clientX);
});

function puscPalec(e) {
  if (e.pointerId === dotykTurbo) dotykTurbo = null;
  if (e.pointerId === dotykSter) {
    dotykSter = null;
    celPalca = null;
  }
}
plotno.addEventListener('pointerup', puscPalec);
plotno.addEventListener('pointercancel', puscPalec);
plotno.addEventListener('contextmenu', (e) => e.preventDefault());

// Gdy przełączysz kartę albo okno – gra sama się pauzuje
function pauzaPrzyWyjsciu() {
  if (stan === 'gra') stan = 'pauza';
  wcisniete.lewo = wcisniete.prawo = wcisniete.turbo = false;
  dotykSter = dotykTurbo = celPalca = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauzaPrzyWyjsciu();
});
window.addEventListener('blur', pauzaPrzyWyjsciu);
window.addEventListener('resize', dopasujRozmiar);


// =====================================================
//   RYSOWANIE PIKSELI – narzędzia
// =====================================================
const pamiec = new Map();   // gotowe obrazki (żeby nie rysować ich od nowa co klatkę)

function nowePlotno(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function zrobObrazek(siatka, kolory) {
  const c = nowePlotno(siatka[0].length, siatka.length);
  const x = c.getContext('2d');
  for (let r = 0; r < siatka.length; r++) {
    for (let k = 0; k < siatka[r].length; k++) {
      const z = siatka[r][k];
      if (z === '.' || !kolory[z]) continue;
      x.fillStyle = kolory[z];
      x.fillRect(k, r, 1, 1);
    }
  }
  return c;
}

function obraz(klucz, siatka, kolory) {
  let o = pamiec.get(klucz);
  if (!o) {
    o = zrobObrazek(siatka, kolory);
    pamiec.set(klucz, o);
  }
  return o;
}

// Obrazek tak, że (x, y) to środek
function rysujNaSrodku(o, x, y) {
  b.drawImage(o, Math.round(x - o.width / 2), Math.round(y - o.height / 2));
}

// Obrazek tak, że (x, y) to środek dołu (drzewa stoją na ziemi)
function rysujNaZiemi(o, x, y) {
  b.fillStyle = 'rgba(0,0,0,0.18)';
  b.fillRect(Math.round(x - o.width / 2) + 1, y, o.width - 2, 1);
  b.drawImage(o, Math.round(x - o.width / 2), y - o.height + 1);
}

function pProst(x, y, w, h, kolor) {
  b.fillStyle = kolor;
  b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pKolo(cx, cy, r, kolor) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  r = Math.max(0, Math.round(r));
  b.fillStyle = kolor;
  for (let dy = -r; dy <= r; dy++) {
    const h = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy + r * 0.6)));
    b.fillRect(cx - h, cy + dy, 2 * h + 1, 1);
  }
}

function pOkrag(cx, cy, r, kolor) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  r = Math.max(1, Math.round(r));
  b.fillStyle = kolor;
  for (let dy = -r; dy <= r; dy++) {
    const h = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy + r * 0.6)));
    b.fillRect(cx - h, cy + dy, 1, 1);
    b.fillRect(cx + h, cy + dy, 1, 1);
  }
  for (let dx = -r; dx <= r; dx++) {
    const v = Math.round(Math.sqrt(Math.max(0, r * r - dx * dx + r * 0.6)));
    b.fillRect(cx + dx, cy - v, 1, 1);
    b.fillRect(cx + dx, cy + v, 1, 1);
  }
}

// Ciemniejszy kolor (ile: 1 = taki sam, 0.5 = o połowę ciemniejszy)
function przyciemnij(hex, ile) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * ile);
  const g = Math.round(((n >> 8) & 255) * ile);
  const bl = Math.round((n & 255) * ile);
  return `rgb(${r}, ${g}, ${bl})`;
}

// Prostokąt ze ściętymi rogami (kłoda, kra)
function pBryla(x, y, w, h, kolor) {
  b.fillStyle = kolor;
  b.fillRect(x + 1, y, w - 2, 1);
  b.fillRect(x, y + 1, w, h - 2);
  b.fillRect(x + 1, y + h - 1, w - 2, 1);
}

function pLinia(x1, y1, x2, y2, kolor) {
  const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  b.fillStyle = kolor;
  for (let i = 0; i <= n; i++) {
    b.fillRect(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), 1, 1);
  }
}


// =====================================================
//   RYSOWANIE – rzeka i brzegi
// =====================================================
function rysujRzeke() {
  const fale = Math.floor(przeplyw);
  const iskra = Math.floor(czas * 5);
  for (let r = 0; r < L.bh; r++) {
    const y = kamI + L.bh - r;              // które miejsce rzeki jest w tym rzędzie pikseli
    const k = kraina(y);
    const sr = srodekRzeki(y);
    const pol = polowaRzeki(y);
    const lewy = bx(sr - pol);
    const prawy = bx(sr + pol);

    // ziemia i trawa po bokach
    b.fillStyle = k.brzeg;
    b.fillRect(0, r, lewy, 1);
    b.fillRect(prawy, r, L.bw - prawy, 1);
    if (losowe(y * 1.37) < 0.35) {
      b.fillStyle = k.brzeg2;
      b.fillRect(lewy - 6 - Math.floor(losowe(y * 2.1) * L.bw * 0.5), r, 2, 1);
      b.fillRect(prawy + 5 + Math.floor(losowe(y * 3.3) * L.bw * 0.5), r, 2, 1);
    }
    if (losowe(y * 0.71) < 0.15) {
      b.fillStyle = k.brzeg3;
      b.fillRect(lewy - 8 - Math.floor(losowe(y * 4.7) * L.bw * 0.5), r, 1, 1);
      b.fillRect(prawy + 7 + Math.floor(losowe(y * 5.9) * L.bw * 0.5), r, 1, 1);
    }

    // brzeg: ciemna krawędź trawy i piasek
    b.fillStyle = k.brzeg2;
    b.fillRect(lewy - 4, r, 1, 1);
    b.fillRect(prawy + 3, r, 1, 1);
    b.fillStyle = k.piasek;
    b.fillRect(lewy - 3, r, 3, 1);
    b.fillRect(prawy, r, 3, 1);

    // woda (w środku troszkę ciemniejsza, bo głębiej)
    b.fillStyle = k.woda;
    b.fillRect(lewy, r, prawy - lewy, 1);
    const g = Math.round((prawy - lewy) * 0.28);
    b.fillStyle = k.glebia;
    b.fillRect(lewy + g, r, prawy - lewy - 2 * g, 1);

    // fale płyną razem z nurtem
    const q = y - fale;
    const h = losowe(q * 0.917);
    if (h < 0.13) {
      b.fillStyle = k.smuga;
      const xs = lewy + 4 + Math.floor(losowe(q * 3.7) * (prawy - lewy - 12));
      b.fillRect(xs, r, 2 + Math.floor(h * 40), 1);
    }
    // piana przy brzegu
    b.fillStyle = k.piana;
    if (losowe(y * 0.53 + iskra * 0.31) > 0.35) b.fillRect(lewy, r, 1, 1);
    if (losowe(y * 0.61 + iskra * 0.37) > 0.35) b.fillRect(prawy - 1, r, 1, 1);
  }
}

// Ozdoby na brzegu – zawsze w tych samych miejscach (liczone z „losowe”)
const KROK_OZDOB = 18;
function rysujOzdoby() {
  const od = Math.floor((kamI - 30) / KROK_OZDOB);
  const doN = Math.ceil((kamI + L.bh + 30) / KROK_OZDOB);
  for (let n = doN; n >= od; n--) {      // od najdalszych (u góry ekranu) do najbliższych
    for (const strona of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const z = n * 31.7 + strona * 7.3 + j * 13.1;
        if (losowe(z) > 0.5) continue;
        const y = n * KROK_OZDOB + Math.floor(losowe(z + 1) * KROK_OZDOB);
        const brzeg = srodekRzeki(y) + strona * polowaRzeki(y);
        const x = bx(brzeg + strona * (11 + j * 20 + losowe(z + 2) * 12));
        if (x < -20 || x > L.bw + 20) break;
        const k = kraina(y);
        rysujOzdobe(wylosujWage(k.ozdoby, losowe(z + 3)), k, x, by(y), z);
      }
    }
  }
}

function rysujOzdobe(rodzaj, k, x, y, z) {
  const nr = KRAINY.indexOf(k);
  if (rodzaj === 'sosna') rysujNaZiemi(obraz(`sosna${nr}`, SOSNA, k.sosna), x, y);
  else if (rodzaj === 'drzewo') rysujNaZiemi(obraz(`drzewo${nr}`, DRZEWO, k.drzewo), x, y);
  else if (rodzaj === 'krzak') rysujNaZiemi(obraz(`krzak${nr}`, KRZAK, k.krzak), x, y);
  else if (rodzaj === 'kaktus') rysujNaZiemi(obraz('kaktus', KAKTUS, k.kaktus), x, y);
  else if (rodzaj === 'skala') rysujNaZiemi(obraz(`skala${nr}`, KAMIEN_DUZY, k.skala), x, y);
  else if (rodzaj === 'kamyk') rysujNaZiemi(obraz(`kamyk${nr}`, KAMIEN_MALY, k.skala), x, y);
  else if (rodzaj === 'balwan') rysujNaZiemi(obraz('balwan', BALWAN, KOLORY_BALWANA), x, y);
  else if (rodzaj === 'babeczka') {
    const i = Math.floor(losowe(z + 4) * KOLORY_BABECZEK.length);
    rysujNaZiemi(obraz(`babeczka${i}`, BABECZKA, KOLORY_BABECZEK[i]), x, y);
  } else if (rodzaj === 'palma') rysujPalme(x, y, z);
  else if (rodzaj === 'lizak') rysujLizaka(x, y, z);
  else if (rodzaj === 'zaspa') rysujZaspe(x, y);
  else if (rodzaj === 'kwiat') rysujKwiat(x, y, k.kwiaty[Math.floor(losowe(z + 4) * k.kwiaty.length)]);
}

function rysujPalme(x, y, z) {
  const pochylenie = losowe(z + 5) < 0.5 ? -1 : 1;
  let tx = x;
  let ty = y;
  for (let i = 0; i < 15; i++) {
    tx = Math.round(x + (pochylenie * i * i) / 45);
    ty = y - i;
    pProst(tx - 1, ty, 3, 1, OBRYS);
    pProst(tx, ty, 1, 1, i % 3 === 0 ? '#5a3418' : '#9a6a3a');
  }
  for (const a of [-2.9, -2.3, -1.6, -0.85, -0.25]) {
    for (let t = 1; t < 10; t++) {
      const lx = tx + Math.cos(a) * t;
      const ly = ty + Math.sin(a) * t * 0.7 + t * t * 0.07;
      pProst(lx, ly, 2, 1, t > 7 ? '#1f7a34' : '#3fb84a');
      pProst(lx, ly + 1, 2, 1, '#155a26');
    }
  }
  pProst(tx - 1, ty + 1, 1, 1, '#5a3418');
  pProst(tx + 1, ty + 1, 1, 1, '#5a3418');
}

function rysujLizaka(x, y, z) {
  const [a, c] = KOLORY_LIZAKOW[Math.floor(losowe(z + 4) * KOLORY_LIZAKOW.length)];
  pProst(x - 1, y - 7, 3, 8, OBRYS);
  pProst(x, y - 7, 1, 7, '#ffffff');
  pKolo(x, y - 11, 5, OBRYS);
  pKolo(x, y - 11, 4, a);
  pOkrag(x, y - 11, 2, c);
  pProst(x, y - 11, 1, 1, c);
  pProst(x - 2, y - 14, 1, 1, '#ffffff');
}

function rysujZaspe(x, y) {
  const w = [7, 6, 5, 3];
  for (let i = 0; i < w.length; i++) pProst(x - w[i], y - i, w[i] * 2 + 1, 1, i === 0 ? '#c8dcf2' : '#ffffff');
  pProst(x - 2, y - 3, 2, 1, '#ffffff');
}

function rysujKwiat(x, y, kolor) {
  pProst(x, y - 1, 1, 2, '#2e8f3e');
  pProst(x - 1, y - 3, 1, 1, kolor);
  pProst(x + 1, y - 3, 1, 1, kolor);
  pProst(x, y - 4, 1, 1, kolor);
  pProst(x, y - 2, 1, 1, kolor);
  pProst(x, y - 3, 1, 1, kolor === '#ffd23f' ? '#ffffff' : '#ffd23f');
}

// Meta: szachownica w poprzek rzeki, słupki i chorągiewki
function rysujMety() {
  const od = Math.max(1, Math.floor((kamI - 20) / DL));
  const doN = Math.floor((kamI + L.bh + 30) / DL);
  for (let n = od; n <= doN; n++) {
    const wy = n * DL;
    const y = by(wy);
    const sr = srodekRzeki(wy);
    const pol = polowaRzeki(wy);
    const l = bx(sr - pol);
    const p = bx(sr + pol);
    for (let x = l; x < p; x += 3) {
      for (let w = 0; w < 2; w++) {
        pProst(x, y - 3 + w * 3, Math.min(3, p - x), 3, (Math.floor((x - l) / 3) + w) % 2 ? OBRYS : '#ffffff');
      }
    }
    const kolory = ['#ff5a5f', '#ffd23f', '#3ddc97', '#4cc9f0', '#c77dff'];
    const ile = Math.floor((p - l + 8) / 6);
    for (let i = 0; i <= ile; i++) {
      const t = i / ile;
      const cx = l - 4 + t * (p - l + 8);
      const cy = y - 22 + Math.sin(t * Math.PI) * 5;
      pProst(cx, cy, 1, 1, '#ffffff');
      if (i < ile) {
        pProst(cx + 1, cy + 1, 3, 2, kolory[i % kolory.length]);
        pProst(cx + 2, cy + 3, 1, 1, kolory[i % kolory.length]);
      }
    }
    for (const sx of [l - 5, p + 4]) {
      pProst(sx - 1, y - 24, 3, 25, OBRYS);
      pProst(sx, y - 23, 1, 23, '#ffffff');
      const machanie = Math.floor(czas * 6) % 2;
      pProst(sx + 1, y - 24, 7, 5, OBRYS);
      pProst(sx + 1, y - 23, 6 - machanie, 3, '#ff5a5f');
    }
  }
}


// =====================================================
//   RYSOWANIE – kulki, przeszkody, znajdźki
// =====================================================
function rysujKulke(o, x, y) {
  const k = kraina(o.y);
  const bujanie = Math.sin(czas * 3 + o.faza) > 0 ? 1 : 0;
  // kółko na wodzie pod kulką
  pProst(x - 4, y + 3, 9, 1, k.smuga);
  pProst(x - 3, y + 4, 7, 1, k.smuga);
  const nazwa = o.zolta ? 'zolta' : 'czerwona';
  rysujNaSrodku(obraz(`kulka-${nazwa}`, KULKA, KOLORY_KULEK[nazwa]), x, y - bujanie);
  if (o.zolta && Math.sin(czas * 6 + o.faza) > 0.85) pProst(x + 3, y - 5, 1, 1, '#ffffff');
}

function rysujKamien(o, x, y) {
  const k = kraina(o.y);
  const iskra = Math.floor(czas * 6);
  // piana dookoła kamienia
  const r = o.r + 2;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    if (losowe(i * 3.1 + iskra * 0.7 + o.dx) < 0.6) pProst(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 1, 1, k.piana);
  }
  // ślad piany za kamieniem
  for (let i = 1; i < 5; i++) {
    if (losowe(i * 1.7 + iskra * 0.3) < 0.7) {
      pProst(x - o.r + 1 - i, y - o.r - i * 2, 1, 1, k.piana);
      pProst(x + o.r - 1 + i, y - o.r - i * 2, 1, 1, k.piana);
    }
  }
  const nr = KRAINY.indexOf(k);
  rysujNaSrodku(o.duzy ? obraz(`kamienD${nr}`, KAMIEN_DUZY, k.kamien) : obraz(`kamienM${nr}`, KAMIEN_MALY, k.kamien), x, y);
}

function rysujKlode(o, x, y) {
  const k = kraina(o.y);
  const dl = o.dl;
  const x0 = Math.round(x - dl / 2);
  if (o.kra) {
    const y0 = Math.round(y - 4);
    pProst(x0 - 1, y0 + 8, dl + 2, 1, k.piana);
    pBryla(x0, y0, dl, 9, OBRYS);
    pBryla(x0 + 1, y0 + 1, dl - 2, 7, '#e8f6ff');
    pProst(x0 + 1, y0 + 6, dl - 2, 2, '#b4d8f6');
    pProst(x0 + 3, y0 + 2, Math.round(dl * 0.4), 1, '#ffffff');
    pProst(x0 + Math.round(dl * 0.6), y0 + 4, 3, 1, '#c8e6fa');
    return;
  }
  const y0 = Math.round(y - 3);
  // piana na końcach kłody
  if (Math.floor(czas * 6) % 2) {
    pProst(x0 - 2, y0 + 2, 1, 1, k.piana);
    pProst(x0 + dl + 1, y0 + 4, 1, 1, k.piana);
  } else {
    pProst(x0 - 2, y0 + 4, 1, 1, k.piana);
    pProst(x0 + dl + 1, y0 + 2, 1, 1, k.piana);
  }
  pBryla(x0, y0, dl, 7, OBRYS);
  pProst(x0 + 1, y0 + 1, dl - 2, 5, '#8a5a2e');
  pProst(x0 + 1, y0 + 1, dl - 2, 1, '#b07a44');
  pProst(x0 + 1, y0 + 5, dl - 2, 1, '#5a3418');
  for (let i = 5; i < dl - 5; i += 5) pProst(x0 + i, y0 + 2 + ((i / 5) % 2), 2, 1, '#5a3418');
  // końce – widać słoje
  for (const ex of [x0 + 1, x0 + dl - 3]) {
    pProst(ex, y0 + 1, 2, 5, '#e0b07a');
    pProst(ex + (ex === x0 + 1 ? 0 : 1), y0 + 3, 1, 1, '#a8743c');
  }
  // gałązka z listkiem
  const gx = x0 + Math.round(dl * 0.35);
  pProst(gx, y0 - 2, 1, 2, '#5a3418');
  pProst(gx - 1, y0 - 3, 2, 1, '#3fae4a');
}

function rysujWir(o, x, y) {
  const k = kraina(o.y);
  pKolo(x, y, 12, przyciemnij(k.glebia, 0.88));
  pKolo(x, y, 7, przyciemnij(k.glebia, 0.72));
  pKolo(x, y, 3, przyciemnij(k.glebia, 0.5));
  for (let ramie = 0; ramie < 2; ramie++) {
    for (let i = 0; i < 24; i++) {
      const a = i * 0.42 + ramie * Math.PI - czas * 5;
      const r = 1.5 + i * 0.45;
      pProst(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 1, 1, i % 3 === 0 ? k.piana : k.smuga);
    }
  }
  // zewnętrzny krąg – tu wir zaczyna wciągać
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 - czas * 2;
    if (i % 2) pProst(x + Math.cos(a) * 19, y + Math.sin(a) * 15, 1, 1, k.smuga);
  }
  pProst(x - 1, y - 1, 2, 2, OBRYS);
}

function rysujBanke(x, y, r) {
  pOkrag(x, y, r, '#c8f6ff');
  pProst(x - Math.round(r * 0.5), y - Math.round(r * 0.6), 2, 1, '#ffffff');
  pProst(x - Math.round(r * 0.6), y - Math.round(r * 0.4), 1, 2, '#ffffff');
}

function rysujMoc(o, x, y) {
  const bujanie = Math.sin(czas * 3 + o.faza) > 0 ? 1 : 0;
  // błyszczący krąg – żeby było widać, że to znajdźka
  const r = 8 + (Math.sin(czas * 5) > 0 ? 1 : 0);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + czas * 2;
    pProst(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, i % 2 ? '#ffffff' : '#ffd23f');
  }
  if (o.rodzaj === 'magnes') rysujNaSrodku(obraz('magnes', MAGNES, KOLORY_MAGNESU), x, y - bujanie);
  else if (o.rodzaj === 'serce') rysujNaSrodku(obraz('serce', SERCE, KOLORY_SERCA), x, y - bujanie);
  else rysujBanke(x, y - bujanie, 4);
}

function rysujObiekty() {
  // najpierw wiry (są pod wodą), potem reszta
  for (const o of obiekty) if (o.typ === 'wir') rysujWir(o, bx(xObiektu(o)), by(o.y));
  for (const o of obiekty) {
    const x = bx(xObiektu(o));
    const y = by(o.y);
    if (y < -20 || y > L.bh + 20) continue;
    if (o.typ === 'kamien') rysujKamien(o, x, y);
    else if (o.typ === 'kloda') rysujKlode(o, x, y);
  }
  for (const o of obiekty) {
    const x = bx(xObiektu(o));
    const y = by(o.y);
    if (y < -20 || y > L.bh + 20) continue;
    if (o.typ === 'kulka') rysujKulke(o, x, y);
    else if (o.typ === 'moc') rysujMoc(o, x, y);
  }
}


// =====================================================
//   RYSOWANIE – ponton z wiosłem
// =====================================================
const kompozycja = nowePlotno(40, 35);
const kk = kompozycja.getContext('2d');

function rysujPonton() {
  const x = bx(ponton.x);
  const y = by(ponton.y);
  const k = kraina(ponton.y);

  // ślad na wodzie za pontonem
  const dlugoscSladu = Math.round(4 + ponton.v / 10);
  for (let i = 1; i < dlugoscSladu; i++) {
    if (losowe(i * 2.3 + Math.floor(czas * 8)) < 0.25) continue;
    pProst(x - 6 - Math.round(i * 0.7), y + 11 + i, 1, 1, k.piana);
    pProst(x + 6 + Math.round(i * 0.7), y + 11 + i, 1, 1, k.piana);
  }

  if (magnes > 0) {
    // kropki dookoła pokazują, jak daleko sięga magnes
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + czas;
      if (i % 2 === 0) pProst(x + Math.cos(a) * U.zasiegMagnesu, y + Math.sin(a) * U.zasiegMagnesu, 1, 1, magnes < 2 && Math.floor(czas * 8) % 2 ? k.smuga : '#ff9a9a');
    }
  }

  // migamy po zderzeniu
  const widac = ochrona <= 0 || Math.floor(czas * 12) % 2 === 0;
  if (widac) {
    kk.clearRect(0, 0, kompozycja.width, kompozycja.height);
    kk.drawImage(obraz('ponton', PONTON, KOLORY_PONTONU), 11, 5);
    // wiosło: przy skręcaniu wiosłujesz po przeciwnej stronie
    const cykl = Math.floor(ponton.wioslo / (Math.PI * 2));
    let strona = cykl % 2 ? 1 : -1;
    if (ponton.vx < -25) strona = 1;
    if (ponton.vx > 25) strona = -1;
    const t = (ponton.wioslo / (Math.PI * 2)) % 1;
    const wWodzie = t < 0.6;
    const ruch = wWodzie ? -6 + (t / 0.6) * 12 : 6 - ((t - 0.6) / 0.4) * 12;
    const rx = 20 - strona * 2;
    const ry = 18;
    const px = 20 + strona * 15;
    const py = Math.round(19 + ruch);
    kk.fillStyle = '#5a3418';
    const n = Math.max(Math.abs(px - rx), Math.abs(py - ry), 1);
    for (let i = 0; i <= n; i++) kk.fillRect(Math.round(rx + ((px - rx) * i) / n), Math.round(ry + ((py - ry) * i) / n), 1, 1);
    kk.fillStyle = OBRYS;
    kk.fillRect(px - 1, py - 3, 3, 6);
    kk.fillStyle = '#ffd23f';
    kk.fillRect(px, py - 2, 1, 4);
    if (wWodzie && stan === 'gra' && Math.random() < 0.3) {
      czastki.push(nowaKropla(ponton.x + (px - 20), ponton.y - (py - 18), losowa(-8, 8), -losowa(5, 20), k.piana, 0.3));
    }

    b.save();
    b.translate(x, y);
    const kat = Math.round((ponton.kat + ponton.obrot) / 0.12) * 0.12;   // obracamy skokami – jak w starych grach
    b.rotate(kat);
    b.drawImage(kompozycja, -20, -18);
    b.restore();
  }

  if (banka) {
    b.globalAlpha = 0.25;
    pKolo(x, y, 16, '#c8f6ff');
    b.globalAlpha = 1;
    rysujBanke(x, y, 16 + (Math.sin(czas * 4) > 0 ? 1 : 0));
  }
}

function rysujCzastki() {
  for (const c of czastki) {
    b.globalAlpha = Math.min(1, (c.zycie / c.max) * 1.5);
    pProst(bx(c.x), by(c.y), 1, 1, c.kolor);
  }
  b.globalAlpha = 1;
}


// =====================================================
//   RYSOWANIE NA EKRANIE – napisy, pasek, okienka
// =====================================================
function sciezkaZaokraglona(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function czcionka(rozmiar, gruba) {
  return `${gruba ? '700 ' : ''}${Math.round(rozmiar)}px "Segoe UI", system-ui, -apple-system, sans-serif`;
}

// Serce: (x, y) to środek górnej krawędzi
function serce(x, y, szer, wys, kolor) {
  const gora = wys * 0.3;
  ctx.beginPath();
  ctx.moveTo(x, y + gora);
  ctx.bezierCurveTo(x, y, x - szer / 2, y, x - szer / 2, y + gora);
  ctx.bezierCurveTo(x - szer / 2, y + (wys + gora) / 2, x, y + (wys + gora) / 2, x, y + wys);
  ctx.bezierCurveTo(x, y + (wys + gora) / 2, x + szer / 2, y + (wys + gora) / 2, x + szer / 2, y + gora);
  ctx.bezierCurveTo(x + szer / 2, y, x, y, x, y + gora);
  ctx.closePath();
  ctx.fillStyle = kolor;
  ctx.fill();
}

function zawijajTekst(tekst, maxSzer) {
  const slowa = tekst.split(' ');
  const linie = [];
  let linia = '';
  for (const s of slowa) {
    const proba = linia ? linia + ' ' + s : s;
    if (linia && ctx.measureText(proba).width > maxSzer) {
      linie.push(linia);
      linia = s;
    } else {
      linia = proba;
    }
  }
  if (linia) linie.push(linia);
  return linie;
}

function migotanie() {
  return 0.45 + 0.55 * Math.abs(Math.sin(czas * 3));
}

function slowoSerca(n) {
  if (n === 1) return 'serce';
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'serca';
  return 'serc';
}

function napisZObwodka(tekst, x, y, rozmiar, kolor, obwodka = 5) {
  ctx.font = czcionka(rozmiar, true);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = obwodka;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(10,8,30,0.75)';
  ctx.strokeText(tekst, x, y);
  ctx.fillStyle = kolor;
  ctx.fillText(tekst, x, y);
}

function rysujNapisy() {
  for (const n of napisy) {
    ctx.globalAlpha = Math.min(1, n.zycie * 2.5);
    napisZObwodka(n.tekst, bx(n.x) * L.skala, by(n.y) * L.skala, L.fs * n.rozmiar, n.kolor, 4);
  }
  ctx.globalAlpha = 1;
}

function rysujNapisPoziomu() {
  if (napisPoziomu <= 0 || stan !== 'gra') return;
  ctx.globalAlpha = Math.min(1, napisPoziomu / 0.6);
  const y = L.hudH + (L.H - L.hudH) * 0.3;
  napisZObwodka(`Poziom ${poziom}`, L.W / 2, y, L.fs * 2.6, '#ffffff', 8);
  napisZObwodka(kraina(ponton.y).nazwa, L.W / 2, y + L.fs * 2.5, L.fs * 1.7, '#ffd23f', 6);
  ctx.globalAlpha = 1;
}

function rysujPasek() {
  const { W, hudH, fs } = L;
  const hudW = Math.min(W, 820);
  const hudX = (W - hudW) / 2;
  const g = ctx.createLinearGradient(0, 0, 0, hudH);
  g.addColorStop(0, '#16143a');
  g.addColorStop(1, '#0e0d28');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, hudH);
  ctx.fillStyle = 'rgba(180,160,255,0.25)';
  ctx.fillRect(0, hudH - 1, W, 1);

  // serca
  const ileSerc = Math.max(U.zycia, zycia);
  const s = Math.round(hudH * 0.4);
  for (let i = 0; i < ileSerc; i++) {
    serce(hudX + 14 + s / 2 + i * (s + 6), hudH / 2 - s / 2 + 1, s, s, i < zycia ? '#ff4d6d' : 'rgba(255,255,255,0.15)');
  }
  const lewaSzer = 14 + ileSerc * (s + 6);

  // punkty i ikona pauzy
  const prawy = hudX + hudW - 14;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(prawy - 12, hudH / 2 - 8, 4, 16);
  ctx.fillRect(prawy - 4, hudH / 2 - 8, 4, 16);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = czcionka(fs * 1.25, true);
  ctx.fillStyle = '#ffd23f';
  const tekstPunktow = `${punkty} pkt`;
  ctx.fillText(tekstPunktow, prawy - 22, hudH / 2);
  const prawaSzer = 22 + 14 + ctx.measureText(tekstPunktow).width;

  // na środku: poziom, kraina i kombo
  const miejsce = hudW - 2 * Math.max(lewaSzer, prawaSzer) - 12;
  if (miejsce > 40) {
    ctx.textAlign = 'center';
    const glowny = stan === 'start' ? 'Spływ pontonem' : `Poziom ${poziom} · ${kraina(ponton.y).nazwa}`;
    let rozmiar = fs * 1.05;
    ctx.font = czcionka(rozmiar, true);
    const szer = ctx.measureText(glowny).width;
    if (szer > miejsce) ctx.font = czcionka(Math.max(8, (rozmiar * miejsce) / szer), true);
    ctx.fillStyle = '#e4ddff';
    ctx.fillText(glowny, W / 2, hudH * 0.36);

    const m = mnoznik();
    let drugi = kombo >= 2 ? `Kombo: ${kombo}${m > 1 ? `  ·  punkty ×${m}` : ''}` : `Kulki: ${kulkiZlapane}`;
    if (wyciszone) drugi += ' · dźwięk wył. (M)';
    else if (!muzykaWlaczona) drugi += ' · muzyka wył. (N)';
    rozmiar = fs * 0.78;
    ctx.font = czcionka(rozmiar, kombo >= 2);
    const szer2 = ctx.measureText(drugi).width;
    if (szer2 > miejsce) ctx.font = czcionka(Math.max(8, (rozmiar * miejsce) / szer2), kombo >= 2);
    ctx.fillStyle = m >= 4 ? '#ff9f1c' : m === 3 ? '#ffd23f' : m === 2 ? '#3ddc97' : kombo >= 2 ? '#e4ddff' : '#9b93cf';
    ctx.fillText(drugi, W / 2, hudH * 0.72);
  }
}

// Pigułka z napisem i paskiem (turbo, magnes, bańka)
function pigulka(x, y, w, h, tekst, kolor, ulamek) {
  sciezkaZaokraglona(x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(14,13,40,0.82)';
  ctx.fill();
  if (ulamek > 0) {
    ctx.save();
    sciezkaZaokraglona(x, y, w, h, h / 2);
    ctx.clip();
    ctx.fillStyle = kolor;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(x, y, w * ulamek, h);
    ctx.restore();
  }
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = kolor;
  sciezkaZaokraglona(x, y, w, h, h / 2);
  ctx.stroke();
  ctx.font = czcionka(h * 0.5, true);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(tekst, x + w / 2, y + h / 2 + 1);
}

function rysujWskazniki() {
  if (stan !== 'gra' && stan !== 'pauza') return;
  const h = Math.round(L.fs * 1.8);
  const w = Math.round(L.fs * 8);
  const x = 12;
  let y = L.H - h - 12;
  if (!dotykowe) {
    const kolor = turboWlaczone ? '#ffd23f' : turboPaliwo < 1 ? '#ff9f1c' : '#ffd23f';
    pigulka(x, y, w, h, turboWlaczone ? 'TURBO!' : 'Turbo – SPACJA', kolor, turboPaliwo);
    y -= h + 8;
  }
  if (magnes > 0) {
    pigulka(x, y, w, h, `🧲 Magnes ${Math.ceil(magnes)}`, '#ff6b6b', magnes / U.czasMagnesu);
    y -= h + 8;
  }
  if (banka) pigulka(x, y, w, h, '🫧 Bańka', '#9ff0ff', 1);

  // przycisk TURBO na telefonie
  if (dotykowe) {
    const p = przyciskTurbo();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = turboWlaczone ? 'rgba(255,210,63,0.45)' : 'rgba(14,13,40,0.7)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * turboPaliwo);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffd23f';
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.font = czcionka(p.r * 0.38, true);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TURBO', p.x, p.y);
  }
}

// Na telefonie przyciski są wyższe, żeby łatwo trafić palcem
function wysokoscPrzycisku(rozmiar) {
  return Math.max(rozmiar * 2, dotykowe ? 40 : 0);
}

// Okienko na środku (start, pauza, koniec gry)
function rysujOkienko(elementy) {
  ctx.fillStyle = 'rgba(5, 6, 18, 0.55)';
  ctx.fillRect(0, L.hudH, L.W, L.H - L.hudH);

  const szer = Math.min(L.W - 24, 540);
  const wewn = szer - 40;
  const wiersze = [];
  let wys = 0;
  for (const el of elementy) {
    if (el.odstep) {
      wiersze.push(el);
      wys += el.odstep;
      continue;
    }
    if (el.przyciski) {
      // przyciski stoją obok siebie, a jak się nie mieszczą – jeden pod drugim
      ctx.font = czcionka(el.rozmiar, true);
      const odstep = el.rozmiar;
      const szerokosci = el.przyciski.map((p) => ctx.measureText(p.tekst).width + el.rozmiar * (dotykowe ? 3 : 2));
      const razem = szerokosci.reduce((a, c) => a + c, 0) + odstep * (szerokosci.length - 1);
      const rzedy = razem <= wewn ? [el.przyciski.map((p, i) => ({ ...p, w: szerokosci[i] }))]
        : el.przyciski.map((p, i) => [{ ...p, w: szerokosci[i] }]);
      for (const rzad of rzedy) {
        const h = Math.max(el.rozmiar * 2.6, wysokoscPrzycisku(el.rozmiar) + 8);
        wiersze.push({ rzad, rozmiar: el.rozmiar, odstepPrzyciskow: odstep, h });
        wys += h;
      }
      continue;
    }
    ctx.font = czcionka(el.rozmiar, el.gruba);
    for (const linia of zawijajTekst(el.tekst, wewn)) {
      const h = el.rozmiar * 1.35;
      wiersze.push({ ...el, tekst: linia, h });
      wys += h;
    }
  }

  const panelH = wys + 40;
  const x = (L.W - szer) / 2;
  const y = Math.max(L.hudH + 8, L.hudH + (L.H - L.hudH - panelH) / 2);

  ctx.save();
  ctx.shadowColor = 'rgba(46, 196, 182, 0.45)';
  ctx.shadowBlur = 30;
  sciezkaZaokraglona(x, y, szer, panelH, 18);
  ctx.fillStyle = 'rgba(24, 21, 56, 0.96)';
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(46, 196, 182, 0.45)';
  sciezkaZaokraglona(x, y, szer, panelH, 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let yy = y + 20;
  for (const w of wiersze) {
    if (w.odstep) {
      yy += w.odstep;
      continue;
    }
    if (w.rzad) {
      // przyciski w kształcie pigułki – zapamiętujemy, gdzie są, żeby dało się je kliknąć
      ctx.font = czcionka(w.rozmiar, true);
      const bh = wysokoscPrzycisku(w.rozmiar);
      const razem = w.rzad.reduce((a, p) => a + p.w, 0) + w.odstepPrzyciskow * (w.rzad.length - 1);
      let px = L.W / 2 - razem / 2;
      const py = yy + (w.h - bh) / 2;
      for (const p of w.rzad) {
        sciezkaZaokraglona(px, py, p.w, bh, bh / 2);
        ctx.fillStyle = p.wylaczony ? 'rgba(255,255,255,0.05)' : 'rgba(180,160,255,0.15)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = p.wylaczony ? 'rgba(180,160,255,0.25)' : 'rgba(180,160,255,0.55)';
        ctx.stroke();
        ctx.fillStyle = p.wylaczony ? '#8a84b8' : '#e4ddff';
        ctx.fillText(p.tekst, px + p.w / 2, py + bh / 2 + 1);
        przyciski.push({ x: px, y: py, w: p.w, h: bh, akcja: p.akcja });
        px += p.w + w.odstepPrzyciskow;
      }
      yy += w.h;
      continue;
    }
    ctx.font = czcionka(w.rozmiar, w.gruba);
    ctx.globalAlpha = w.alfa ?? 1;
    ctx.fillStyle = w.kolor || '#e8e6ff';
    ctx.fillText(w.tekst, L.W / 2, yy + w.h / 2);
    yy += w.h;
  }
  ctx.globalAlpha = 1;
}

function rysujEkranStartowy() {
  const fs = L.fs;
  const n = U.zycia;
  rysujOkienko([
    { tekst: 'Spływ pontonem', rozmiar: fs * 2.1, gruba: true, kolor: '#2ec4b6' },
    { odstep: fs * 0.5 },
    { tekst: 'Płyń rzeką i łap kolorowe kulki!', rozmiar: fs },
    { tekst: 'Omijaj kamienie, kłody i wiry.', rozmiar: fs },
    { odstep: fs * 0.5 },
    { tekst: 'Sterowanie: ← →  albo  A D', rozmiar: fs * 1.05, gruba: true, kolor: '#4cc9f0' },
    { tekst: 'SPACJA albo ↑ – turbo wiosłowanie', rozmiar: fs * 1.05, gruba: true, kolor: '#4cc9f0' },
    { tekst: 'na telefonie: trzymaj palec tam, dokąd ma płynąć ponton', rozmiar: fs * 0.8, kolor: '#a9a3d9' },
    { odstep: fs * 0.5 },
    { tekst: `🔴 kulka ${U.punktyCzerwona} pkt  ·  🟡 kulka ${U.punktyZolta} pkt`, rozmiar: fs * 0.95, kolor: '#ffd23f' },
    { tekst: 'Kulki z rzędu to kombo: punkty ×2, ×3, ×4!', rozmiar: fs * 0.9, kolor: '#3ddc97' },
    { tekst: '🧲 magnes  ·  🫧 bańka ochronna  ·  💛 złote serce', rozmiar: fs * 0.9, kolor: '#ffc93c' },
    { tekst: `Masz ${n} ${slowoSerca(n)}. Zderzenie zabiera jedno.`, rozmiar: fs * 0.9, kolor: '#ff8fa3' },
    ...(rekord > 0 ? [{ tekst: `Twój rekord: ${rekord} pkt`, rozmiar: fs, gruba: true, kolor: '#3ddc97' }] : []),
    { odstep: fs * 0.7 },
    { tekst: 'Kliknij albo naciśnij SPACJĘ, żeby zacząć', rozmiar: fs * 1.05, gruba: true, kolor: '#ffffff', alfa: migotanie() },
    { odstep: fs * 0.3 },
    elementDzwieku(fs),
    elementMenu(fs),
  ]);
}

function rysujPauze() {
  const fs = L.fs;
  rysujOkienko([
    { tekst: 'Pauza', rozmiar: fs * 2.1, gruba: true, kolor: '#2ec4b6' },
    { odstep: fs * 0.6 },
    { tekst: 'Kliknij albo naciśnij SPACJĘ, żeby płynąć dalej', rozmiar: fs, gruba: true, kolor: '#ffffff', alfa: migotanie() },
    { odstep: fs * 0.4 },
    elementDzwieku(fs),
    elementMenu(fs),
  ]);
}

function rysujKoniec() {
  const fs = L.fs;
  const mozna = czas - koniecOd > 1;
  rysujOkienko([
    { tekst: 'Koniec spływu!', rozmiar: fs * 2.1, gruba: true, kolor: '#2ec4b6' },
    { odstep: fs * 0.5 },
    { tekst: `Punkty: ${punkty}`, rozmiar: fs * 1.7, gruba: true, kolor: '#ffd23f' },
    nowyRekord
      ? { tekst: 'Nowy rekord!', rozmiar: fs * 1.2, gruba: true, kolor: '#3ddc97' }
      : { tekst: `Rekord: ${rekord} pkt`, rozmiar: fs, kolor: '#a9a3d9' },
    { tekst: `Poziom: ${poziom} (${kraina(ponton.y).nazwa})`, rozmiar: fs, kolor: '#a9a3d9' },
    { tekst: `Złapane kulki: ${kulkiZlapane} · najdłuższe kombo: ${najdluzszeKombo}`, rozmiar: fs, kolor: '#a9a3d9' },
    { odstep: fs * 0.9 },
    mozna
      ? { tekst: 'Kliknij albo naciśnij SPACJĘ, żeby płynąć znowu', rozmiar: fs * 1.05, gruba: true, kolor: '#ffffff', alfa: migotanie() }
      : { odstep: fs * 1.4 },
    { odstep: fs * 0.4 },
    elementDzwieku(fs),
    elementMenu(fs),
  ]);
}

function rysuj() {
  przyciski = [];   // przyciski istnieją tylko wtedy, gdy narysuje je okienko

  // świat na małym płótnie
  rysujRzeke();
  rysujMety();
  rysujOzdoby();
  rysujObiekty();
  rysujPonton();
  rysujCzastki();

  // powiększamy małe płótno na cały ekran
  let dx = 0;
  let dy = 0;
  if (trzesienie > 0) {
    const m = (trzesienie / 0.35) * 6;
    dx = (Math.random() - 0.5) * m;
    dy = (Math.random() - 0.5) * m;
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bufor, dx, dy, L.bw * L.skala, L.bh * L.skala);

  rysujNapisy();
  rysujNapisPoziomu();
  rysujWskazniki();
  rysujPasek();
  if (stan === 'start') rysujEkranStartowy();
  else if (stan === 'pauza') rysujPauze();
  else if (stan === 'koniec') rysujKoniec();
}


// =====================================================
//   GŁÓWNA PĘTLA – działa około 60 razy na sekundę
// =====================================================
let poprzedniaKlatka = performance.now();

function petla(teraz) {
  const dt = Math.min((teraz - poprzedniaKlatka) / 1000, 0.05);
  poprzedniaKlatka = teraz;
  czas += dt;

  if (stan !== 'pauza') {
    przeplyw += dt * predkoscPoziomu(poziom) * 0.35;
    if (stan === 'gra') aktualizujGre(dt);
    else aktualizujDryf(dt);
    aktualizujEfekty(dt);
  }
  if (stan === 'gra') grajMuzyke();
  rysuj();

  requestAnimationFrame(petla);
}

dopasujRozmiar();
ponton.x = srodekRzeki(0);
kamI = Math.round(ponton.y - L.odDolu);
requestAnimationFrame(petla);
