'use strict';

// =====================================================
//   PUZZLE HELENKI – ułóż obrazek, a bohaterowie ożyją!
//   Pomysł: Hela
// =====================================================
//
//  Jak się gra:
//   - Wybierasz obrazek, a potem na ile kawałków go pociąć (od 4 do 30).
//   - Przeciągasz kawałki na planszę. Dobry kawałek sam wskakuje na miejsce,
//     a zły wraca na tacę.
//   - Stuknij w kawałek, a gra pokaże, gdzie jest jego miejsce.
//   - Przycisk z okiem pokazuje na chwilę cały obrazek.
//   - Ułożony obrazek zaczyna się ruszać!
//   - Można też ułożyć puzzle z własnego zdjęcia albo rysunku.
//   - Nie ma pośpiechu i nie da się przegrać!
//
//  Obrazki są w pliku obrazki.js
//  Pomocniki do rysowania są w rysowanie.js, a dźwięki i mowa w dzwieki.js


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  podpowiedzPo: 7,        // po ilu sekundach bez ruchu rączka pokazuje, co zrobić
  przyciaganie: 0.55,     // jak blisko trzeba puścić kawałek (1 = o cały kawałek od miejsca)
  podgladTrwa: 2.5,       // ile sekund widać cały obrazek po stuknięciu w oko
  pokazMiejsceTrwa: 2,    // ile sekund świeci miejsce stukniętego kawałka
};

// Na ile kawałków można pociąć obrazek. duch = jak mocno widać obrazek pod spodem (0 do 1)
const PODZIALY = [
  { ile: 4, kolumny: 2, rzedy: 2, duch: 0.36 },
  { ile: 6, kolumny: 3, rzedy: 2, duch: 0.32 },
  { ile: 12, kolumny: 4, rzedy: 3, duch: 0.26 },
  { ile: 20, kolumny: 5, rzedy: 4, duch: 0.2 },
  { ile: 30, kolumny: 6, rzedy: 5, duch: 0.16 },
];

const KLUCZ_ZAPISU = 'puzzle-helenki-zapis';
const KLUCZ_ZDJECIA = 'puzzle-helenki-zdjecie';

const ogranicz = (v, min, max) => Math.max(min, Math.min(max, v));
const losowa = (a, b) => a + Math.random() * (b - a);
const losowyZ = (lista) => lista[Math.floor(Math.random() * lista.length)];
const gladko = (t) => t * t * (3 - 2 * t);

function potasuj(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}


// =====================================================
//   ZAPIS: co już ułożone
// =====================================================
function wczytajZapis() {
  // gotowe: { swietlik: [4, 12] } = Superświetlik ułożony z 4 i z 12 kawałków
  // wToku: układanka, której jeszcze nie skończyłaś
  const nowy = { ulozone: 0, gotowe: {}, wToku: null, wyciszone: false };
  try {
    const z = JSON.parse(localStorage.getItem(KLUCZ_ZAPISU));
    return z && typeof z === 'object' ? { ...nowy, ...z } : nowy;
  } catch (e) {
    return nowy;
  }
}

const zapis = wczytajZapis();
Dzwiek.ustawWyciszenie(zapis.wyciszone);

function zapisz() {
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {
    // tryb prywatny: trudno, gra działa bez zapisu
  }
}


// =====================================================
//   WŁASNE ZDJĘCIE
//   Zostaje w tej przeglądarce. Nigdzie go nie wysyłamy.
// =====================================================
const wyborZdjecia = document.getElementById('zdjecie');
const ZDJECIE = {
  id: 'zdjecie',
  nazwa: 'Moje zdjęcie',
  mow: 'To twój własny obrazek!',
  plotno: null,
  rysuj: () => ctx.drawImage(ZDJECIE.plotno, 0, 0, OBR_W, OBR_H),
};

// Przycina zdjęcie do kształtu puzzli
function ustawZdjecie(obraz) {
  ZDJECIE.plotno = naPlotnie(OBR_W, OBR_H, 1, () => {
    const s = Math.max(OBR_W / obraz.naturalWidth, OBR_H / obraz.naturalHeight);
    const szer = obraz.naturalWidth * s;
    const wys = obraz.naturalHeight * s;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, OBR_W, OBR_H);
    // na zdjęciach pionowych twarze są zwykle wyżej, więc ucinamy więcej z dołu
    ctx.drawImage(obraz, (OBR_W - szer) / 2, (OBR_H - wys) * 0.35, szer, wys);
  });
  miniatury = {};
}

function wczytajObraz(adres, poWczytaniu, blad) {
  const obraz = new Image();
  obraz.onload = () => poWczytaniu(obraz);
  obraz.onerror = blad;
  obraz.src = adres;
}

wyborZdjecia.addEventListener('change', () => {
  const plik = wyborZdjecia.files[0];
  wyborZdjecia.value = '';
  if (!plik) return;
  const adres = URL.createObjectURL(plik);
  wczytajObraz(adres, (obraz) => {
    URL.revokeObjectURL(adres);
    ustawZdjecie(obraz);
    // nowe zdjęcie układamy od początku
    delete zapis.gotowe.zdjecie;
    if (zapis.wToku && zapis.wToku.obrazek === 'zdjecie') zapis.wToku = null;
    zapisz();
    try {
      localStorage.setItem(KLUCZ_ZDJECIA, ZDJECIE.plotno.toDataURL('image/jpeg', 0.82));
    } catch (e) {
      // brak miejsca: zdjęcie będzie tylko do zamknięcia gry
    }
    wybierzObrazek(ZDJECIE);
  }, () => {
    URL.revokeObjectURL(adres);
    powiedz('Nie umiem otworzyć tego zdjęcia. Wybierz inne.');
  });
});


