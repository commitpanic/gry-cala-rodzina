'use strict';

// =====================================================
//   JAZDA HELENKI – jedź autem albo sankami i zbieraj gwiazdki!
//   Pomysł: Hela
// =====================================================
//
//  Jak się gra:
//   - W garażu wybierasz pojazd (auto albo sanki) i co omijasz (krople wody albo meble).
//   - Pojazd jedzie sam. Ty przesuwasz go palcem, myszką albo strzałkami.
//   - Zbierasz gwiazdki i omijasz przeszkody. Zderzenie tylko trochę spowalnia:
//     gwiazdek nikt nie zabiera i nie da się przegrać!
//   - Za gwiazdki kupujesz kolory, naklejki, pasażerów i inne ozdoby.
//
//  Ozdoby i ceny są w pliku wyposazenie.js, droga w trasa.js,
//  rysunki w rysowanie.js, dźwięki i mowa w dzwieki.js, a melodie w muzyka.js


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  czasJazdy: 55,             // ile sekund trwa jedna jazda
  nagrody: [5, 10, 15],      // ile gwiazdek na mecie za 1, 2 i 3 duże gwiazdy
  stukniecNaDwie: 4,         // tyle zderzeń (albo mniej) to 2 duże gwiazdy, a bez zderzeń są 3
  poZderzeniu: 0.35,         // do jakiej części prędkości zwalniasz po zderzeniu
  szerokoscPojazdu: 0.58,    // cała droga ma szerokość 2
  zwrotnosc: 2.1,            // jak szybko pojazd skręca strzałkami
};

const KLUCZ_ZAPISU = 'jazda-helenki-zapis';
const $ = (co) => document.querySelector(co);


// =====================================================
//   ZAPIS: gwiazdki, kupione rzeczy i wygląd pojazdów
// =====================================================
function wczytajZapis() {
  const nowy = {
    gwiazdki: 0,             // ile można teraz wydać
    zebrane: 0,              // ile zebranych razem (pokazuje to strona główna)
    kupione: [],             // np. 'kolor-zolty'
    pojazd: 'auto',
    tempo: 'zolw',
    wyciszone: false,
    auto: { kolor: 'rozowy', naklejka: 'serce', gora: 'brak', pasazer: 'brak', slad: 'brak', omija: POJAZDY.auto.omija },
    sanki: { kolor: 'czerwony', naklejka: 'serce', gora: 'brak', pasazer: 'brak', slad: 'brak', omija: POJAZDY.sanki.omija },
  };
  try {
    const z = JSON.parse(localStorage.getItem(KLUCZ_ZAPISU));
    if (!z || typeof z !== 'object') return nowy;
    const wynik = { ...nowy, ...z, auto: { ...nowy.auto, ...z.auto }, sanki: { ...nowy.sanki, ...z.sanki } };
    // gdyby jakaś ozdoba zniknęła z gry, zakładamy pierwszą z listy
    for (const p of ['auto', 'sanki']) {
      for (const rodzaj in OZDOBY) wynik[p][rodzaj] = znajdzOzdobe(rodzaj, wynik[p][rodzaj]).id;
      if (!PRZESZKODY[wynik[p].omija]) wynik[p].omija = POJAZDY[p].omija;
    }
    if (!POJAZDY[wynik.pojazd]) wynik.pojazd = 'auto';
    if (!TEMPA[wynik.tempo]) wynik.tempo = 'zolw';
    return wynik;
  } catch (e) {
    return nowy;
  }
}

function zapisz() {
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {
    // przeglądarka nie pozwala zapisywać – trudno, gramy dalej
  }
}

const zapis = wczytajZapis();
const wyglad = () => zapis[zapis.pojazd];
const maszOzdobe = (rodzaj, rzecz) => rzecz.cena === 0 || zapis.kupione.includes(`${rodzaj}-${rzecz.id}`);


// =====================================================
//   STAN GRY
// =====================================================
let ekran = 'garaz';         // 'garaz' | 'odliczanie' | 'jazda' | 'finisz' | 'meta'
let pauza = false;
let trasa = null;
let czas = 0;                // zegar do animacji

