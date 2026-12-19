'use strict';

// =====================================================
//   SERWIS HELENKI – naprawiaj auta zwierzątek!
//   Pomysł: Hela
// =====================================================
//
//  Jak się gra:
//   - Przed serwisem czekają trzy auta. Stuknij w jedno, a wjedzie na podnośnik.
//   - Nad zepsutym miejscem jest kółko z obrazkiem narzędzia. Weź takie samo
//     narzędzie z różowej szafki i przeciągnij je w to miejsce.
//   - Usterki można naprawiać w dowolnej kolejności.
//   - Jak nie wiesz, co zrobić, po chwili pokaże to rączka.
//   - Na koniec ozdabiasz auto naklejkami i kierowca odjeżdża.
//   - Nie ma pośpiechu i nie da się przegrać!
//
//  Auta, usterki i narzędzia są w pliku auta.js
//  Rysowanie jest w pliku rysowanie.js, a dźwięki i mowa w dzwieki.js


// ---------- USTAWIENIA (śmiało je zmieniaj!) ----------
const USTAWIENIA = {
  podpowiedzPo: 4,        // po ilu sekundach bez ruchu pokazuje się rączka z podpowiedzią
  powtorzPo: 14,          // po ilu sekundach bez ruchu Helenka jeszcze raz mówi, co robić
  usterkiNaStart: 2,      // ile rzeczy jest zepsutych w pierwszych autach
  usterkiPotem: 3,        // ile rzeczy jest zepsutych później
  trudniejPo: 2,          // po ilu naprawionych autach usterek jest więcej
  czasSruby: 0.35,        // ile sekund kręci się jedną śrubę
  uderzeniaMlotka: 4,     // ile razy trzeba stuknąć w wgniecenie
  czasTankowania: 2.4,    // ile sekund leci paliwo
  czasOleju: 2,           // ile sekund leje się olej
  wielkoscFarby: 44,      // jak szeroko maluje pistolet z farbą
  ileMalowac: 0.86,       // jaką część auta trzeba pomalować (1 = całe)
};

const KLUCZ_ZAPISU = 'serwis-helenki-zapis';


// =====================================================
//   ZAPIS: ile aut naprawiono oraz kolory i naklejki aut
// =====================================================
function wczytajZapis() {
  const nowy = { naprawione: 0, auta: {}, wyciszone: false };
  try {
    const z = JSON.parse(localStorage.getItem(KLUCZ_ZAPISU));
    return z && typeof z === 'object' ? { ...nowy, ...z } : nowy;
  } catch (e) {
    return nowy;
  }
}

function zapisz() {
  try {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(zapis));
  } catch (e) {
    // tryb prywatny: trudno, gra działa bez zapisu
  }
}

const zapis = wczytajZapis();
Dzwiek.ustawWyciszenie(zapis.wyciszone);


// =====================================================
//   STAN GRY
// =====================================================
let ekran = 'plac';        // 'plac' (auta czekają) albo 'garaz' (naprawiamy)
let faza = 'praca';        // w garażu: 'wjazd', 'praca', 'naklejki', 'wyjazd'
let fazaT = 0;             // ile sekund trwa ta faza
let kolejka = [];          // trzy auta przed serwisem
let auto = null;           // auto w garażu
let czas = 0;
let bezczynnosc = 0;       // ile sekund nic nie robisz (wtedy pokazuje się podpowiedź)
let powtorzone = false;    // czy Helenka już powtórzyła polecenie
let polecenie = '';        // napis w dymku Helenki
let mowiT = 0;             // jak długo Helenka rusza jeszcze buzią
let zlyCzas = 0;           // jak długo trzymasz złe narzędzie przy usterce
let przejscie = null;      // ściemnienie między ekranami: { t, akcja }
let efekty = [];           // iskierki, krople, dym, serduszka...
let przyciski = [];
let wcisnietyPrzycisk = null;
let lapka = null;          // co trzyma ręka: { u } stara część albo { naklejka }

const wsk = { x: 0, y: 0, wcisniety: false, id: null, startX: 0, startY: 0, kandydat: null };
const narz = { id: null, x: 0, y: 0, kolor: null, pracuje: false, trzes: 0, uderzT: 0, machniecie: 0 };


// =====================================================
//   ROZMIARY EKRANU
//   Gra jest rysowana w „wirtualnym” rozmiarze (np. 1200 na 800)
//   i potem powiększana albo pomniejszana do ekranu.
// =====================================================
const V = { dpr: 1, s: 1, ox: 0, oy: 0 };
const L = {};   // gdzie co stoi

const ogranicz = (v, min, max) => Math.max(min, Math.min(max, v));
const losowa = (a, b) => a + Math.random() * (b - a);
const losowyZ = (lista) => lista[Math.floor(Math.random() * lista.length)];

function pomieszaj(lista) {
  const t = [...lista];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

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
  ulozMiejsca(W, H);
}

function ulozMiejsca(W, H) {
  const { w, h, pion } = L;
  // brzegi całego ekranu
  L.x0 = -V.ox / V.s;
  L.y0 = -V.oy / V.s;
  L.x1 = L.x0 + W / V.s;
  L.y1 = L.y0 + H / V.s;

  // garaż
  L.szafka = h - (pion ? 170 : 142);
  L.ziemia = pion ? L.szafka - 70 - Math.max(0, L.szafka - 830) * 0.25 : L.szafka - 34;
  L.podloga = L.ziemia - 34;
  L.sAuta = pion ? 1.48 : Math.min(1.4, (w - 60) / 500);
  L.srodek = w / 2;
  L.oknoX = pion ? 60 : Math.max(24, w * 0.06);
  L.oknoY = pion ? Math.max(150, L.ziemia - 800) : 170;
  L.lupa = { x: w / 2 + (pion ? 170 : 215), y: L.ziemia - 262 * L.sAuta, s: 1.55 };
  L.lupa.x = Math.min(L.lupa.x, w - 185);
  L.lupa.y = Math.max(L.lupa.y, 285);

  // plac przed serwisem
  if (pion) {
    L.dach = 225;
    L.ulica = 360;
    const rzad = (h - L.ulica - 20) / 3;
    const s = Math.min(1.08, rzad / 345);
    L.plac = [0, 1, 2].map((i) => ({ x: 290, y: L.ulica + rzad * (i + 1) - 8, s, dx: 800 - 135, dy: L.ulica + rzad * (i + 1) - 130 * s, ogonek: 'lewo' }));
  } else {
    L.dach = 215;
    L.ulica = 560;
    const odst = Math.min(400, (w - 20) / 3);
    const s = Math.min(0.74, odst / 510);
    L.plac = [0, 1, 2].map((i) => ({ x: w / 2 + (i - 1) * odst, y: 726, s, dx: w / 2 + (i - 1) * odst, dy: 726 - 400 * s - 18, ogonek: 'dol' }));
  }
}

// Miejsce na aucie → miejsce na ekranie gry i z powrotem
function naEkran(x, y) {
  return { x: auto.x + x * L.sAuta, y: L.ziemia + (y - auto.gora) * L.sAuta };
}

function naAuto(x, y) {
  return { x: (x - auto.x) / L.sAuta, y: (y - L.ziemia) / L.sAuta + auto.gora };
}