// =====================================================
//   STAN GRY
// =====================================================
let ekran = 'obrazki';     // 'obrazki', 'ile' albo 'gra'
let czas = 0;
let bezczynnosc = 0;       // ile sekund nic nie robisz (wtedy pokazuje się podpowiedź)
let polecenie = '';        // napis w dymku Helenki
let mowiT = 0;             // jak długo Helenka rusza jeszcze buzią
let przejscie = null;      // ściemnienie między ekranami: { t, akcja }
let efekty = [];           // gwiazdki i konfetti
let przyciski = [];
let wcisnietyPrzycisk = null;
let miniatury = {};        // małe obrazki na ekranie wyboru

let obrazek = null;        // który obrazek układasz
let podzial = null;        // na ile kawałków
let nasiono = 1;           // z tej liczby biorą się kształty kawałków
let kawalki = [];
let trzymany = null;       // kawałek w ręce
let calyObrazek = null;    // obrazek narysowany raz, w rozmiarze planszy
let podgladT = 0;
let wskazany = null;       // stuknięty kawałek, którego miejsce świeci: { k, t }
let gotoweT = -1;          // ile sekund obrazek jest już ułożony (-1 = jeszcze nie jest)

const wsk = { x: 0, y: 0, wcisniety: false, id: null, startX: 0, startY: 0, ruszony: false, dx: 0, dy: 0 };


// =====================================================
//   ROZMIARY EKRANU
//   Gra jest rysowana w „wirtualnym” rozmiarze (np. 1200 na 800)
//   i potem powiększana albo pomniejszana do ekranu.
// =====================================================
const V = { dpr: 1, s: 1, ox: 0, oy: 0 };
const L = {};              // gdzie co stoi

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
  L.x0 = -V.ox / V.s;
  L.y0 = -V.oy / V.s;
  L.x1 = L.x0 + W / V.s;
  L.y1 = L.y0 + H / V.s;
  ulozMiejsca();
  miniatury = {};
  if (ekran === 'gra') przygotujKawalki();
}

function ulozMiejsca() {
  const { w, h, pion } = L;
  // plansza i taca na kawałki
  if (pion) {
    const szer = Math.min(w - 48, (h - 170) * 0.55 * (4 / 3));
    L.plansza = { x: (w - szer) / 2, y: 130, szer, wys: szer * 0.75 };
    const y = 130 + szer * 0.75 + 26;
    L.taca = { x: 20, y, szer: w - 40, wys: h - 20 - y };
  } else {
    const szer = Math.min(w * 0.55, 640 * (4 / 3));
    L.plansza = { x: w - 30 - szer, y: 130 + (640 - szer * 0.75) / 2, szer, wys: szer * 0.75 };
    L.taca = { x: 20, y: 122, szer: w - szer - 80, wys: 656 };
  }
  // ułożony obrazek jest większy i na środku
  const duza = Math.min(w - 60, (h - 268) * (4 / 3));
  L.koniec = { x: (w - duza) / 2, y: 124 + (h - 268 - duza * 0.75) / 2, szer: duza, wys: duza * 0.75 };
  // obrazki do wyboru: 8 miejsc (6 obrazków, zdjęcie i Helenka)
  const kol = pion ? 2 : 4;
  const rz = 8 / kol;
  const gora = 108;
  const mw = (w - 40) / kol;
  const mh = (h - gora - 16) / rz;
  const szer = Math.min(mw - 28, (mh - 48) * (4 / 3));
  L.karty = [];
  for (let i = 0; i < 8; i++) {
    const cx = 20 + mw * ((i % kol) + 0.5);
    const cy = gora + mh * (Math.floor(i / kol) + 0.5) - 14;
    L.karty.push({ x: cx - szer / 2, y: cy - (szer * 0.75) / 2, szer, wys: szer * 0.75 });
  }
}


// =====================================================
//   HELENKA MÓWI
// =====================================================
function powiedz(tekst, przerwij = true) {
  polecenie = tekst;
  mowiT = Dzwiek.wyciszone ? 0 : 0.6 + tekst.length * 0.055;
  Mowa.powiedz(tekst, 1.25, przerwij);
}

function przejdz(akcja) {
  if (!przejscie) przejscie = { t: 0, akcja };
}

function wroc() {
  if (przejscie) return;
  Dzwiek.pyk();
  if (ekran === 'obrazki') window.location.href = '../index.html';
  else przejdz(naObrazki);
}

function przelaczDzwiek() {
  zapis.wyciszone = !Dzwiek.wyciszone;
  Dzwiek.ustawWyciszenie(zapis.wyciszone);
  if (zapis.wyciszone) Mowa.ucisz();
  else Dzwiek.pyk();
  zapisz();
}