let z = 0;                   // jak daleko zajechał pojazd
let x = 0;                   // gdzie jest na drodze: -1 to lewy brzeg, 1 to prawy
let cel = 0;                 // dokąd pojazd ma skręcić
let skret = 0;               // jak bardzo pojazd się przechyla
let predkosc = 0;
let zebrane = 0;             // gwiazdki z tej jazdy
let zRzedu = 0;              // ile gwiazdek po kolei (dźwięk coraz wyższy)
let stukniecia = 0;
let zachwianie = 0;          // pojazd kołysze się po zderzeniu
let odliczanie = 0;
let czasFiniszu = 0;
let sterowano = false;       // czy ktoś już skręcił (jeśli nie, pokazujemy rączkę)

let drobinki = [];           // ślad za pojazdem, iskry, konfetti
let kropleNaEkranie = [];    // chlup!
const platki = Array.from({ length: 90 }, () => ({ x: losowa(-6, 6), y: losowa(-1, 5), z: losowa(0.5, 14) }));

const klawisze = new Set();
let W = 0;
let H = 0;
let gestosc = 1;             // ile pikseli ekranu ma jeden piksel strony
let kamera = null;


// =====================================================
//   EKRAN I KAMERA
// =====================================================
function zmienRozmiar() {
  W = window.innerWidth;
  H = window.innerHeight;
  gestosc = Math.min(window.devicePixelRatio || 1, 2);
  plotno.width = Math.round(W * gestosc);
  plotno.height = Math.round(H * gestosc);
  plotno.style.width = W + 'px';
  plotno.style.height = H + 'px';
  ctx.setTransform(gestosc, 0, 0, gestosc, 0, 0);
  ustawKamere();
}

function ustawKamere() {
  if (ekran === 'garaz') {
    // w garażu pojazd jest duży i stoi nad panelem z przyciskami
    const panel = $('.panel:not([hidden])');
    const miejsce = H - (panel ? panel.offsetHeight : 0);
    const szer = Math.min(W * 0.62, Math.max(60, (miejsce - 110) * 0.82), 380);
    const dol = miejsce - Math.min(46, miejsce * 0.1);
    kamera = { W, H, gestosc, dol, horyzont: dol - szer * 0.62, skala: szer / USTAWIENIA.szerokoscPojazdu };
  } else {
    const pion = H > W;
    kamera = { W, H, gestosc, dol: H * (pion ? 0.8 : 0.86), horyzont: H * (pion ? 0.42 : 0.4), skala: Math.min(W * 0.46, H * 0.6) };
  }
}

const kameraX = () => x * 0.35;
const ekranX = () => W / 2 + (x - kameraX()) * kamera.skala;


// =====================================================
//   GARAŻ
// =====================================================
let zakladka = 'kolor';

function kafel(rysunek, napis, wybrany, klik) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'kafel';
  b.setAttribute('aria-pressed', wybrany);
  b.append(rysunek);
  const s = document.createElement('span');
  s.textContent = napis;
  b.append(s);
  b.addEventListener('click', () => klik(b));
  return b;
}

function pokazWybor() {
  $('#pojazdy').replaceChildren(...Object.entries(POJAZDY).map(([id, p]) => kafel(
    miniatura(() => ustawione(0, 41, 0.86, 0, () => rysujPojazd(id, zapis[id], 0))), p.nazwa, id === zapis.pojazd,
    () => { zapis.pojazd = id; poZmianie(p.mowi); trasa = ulozTrase(id); }
  )));
  const rysunki = {
    krople: () => { ustawione(-24, 22, 0.52, 0, OBRAZKI.kropla3.rysuj); ustawione(18, 38, 0.72, 0, OBRAZKI.kropla1.rysuj); },
    meble: () => { ustawione(-26, 32, 0.52, 0, OBRAZKI.szafa.rysuj); ustawione(16, 40, 0.58, 0, OBRAZKI.kanapa.rysuj); },
  };
  $('#przeszkody').replaceChildren(...Object.entries(PRZESZKODY).map(([id, p]) => kafel(
    miniatura(rysunki[id]), p.nazwa, id === wyglad().omija,
    () => { wyglad().omija = id; poZmianie(p.mowi); }
  )));
  $('#tempa').replaceChildren(...Object.entries(TEMPA).map(([id, p]) => kafel(
    miniatura(MINIATURY_TEMPA[id]), p.nazwa, id === zapis.tempo,
    () => { zapis.tempo = id; poZmianie(p.mowi); }
  )));
}