// =====================================================
//   NOWE AUTA
// =====================================================
let worekUsterek = [];     // losujemy po kolei z worka, żeby każda usterka się trafiła

function wylosujUsterki(ile) {
  const wybrane = [];
  while (wybrane.length < ile) {
    if (worekUsterek.length === 0) worekUsterek = pomieszaj(Object.keys(USTERKI));
    const nr = worekUsterek.findIndex((id) => !wybrane.includes(id) && !wybrane.some((x) => (USTERKI[id].niezTym || []).includes(x)));
    if (nr < 0) worekUsterek = pomieszaj(Object.keys(USTERKI));
    else wybrane.push(...worekUsterek.splice(nr, 1));
  }
  return wybrane;
}

// Losowe miejsce na karoserii (nie na szybie i nie za nisko)
function miejsceNaKaroserii(typ) {
  for (let i = 0; i < 200; i++) {
    const x = losowa(-205, 205);
    const y = losowa(-270, -80);
    if (naKaroserii(typ, x, y) && naKaroserii(typ, x, y - 18) && !naSzybie(typ, x, y)) return { x, y };
  }
  return { x: 0, y: -110 };
}

// Kilka miejsc na karoserii, które nie leżą jedno na drugim
function rozrzuconeMiejsca(typ, ile, odstep) {
  const miejsca = [];
  for (let i = 0; i < 300 && miejsca.length < ile; i++) {
    const p = miejsceNaKaroserii(typ);
    if (miejsca.every((m) => Math.hypot(m.x - p.x, m.y - p.y) > odstep)) miejsca.push(p);
  }
  return miejsca;
}

function nowaUsterka(id, typ) {
  const u = { id, krok: 0, postep: 0, gotowa: false, odKonca: 0 };
  if (id === 'kolo') Object.assign(u, { ktore: Math.random() < 0.5 ? 0 : 1, sruby: 4, ox: 0, oy: 0 });
  if (id === 'akumulator') Object.assign(u, { ox: 0, oy: 0 });
  if (id === 'bloto') {
    u.plamy = rozrzuconeMiejsca(typ, 6, 62).map((p) => ({ ...p, r: losowa(28, 38), brud: 1, piana: 0, nasiono: Math.floor(losowa(1, 9999)) }));
  }
  if (id === 'lakier') {
    u.rdza = rozrzuconeMiejsca(typ, 5, 70).map((p) => ({ ...p, r: losowa(16, 24), o: losowa(-0.5, 0.5) }));
    u.farba = null;          // płótno z farbą robimy dopiero, gdy auto wjedzie
    u.kratki = [];           // karoseria podzielona na kratki: które są już pomalowane
    for (let x = -220; x <= 220; x += 20) {
      for (let y = -280; y <= -70; y += 20) {
        if (naKaroserii(typ, x, y) && !naSzybie(typ, x, y)) u.kratki.push({ x, y, ok: false });
      }
    }
  }
  return u;
}

function noweAuto(typ) {
  const pamiec = zapis.auta[typ] || {};
  const ile = zapis.naprawione < USTAWIENIA.trudniejPo ? USTAWIENIA.usterkiNaStart : USTAWIENIA.usterkiPotem;
  const usterki = wylosujUsterki(ile).map((id) => nowaUsterka(id, typ));
  for (const u of usterki) if (u.id === 'lakier') u.farba = nowaFarba();
  const narzedzia = [...new Set(usterki.flatMap((u) => USTERKI[u.id].kroki))].filter((id) => id !== 'reka');
  return {
    typ, usterki, narzedzia: pomieszaj(narzedzia),
    kolor: pamiec.kolor || AUTA[typ].kolor,
    naklejki: (pamiec.naklejki || []).map((n) => ({ ...n })),
    x: 0, gora: 0, obrotKol: 0, swiatla: 0, radosc: 0, syrena: false, przyjazd: 1,
  };
}

// Auto, którego jeszcze nie ma na placu (i którego przed chwilą nie było)
function dobierzTyp(bezTego) {
  const zajete = kolejka.map((a) => a && a.typ);
  return losowyZ(Object.keys(AUTA).filter((t) => !zajete.includes(t) && t !== bezTego));
}


// =====================================================
//   USTERKI: co teraz trzeba zrobić i gdzie
// =====================================================
const krokUsterki = (u) => (u.gotowa ? null : USTERKI[u.id].kroki[u.krok]);
const niegotowe = () => auto.usterki.filter((u) => !u.gotowa);

// Silnik, który teraz widać w lupie
function silnikWLupie() {
  return auto && auto.usterki.find((u) => (u.id === 'akumulator' || u.id === 'olej') && u.krok > 0 && (!u.gotowa || u.odKonca < 1.3));
}

// Gdzie trzeba coś zrobić: { x, y, r } na ekranie gry
function celUsterki(u) {
  const m = AUTA[auto.typ];
  const s = L.sAuta;
  const punkt = (p, r) => ({ ...naEkran(p.x, p.y), r: r * s });
  switch (u.id) {
    case 'kolo': return punkt({ x: m.kola[u.ktore], y: -50 }, 60);
    case 'wgniecenie': return punkt(m.drzwi, 52);
    case 'lampa': return punkt(m.lampa, 46);
    case 'szyba': return punkt(m.szyba, 58);
    case 'paliwo': return punkt(m.wlew, 46);
    case 'akumulator':
    case 'olej': {
      if (u.krok === 0) return punkt(m.maska, 56);
      const p = W_LUPIE[u.id];
      return { x: L.lupa.x + p.x * L.lupa.s, y: L.lupa.y + p.y * L.lupa.s, r: 50 * L.lupa.s };
    }
    case 'bloto': {
      const p = u.plamy.find((q) => (u.krok === 0 ? q.brud > 0 : q.piana > 0)) || u.plamy[0];
      return punkt(p, 40);
    }
    default: {
      const p = u.kratki.find((q) => !q.ok) || u.kratki[0];
      return punkt(p, 40);
    }
  }
}

const obok = (p, c) => Math.hypot(p.x - c.x, p.y - c.y) <= c.r;

// Błoto i lakier są na całym aucie, reszta usterek w jednym miejscu
const naCalymAucie = (u) => u.id === 'bloto' || u.id === 'lakier';

function tekstKroku(u) {
  const krok = krokUsterki(u);
  return krok === 'reka' ? USTERKI[u.id].mow[u.krok] : NARZEDZIA[krok].mow;
}

// Usterka, którą teraz podpowiadamy
function usterkaDoPodpowiedzi() {
  const lista = niegotowe();
  return lista.find((u) => u === silnikWLupie())
    || lista.find((u) => narz.id && krokUsterki(u) === narz.id)
    || lista.find((u) => u.krok > 0)
    || lista[0];
}

function powiedz(tekst, przerwij = true) {
  polecenie = tekst;
  mowiT = Dzwiek.wyciszone ? 0 : 0.6 + tekst.length * 0.055;
  Mowa.powiedz(tekst, 1.25, przerwij);
}