// =====================================================
//   EFEKTY
// =====================================================
function iskierki(x, y, ile, sila = 1) {
  for (let i = 0; i < ile && efekty.length < 260; i++) {
    const a = (i / ile) * Math.PI * 2;
    const v = losowa(90, 300) * sila;
    efekty.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 220, t: 0, zycie: losowa(0.5, 1) * Math.sqrt(sila),
      r: losowa(7, 15), obrot: 0, vo: losowa(-6, 6), kolor: losowyZ(['#ffc933', '#fff3a0', '#ffffff', '#ff8fbf', '#5cc0f5', '#5dd694']),
    });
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
    ctx.globalAlpha = Math.min(1, (1 - e.t / e.zycie) * 2);
    rysujGwiazdke(e.x, e.y, e.r, e.kolor, e.obrot);
  }
  ctx.globalAlpha = 1;
}


// =====================================================
//   WYBIERANIE
// =====================================================
function naObrazki() {
  ekran = 'obrazki';
  trzymany = null;
  bezczynnosc = 0;
  powiedz('Który obrazek układamy?');
}

function wybierzObrazek(o) {
  if (o === ZDJECIE && !ZDJECIE.plotno) {
    wyborZdjecia.click();
    return;
  }
  Dzwiek.pyk();
  obrazek = o;
  przejdz(() => {
    ekran = 'ile';
    bezczynnosc = 0;
    powiedz('Na ile kawałków pociąć obrazek?');
  });
}

function wybierzPodzial(p) {
  Dzwiek.rozsyp();
  przejdz(() => zacznijUkladac(p));
}


// =====================================================
//   UKŁADANIE
// =====================================================
function zacznijUkladac(p) {
  podzial = p;
  // ta sama układanka jest już zaczęta? To gramy dalej
  const stara = zapis.wToku;
  const dalej = stara && stara.obrazek === obrazek.id && stara.ile === p.ile ? stara : null;
  nasiono = dalej ? dalej.nasiono : 1 + Math.floor(Math.random() * 1e6);

  // wypustki i dziurki: pionowe brzegi między kolumnami, poziome między rzędami
  const los = losowaZNasiona(nasiono);
  for (let i = 0; i < 5; i++) los();     // pierwsze liczby są do siebie podobne
  const strona = () => (los() < 0.5 ? -1 : 1);
  const pionowe = Array.from({ length: p.ile }, strona);
  const poziome = Array.from({ length: p.ile }, strona);
  const miejsca = potasuj(Array.from({ length: p.ile }, (_, i) => i));
  kawalki = miejsca.map((miejsce, nr) => {
    const kol = nr % p.kolumny;
    const rzad = Math.floor(nr / p.kolumny);
    return {
      nr, kol, rzad, miejsce,
      brzegi: [
        rzad === 0 ? 0 : -poziome[nr - p.kolumny],
        kol === p.kolumny - 1 ? 0 : pionowe[nr],
        rzad === p.rzedy - 1 ? 0 : poziome[nr],
        kol === 0 ? 0 : -pionowe[nr - 1],
      ],
      ulozony: Boolean(dalej && dalej.ulozone.includes(nr)),
      pomylki: 0, x: 0, y: 0, s: 1, blysk: 0,
    };
  });
  ekran = 'gra';
  trzymany = null;
  wskazany = null;
  gotoweT = -1;
  podgladT = 0;
  bezczynnosc = 0;
  przygotujKawalki();
  powiedz(dalej ? 'Układamy dalej!' : 'Przeciągnij kawałek na jego miejsce.');
}

// Wycina kawałki i układa je na tacy (także po obróceniu telefonu)
function przygotujKawalki() {
  const { plansza, taca } = L;
  const skala = V.s * V.dpr;
  const pw = plansza.szer / podzial.kolumny;
  const ph = plansza.wys / podzial.rzedy;
  const k = Math.min(pw, ph);
  const brzeg = k * 0.28;                // miejsce na wypustki
  Object.assign(L, { pw, ph, brzeg });

  calyObrazek = naPlotnie(plansza.szer, plansza.wys, skala, () => {
    ctx.scale(plansza.szer / OBR_W, plansza.wys / OBR_H);
    obrazek.rysuj(0);
  });

  // szukamy takiej liczby kolumn na tacy, żeby kawałki były jak największe
  let kolumny = 1;
  let sTacy = 0;
  const potrzebaW = pw + k * 0.5 + 6;
  const potrzebaH = ph + k * 0.5 + 6;
  for (let n = 1; n <= podzial.ile; n++) {
    const s = Math.min(1, (taca.szer - 16) / n / potrzebaW, (taca.wys - 16) / Math.ceil(podzial.ile / n) / potrzebaH);
    if (s > sTacy) {
      sTacy = s;
      kolumny = n;
    }
  }
  L.sTacy = sTacy;
  const rzedy = Math.ceil(podzial.ile / kolumny);
  const mw = (taca.szer - 16) / kolumny;
  const mh = (taca.wys - 16) / rzedy;

  for (const p of kawalki) {
    p.celX = plansza.x + (p.kol + 0.5) * pw;
    p.celY = plansza.y + (p.rzad + 0.5) * ph;
    p.domX = taca.x + 8 + ((p.miejsce % kolumny) + 0.5) * mw;
    p.domY = taca.y + 8 + (Math.floor(p.miejsce / kolumny) + 0.5) * mh;
    p.sciezka = sciezkaKawalka(pw, ph, p.brzegi);
    p.plotno = naPlotnie(pw + brzeg * 2, ph + brzeg * 2, skala, () => {
      ctx.translate(brzeg, brzeg);
      ctx.save();
      ctx.clip(p.sciezka);
      ctx.drawImage(calyObrazek, -p.kol * pw, -p.rzad * ph, plansza.szer, plansza.wys);
      // jasny brzeg u góry i ciemny na dole: kawałek wygląda na wypukły
      ctx.lineWidth = 7;
      ctx.translate(2, 2.5);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke(p.sciezka);
      ctx.translate(-4, -5);
      ctx.strokeStyle = 'rgba(20, 10, 40, 0.35)';
      ctx.stroke(p.sciezka);
      ctx.restore();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(20, 10, 40, 0.7)';
      ctx.stroke(p.sciezka);
    });
    if (p !== trzymany) naMiejsce(p);
  }
}