function poZmianie(tekst) {
  Dzwiek.klik();
  Mowa.powiedz(tekst);
  zapisz();
  odswiezGaraz();
}

function pokazPolke() {
  $('#zakladki').replaceChildren(...Object.entries(OZDOBY).map(([id, o]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zakladka';
    b.textContent = o.nazwa;
    b.setAttribute('aria-pressed', id === zakladka);
    b.addEventListener('click', () => {
      zakladka = id;
      Dzwiek.klik();
      Mowa.powiedz(o.nazwa);
      $('#polka').scrollLeft = 0;
      pokazPolke();
    });
    return b;
  }));

  $('#polka').replaceChildren(...OZDOBY[zakladka].rzeczy.map((rzecz) => {
    const masz = maszOzdobe(zakladka, rzecz);
    const b = kafel(miniaturaOzdoby(zakladka, rzecz, zapis.pojazd), rzecz.nazwa, wyglad()[zakladka] === rzecz.id, (ten) => wybierzOzdobe(rzecz, ten));
    const napis = b.querySelector('span');
    if (masz) {
      napis.className = 'masz';
    } else {
      napis.className = 'cena';
      napis.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#gwiazda" /></svg>${rzecz.cena}`;
      b.setAttribute('aria-label', `${rzecz.nazwa}, cena ${rzecz.cena} gwiazdek`);
      if (rzecz.cena > zapis.gwiazdki) b.classList.add('za-drogi');
    }
    return b;
  }));
}

function wybierzOzdobe(rzecz, kafelek) {
  if (!maszOzdobe(zakladka, rzecz)) {
    if (rzecz.cena > zapis.gwiazdki) {
      const brakuje = rzecz.cena - zapis.gwiazdki;
      Dzwiek.nieTo();
      kafelek.classList.remove('nie');
      void kafelek.offsetWidth;            // dzięki temu animacja rusza od nowa
      kafelek.classList.add('nie');
      dymek(`Brakuje jeszcze: ${brakuje} ⭐`);
      Mowa.powiedz('Trzeba uzbierać więcej gwiazdek. Jedziemy!');
      return;
    }
    zapis.gwiazdki -= rzecz.cena;
    zapis.kupione.push(`${zakladka}-${rzecz.id}`);
    Dzwiek.kupione();
    Mowa.powiedz('Super! To już twoje.');
    konfetti(W / 2, kamera.dol - 100, 40);
  } else {
    Dzwiek.klik();
    if (rzecz.id !== 'brak') Mowa.powiedz(rzecz.nazwa);
  }
  wyglad()[zakladka] = rzecz.id;
  zapisz();
  const przewiniete = $('#polka').scrollLeft;
  odswiezGaraz();
  $('#polka').scrollLeft = przewiniete;
}

function odswiezGaraz() {
  const kolor = znajdzOzdobe('kolor', wyglad().kolor).kolor;
  document.documentElement.style.setProperty('--lakier', kolor);
  $('#ile').textContent = zapis.gwiazdki;
  if ($('#ozdoby').hidden) pokazWybor();
  else pokazPolke();
}

function otworzGaraz(strona = 'wybor') {
  ekran = 'garaz';
  pauza = false;
  Dzwiek.ustawPetle(null);
  trasa = ulozTrase(zapis.pojazd);
  z = 40;
  x = cel = skret = zachwianie = 0;
  drobinki = [];
  kropleNaEkranie = [];
  $('#wybor').hidden = strona !== 'wybor';
  $('#ozdoby').hidden = strona !== 'ozdoby';
  $('#okno-pauza').hidden = $('#okno-meta').hidden = true;
  $('#wroc').hidden = false;
  $('#pauza').hidden = $('.droga-do-mety').hidden = true;
  odswiezGaraz();
  ustawKamere();
}

let licznikDymka = 0;
function dymek(tekst) {
  const d = $('#dymek');
  d.textContent = tekst;
  d.classList.add('widac');
  clearTimeout(licznikDymka);
  licznikDymka = setTimeout(() => d.classList.remove('widac'), 2200);
}