function nastepnyKrok(u) {
  u.krok++;
  u.postep = 0;
  odloz();
  bezczynnosc = 0;
  if (u.krok < USTERKI[u.id].kroki.length) {
    powiedz(tekstKroku(u));
    return;
  }
  // ---------- naprawione! ----------
  const c = celUsterki({ ...u, krok: Math.max(0, u.krok - 1) });
  u.gotowa = true;
  auto.radosc = 2;
  Dzwiek.naprawione();
  iskierki(c.x, c.y, 16);
  if (u.id === 'lampa') auto.swiatla = 2.5;
  if (niegotowe().length > 0) {
    powiedz(losowyZ(POCHWALY));
  } else {
    faza = 'naprawione';
    fazaT = 0;
    powiedz('Auto naprawione!');
  }
}


// =====================================================
//   EKRANY
// =====================================================
function przejdz(akcja) {
  if (!przejscie) przejscie = { t: 0, akcja };
}

function wjazdDoGarazu(a) {
  przejdz(() => {
    ekran = 'garaz';
    auto = a;
    faza = 'wjazd';
    fazaT = 0;
    auto.x = L.x0 - 300 * L.sAuta;
    auto.gora = 0;
    efekty = [];
    odloz();
    polecenie = 'Dzień dobry!';
    Dzwiek.brum();
  });
}

function powrotNaPlac() {
  przejdz(() => {
    ekran = 'plac';
    auto = null;
    efekty = [];
    odloz();
    lapka = null;
    polecenie = '';
    Mowa.ucisz();
    bezczynnosc = 0;
  });
}

function zacznijPrace() {
  faza = niegotowe().length > 0 ? 'praca' : 'naprawione';
  fazaT = 0;
  bezczynnosc = 0;
  powtorzone = false;
  if (faza !== 'praca') return;
  powiedz(USTERKI[niegotowe()[0].id].powitanie);
}

function zacznijNaklejki() {
  faza = 'naklejki';
  fazaT = 0;
  bezczynnosc = 0;
  Dzwiek.fanfary();
  Dzwiek.podnosnik();
  konfetti();
  powiedz('Przyklej naklejki i naciśnij Gotowe!');
}

function wyjazdAuta() {
  if (faza !== 'naklejki') return;
  faza = 'wyjazd';
  fazaT = 0;
  lapka = null;
  auto.swiatla = 99;
  auto.syrena = true;
  polecenie = 'Pa, pa! Szerokiej drogi!';
  Mowa.powiedz('Dziękuję!', 1.7);
  Dzwiek.silnik();
  if (auto.typ === 'karetka' || auto.typ === 'straz') Dzwiek.syrena();
  else if (auto.typ === 'lodziarnia') Dzwiek.dzwonki();
  else Dzwiek.klakson();
  zapis.naprawione++;
  zapis.auta[auto.typ] = { kolor: auto.kolor, naklejki: auto.naklejki };
  zapisz();
}

function koniecWizyty() {
  const nr = kolejka.indexOf(auto);
  kolejka[nr] = null;
  kolejka[nr] = noweAuto(dobierzTyp(auto.typ));
  kolejka[nr].przyjazd = 0;
  powrotNaPlac();
}

function wroc() {
  if (przejscie) return;
  if (ekran === 'garaz') {
    if (faza !== 'wyjazd') powrotNaPlac();
  } else {
    window.location.href = '../index.html';
  }
}

function przelaczDzwiek() {
  zapis.wyciszone = !Dzwiek.wyciszone;
  Dzwiek.ustawWyciszenie(zapis.wyciszone);
  if (zapis.wyciszone) Mowa.ucisz();
  else Dzwiek.chwyt();
  zapisz();
}


// =====================================================
//   EFEKTY
// =====================================================
function dodajEfekt(e) {
  if (efekty.length < 260) efekty.push({ vx: 0, vy: 0, g: 0, t: 0, zycie: 1, r: 8, obrot: 0, vo: 0, kolor: '#ffffff', ...e });
}

function iskierki(x, y, ile) {
  for (let i = 0; i < ile; i++) {
    const a = (i / ile) * Math.PI * 2;
    const v = losowa(120, 330);
    dodajEfekt({ rys: 'gwiazdka', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, zycie: losowa(0.5, 0.95), r: losowa(8, 17), vo: losowa(-6, 6), kolor: losowyZ(['#ffc933', '#fff3a0', '#ffffff', '#ff8fbf']) });
  }
}

function konfetti() {
  for (let i = 0; i < 90; i++) {
    dodajEfekt({ rys: 'papierek', x: losowa(0, L.w), y: losowa(-260, -20), vx: losowa(-40, 40), vy: losowa(140, 300), zycie: losowa(2.4, 4), r: losowa(7, 13), obrot: losowa(0, 6), vo: losowa(-7, 7), kolor: losowyZ(LAKIERY) });
  }
}

function dymek(x, y, kolor, r) {
  dodajEfekt({ rys: 'dym', x, y, vx: losowa(-14, 14), vy: losowa(-80, -45), zycie: losowa(1, 1.7), r, kolor });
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

function rysujEfekt(e) {
  const k = e.t / e.zycie;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1 - k) * 2);
  if (e.rys === 'gwiazdka') rysujGwiazdke(e.x, e.y, e.r * (1 - k * 0.5), e.kolor, e.obrot);
  else if (e.rys === 'serce') rysujSerce(e.x, e.y, e.r, e.kolor);
  else if (e.rys === 'papierek') ustawione(e.x, e.y, 1, e.obrot, () => ramka(-e.r, -e.r * 0.5, e.r * 2, e.r * Math.abs(Math.cos(e.obrot)) + 1, 2, e.kolor));
  else if (e.rys === 'kolo') ustawione(e.x, e.y, L.sAuta, e.obrot, () => rysujKolo(50, { flak: true, sruby: 0 }));
  else if (e.rys === 'akumulator') ustawione(e.x, e.y, L.lupa.s, e.obrot, () => rysujAkumulator(true));
  else if (e.rys === 'dym') {
    ctx.globalAlpha = (1 - k) * 0.55;
    kolo(e.x, e.y, e.r * (0.6 + k * 1.6), e.kolor);
  } else kolo(e.x, e.y, e.r * (1 - k * 0.4), e.kolor);
  ctx.restore();
}


// =====================================================
//   NARZĘDZIA: branie, odkładanie i praca
// =====================================================
// Co stoi teraz w szafce: narzędzia, kolory farby albo naklejki
function zawartoscSzafki() {
  if (!auto) return [];
  if (faza === 'naklejki') return NAKLEJKI.map((e) => ({ rodzaj: 'naklejka', e }));
  if (narz.id === 'spray') return [{ rodzaj: 'wstecz' }, ...LAKIERY.map((kolor) => ({ rodzaj: 'kolor', kolor }))];
  return auto.narzedzia.map((id) => ({ rodzaj: 'narzedzie', id }));
}

function przegrodki() {
  const lista = zawartoscSzafki();
  const zNaklejkami = faza === 'naklejki';
  const szer = L.w - 30 - (zNaklejkami ? 230 : 0);
  const odst = Math.min(140, szer / Math.max(1, lista.length));
  const r = Math.min(56, odst / 2 - 5);
  const srodek = zNaklejkami ? 15 + szer / 2 : L.w / 2;
  const y = (L.szafka + 14 + L.h) / 2;
  return lista.map((c, i) => ({ ...c, x: srodek + (i - (lista.length - 1) / 2) * odst, y, r }));
}