// Kawałek od razu jest tam, gdzie ma być (bez lotu)
function naMiejsce(p) {
  p.x = p.ulozony ? p.celX : p.domX;
  p.y = p.ulozony ? p.celY : p.domY;
  p.s = p.ulozony ? 1 : L.sTacy;
}

const nieulozone = () => kawalki.filter((p) => !p.ulozony);

// Który kawałek jest pod palcem?
function kawalekW(x, y) {
  let najlepszy = null;
  let najblizej = Infinity;
  for (const p of kawalki) {
    if (p.ulozony) continue;
    const dx = Math.abs(x - p.x);
    const dy = Math.abs(y - p.y);
    if (dx > (L.pw / 2 + L.brzeg) * p.s || dy > (L.ph / 2 + L.brzeg) * p.s) continue;
    const d = Math.hypot(dx, dy);
    if (d < najblizej) {
      najblizej = d;
      najlepszy = p;
    }
  }
  return najlepszy;
}

function puscKawalek(p) {
  if (!wsk.ruszony) {
    // samo stuknięcie: pokazujemy, gdzie jest miejsce kawałka
    wskazany = { k: p, t: 0 };
    Dzwiek.dzyn();
    return;
  }
  const daleko = Math.hypot((p.x - p.celX) / L.pw, (p.y - p.celY) / L.ph);
  if (daleko < USTAWIENIA.przyciaganie) {
    wlozKawalek(p);
    return;
  }
  Dzwiek.odloz();
  const { plansza } = L;
  const nadPlansza = p.x > plansza.x && p.x < plansza.x + plansza.szer && p.y > plansza.y && p.y < plansza.y + plansza.wys;
  // po dwóch pomyłkach gra sama podpowiada miejsce
  if (nadPlansza && ++p.pomylki >= 2) {
    wskazany = { k: p, t: 0 };
    powiedz('Popatrz, tu jest jego miejsce!');
  }
}

function wlozKawalek(p) {
  p.ulozony = true;
  p.blysk = 1;
  if (wskazany && wskazany.k === p) wskazany = null;
  const zostalo = nieulozone().length;
  Dzwiek.pasuje(podzial.ile - zostalo - 1);
  iskierki(p.celX, p.celY, 9);
  if (zostalo === 0) {
    obrazekGotowy();
    return;
  }
  zapis.wToku = { obrazek: obrazek.id, ile: podzial.ile, nasiono, ulozone: kawalki.filter((q) => q.ulozony).map((q) => q.nr) };
  zapisz();
  if (zostalo === 1) powiedz('Jeszcze tylko jeden!');
  else if (podzial.ile > 6 && zostalo === podzial.ile / 2) powiedz('Super! Już połowa!');
}

function obrazekGotowy() {
  gotoweT = 0;
  podgladT = 0;
  zapis.ulozone++;
  zapis.wToku = null;
  const lista = zapis.gotowe[obrazek.id] || (zapis.gotowe[obrazek.id] = []);
  if (!lista.includes(podzial.ile)) lista.push(podzial.ile);
  zapisz();
  Dzwiek.brawo();
  powiedz(`Brawo! ${obrazek.mow}`);
}

function nastepnyObrazek() {
  // najpierw te, których jeszcze nie ma ułożonych z tylu kawałków
  const od = OBRAZKI.indexOf(obrazek) + 1;
  const kolejka = [...OBRAZKI.slice(od), ...OBRAZKI.slice(0, od)].filter((o) => o !== obrazek);
  const nowy = kolejka.find((o) => !(zapis.gotowe[o.id] || []).includes(podzial.ile)) || kolejka[0];
  Dzwiek.rozsyp();
  przejdz(() => {
    obrazek = nowy;
    zacznijUkladac(podzial);
  });
}

function jeszczeRaz() {
  wybierzObrazek(obrazek);
}

function aktualizujGre(dt) {
  const szybko = 1 - Math.exp(-dt * 15);
  for (const p of kawalki) {
    if (p === trzymany) {
      p.s += (1 - p.s) * szybko;
      p.x = wsk.x + wsk.dx * p.s;
      p.y = wsk.y + wsk.dy * p.s;
      continue;
    }
    p.x += ((p.ulozony ? p.celX : p.domX) - p.x) * szybko;
    p.y += ((p.ulozony ? p.celY : p.domY) - p.y) * szybko;
    p.s += ((p.ulozony ? 1 : L.sTacy) - p.s) * szybko;
    p.blysk = Math.max(0, p.blysk - dt * 2.2);
  }
  podgladT = Math.max(0, podgladT - dt);
  if (wskazany) {
    wskazany.t += dt;
    if (wskazany.t > USTAWIENIA.pokazMiejsceTrwa) wskazany = null;
  }
  if (gotoweT >= 0) {
    const przed = gotoweT;
    gotoweT += dt;
    const { x, y, szer, wys } = L.koniec;
    // wybuchy gwiazdek, kiedy obrazek ożywa
    [0.6, 1, 1.4, 1.9, 2.5].forEach((kiedy, i) => {
      if (przed < kiedy && gotoweT >= kiedy) iskierki(x + szer * [0.5, 0.15, 0.85, 0.3, 0.7][i], y + wys * [0.3, 0.5, 0.4, 0.2, 0.2][i], 24, 1.5);
    });
    if (przed < 2.6 && gotoweT >= 2.6 && obrazek.miauczy) Dzwiek.miau();
  }
}