// =====================================================
//   JAZDA
// =====================================================
function zacznijJazde() {
  if (document.activeElement) document.activeElement.blur();   // żeby spacja nie klikała ukrytego przycisku
  trasa = ulozTrase(zapis.pojazd, wyglad().omija, TEMPA[zapis.tempo], USTAWIENIA.czasJazdy);
  ekran = 'odliczanie';
  pauza = false;
  z = 2;
  x = cel = skret = predkosc = zachwianie = 0;
  zebrane = zRzedu = stukniecia = 0;
  odliczanie = 3;
  sterowano = false;
  drobinki = [];
  kropleNaEkranie = [];
  klawisze.clear();
  $('#wybor').hidden = $('#ozdoby').hidden = $('#okno-meta').hidden = $('#okno-pauza').hidden = true;
  $('#wroc').hidden = true;
  $('#pauza').hidden = $('.droga-do-mety').hidden = false;
  $('.droga-do-mety i').style.width = '0';
  $('#ile').textContent = 0;
  $('#dymek').classList.remove('widac');
  ustawKamere();
  Dzwiek.licz();
  Mowa.powiedz('Trzy, dwa, jeden, start!');
}

function aktualizuj(dt) {
  czas += dt;
  if (ekran === 'garaz') {
    z += 4 * dt;
    skret = Math.sin(czas * 0.9) * 0.35;
    przesuniecieTla += zakretW(trasa, z) * 4 * dt * 1200;
    zostawSlad(dt, 0.5);
  } else if (ekran === 'odliczanie') {
    const przed = Math.ceil(odliczanie);
    odliczanie -= dt * 1.1;
    steruj(dt);
    if (odliczanie <= 0) {
      ekran = 'jazda';
      Dzwiek.start();
      Muzyka.odPoczatku();
      Dzwiek.ustawPetle(zapis.pojazd);
    } else if (Math.ceil(odliczanie) < przed) Dzwiek.licz();
  } else {
    jedz(dt);
  }
  ruszajDrobinki(dt);
}

function steruj(dt) {
  const bok = (klawisze.has('prawo') ? 1 : 0) - (klawisze.has('lewo') ? 1 : 0);
  if (bok) {
    cel = x + bok * 0.3;
    sterowano = true;
  }
  cel = ogranicz(cel, -0.76, 0.76);
  const ruch = ogranicz((cel - x) * 8, -USTAWIENIA.zwrotnosc, USTAWIENIA.zwrotnosc);
  x += ruch * dt;
  skret += (ruch / USTAWIENIA.zwrotnosc - skret) * Math.min(1, dt * 9);
}

function jedz(dt) {
  const pelna = TEMPA[zapis.tempo].predkosc;
  const docelowa = ekran === 'jazda' ? pelna : ekran === 'finisz' ? pelna * 0.5 : 0;
  predkosc += (docelowa - predkosc) * Math.min(1, dt * 1.6);
  const przed = z;
  z += predkosc * dt;
  przesuniecieTla += zakretW(trasa, z) * predkosc * dt * 1200;
  zachwianie = Math.max(0, zachwianie - dt * 1.3);
  if (ekran === 'jazda') steruj(dt);
  else skret *= 0.95;
  Dzwiek.ustawPredkosc(predkosc / TEMPA.zajac.predkosc);
  if (predkosc > 1) zostawSlad(dt, predkosc / 10);

  for (const r of trasa.rzeczy) {
    if (r.lot) {
      r.lot.t += dt;
      r.lot.y = Math.max(0, r.lot.vy * r.lot.t - 2.6 * r.lot.t * r.lot.t);
      r.lot.kat += r.lot.vkat * dt;
      r.x += r.lot.vx * dt;
      r.z += (predkosc + 3) * dt;
      if (r.lot.t > 1.25) r.zniknela = true;
      continue;
    }
    if (r.zniknela || ekran !== 'jazda' || r.z > z + 0.25 || r.z < przed - 0.1) continue;
    const blisko = Math.abs(r.x - x);
    if (r.typ === 'gwiazdka') {
      if (blisko < 0.44) wezGwiazdke(r);
    } else if (blisko < USTAWIENIA.szerokoscPojazdu * 0.42 + r.szer * 0.36) {
      stuknij(r);
    }
  }

  if (ekran === 'jazda') {
    $('.droga-do-mety i').style.width = `calc(${ogranicz(z / trasa.meta, 0, 1) * 100}% - 8px)`;
    if (z >= trasa.meta) przejedzMete();
  } else if (ekran === 'finisz') {
    czasFiniszu -= dt;
    if (Math.random() < dt * 5) konfetti(losowa(0.15, 0.85) * W, H * losowa(0.15, 0.4), 16);
    if (czasFiniszu <= 0) pokazMete();
  }
}