const przegrodkaW = (x, y) => przegrodki().find((m) => Math.abs(x - m.x) <= m.r + 4 && Math.abs(y - m.y) <= m.r + 12);

// Czy to narzędzie będzie jeszcze potrzebne przy tym aucie
const potrzebne = (id) => niegotowe().some((u) => USTERKI[u.id].kroki.slice(u.krok).includes(id));

function odloz() {
  narz.id = null;
  narz.pracuje = false;
  Dzwiek.ustawPetle(null);
}

function wez(id, x, y) {
  if (!potrzebne(id)) {
    Dzwiek.chwyt();
    return;
  }
  narz.id = id;
  narz.x = x;
  narz.y = y;
  narz.trzes = 0;
  if (id === 'spray') narz.kolor = LAKIERY.find((k) => k !== auto.kolor);
  Dzwiek.chwyt();
  powiedz(NARZEDZIA[id].mow);
}

function zlapZSzafki(m) {
  if (m.rodzaj === 'narzedzie') {
    wez(m.id, wsk.x, wsk.y);
  } else if (m.rodzaj === 'wstecz') {
    odloz();
    Dzwiek.chwyt();
  } else if (m.rodzaj === 'kolor') {
    const u = auto.usterki.find((x) => x.id === 'lakier');
    if (narz.kolor !== m.kolor) for (const k of u.kratki) k.ok = false;
    narz.kolor = m.kolor;
    Dzwiek.chwyt();
  } else {
    lapka = { naklejka: { e: m.e, o: losowa(-0.3, 0.3) }, zSzafki: true };
    Dzwiek.chwyt();
  }
}

// Najbliższa niezałatwiona usterka, obok której jest palec
function usterkaW(p, czyPasuje) {
  return niegotowe()
    .filter((u) => czyPasuje(u) && obok(p, celUsterki(u)))
    .sort((a, b) => odleglosc(p, celUsterki(a)) - odleglosc(p, celUsterki(b)))[0];
}

const odleglosc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Palec dotknął auta podczas naprawiania
function dotykPraca() {
  // najpierw rzeczy, które robi się samą ręką (chyba że właśnie myjemy albo malujemy całe auto)
  const myjeAlboMaluje = ['gabka', 'woda', 'spray'].includes(narz.id);
  const u = !myjeAlboMaluje && usterkaW(wsk, (x) => krokUsterki(x) === 'reka');
  if (u) {
    odloz();
    if (u.id !== 'kolo' && u.krok === 0) {
      Dzwiek.maska();
      nastepnyKrok(u);
    } else {
      lapka = { u, dx: wsk.x - u.ox, dy: wsk.y - u.oy };
      Dzwiek.chwyt();
    }
    return;
  }
  if (narz.id) {
    narz.x = wsk.x;
    narz.y = wsk.y;
    narz.uderzT = 0;
    return;
  }
  // bez narzędzia: pokazujemy, co jest potrzebne
  const inna = usterkaW(wsk, () => true);
  const L1 = naAuto(wsk.x, wsk.y);
  if (inna) {
    bezczynnosc = USTAWIENIA.podpowiedzPo;
    powiedz(NARZEDZIA[krokUsterki(inna)].brak);
  } else if (naKaroserii(auto.typ, L1.x, L1.y)) {
    Dzwiek.klakson();
    auto.radosc = 1;
  }
}

// Stara część (koło albo akumulator) ciągnięta palcem
function ciagnijCzesc() {
  const { u } = lapka;
  u.ox = wsk.x - lapka.dx;
  u.oy = wsk.y - lapka.dy;
  if (Math.hypot(u.ox, u.oy) < (u.id === 'kolo' ? 120 : 95)) return;
  const c = celUsterki(u);
  lapka = null;
  Dzwiek.pyk();
  dodajEfekt({ rys: u.id === 'kolo' ? 'kolo' : 'akumulator', x: c.x + u.ox, y: c.y + u.oy, vx: u.ox * 2.5, vy: -420, g: 1500, zycie: 1.4, vo: ogranicz(u.ox * 0.06, -8, 8) });
  u.ox = 0;
  u.oy = 0;
  nastepnyKrok(u);
}

// To samo dzieje się co klatkę, dopóki palec trzyma narzędzie
function pracuj(dt) {
  narz.pracuje = false;
  if (!wsk.wcisniety || !narz.id || wcisnietyPrzycisk || narz.y > L.szafka) {
    Dzwiek.ustawPetle(null);
    return;
  }
  const id = narz.id;
  const p = { x: narz.x, y: narz.y };
  const a = naAuto(p.x, p.y);
  narz.uderzT -= dt;

  if (id === 'gabka' || id === 'woda') {
    myj(id, a, dt);
  } else if (id === 'spray') {
    maluj(a);
  } else {
    const u = usterkaW(p, (x) => krokUsterki(x) === id);
    if (u) naprawiaj(u, id, dt);
    else sprawdzZleNarzedzie(p, dt);
  }
  Dzwiek.ustawPetle(narz.pracuje && ['woda', 'spray', 'gabka', 'paliwo', 'olej'].includes(id) ? id : null);
}

function naprawiaj(u, id, dt) {
  bezczynnosc = 0;
  zlyCzas = 0;
  const c = celUsterki(u);
  if (id === 'klucz') {
    narz.pracuje = true;
    if (u.postep === 0) Dzwiek.grzechotka();
    u.postep += dt / USTAWIENIA.czasSruby;
    if (u.postep < 1) return;
    u.postep = 0;
    Dzwiek.sruba();
    if (u.krok === 0) {
      u.sruby--;
      dodajEfekt({ rys: 'kropka', kolor: '#f0a21c', x: c.x, y: c.y, vx: losowa(-220, 220), vy: -380, g: 1300, zycie: 0.9, r: 9 });
      if (u.sruby === 0) nastepnyKrok(u);
    } else {
      u.sruby++;
      if (u.sruby === 4) nastepnyKrok(u);
    }
  } else if (id === 'mlotek') {
    if (narz.uderzT > 0) return;
    narz.uderzT = 0.42;
    narz.machniecie = 1;
    u.postep += 1 / USTAWIENIA.uderzeniaMlotka;
    Dzwiek.stuk();
    iskierki(c.x, c.y, 5);
    if (u.postep >= 0.99) nastepnyKrok(u);
  } else if (id === 'paliwo' || id === 'olej') {
    narz.pracuje = true;
    u.postep += dt / (id === 'paliwo' ? USTAWIENIA.czasTankowania : USTAWIENIA.czasOleju);
    if (u.postep >= 1) nastepnyKrok(u);
  } else {
    // części, które wystarczy włożyć na miejsce: koło, żarówka, szyba, akumulator
    Dzwiek.klik();
    if (id === 'kolo') u.sruby = 0;
    iskierki(c.x, c.y, 7);
    nastepnyKrok(u);
  }
}