// =====================================================
//   PRZYCISKI
// =====================================================
function odswiezPrzyciski() {
  const p = [];
  przyciski = p;
  p.push({ id: 'wroc', x: 54, y: 54, r: 34, ikona: ekran === 'obrazki' ? 'dom' : 'wstecz', akcja: wroc });
  p.push({ id: 'dzwiek', x: 138, y: 54, r: 34, ikona: Dzwiek.wyciszone ? 'cisza' : 'glosno', akcja: przelaczDzwiek });

  if (ekran === 'obrazki') {
    [...OBRAZKI, ZDJECIE].forEach((o, i) => {
      const k = L.karty[i];
      p.push({ id: 'obr-' + o.id, karta: o, x: k.x + k.szer / 2, y: k.y + k.wys / 2, w: k.szer, h: k.wys, akcja: () => wybierzObrazek(o) });
    });
    if (ZDJECIE.plotno) {
      const k = L.karty[6];
      // mały aparat na karcie ze zdjęciem: wybierz inne zdjęcie
      p.unshift({ id: 'inneZdjecie', x: k.x + k.szer - 14, y: k.y + 14, r: 30, ikona: 'aparat', akcja: () => wyborZdjecia.click() });
    }
  } else if (ekran === 'ile') {
    miejscaPodzialow().forEach((m, i) => p.push({ id: 'ile-' + m.podzial.ile, podzial: m.podzial, nr: i, x: m.x, y: m.y, w: m.szer, h: m.wys, akcja: () => wybierzPodzial(m.podzial) }));
  } else if (gotoweT < 0) {
    p.push({ id: 'podglad', x: L.w - 54, y: 54, r: 34, ikona: 'oko', wybrany: podgladT > 0, akcja: () => { podgladT = podgladT > 0 ? 0 : USTAWIENIA.podgladTrwa; Dzwiek.pyk(); } });
  } else if (gotoweT > 1.8) {
    const y = L.h - 70;
    p.push({ id: 'jeszczeRaz', x: L.w / 2 - 150, y, w: 270, h: 84, tekst: 'Jeszcze raz', kolor: KOLOR.zolty, akcja: jeszczeRaz });
    p.push({ id: 'nastepny', x: L.w / 2 + 150, y, w: 270, h: 84, tekst: 'Następny', akcja: nastepnyObrazek });
  }
}

// Ekran „na ile kawałków”: gdzie są przyciski
function miejscaPodzialow() {
  const ileKol = L.pion ? 3 : 5;
  const szer = Math.min(220, (L.w - 60) / ileKol - 18);
  const wys = szer * 0.75 + 78;
  return PODZIALY.map((podzial, i) => {
    const rzad = Math.floor(i / ileKol);
    const wRzedzie = Math.min(ileKol, PODZIALY.length - rzad * ileKol);
    return {
      podzial, szer, wys,
      x: L.w / 2 + ((i % ileKol) - (wRzedzie - 1) / 2) * (szer + 18),
      y: L.h - 24 - wys / 2 - (L.pion ? (1 - rzad) * (wys + 22) : 0),
    };
  });
}


// =====================================================
//   RYSOWANIE EKRANÓW
// =====================================================
function rysuj() {
  odswiezPrzyciski();
  ctx.setTransform(V.dpr * V.s, 0, 0, V.dpr * V.s, V.dpr * V.ox, V.dpr * V.oy);
  rysujTlo();
  if (ekran === 'obrazki') rysujEkranObrazkow();
  else if (ekran === 'ile') rysujEkranIle();
  else rysujEkranGry();
  if (przejscie) {
    ctx.fillStyle = `rgba(12, 11, 30, ${1 - Math.abs(przejscie.t / 0.3 - 1)})`;
    ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0);
  }
}

// Ciemne tło z wielkimi kawałkami puzzli
const WZOR_TLA = [[60, 90, 0.2], [330, 210, -0.5], [640, 60, 0.7], [930, 240, 0.1], [1240, 90, -0.3], [1560, 230, 0.5]];
const kawalekTla = sciezkaKawalka(150, 130, [1, -1, -1, 1]);
function rysujTlo() {
  ctx.fillStyle = KOLOR.tlo;
  ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0);
  for (let rzad = 0; rzad < 6; rzad++) {
    for (const [x, y, kat] of WZOR_TLA) {
      ustawione(x + (rzad % 2) * 90 - 80, y + rzad * 320 - 40, 1, kat + rzad, () => {
        ctx.fillStyle = KOLOR.tloJasne;
        ctx.fill(kawalekTla);
      });
    }
  }
}