function wezGwiazdke(r) {
  r.zniknela = true;
  zebrane++;
  Dzwiek.gwiazdka(zRzedu++);
  $('#ile').textContent = zebrane;
  const licznik = $('.gwiazdki');
  licznik.classList.remove('hop');
  void licznik.offsetWidth;
  licznik.classList.add('hop');
  for (let i = 0; i < 7; i++) {
    drobinki.push({ co: 'iskierki', x: ekranX(), y: kamera.dol - 60, vx: losowa(-220, 220), vy: losowa(-330, -60), g: 500, s: losowa(0.5, 1.1), t: 0, zycie: 0.6, kat: losowa(0, 6) });
  }
}

function stuknij(r) {
  stukniecia++;
  zRzedu = 0;
  zachwianie = 1;
  predkosc *= USTAWIENIA.poZderzeniu;
  if (r.typ === 'krople') {
    r.zniknela = true;
    Dzwiek.chlup();
    for (let i = 0; i < 16; i++) kropleNaEkranie.push({ x: losowa(0, W), y: losowa(0, H * 0.75), r: losowa(8, 34) * Math.min(1, W / 700 + 0.3), t: losowa(-0.12, 0), v: losowa(20, 90) });
    for (let i = 0; i < 14; i++) drobinki.push({ co: 'woda', x: ekranX(), y: kamera.dol - 50, vx: losowa(-420, 420), vy: losowa(-520, -120), g: 900, s: losowa(0.5, 1.3), t: 0, zycie: 0.7, kat: 0 });
    if (stukniecia === 1) Mowa.powiedz('Chlup!');
  } else {
    const bok = r.x >= x ? 1 : -1;
    r.lot = { t: 0, y: 0, vy: 2.7, vx: bok * losowa(0.9, 1.6), kat: 0, vkat: bok * losowa(4, 7) };
    Dzwiek.bum();
    for (let i = 0; i < 8; i++) drobinki.push({ co: 'iskierki', x: ekranX(), y: kamera.dol - 80, vx: losowa(-300, 300), vy: losowa(-300, 40), g: 300, s: losowa(0.6, 1.2), t: 0, zycie: 0.6, kat: losowa(0, 6) });
    if (stukniecia === 1) Mowa.powiedz('Ojej, bum!');
  }
}

function przejedzMete() {
  ekran = 'finisz';
  czasFiniszu = 1.8;
  Dzwiek.brawo();
  $('#pauza').hidden = true;
  // gwiazdki zapisujemy od razu, żeby nie przepadły, gdy ktoś zamknie grę
  const ocena = stukniecia === 0 ? 3 : stukniecia <= USTAWIENIA.stukniecNaDwie ? 2 : 1;
  const nagroda = USTAWIENIA.nagrody[ocena - 1];
  zapis.gwiazdki += zebrane + nagroda;
  zapis.zebrane += zebrane + nagroda;
  zapisz();
  $('#meta-tytul').textContent = ['Jest meta!', 'Brawo!', 'Mistrzowska jazda!'][ocena - 1];
  $('#meta-opis').innerHTML = `Na drodze: <b>${zebrane} ⭐</b><br>Nagroda na mecie: <b>${nagroda} ⭐</b>`;
  document.querySelectorAll('.oceny svg').forEach((el, i) => el.classList.toggle('jest', i < ocena));
}

function pokazMete() {
  ekran = 'meta';
  Dzwiek.ustawPetle(null);
  $('.droga-do-mety').hidden = true;
  $('#ile').textContent = zapis.gwiazdki;
  $('#okno-meta').hidden = false;
  Mowa.powiedz('Meta! Brawo! Masz nowe gwiazdki.');
}

function ustawPauze(tak) {
  if (!['odliczanie', 'jazda'].includes(ekran) || pauza === tak) return;
  pauza = tak;
  klawisze.clear();
  $('#okno-pauza').hidden = !tak;
  Mowa.ucisz();
  Dzwiek.ustawPetle(!tak && ekran === 'jazda' ? zapis.pojazd : null);
}