function sprawdzZleNarzedzie(p, dt) {
  const u = usterkaW(p, (x) => !naCalymAucie(x));
  zlyCzas = u ? zlyCzas + dt : 0;
  if (zlyCzas < 0.35) return;
  zlyCzas = -2.5;      // chwila przerwy, żeby Helenka nie mówiła tego w kółko
  narz.trzes = 0.5;
  Dzwiek.nieTo();
  const krok = krokUsterki(u);
  powiedz(krok === 'reka' ? tekstKroku(u) : NARZEDZIA[krok].brak);
}

function myj(id, a, dt) {
  const u = auto.usterki.find((x) => x.id === 'bloto');
  if (!u || u.gotowa) return;
  if (krokUsterki(u) !== id) {
    // sucha gąbka już niepotrzebna albo za wcześnie na wodę
    if (id === 'woda') narz.pracuje = true;
    sprawdzKolejnosc(u);
    return;
  }
  for (const p of u.plamy) {
    if (Math.hypot(p.x - a.x, p.y - a.y) > p.r + 30) continue;
    if (id === 'gabka' && p.brud > 0) {
      narz.pracuje = true;
      bezczynnosc = 0;
      p.brud = Math.max(0, p.brud - dt * 1.5);
      p.piana = Math.min(1, p.piana + dt * 1.5);
      if (p.brud === 0) {
        p.piana = 1;
        Dzwiek.pyk();
      }
    } else if (id === 'woda' && p.piana > 0) {
      bezczynnosc = 0;
      p.piana = Math.max(0, p.piana - dt * 2);
      if (p.piana === 0) {
        Dzwiek.czysto();
        const c = naEkran(p.x, p.y);
        iskierki(c.x, c.y, 5);
      }
    }
  }
  if (id === 'woda') {
    narz.pracuje = true;
    for (let i = 0; i < 2; i++) dodajEfekt({ rys: 'kropka', kolor: losowyZ(['#8fd8ff', '#d8f3ff', '#5cc0f5']), x: narz.x, y: narz.y, vx: losowa(-260, -20), vy: losowa(-160, 90), g: 900, zycie: 0.5, r: losowa(4, 8) });
  }
  if (u.plamy.every((p) => (id === 'gabka' ? p.brud === 0 : p.piana === 0))) nastepnyKrok(u);
}

let kolejnoscT = 0;
function sprawdzKolejnosc(u) {
  if (czas - kolejnoscT < 4) return;
  kolejnoscT = czas;
  Dzwiek.nieTo();
  narz.trzes = 0.5;
  powiedz(NARZEDZIA[krokUsterki(u)].brak);
}

function maluj(a) {
  const u = auto.usterki.find((x) => x.id === 'lakier');
  if (!u || u.gotowa) return;
  narz.pracuje = true;
  const R = USTAWIENIA.wielkoscFarby;
  // malujemy też drogę od poprzedniego miejsca, żeby przy szybkim ruchu nie było dziur
  const b = narz.ostatnio || a;
  const kroki = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 14));
  for (let i = 1; i <= kroki; i++) {
    const x = b.x + ((a.x - b.x) * i) / kroki;
    const y = b.y + ((a.y - b.y) * i) / kroki;
    pomaluj(u.farba, x, y, R, narz.kolor);
    for (const k of u.kratki) {
      if (!k.ok && Math.hypot(k.x - x, k.y - y) < R) {
        k.ok = true;
        bezczynnosc = 0;
      }
    }
  }
  narz.ostatnio = a;
  dodajEfekt({ rys: 'dym', x: narz.x + losowa(-25, 25), y: narz.y + losowa(-25, 25), vx: losowa(-40, 40), vy: losowa(-40, 40), zycie: 0.4, r: losowa(8, 16), kolor: narz.kolor });
  if (u.kratki.filter((k) => k.ok).length >= u.kratki.length * USTAWIENIA.ileMalowac) {
    auto.kolor = narz.kolor;
    nastepnyKrok(u);
  }
}


// =====================================================
//   NAKLEJKI
// =====================================================
function puscNaklejke() {
  const { naklejka, zSzafki } = lapka;
  lapka = null;
  const stukniecie = Math.hypot(wsk.x - wsk.startX, wsk.y - wsk.startY) < 18;
  let p = naAuto(wsk.x, wsk.y);
  if (zSzafki && stukniecie) p = miejsceNaKaroserii(auto.typ);   // samo stuknięcie: naklejka sama znajduje miejsce
  const naAucie = naKaroserii(auto.typ, p.x, p.y);
  const e = naEkran(p.x, p.y);
  if (!naAucie) {
    Dzwiek.pyk();
    return;
  }
  auto.naklejki.push({ e: naklejka.e, o: naklejka.o, x: Math.round(p.x), y: Math.round(p.y) });
  if (auto.naklejki.length > NAJWIECEJ_NAKLEJEK) auto.naklejki.shift();
  Dzwiek.naklejka();
  auto.radosc = 1.5;
  iskierki(e.x, e.y, 6);
}

function dotykNaklejki() {
  const p = naAuto(wsk.x, wsk.y);
  for (let i = auto.naklejki.length - 1; i >= 0; i--) {
    const n = auto.naklejki[i];
    if (Math.hypot(n.x - p.x, n.y - p.y) < 24) {
      auto.naklejki.splice(i, 1);
      lapka = { naklejka: n, zSzafki: false };
      Dzwiek.chwyt();
      return;
    }
  }
  if (naKaroserii(auto.typ, p.x, p.y)) {
    Dzwiek.klakson();
    auto.radosc = 1;
  }
}


// =====================================================
//   CO SIĘ DZIEJE CO KLATKĘ
// =====================================================
const lagodnie = (t) => 1 - (1 - t) ** 3;