function rysujWszystkiePrzyciski() {
  for (const b of przyciski) {
    const wcisniety = wcisnietyPrzycisk && wcisnietyPrzycisk.id === b.id;
    if (b.tekst) rysujDuzyPrzycisk(b, wcisniety);
    else if (b.r) rysujPrzyciskOkragly(b, wcisniety);
  }
}

// Obrazek w zaokrąglonej ramce
function wRamce(m, kolor, rysujSrodek, grubosc = 7) {
  ramka(m.x - grubosc, m.y - grubosc + 7, m.szer + grubosc * 2, m.wys + grubosc * 2, 22, '#0c0b1e');
  ramka(m.x - grubosc, m.y - grubosc, m.szer + grubosc * 2, m.wys + grubosc * 2, 22, kolor);
  ctx.save();
  ramka(m.x, m.y, m.szer, m.wys, 16);
  ctx.clip();
  ctx.translate(m.x, m.y);
  ctx.scale(m.szer / OBR_W, m.wys / OBR_H);
  rysujSrodek();
  ctx.restore();
}

function miniatura(o, szer) {
  const klucz = o.id + Math.round(szer);
  if (!miniatury[klucz]) {
    miniatury[klucz] = naPlotnie(szer, szer * 0.75, V.s * V.dpr, () => {
      ctx.scale(szer / OBR_W, szer / OBR_W);
      o.rysuj(0);
    });
  }
  return miniatury[klucz];
}

// ---------- wybór obrazka ----------
function rysujEkranObrazkow() {
  napis('Puzzle Helenki', L.w / 2 + (L.pion ? 70 : 0), 56, 50, KOLOR.kremowy);
  for (const b of przyciski) {
    if (!b.karta) continue;
    const wcisnieta = wcisnietyPrzycisk && wcisnietyPrzycisk.id === b.id;
    const gotowe = zapis.gotowe[b.karta.id] || [];
    const m = { x: b.x - b.w / 2, y: b.y - b.h / 2 + (wcisnieta ? 4 : 0), szer: b.w, wys: b.h };
    const ramkaKolor = gotowe.length ? KOLOR.zolty : b.karta === ZDJECIE ? '#b9b3f2' : KOLOR.ramka;
    wRamce(m, ramkaKolor, () => {
      if (b.karta === ZDJECIE && !ZDJECIE.plotno) {
        ctx.fillStyle = KOLOR.plansza;
        ctx.fillRect(0, 0, OBR_W, OBR_H);
        ustawione(OBR_W / 2, 240, 3, 0, rysujAparat);
        napis('Moje zdjęcie', OBR_W / 2, 490, 84, KOLOR.kremowy);
      } else {
        ctx.drawImage(miniatura(b.karta, b.w), 0, 0, OBR_W, OBR_H);
      }
    });
    // gwiazdki: po jednej za każdą liczbę kawałków
    if (b.karta === ZDJECIE && !ZDJECIE.plotno) continue;
    PODZIALY.forEach((p, i) => {
      const jest = gotowe.includes(p.ile);
      rysujGwiazdke(b.x + (i - 2) * 34, b.y + b.h / 2 + 27, jest ? 14 : 10, jest ? KOLOR.zolty : '#4a4780');
    });
  }
  rysujWszystkiePrzyciski();

  // Helenka siedzi w ostatnim miejscu
  const k = L.karty[7];
  const cx = k.x + k.szer / 2;
  const s = Math.min(1.5, k.wys / 175);
  rysujHelenke(cx, k.y + k.wys - 46 * s, s, mowiT, czas % 3.7 < 0.13);
  dymekHelenki(cx, k.y + 24, k.szer, cx, k.y + k.wys - 104 * s);
  rysujPodpowiedz();
}

function dymekHelenki(x, y, szer, ogonX, ogonY) {
  const linijki = zawin(polecenie, 24, szer - 34);
  const wys = linijki.length * 29 + 24;
  rysujDymek(x, y, szer, wys, ogonX, ogonY);
  linijki.forEach((l, i) => napis(l, x, y + (i - (linijki.length - 1) / 2) * 29 + 1, 24, KOLOR.atrament));
}

// Helenka u góry ekranu, z dymkiem po prawej stronie
function rysujHelenkeUGory() {
  rysujHelenke(234, 58, 0.88, mowiT, czas % 3.7 < 0.13);
  const szer = Math.min(L.w - 400, 470);
  dymekHelenki(306 + szer / 2, 58, szer, 288, 62);
}