// =====================================================
//   ŚLAD, ISKRY, KONFETTI
// =====================================================
let licznikSladu = 0;
function zostawSlad(dt, ile) {
  const m = kamera.skala / 400;
  licznikSladu += dt * 26 * Math.min(1.2, ile);
  while (licznikSladu > 1) {
    licznikSladu--;
    const slad = wyglad().slad;
    const zwykly = slad === 'brak' || slad === 'tecza';
    if (zwykly && zapis.pojazd === 'auto' && Math.random() < 0.6) continue;
    const bok = Math.random() < 0.5 ? -1 : 1;
    drobinki.push({
      co: zwykly ? (zapis.pojazd === 'sanki' ? 'snieg' : 'kurz') : slad,
      x: ekranX() + bok * losowa(55, 95) * m,
      y: kamera.dol - losowa(0, 14) * m,
      vx: bok * losowa(30, 150) * m,
      vy: losowa(-90, 50) * m,
      g: zwykly ? 350 * m : -60 * m,
      s: losowa(0.5, 1.1) * m * (zwykly ? 0.8 : 1.5),
      t: 0,
      zycie: losowa(0.4, 0.9),
      kat: zwykly ? 0 : losowa(-0.4, 0.4),
      zaPojazdem: true,
    });
  }
}

function konfetti(kx, ky, ile) {
  for (let i = 0; i < ile; i++) {
    drobinki.push({ co: 'papierek', kolor: losowyZ(TECZA), x: kx, y: ky, vx: losowa(-300, 300), vy: losowa(-420, 60), g: 420, s: losowa(0.7, 1.3), t: 0, zycie: losowa(1, 1.8), kat: losowa(0, 6), vkat: losowa(-9, 9) });
  }
}

function ruszajDrobinki(dt) {
  for (const d of drobinki) {
    d.t += dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vy += d.g * dt;
    d.kat += (d.vkat || 0) * dt;
  }
  drobinki = drobinki.filter((d) => d.t < d.zycie);
  for (const k of kropleNaEkranie) {
    k.t += dt;
    if (k.t > 0.4) k.y += k.v * dt;
  }
  kropleNaEkranie = kropleNaEkranie.filter((k) => k.t < 1.7);
  // śnieg leci w stronę kamery
  if (zapis.pojazd === 'sanki') {
    const v = ekran === 'garaz' ? 4 : predkosc;
    for (const p of platki) {
      p.z -= (v * 0.7 + 0.5) * dt;
      p.y -= 0.5 * dt;
      if (p.z < 0.4 || p.y < -1) {
        p.z = losowa(6, 14);
        p.x = losowa(-6, 6);
        p.y = losowa(0, 5);
      }
    }
  }
}

function rysujDrobinki(zaPojazdem) {
  for (const d of drobinki) {
    if (!!d.zaPojazdem !== zaPojazdem) continue;
    ctx.globalAlpha = ogranicz((1 - d.t / d.zycie) * 2, 0, 1);
    ustawione(d.x, d.y, d.s, d.kat, () => {
      if (d.co === 'papierek') ramka(-6, -4, 12, 8, 2, d.kolor);
      else if (d.co === 'woda') kolo(0, 0, 9, '#8fdcff');
      else rysujDrobine(d.co);
    });
  }
  ctx.globalAlpha = 1;
}