function aktualizuj(dt) {
  czas += dt;
  fazaT += dt;
  bezczynnosc += dt;
  mowiT = Math.max(0, mowiT - dt);
  narz.trzes = Math.max(0, narz.trzes - dt);
  narz.machniecie = Math.max(0, narz.machniecie - dt * 4);
  if (przejscie) {
    const t0 = przejscie.t;
    przejscie.t += dt * 4;
    if (t0 < 1 && przejscie.t >= 1) przejscie.akcja();
    if (przejscie.t >= 2) przejscie = null;
  }
  aktualizujEfekty(dt);

  if (ekran === 'plac') {
    for (const a of kolejka) {
      a.przyjazd = Math.min(1, a.przyjazd + dt / 1.6);
      a.obrotKol = -(1 - lagodnie(a.przyjazd)) * 14;
    }
    return;
  }

  auto.radosc = Math.max(0, auto.radosc - dt);
  auto.swiatla = Math.max(0, auto.swiatla - dt);
  if (faza === 'wjazd') {
    const t = Math.min(1, fazaT / 1.5);
    const od = L.x0 - 300 * L.sAuta;
    auto.x = od + (L.srodek - od) * lagodnie(t);
    auto.obrotKol = auto.x / (50 * L.sAuta);
    const gora = ogranicz((fazaT - 1.6) / 0.8, 0, 1);
    if (gora > 0 && auto.gora === 0) Dzwiek.podnosnik();
    auto.gora = 26 * gora;
    if (gora >= 1) zacznijPrace();
    return;
  }
  if (faza === 'wyjazd') {
    const t = Math.max(0, fazaT - 0.9);
    auto.gora = Math.max(0, auto.gora - dt * 40);
    auto.x = L.srodek + 620 * t * t;
    auto.obrotKol = auto.x / (50 * L.sAuta);
    auto.radosc = 1;
    if (Math.random() < dt * 14) {
      const p = naEkran(-236, -56);
      dymek(p.x, p.y, '#c9d3e4', 12);
      const g = naEkran(AUTA[auto.typ].glowa.x, -290);
      dodajEfekt({ rys: 'serce', x: g.x + losowa(-40, 40), y: g.y, vx: losowa(-30, 30), vy: -110, zycie: 1.4, r: losowa(10, 17), kolor: '#ff6fa8' });
    }
    if (auto.x > L.x1 + 280 * L.sAuta && !przejscie) koniecWizyty();
    return;
  }

  auto.x = L.srodek;
  for (const u of auto.usterki) if (u.gotowa) u.odKonca += dt;
  if (faza === 'praca') {
    if (lapka && lapka.u) ciagnijCzesc();
    else pracuj(dt);
    // dym z silnika i powietrze z przebitego koła
    for (const u of niegotowe()) {
      const m = AUTA[auto.typ];
      if ((u.id === 'olej' || u.id === 'akumulator') && u.krok === 0 && Math.random() < dt * 7) {
        const p = naEkran(m.maska.x, m.maska.y);
        dymek(p.x + losowa(-14, 14), p.y, u.id === 'olej' ? '#4a4358' : '#b9c3d6', 13);
      }
      if (u.id === 'kolo' && u.krok === 0 && Math.random() < dt * 3) {
        const p = naEkran(m.kola[u.ktore] - 40, -92);
        dymek(p.x, p.y, '#e9f3ff', 7);
      }
    }
    if (bezczynnosc > USTAWIENIA.powtorzPo && !powtorzone && niegotowe().length > 0) {
      powtorzone = true;
      powiedz(tekstKroku(usterkaDoPodpowiedzi()));
    }
  }
  if (faza === 'naprawione' && fazaT > 1.6) zacznijNaklejki();
  if (faza === 'naklejki') auto.gora = Math.max(0, auto.gora - dt * 30);
}


// =====================================================
//   RYSOWANIE EKRANÓW
// =====================================================
function rysuj() {
  ctx.setTransform(V.dpr * V.s, 0, 0, V.dpr * V.s, V.dpr * V.ox, V.dpr * V.oy);
  przyciski = [];
  if (ekran === 'plac') rysujEkranPlac();
  else rysujEkranGaraz();
  przyciski.push({ id: 'dzwiek', x: L.w - 54, y: 56, r: 36, ikona: Dzwiek.wyciszone ? 'cisza' : 'glos', akcja: przelaczDzwiek });
  if (faza !== 'wyjazd' || ekran === 'plac') przyciski.push({ id: 'wroc', x: 54, y: 56, r: 36, ikona: ekran === 'plac' ? 'dom' : 'wstecz', akcja: wroc });
  for (const b of przyciski) {
    const wcisniety = wcisnietyPrzycisk && wcisnietyPrzycisk.id === b.id;
    if (b.tekst) rysujDuzyPrzycisk(b, wcisniety);
    else rysujPrzyciskOkragly(b, wcisniety);
  }
  if (przejscie) {
    ctx.globalAlpha = ogranicz(przejscie.t < 1 ? przejscie.t : 2 - przejscie.t, 0, 1);
    ctx.fillStyle = '#16222e';
    ctx.fillRect(L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0);
    ctx.globalAlpha = 1;
  }
}

function rysujEkranPlac() {
  rysujPlac(L, czas);
  if (zapis.naprawione > 0) {
    const szer = 128;
    ramka(L.w - 108 - szer, 28, szer, 56, 28, '#1a1430');
    rysujNarzedzie('klucz', L.w - 108 - szer + 34, 56, 0.48);
    napis(String(zapis.naprawione), L.w - 108 - szer + 84, 59, 32, KOLOR.zolty);
  }
  kolejka.forEach((a, i) => {
    const m = L.plac[i];
    const x = m.x - (1 - lagodnie(a.przyjazd)) * (m.x - L.x0 + 300);
    const podskok = a.przyjazd === 1 ? Math.abs(Math.sin(czas * 2.2 + i * 1.3)) * 2 : 0;
    elipsa(x, m.y, 235 * m.s, 13 * m.s, 'rgba(10, 8, 25, 0.4)');
    const wcisniete = wsk.wcisniety && wsk.kandydat === a;
    ustawione(x, m.y - podskok, m.s * (wcisniete ? 1.04 : 1), 0, () => rysujAuto(a, czas));
    if (a.przyjazd < 1) return;
    // dymek z tym, co jest zepsute
    const ikony = a.usterki.filter((u) => !u.gotowa).map((u) => USTERKI[u.id].ikona);
    const odst = L.pion ? 70 : 62;
    const szer = L.pion ? 104 : ikony.length * odst + 22;
    const wys = L.pion ? ikony.length * odst + 18 : 74;
    const buja = Math.sin(czas * 2 + i) * 3;
    rysujDymek(m.dx, m.dy + buja, szer, wys, m.ogonek);
    ikony.forEach((id, k) => {
      const d = (k - (ikony.length - 1) / 2) * odst;
      rysujNarzedzie(id, m.dx + (L.pion ? 0 : d), m.dy + buja + (L.pion ? d : 0), 0.56);
    });
  });
  if (bezczynnosc > USTAWIENIA.podpowiedzPo) {
    const m = L.plac[0];
    const t = (czas * 1.2) % 1;
    rysujRaczke(m.x, m.y - 90 * m.s + Math.sin(t * Math.PI) * -22, 1.1);
  }
}

function rysujEkranGaraz() {
  const s = L.sAuta;
  rysujGaraz(L);
  elipsa(auto.x, L.ziemia + 2, 230 * s, 14 * s, 'rgba(10, 8, 25, 0.4)');
  if (auto.gora > 0) rysujPodnosnik(L.srodek, L.ziemia, s, auto.gora);
  ustawione(auto.x, L.ziemia - auto.gora * s, s, 0, () => rysujAuto(auto, czas));

  const silnik = silnikWLupie();
  if (silnik) {
    const p = naEkran(AUTA[auto.typ].maska.x, AUTA[auto.typ].maska.y);
    wielokat([L.lupa.x - 45, L.lupa.y + 130, L.lupa.x + 45, L.lupa.y + 130, p.x, p.y + 20], KOLOR.kremowy);
    ustawione(L.lupa.x, L.lupa.y, L.lupa.s, 0, () => rysujLupe(silnik, czas));
  }
  if (faza === 'praca') rysujZnakiUsterek(silnik);

  for (const e of efekty) rysujEfekt(e);
  rysujSzafke(L);
  rysujZawartoscSzafki();
  rysujTrzymane();
  rysujDymekHelenki();
  if (faza === 'praca' && bezczynnosc > USTAWIENIA.podpowiedzPo && !wsk.wcisniety) rysujPodpowiedz();
}

// Gdzie względem usterki wisi kółko z obrazkiem narzędzia
const MIEJSCE_ZNAKU = {
  wgniecenie: [0, 62], lampa: [34, 52], szyba: [-8, -70], paliwo: [-6, -66], akumulator: [0, -76], olej: [0, -76],
};