// ---------- na ile kawałków ----------
function rysujEkranIle() {
  const miejsca = przyciski.filter((b) => b.podzial);
  const dol = miejsca[0].y - miejsca[0].h / 2 - 26;
  const wysokosc = Math.min(dol - 134, (L.w - 80) * 0.75);
  const szer = wysokosc * (4 / 3);
  const m = { x: (L.w - szer) / 2, y: 130 + (dol - 134 - wysokosc) / 2, szer, wys: wysokosc };
  wRamce(m, KOLOR.ramka, () => ctx.drawImage(miniatura(obrazek, szer), 0, 0, OBR_W, OBR_H));

  const gotowe = zapis.gotowe[obrazek.id] || [];
  for (const b of miejsca) {
    const { ile, kolumny, rzedy } = b.podzial;
    const y = b.y + (wcisnietyPrzycisk && wcisnietyPrzycisk.id === b.id ? 4 : 0);
    const x0 = b.x - b.w / 2;
    const y0 = y - b.h / 2;
    ramka(x0, b.y - b.h / 2 + 7, b.w, b.h, 22, '#0c0b1e');
    ramka(x0, y0, b.w, b.h, 22, KOLOR.kremowy);
    // rysunek pociętego obrazka
    const sw = b.w - 32;
    const sh = sw * 0.75;
    for (let i = 0; i < ile; i++) {
      const kol = i % kolumny;
      const rzad = Math.floor(i / kolumny);
      const kolor = ['#ff8fbf', '#5cc0f5', '#ffc933', '#5dd694', '#b79bf2'][(kol + rzad * 2) % 5];
      ramka(x0 + 16 + (kol * sw) / kolumny + 2, y0 + 16 + (rzad * sh) / rzedy + 2, sw / kolumny - 4, sh / rzedy - 4, 6, kolor);
    }
    const yNapisu = y0 + 16 + sh + (b.h - 16 - sh) / 2;
    napis(String(ile), b.x, yNapisu, 42, KOLOR.atrament);
    if (gotowe.includes(ile)) rysujGwiazdke(b.x + 52, yNapisu - 2, 17, '#f0a818');
  }
  rysujHelenkeUGory();
  rysujWszystkiePrzyciski();
  rysujPodpowiedz();
}

