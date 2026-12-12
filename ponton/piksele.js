'use strict';

// =====================================================
//   PIKSELE – obrazki narysowane literkami
// =====================================================
//
//  Każda literka to jeden piksel, a kropka to piksel przezroczysty.
//  Możesz przerysować ponton, kulkę albo drzewo – zmień literki,
//  zapisz plik i odśwież grę (F5). Wszystkie linijki jednego obrazka
//  muszą być tak samo długie!
//
//  Kolory są zaraz pod obrazkiem (albo w gra.js w KRAINY – kolory drzew
//  i kamieni są inne w każdej krainie).

const OBRYS = '#1d1630';

// Rysujemy tylko lewą połowę, a prawa robi się sama jak w lustrze.
// Przy odbiciu jasne miejsca po lewej zamieniają się w cień po prawej.
function zLustrem(polowki, lustro) {
  return polowki.map((p) => p + [...p].reverse().map((z) => lustro[z] || z).join(''));
}

// ---------- PONTON z góry (lewa połowa – 9 pikseli) ----------
//   k obrys   o guma   l guma w słońcu   O guma w cieniu   r linka
//   f dno     h kask   w błysk na kasku  H kask w cieniu
//   s ręce    v kamizelka   V kamizelka w cieniu
const PONTON = zLustrem([
  '......kkk',
  '....kkllo',
  '...kllooo',
  '..klloooo',
  '..klooooo',
  '.klookkkk',
  '.klookfff',
  '.krrokfff',
  '.klookfkk',
  '.klookkwh',
  '.klookkhh',
  '.klookkHH',
  '.klookfkk',
  '.kloossvv',
  '.klookvvv',
  '.klookVvv',
  '.klookfff',
  '.krrokfff',
  '.klookfff',
  '.klookkkk',
  '..koooooo',
  '..kOooooo',
  '...kOOOOO',
  '....kkOOO',
  '......kkk',
], { l: 'O', w: 'H' });

const KOLORY_PONTONU = {
  k: OBRYS, o: '#ff7a1a', l: '#ffb067', O: '#c4520c', r: '#5a3418',
  f: '#34456b', h: '#ffd23f', w: '#fff3a0', H: '#d9a514',
  s: '#f2c79b', v: '#e63946', V: '#a8232f',
};

// ---------- KULKA (do łapania) ----------
const KULKA = [
  '..kkk..',
  '.kwrrk.',
  'kwrrrRk',
  'krrrrRk',
  'krrrRRk',
  '.kRRRk.',
  '..kkk..',
];

const KOLORY_KULEK = {
  czerwona: { k: OBRYS, r: '#ff3b3b', R: '#b81d2a', w: '#ffd0d0' },
  zolta: { k: OBRYS, r: '#ffd23f', R: '#e0921a', w: '#fff8d0' },
};

// ---------- ZŁOTE SERCE (dodatkowe życie) ----------
const SERCE = [
  '.kkk.kkk.',
  'kwyykyyyk',
  'kyyyyyyyk',
  'kyyyyyyYk',
  '.kyyyyYk.',
  '..kyyYk..',
  '...kYk...',
  '....k....',
];

const KOLORY_SERCA = { k: OBRYS, y: '#ffcf3a', Y: '#d18a00', w: '#fff6c0' };

// ---------- MAGNES (przyciąga kulki) ----------
const MAGNES = [
  '.kkkkkkk.',
  'krrrrrrRk',
  'krrkkkrRk',
  'krRk.krRk',
  'krRk.krRk',
  'kwwk.kwwk',
  'kwWk.kwWk',
  'kkkk.kkkk',
];

const KOLORY_MAGNESU = { k: OBRYS, r: '#e63946', R: '#a8232f', w: '#e8eef5', W: '#9aa6b8' };

// ---------- KAMIENIE (kolory: KRAINY → kamien albo skala) ----------
const KAMIEN_MALY = [
  '...kkkkk...',
  '..klllggk..',
  '.kllggggGk.',
  'kllgggggGGk',
  'klgggggGGGk',
  'kggggGGGGGk',
  '.kGGGGGGGk.',
  '..kkkkkkk..',
];

const KAMIEN_DUZY = [
  '....kkkkkk.....',
  '..kkllllggkk...',
  '.kllllggggggk..',
  '.klllgggggggGk.',
  'kllgggggggggGk.',
  'klggggggggGGGGk',
  'kgggggggggGGGGk',
  'kggggggGGGGGGGk',
  '.kgggGGGGGGGGk.',
  '..kGGGGGGGGkk..',
  '...kkkkkkkk....',
];

// ---------- OZDOBY NA BRZEGU ----------
//   g liście   l liście w słońcu   G liście w cieniu   b pień
const SOSNA = [
  '....k....',
  '...klk...',
  '..klgGk..',
  '..kggGk..',
  '.klggGGk.',
  '..kggGk..',
  '.klggGGk.',
  'klgggGGGk',
  '.kggGGGk.',
  'klgggGGGk',
  '.kkkkkkk.',
  '...kbk...',
  '...kbk...',
  '...kkk...',
];

const DRZEWO = [
  '...kkkkk...',
  '..kllgggk..',
  '.klgggggGk.',
  'klggggggGGk',
  'kgggggggGGk',
  'kggggggGGGk',
  '.kgggGGGGk.',
  '..kkGGGkk..',
  '....kbk....',
  '....kbk....',
  '....kbk....',
  '...kkkkk...',
];

const KRZAK = [
  '..kkk..',
  '.klggk.',
  'klgggGk',
  'kggGGGk',
  '.kkkkk.',
];

const KAKTUS = [
  '....kkk....',
  '...klgGk...',
  '...klgGk.k.',
  '...klgGkkgk',
  '.k.klgGkkgk',
  'kgkklgGggGk',
  'kgkklgGkkkk',
  'kggglgGk...',
  'kkkklgGk...',
  '...klgGk...',
  '...klgGk...',
  '..kkkkkkk..',
];

//   e oczy   n marchewka   r szalik   b guziki   S śnieg w cieniu
const BALWAN = [
  '..kkk..',
  '.kwwwk.',
  'kwewewk',
  'kwwnnwk',
  '.kwwSk.',
  '.krrrk.',
  'kwwbwwk',
  'kwwwwSk',
  'kwwbwSk',
  'kwwwwSk',
  '.kkkkk.',
];

const KOLORY_BALWANA = {
  k: OBRYS, w: '#ffffff', S: '#c8dcf2', e: OBRYS, n: '#ff8c1a', r: '#e63946', b: OBRYS,
};

//   r wisienka   w bita śmietana   p lukier   P lukier w cieniu   b B papierek
const BABECZKA = [
  '...krk...',
  '..kwwwk..',
  '.kwppppk.',
  'kppppppPk',
  'kkkkkkkkk',
  'kbBbBbBbk',
  '.kbBbBbk.',
  '.kbBbBbk.',
  '..kkkkk..',
];