function rysujZnakiUsterek(silnik) {
  for (const u of niegotowe()) {
    if (silnik && u !== silnik && obok(celUsterki(u), { ...L.lupa, r: 165 })) continue;   // zasłania to lupa
    const c = celUsterki(u);
    const krok = krokUsterki(u);
    const puls = (Math.sin(czas * 4) + 1) / 2;
    if (!naCalymAucie(u) && !(u.id === 'akumulator' && u.krok > 0)) {
      kolo(c.x, c.y, c.r * (0.72 + puls * 0.1));
      ctx.strokeStyle = `rgba(255, 201, 51, ${0.55 + puls * 0.45})`;
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    let x;
    let y;
    if (u.id === 'kolo') {
      x = c.x + (u.ktore === 0 ? 92 : -92) * L.sAuta;
      y = c.y + 8 * L.sAuta;
    } else if (naCalymAucie(u)) {
      ({ x, y } = naEkran(-150, AUTA[auto.typ].wlew.y - 92));
    } else if (u === silnik) {
      x = L.lupa.x + 125;
      y = L.lupa.y - 135;
    } else {
      const [dx, dy] = MIEJSCE_ZNAKU[u.id];
      x = c.x + dx * L.sAuta;
      y = c.y + dy * L.sAuta;
    }
    x = ogranicz(x, 46, L.w - 46);
    y = ogranicz(y + Math.sin(czas * 3 + x) * 4, 150, L.szafka - 46);
    const trzymam = narz.id === krok;
    if (!trzymam || !wsk.wcisniety) {
      kolo(x, y + 4, 42, 'rgba(15, 10, 30, 0.35)');
      kolo(x, y, 42, trzymam ? KOLOR.zolty : KOLOR.kremowy);
      rysujNarzedzie(krok, x, y, 0.62, 0, { kolor: narz.kolor });
    }
    if ((u.id === 'paliwo' || u.id === 'olej') && u.postep > 0) {
      rysujWskaznik(c.x + (u.id === 'paliwo' ? -82 : -120), c.y - 20, u.postep, u.id === 'paliwo' ? KOLOR.zielony : KOLOR.zolty);
    }
  }
}

function rysujZawartoscSzafki() {
  if (faza === 'wyjazd' || faza === 'wjazd') return;
  for (const m of przegrodki()) {
    const k = m.r / 56;
    if (m.rodzaj === 'naklejka') {
      rysujNaklejke(m.e, m.x, m.y, m.r - 6, Math.sin(czas * 2 + m.x) * 0.06);
      continue;
    }
    if (m.rodzaj === 'kolor') {
      rysujPrzegrodke(m, narz.kolor === m.kolor);
      kolo(m.x, m.y, m.r * 0.66, m.kolor);
      elipsa(m.x - m.r * 0.2, m.y - m.r * 0.28, m.r * 0.2, m.r * 0.12, 'rgba(255, 255, 255, 0.6)', -0.5);
      continue;
    }
    if (m.rodzaj === 'wstecz') {
      rysujPrzegrodke(m, false);
      linia([m.x + 20, m.y, m.x - 20, m.y], KOLOR.kremowy, 8);
      linia([m.x - 4, m.y - 17, m.x - 21, m.y, m.x - 4, m.y + 17], KOLOR.kremowy, 8);
      continue;
    }
    rysujPrzegrodke(m, narz.id === m.id);
    const dalej = potrzebne(m.id);
    if (narz.id === m.id && dalej) continue;
    ctx.save();
    if (!dalej) ctx.globalAlpha = 0.35;
    rysujNarzedzie(m.id, m.x, m.y, 0.95 * k);
    ctx.restore();
    if (!dalej) rysujPtaszka(m.x + m.r * 0.58, m.y + m.r * 0.58, 17 * k);
  }
  if (faza === 'naklejki') {
    przyciski.push({ id: 'gotowe', x: L.w - 120, y: (L.szafka + 14 + L.h) / 2, w: 200, h: 88, tekst: 'Gotowe!', akcja: wyjazdAuta });
  }
}

// Narzędzie albo naklejka w ręce
function rysujTrzymane() {
  if (lapka && lapka.naklejka) {
    rysujNaklejke(lapka.naklejka.e, wsk.x, wsk.y, 19 * L.sAuta * 1.2, lapka.naklejka.o);
    return;
  }
  if (!narz.id) return;
  let { x, y } = narz;
  let obrot = 0;
  let s = 1.25;
  if (!wsk.wcisniety) y += Math.sin(czas * 3) * 5;
  if (narz.trzes > 0) x += Math.sin(czas * 60) * 9;
  if (narz.id === 'klucz' && narz.pracuje) obrot = Math.sin(czas * 16) * 0.45;
  if (narz.id === 'mlotek') obrot = 0.35 - narz.machniecie * 0.75;
  if (narz.id === 'olej' && narz.pracuje) obrot = -0.35;
  if (narz.id === 'gabka' && narz.pracuje) obrot = Math.sin(czas * 14) * 0.15;
  if (narz.id === 'kolo') s = (50 / 45) * L.sAuta;
  if (narz.id === 'akumulator' || narz.id === 'szyba') s = 1.5;
  if (narz.id === 'paliwo' || narz.id === 'woda') rysujWaz(L.x1, L.szafka - 60, x + 70, y + 60, narz.id === 'woda' ? '#3a86ff' : '#4a4358');
  if (narz.id === 'olej' && narz.pracuje) linia([x, y, x, y + 30], '#f0a21c', 9);
  rysujNarzedzieWRece(narz.id, x, y, s, obrot, { kolor: narz.kolor });
}

// Helenka i jej dymek na górze ekranu
function rysujDymekHelenki() {
  if (!polecenie) return;
  const hx = L.pion ? 152 : L.w / 2 - 262;
  const x0 = hx + 66;
  const x1 = L.pion ? L.w - 104 : L.w / 2 + 300;
  wielokat([x0 + 6, 46, x0 + 6, 72, x0 - 16, 66], KOLOR.kremowy);
  ramka(x0, 22, x1 - x0, 70, 22, KOLOR.kremowy);
  let rozmiar = 30;
  do {
    ctx.font = `700 ${rozmiar}px ${CZCIONKA}`;
  } while (ctx.measureText(polecenie).width > x1 - x0 - 36 && --rozmiar > 18);
  napis(polecenie, (x0 + x1) / 2, 59, rozmiar, KOLOR.atrament, 'center', CZCIONKA, x1 - x0 - 30);
  rysujHelenke(hx, 62, 1, mowiT, czas % 4 < 0.14);
}

// Rączka pokazuje drogę: od narzędzia w szafce do zepsutego miejsca
function rysujPodpowiedz() {
  const u = usterkaDoPodpowiedzi();
  if (!u) return;
  const krok = krokUsterki(u);
  const c = celUsterki(u);
  const t = (czas % 2.2) / 2.2;
  if (krok === 'reka') {
    // stuknięcie w maskę albo pociągnięcie starej części
    const ciagnij = u.id === 'kolo' || u.krok > 0;
    const k = lagodnie(Math.min(1, t * 1.4));
    if (ciagnij) rysujRaczke(c.x - k * 130 * (u.id === 'kolo' && u.ktore === 1 ? 1 : -0.4), c.y - k * 60, 1.1);
    else rysujRaczke(c.x, c.y - Math.abs(Math.sin(czas * 4)) * 18, 1.1);
    return;
  }
  if (narz.id === krok) {
    rysujRaczke(c.x, c.y - Math.abs(Math.sin(czas * 4)) * 18, 1.1);
    return;
  }
  const m = przegrodki().find((p) => p.id === krok || p.rodzaj === 'wstecz');
  if (!m) return;
  const k = m.rodzaj === 'wstecz' ? 0 : lagodnie(ogranicz((t - 0.15) / 0.65, 0, 1));
  const x = m.x + (c.x - m.x) * k;
  const y = m.y + (c.y - m.y) * k;
  if (k > 0) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    rysujNarzedzie(krok, x, y, 1);
    ctx.restore();
  }
  rysujRaczke(x, y, 1.1);
}