// ---------- układanie ----------
function rysujKawalek(p, cien) {
  ustawione(p.x, p.y, p.s, 0, () => {
    ctx.translate(-L.pw / 2, -L.ph / 2);
    if (cien) {
      ctx.save();
      ctx.translate(cien * 0.6, cien);
      ctx.fillStyle = 'rgba(5, 4, 18, 0.45)';
      ctx.fill(p.sciezka);
      ctx.restore();
    }
    ctx.drawImage(p.plotno, -L.brzeg, -L.brzeg, L.pw + L.brzeg * 2, L.ph + L.brzeg * 2);
    if (p.blysk > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${p.blysk * 0.7})`;
      ctx.fill(p.sciezka);
    }
  });
}

function rysujEkranGry() {
  if (gotoweT > 0.5) {
    rysujGotowyObrazek();
    return;
  }
  const { plansza, taca } = L;
  ramka(taca.x, taca.y, taca.szer, taca.wys, 26, KOLOR.taca);
  const g = 9;
  ramka(plansza.x - g, plansza.y - g, plansza.szer + g * 2, plansza.wys + g * 2, 14, KOLOR.ramka);
  ctx.fillStyle = KOLOR.plansza;
  ctx.fillRect(plansza.x, plansza.y, plansza.szer, plansza.wys);
  // obrazek pod spodem prześwituje jak duch
  ctx.globalAlpha = podzial.duch;
  ctx.drawImage(calyObrazek, plansza.x, plansza.y, plansza.szer, plansza.wys);
  ctx.globalAlpha = 1;

  // kształty pustych miejsc
  for (const p of kawalki) {
    if (p.ulozony) continue;
    ustawione(p.celX - L.pw / 2, p.celY - L.ph / 2, 1, 0, () => {
      if (wskazany && wskazany.k === p) {
        ctx.fillStyle = `rgba(255, 214, 80, ${0.45 + 0.35 * Math.sin(wskazany.t * 9)})`;
        ctx.fill(p.sciezka);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke(p.sciezka);
    });
  }
  for (const p of kawalki) if (p.ulozony) rysujKawalek(p, 0);

  if (podgladT > 0) {
    const t = USTAWIENIA.podgladTrwa - podgladT;
    ctx.globalAlpha = Math.min(1, t * 5, podgladT * 5);
    ctx.drawImage(calyObrazek, plansza.x, plansza.y, plansza.szer, plansza.wys);
    ctx.globalAlpha = 1;
  }
  rysujHelenkeUGory();
  rysujWszystkiePrzyciski();
  for (const p of kawalki) {
    if (p.ulozony || p === trzymany) continue;
    if (wskazany && wskazany.k === p) rysujPoswiate(p.x, p.y, L.pw * p.s * 0.95, '#ffd650', 0.8);
    rysujKawalek(p, 4);
  }
  rysujEfekty();
  if (trzymany) rysujKawalek(trzymany, 12);
  rysujPodpowiedz();
}

// Ułożony obrazek rośnie, znikają z niego linie i zaczyna się ruszać
function rysujGotowyObrazek() {
  const a = L.plansza;
  const b = L.koniec;
  const t = gladko(ogranicz((gotoweT - 0.5) / 0.8, 0, 1));
  const m = {};
  for (const pole of ['x', 'y', 'szer', 'wys']) m[pole] = a[pole] + (b[pole] - a[pole]) * t;
  wRamce(m, KOLOR.zolty, () => {
    obrazek.rysuj(Math.max(0, gotoweT - 1.5));
    const linie = ogranicz(1 - (gotoweT - 0.7) / 0.9, 0, 1);
    if (linie > 0) {
      const s = OBR_W / a.szer;
      ctx.scale(s, s);
      ctx.strokeStyle = `rgba(20, 10, 40, ${linie * 0.7})`;
      ctx.lineWidth = 2;
      for (const p of kawalki) {
        ctx.save();
        ctx.translate(p.kol * L.pw, p.rzad * L.ph);
        ctx.stroke(p.sciezka);
        ctx.restore();
      }
    }
  }, 10);
  rysujHelenkeUGory();
  rysujWszystkiePrzyciski();
  rysujEfekty();
}

// ---------- rączka z podpowiedzią ----------
function rysujPodpowiedz() {
  if (bezczynnosc < USTAWIENIA.podpowiedzPo || wsk.wcisniety || przejscie || (ekran === 'gra' && gotoweT >= 0)) return;
  const t = ((bezczynnosc - USTAWIENIA.podpowiedzPo) % 2.6) / 2.6;
  ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 8);
  if (ekran === 'gra') {
    const p = nieulozone()[0];
    const g = gladko(ogranicz((t - 0.2) / 0.55, 0, 1));
    rysujRaczke(p.domX + (p.celX - p.domX) * g, p.domY + (p.celY - p.domY) * g, 1.1);
  } else {
    const b = przyciski.find((q) => q.karta || q.podzial);
    const wcisk = Math.max(0, Math.sin(t * Math.PI * 4));
    rysujRaczke(b.x, b.y + 8 - wcisk * 8, 1.1 - wcisk * 0.1);
  }
  ctx.globalAlpha = 1;
}


// =====================================================
//   STEROWANIE: palec i myszka
// =====================================================
function naWirtualne(e) {
  return { x: (e.clientX - V.ox) / V.s, y: (e.clientY - V.oy) / V.s };
}

function przyciskW(x, y) {
  return przyciski.find((b) => (b.r ? Math.hypot(x - b.x, y - b.y) < b.r + 6 : Math.abs(x - b.x) < b.w / 2 + 6 && Math.abs(y - b.y) < b.h / 2 + 8));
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
  if (wcisnietyPrzycisk || ekran !== 'gra') return;

  if (gotoweT >= 0) {
    // stukanie w ułożony obrazek: gwiazdki i dźwięk
    const { x, y, szer, wys } = L.koniec;
    if (gotoweT > 1.3 && wsk.x > x && wsk.x < x + szer && wsk.y > y && wsk.y < y + wys) {
      iskierki(wsk.x, wsk.y, 12);
      if (obrazek.miauczy) Dzwiek.miau();
      else Dzwiek.dzyn();
    }
    return;
  }
  const p = kawalekW(wsk.x, wsk.y);
  if (!p) return;
  trzymany = p;
  wskazany = null;
  // kawałek rośnie w ręce, ale palec cały czas trzyma go w tym samym miejscu
  wsk.dx = (p.x - wsk.x) / p.s;
  wsk.dy = (p.y - wsk.y) / p.s;
  Dzwiek.chwyt();
});

plotno.addEventListener('pointermove', (e) => {
  if (!wsk.wcisniety || e.pointerId !== wsk.id) return;
  Object.assign(wsk, naWirtualne(e));
  bezczynnosc = 0;
  if (Math.hypot(wsk.x - wsk.startX, wsk.y - wsk.startY) > 12) wsk.ruszony = true;
});

function puscPalec(e, anulowane) {
  if (e.pointerId !== wsk.id) return;
  if (!anulowane) Object.assign(wsk, naWirtualne(e));
  wsk.wcisniety = false;
  wsk.id = null;
  const b = wcisnietyPrzycisk;
  wcisnietyPrzycisk = null;
  if (b) {
    const teraz = przyciskW(wsk.x, wsk.y);
    if (!anulowane && teraz && teraz.id === b.id) teraz.akcja();
    return;
  }
  if (!trzymany) return;
  const p = trzymany;
  trzymany = null;
  if (anulowane) return;
  if (wsk.ruszony) {
    p.x = wsk.x + wsk.dx * p.s;
    p.y = wsk.y + wsk.dy * p.s;
  }
  puscKawalek(p);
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
  const nr = parseInt(e.key, 10);
  if (e.code === 'KeyM') {
    przelaczDzwiek();
  } else if (e.code === 'Escape' || e.code === 'KeyQ') {
    wroc();
  } else if (przejscie || wsk.wcisniety) {
    // poczekaj, aż ekran się zmieni albo puścisz kawałek
  } else if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    const b = przyciski.find((q) => q.id === 'podglad' || q.id === 'nastepny');
    if (b) b.akcja();
  } else if (nr >= 1) {
    const lista = przyciski.filter((q) => q.karta || q.podzial);
    if (lista[nr - 1]) lista[nr - 1].akcja();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) Mowa.ucisz();
});

window.addEventListener('resize', dopasujRozmiar);


// =====================================================
//   START
// =====================================================
function aktualizuj(dt) {
  czas += dt;
  bezczynnosc += dt;
  mowiT = Math.max(0, mowiT - dt);
  if (przejscie) {
    const przed = przejscie.t;
    przejscie.t += dt;
    if (przed < 0.3 && przejscie.t >= 0.3) przejscie.akcja();
    if (przejscie.t >= 0.6) przejscie = null;
  }
  if (ekran === 'gra') aktualizujGre(dt);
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
if (document.fonts) {
  document.fonts.load('700 30px Rubik', 'ąż').then(() => { miniatury = {}; }).catch(() => {});
}

// Zdjęcie z poprzedniego razu
try {
  const stare = localStorage.getItem(KLUCZ_ZDJECIA);
  if (stare) wczytajObraz(stare, ustawZdjecie, () => {});
} catch (e) {
  // przeglądarka nie pozwala czytać: trudno
}

dopasujRozmiar();
naObrazki();
requestAnimationFrame(klatka);
