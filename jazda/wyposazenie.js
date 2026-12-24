'use strict';

// =====================================================
//   JAZDA HELENKI – pojazdy, przeszkody i ozdoby
//   Tu dopiszesz nowy kolor albo zmienisz cenę ozdoby.
// =====================================================

// omija = co omijamy na początku tym pojazdem (można zmienić w garażu)
const POJAZDY = {
  auto: { nazwa: 'Auto', mowi: 'Jedziemy autem po torze!', omija: 'krople' },
  sanki: { nazwa: 'Sanki', mowi: 'Zjeżdżamy na sankach z górki!', omija: 'meble' },
};

// obrazki = nazwy rysunków z pliku rysowanie.js, szer = szerokość na drodze (cała droga ma 2)
const PRZESZKODY = {
  krople: { nazwa: 'Krople', mowi: 'Omijamy krople wody!', obrazki: ['kropla1', 'kropla2', 'kropla3'], szer: 0.42 },
  meble: { nazwa: 'Meble', mowi: 'Omijamy meble!', obrazki: ['kanapa', 'krzeslo', 'stol', 'szafa', 'lampa', 'fotel'], szer: 0.48 },
};

// predkosc = ile metrów na sekundę, odstep = co ile metrów stoją przeszkody,
// podwojne = jak często stoją dwie obok siebie (0.5 = co druga)
const TEMPA = {
  zolw: { nazwa: 'Powoli', mowi: 'Jedziemy powoli, jak żółw.', predkosc: 9, odstep: 14, podwojne: 0.1 },
  zajac: { nazwa: 'Szybko', mowi: 'Jedziemy szybko, jak zając!', predkosc: 14, odstep: 17, podwojne: 0.5 },
};

// OZDOBY. cena 0 = masz od początku
const OZDOBY = {
  kolor: {
    nazwa: 'Kolor',
    rzeczy: [
      { id: 'rozowy', nazwa: 'różowy', kolor: '#ff5fa2', cena: 0 },
      { id: 'czerwony', nazwa: 'czerwony', kolor: '#e8364a', cena: 0 },
      { id: 'niebieski', nazwa: 'niebieski', kolor: '#3b8df0', cena: 0 },
      { id: 'zolty', nazwa: 'żółty', kolor: '#ffc21f', cena: 20 },
      { id: 'zielony', nazwa: 'zielony', kolor: '#3fbf68', cena: 20 },
      { id: 'pomaranczowy', nazwa: 'pomarańczowy', kolor: '#ff8a2b', cena: 25 },
      { id: 'fioletowy', nazwa: 'fioletowy', kolor: '#9a5cf0', cena: 25 },
      { id: 'mietowy', nazwa: 'miętowy', kolor: '#5fdcc4', cena: 30 },
      { id: 'bialy', nazwa: 'biały', kolor: '#eef0f7', cena: 30 },
      { id: 'czarny', nazwa: 'czarny', kolor: '#3a3a4c', cena: 30 },
      { id: 'zloty', nazwa: 'złoty', kolor: '#e0ad3a', cena: 80 },
      { id: 'teczowy', nazwa: 'tęczowy', kolor: '#ff5fa2', teczowy: true, cena: 120 },
    ],
  },
  naklejka: {
    nazwa: 'Naklejka',
    rzeczy: [
      { id: 'brak', nazwa: 'bez', cena: 0 },
      { id: 'serce', nazwa: 'serce', cena: 0 },
      { id: 'gwiazda', nazwa: 'gwiazda', cena: 20 },
      { id: 'kwiatek', nazwa: 'kwiatek', cena: 25 },
      { id: 'piorun', nazwa: 'piorun', cena: 30 },
      { id: 'kotek', nazwa: 'kotek', cena: 40 },
      { id: 'platek', nazwa: 'śnieżka', cena: 40 },
    ],
  },
  gora: {
    nazwa: 'Na górę',
    rzeczy: [
      { id: 'brak', nazwa: 'bez', cena: 0 },
      { id: 'kokarda', nazwa: 'kokarda', cena: 30 },
      { id: 'uszy', nazwa: 'kocie uszy', cena: 40 },
      { id: 'rogi', nazwa: 'renifer', cena: 50 },
      { id: 'krolik', nazwa: 'królik', cena: 50 },
      { id: 'smiglo', nazwa: 'śmigiełko', cena: 70 },
      { id: 'korona', nazwa: 'korona', cena: 100 },
    ],
  },
  pasazer: {
    nazwa: 'Pasażer',
    rzeczy: [
      { id: 'brak', nazwa: 'bez', cena: 0 },
      { id: 'mis', nazwa: 'miś', cena: 40 },
      { id: 'kot', nazwa: 'kotek', cena: 60 },
      { id: 'pies', nazwa: 'piesek', cena: 60 },
      { id: 'panda', nazwa: 'panda', cena: 80 },
      { id: 'jednorozec', nazwa: 'jednorożec', cena: 120 },
    ],
  },
  slad: {
    nazwa: 'Ślad',
    rzeczy: [
      { id: 'brak', nazwa: 'bez', cena: 0 },
      { id: 'babelki', nazwa: 'bąbelki', cena: 40 },
      { id: 'serduszka', nazwa: 'serduszka', cena: 60 },
      { id: 'iskierki', nazwa: 'gwiazdki', cena: 80 },
      { id: 'tecza', nazwa: 'tęcza', cena: 150 },
    ],
  },
};

const TECZA = ['#ff4d5e', '#ff9a2e', '#ffd93b', '#4ccf6b', '#3f9cf5', '#9a5cf0'];

const znajdzOzdobe = (rodzaj, id) => OZDOBY[rodzaj].rzeczy.find((r) => r.id === id) || OZDOBY[rodzaj].rzeczy[0];