// =====================================================
//   STEROWANIE: palec i myszka
// =====================================================
function naWirtualne(e) {
  return { x: (e.clientX - V.ox) / V.s, y: (e.clientY - V.oy) / V.s };
}

function przyciskW(x, y) {
  return przyciski.find((b) => (b.tekst ? Math.abs(x - b.x) < b.w / 2 + 6 && Math.abs(y - b.y) < b.h / 2 + 10 : Math.hypot(x - b.x, y - b.y) < b.r + 12));
}

// Które auto na placu jest pod palcem (razem z dymkiem)
function autoNaPlacu(x, y) {
  return kolejka.find((a, i) => {
    const m = L.plac[i];
    const wAucie = Math.abs(x - m.x) < 245 * m.s && y < m.y + 20 && y > m.y - 300 * m.s;
    const wDymku = Math.hypot(x - m.dx, y - m.dy) < 85;
    return a.przyjazd === 1 && (wAucie || wDymku);
  });
}

plotno.addEventListener('pointerdown', (e) => {
  if (wsk.wcisniety) return;      // drugi palec nic nie robi
  e.preventDefault();
  Object.assign(wsk, naWirtualne(e), { wcisniety: true, id: e.pointerId });
  wsk.startX = wsk.x;
  wsk.startY = wsk.y;
  bezczynnosc = 0;
  powtorzone = false;
  narz.ostatnio = null;
  try {
    plotno.setPointerCapture(e.pointerId);
  } catch (err) {
    // trudno, zadziała i bez tego
  }
  if (przejscie) return;
  wcisnietyPrzycisk = przyciskW(wsk.x, wsk.y) || null;
  if (wcisnietyPrzycisk) return;
  if (ekran === 'plac') {
    wsk.kandydat = autoNaPlacu(wsk.x, wsk.y);
    return;
  }
  if (faza !== 'praca' && faza !== 'naklejki') return;
  const m = przegrodkaW(wsk.x, wsk.y);
  if (m) zlapZSzafki(m);
  else if (wsk.y > L.szafka) return;
  else if (faza === 'praca') dotykPraca();
  else dotykNaklejki();
});

plotno.addEventListener('pointermove', (e) => {
  const p = naWirtualne(e);
  if (wsk.wcisniety ? e.pointerId !== wsk.id : e.pointerType !== 'mouse') return;
  if (Math.hypot(p.x - wsk.x, p.y - wsk.y) > 1) bezczynnosc = 0;
  wsk.x = p.x;
  wsk.y = p.y;
  if (narz.id && !wcisnietyPrzycisk) {
    narz.x = p.x;
    narz.y = p.y;
  }
});

function puscPalec(e, anulowane) {
  if (e.pointerId !== wsk.id) return;
  Object.assign(wsk, naWirtualne(e), { wcisniety: false, id: null });
  const b = wcisnietyPrzycisk;
  wcisnietyPrzycisk = null;
  if (b) {
    const teraz = przyciskW(wsk.x, wsk.y);
    if (!anulowane && teraz && teraz.id === b.id) b.akcja();
    return;
  }
  if (ekran === 'plac') {
    const a = wsk.kandydat;
    wsk.kandydat = null;
    if (a && !anulowane && autoNaPlacu(wsk.x, wsk.y) === a) {
      Dzwiek.klakson();
      wjazdDoGarazu(a);
    }
    return;
  }
  if (lapka && lapka.naklejka) {
    puscNaklejke();
  } else if (lapka) {
    // puszczona część wraca na miejsce
    lapka.u.ox = 0;
    lapka.u.oy = 0;
    lapka = null;
  } else if (narz.id && narz.y > L.szafka - 30 && e.pointerType !== 'mouse') {
    // narzędzie wzięte samym stuknięciem czeka nad szafką
    narz.x = L.w / 2 + 40;
    narz.y = L.szafka - 70;
  }
}

plotno.addEventListener('pointerup', (e) => puscPalec(e, false));
plotno.addEventListener('pointercancel', (e) => puscPalec(e, true));
plotno.addEventListener('contextmenu', (e) => e.preventDefault());


// =====================================================
//   STEROWANIE: klawiatura
// =====================================================
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const nr = parseInt(e.key, 10);
  if (e.code === 'KeyM') {
    przelaczDzwiek();
  } else if (e.code === 'Escape' || e.code === 'KeyQ') {
    wroc();
  } else if (przejscie) {
    // poczekaj, aż ekran się zmieni
  } else if (ekran === 'plac') {
    if (nr >= 1 && nr <= 3 && kolejka[nr - 1].przyjazd === 1) wjazdDoGarazu(kolejka[nr - 1]);
  } else if (faza === 'praca' || faza === 'naklejki') {
    const m = przegrodki()[nr - 1];
    if (faza === 'naklejki' && (e.code === 'Space' || e.code === 'Enter')) wyjazdAuta();
    else if (m && faza === 'praca') {
      zlapZSzafki(m);
      if (narz.id) {
        narz.x = wsk.y < L.szafka ? wsk.x : L.w / 2 + 40;
        narz.y = Math.min(wsk.y || L.szafka, L.szafka - 70);
      }
    } else if (m && !lapka) {
      zlapZSzafki(m);
      wsk.startX = wsk.x;
      wsk.startY = wsk.y;
      puscNaklejke();
    }
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  Mowa.ucisz();
  Dzwiek.ustawPetle(null);
});

window.addEventListener('resize', dopasujRozmiar);


// =====================================================
//   START
// =====================================================
let poprzednia = 0;
function klatka(teraz) {
  const dt = Math.min(0.05, (teraz - poprzednia) / 1000 || 0);
  poprzednia = teraz;
  aktualizuj(dt);
  rysuj();
  requestAnimationFrame(klatka);
}

// Płótno samo nie prosi o czcionki, więc wczytujemy je tutaj
if (document.fonts) {
  document.fonts.load('700 30px Rubik', 'ąż').catch(() => {});
  document.fonts.load('400 50px Bungee').catch(() => {});
}

for (let i = 0; i < 3; i++) kolejka.push(noweAuto(dobierzTyp()));
dopasujRozmiar();
requestAnimationFrame(klatka);