// =====================================================
//   RYSOWANIE KLATKI
// =====================================================
function rysuj() {
  ctx.clearRect(0, 0, W, H);
  rysujTrase(trasa, kamera, z, kameraX(), czas);

  if (zapis.pojazd === 'sanki') {
    for (const p of platki) {
      const s = kamera.skala / p.z;
      ctx.globalAlpha = ogranicz((14 - p.z) / 6, 0, 0.9);
      kolo(W / 2 + (p.x - kameraX()) * s, kamera.horyzont + (kamera.dol - kamera.horyzont) - p.y * s, ogranicz(0.016 * s, 0.8, 6), '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  const px = ekranX();
  if (wyglad().slad === 'tecza') rysujTecze(px);
  rysujDrobinki(true);
  const s = (kamera.skala * USTAWIENIA.szerokoscPojazdu) / 100;
  const stoi = ekran === 'odliczanie' || ekran === 'meta' || pauza;
  ustawione(px, kamera.dol, s, Math.sin(zachwianie * 22) * zachwianie * 0.16, () => rysujPojazd(zapis.pojazd, wyglad(), stoi && ekran !== 'odliczanie' ? 0 : czas, skret));
  rysujDrobinki(false);

  for (const k of kropleNaEkranie) {
    if (k.t < 0) continue;
    ctx.globalAlpha = ogranicz((1.7 - k.t) * 1.5, 0, 0.75);
    const r = k.r * Math.min(1, k.t * 14);
    elipsa(k.x, k.y, r, r * 1.2, 'rgba(120, 205, 255, 0.75)');
    elipsa(k.x - r * 0.3, k.y - r * 0.45, r * 0.25, r * 0.32, '#ffffff');
  }
  ctx.globalAlpha = 1;

  if (ekran === 'odliczanie') rysujOdliczanie();
  if ((ekran === 'odliczanie' || (ekran === 'jazda' && z < 26)) && !sterowano) rysujRaczke(px);
}

function rysujTecze(px) {
  const w = kamera.skala * 0.052;
  const dol = H + 10;
  const skala = 1 + ((dol - kamera.dol) / (kamera.dol - kamera.horyzont));   // im bliżej nas, tym szerzej
  const naDole = W / 2 + (px - W / 2) * skala;
  TECZA.forEach((k, i) => {
    const a = (i - 3) * w;
    ctx.globalAlpha = 0.85;
    wielokat([px + a, kamera.dol - 8, px + a + w, kamera.dol - 8, naDole + (a + w) * skala, dol, naDole + a * skala, dol], k);
  });
  ctx.globalAlpha = 1;
}

function rysujOdliczanie() {
  const ulamek = odliczanie - Math.floor(odliczanie);
  const r = Math.min(W, H) * 0.13;
  ustawione(W / 2, H * 0.3, 1 + ulamek * 0.25, 0, () => {
    kolo(0, 0, r, '#221d3f');
    ctx.strokeStyle = '#ffc933';
    ctx.lineWidth = r * 0.12;
    ctx.stroke();
    ctx.fillStyle = '#fff6e6';
    ctx.font = `900 ${r * 1.25}px Rubik, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.max(1, Math.ceil(odliczanie)), 0, r * 0.08);
  });
}

// Rączka pokazuje, że trzeba przesuwać w lewo i w prawo
function rysujRaczke(px) {
  const m = ogranicz(kamera.skala / 300, 0.7, 1.3);
  const y = kamera.dol + (H - kamera.dol) * 0.45;
  const ruch = Math.sin(czas * 3) * 70 * m;
  linia([px - 80 * m, y, px + 80 * m, y], 'rgba(34, 29, 63, 0.75)', 26 * m);
  for (const s of [-1, 1]) linia([px + s * 72 * m, y - 8 * m, px + s * 82 * m, y, px + s * 72 * m, y + 8 * m], '#ffffff', 4 * m);
  ustawione(px + ruch, y - 4 * m, m, -0.2, () => {
    ramka(-6, -2, 12, 34, 6, '#ffd9b8');
    ramka(-9, 18, 34, 26, 11, '#ffd9b8');
    linia([-6, 22, -14, 14], '#ffd9b8', 9);
    ramka(-8, 40, 32, 10, 4, '#ff5fa2');
  });
}


// =====================================================
//   STEROWANIE
// =====================================================
function skrecDo(ekranowyX) {
  if (pauza || !['odliczanie', 'jazda'].includes(ekran)) return;
  // kamera też jedzie trochę w bok, więc dzielimy przez 0.65
  cel = ogranicz((ekranowyX - W / 2) / kamera.skala / 0.65, -0.76, 0.76);
  sterowano = true;
}
plotno.addEventListener('pointerdown', (e) => skrecDo(e.clientX));
plotno.addEventListener('pointermove', (e) => skrecDo(e.clientX));

const KLAWISZE_BOK = { ArrowLeft: 'lewo', KeyA: 'lewo', ArrowRight: 'prawo', KeyD: 'prawo' };
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const jedzie = ['odliczanie', 'jazda'].includes(ekran);
  if (KLAWISZE_BOK[e.code] && jedzie) {
    klawisze.add(KLAWISZE_BOK[e.code]);
    e.preventDefault();
  } else if (e.repeat) {
    return;
  } else if (e.code === 'KeyM') {
    przelaczDzwiek();
  } else if (e.code === 'KeyP' || e.code === 'Escape') {
    if (jedzie) ustawPauze(!pauza);
    else if (e.code === 'Escape') cofnij();
  } else if ((e.code === 'Space' || e.code === 'Enter') && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault();
    if (pauza) ustawPauze(false);
    else if (ekran === 'garaz' || ekran === 'meta') zacznijJazde();
  }
});
window.addEventListener('keyup', (e) => {
  if (!KLAWISZE_BOK[e.code]) return;
  klawisze.delete(KLAWISZE_BOK[e.code]);
  if (!klawisze.size) cel = x;
});

function przelaczDzwiek() {
  zapis.wyciszone = !zapis.wyciszone;
  Dzwiek.ustawWyciszenie(zapis.wyciszone);
  if (zapis.wyciszone) Mowa.ucisz();
  else if (ekran === 'jazda' && !pauza) Dzwiek.ustawPetle(zapis.pojazd);
  document.body.classList.toggle('wyciszone', zapis.wyciszone);
  zapisz();
}

// Strzałka w lewo: z ozdób do garażu, a z garażu do wszystkich gier
function cofnij() {
  if (ekran === 'garaz' && $('#ozdoby').hidden) {
    Mowa.ucisz();
    window.location.href = '../index.html';
  } else if (ekran === 'garaz' || ekran === 'meta') otworzGaraz();
}

$('#wroc').addEventListener('click', cofnij);
$('#pauza').addEventListener('click', () => ustawPauze(true));
$('#glos').addEventListener('click', przelaczDzwiek);
$('#jedz').addEventListener('click', zacznijJazde);
$('#jeszcze').addEventListener('click', zacznijJazde);
$('#ozdob').addEventListener('click', () => { Dzwiek.klik(); Mowa.powiedz('Ozdabiamy!'); otworzGaraz('ozdoby'); });
$('#do-ozdob').addEventListener('click', () => { Dzwiek.klik(); Mowa.powiedz('Ozdabiamy!'); otworzGaraz('ozdoby'); });
$('#gotowe').addEventListener('click', () => { Dzwiek.klik(); otworzGaraz(); });
$('#dalej').addEventListener('click', () => ustawPauze(false));
$('#koncz').addEventListener('click', () => {
  // gwiazdki zebrane po drodze też się liczą
  zapis.gwiazdki += zebrane;
  zapis.zebrane += zebrane;
  zebrane = 0;
  zapisz();
  otworzGaraz();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) ustawPauze(true);
});
window.addEventListener('blur', () => klawisze.clear());
window.addEventListener('resize', zmienRozmiar);


// =====================================================
//   START
// =====================================================
let ostatnio = 0;

// W garażu muzyka gra cicho, w czasie jazdy głośniej, a „Szybko” ma szybszą melodię
function ustawMuzyke() {
  if (ekran === 'garaz') Muzyka.graj(zapis.pojazd, 0.6);
  else if (ekran === 'jazda' && !pauza) Muzyka.graj(zapis.pojazd, 1, zapis.tempo === 'zajac' ? 1.15 : 1);
  else Muzyka.graj(null);
}

function klatka(teraz) {
  const dt = Math.min(0.05, (teraz - ostatnio) / 1000);
  ostatnio = teraz;
  if (!pauza) aktualizuj(dt);
  ustawMuzyke();
  rysuj();
  requestAnimationFrame(klatka);
}

Dzwiek.ustawWyciszenie(zapis.wyciszone);
document.body.classList.toggle('wyciszone', zapis.wyciszone);
otworzGaraz();
zmienRozmiar();
// kiedy dojdzie ładna czcionka, napisy na bramach rysujemy jeszcze raz, a panel mierzymy od nowa
if (document.fonts) document.fonts.load('900 27px Rubik').then(() => {
  delete gotoweObrazki.bramaStart;
  delete gotoweObrazki.bramaMeta;
  ustawKamere();
}).catch(() => {});
requestAnimationFrame((t) => { ostatnio = t; klatka(t); });
