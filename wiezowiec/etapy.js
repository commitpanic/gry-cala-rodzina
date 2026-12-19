'use strict';

// =====================================================
//   WIEŻOWIEC – etapy, czyli place budowy
// =====================================================
//
//  Możesz tu zmieniać budynki albo dopisać własny. Co znaczą pola:
//   id          – nazwa do zapisu (nie zmieniaj, bo zniknie zapisany budynek!)
//   nazwa       – jak nazywa się budynek
//   pietra      – ile pięter trzeba ułożyć (na koniec jest jeszcze dach)
//   potrzeba    – ilu mieszkańców musi mieć całe miasto, żeby otworzyć ten plac
//   szerokosc   – szerokość piętra (węższe = trudniej trafić)
//   rozmach     – jak daleko na boki buja się dźwig
//   okres       – ile sekund trwa jedno bujnięcie tam i z powrotem (mniej = szybciej)
//   kolysanie   – jak mocno wiatr kołysze wysoką wieżą (0 = wcale)
//   podpowiedz  – czy świeci promień, który pokazuje, gdzie spadnie piętro
//   niebo       – kolor nieba: [u góry, na dole]
//   sciana, akcent, rama – kolory ściany, pasków i ram okien
//   wzor        – ściana: 'tynk' | 'cegla' | 'plyty' | 'szklo' | 'kamien'
//   okna        – okna: 'zwykle' | 'lukowe'
//   balkony     – czy są balkony
//   dach        – rodzaj dachu (lista DACHY jest w rysowanie.js)

const ETAPY = [
  {
    id: 'maly-blok', nazwa: 'Mały blok', pietra: 4, potrzeba: 0,
    szerokosc: 118, rozmach: 92, okres: 4.4, kolysanie: 0, podpowiedz: true,
    niebo: ['#1a2c56', '#d9775f'],
    sciana: '#f2d2a0', akcent: '#d9583f', rama: '#ffffff',
    wzor: 'tynk', okna: 'zwykle', balkony: false, dach: 'spadzisty',
  },
  {
    id: 'balkony', nazwa: 'Blok z balkonami', pietra: 6, potrzeba: 15,
    szerokosc: 116, rozmach: 98, okres: 4.0, kolysanie: 0, podpowiedz: true,
    niebo: ['#17264f', '#b8587a'],
    sciana: '#7fc4b8', akcent: '#2f6f73', rama: '#ffffff',
    wzor: 'tynk', okna: 'zwykle', balkony: true, dach: 'ogrod',
  },
  {
    id: 'kamienica', nazwa: 'Kamienica', pietra: 8, potrzeba: 35,
    szerokosc: 112, rozmach: 104, okres: 3.7, kolysanie: 2, podpowiedz: true,
    niebo: ['#12234a', '#7a5f9c'],
    sciana: '#c25a44', akcent: '#f0d9b5', rama: '#f0d9b5',
    wzor: 'cegla', okna: 'lukowe', balkony: false, dach: 'mansarda',
  },
  {
    id: 'hotel', nazwa: 'Hotel', pietra: 10, potrzeba: 60,
    szerokosc: 108, rozmach: 110, okres: 3.5, kolysanie: 4, podpowiedz: false,
    niebo: ['#0e1e42', '#2f6f9c'],
    sciana: '#eab3bf', akcent: '#8c2f4f', rama: '#fff4e6',
    wzor: 'tynk', okna: 'lukowe', balkony: true, dach: 'neon',
  },
  {
    id: 'wysoki-blok', nazwa: 'Wysoki blok', pietra: 13, potrzeba: 90,
    szerokosc: 104, rozmach: 114, okres: 3.3, kolysanie: 6, podpowiedz: false,
    niebo: ['#0c193a', '#2b7a86'],
    sciana: '#9fb0c2', akcent: '#f2b632', rama: '#eef3f7',
    wzor: 'plyty', okna: 'zwykle', balkony: false, dach: 'ladowisko',
  },
  {
    id: 'szklany', nazwa: 'Szklany wieżowiec', pietra: 16, potrzeba: 130,
    szerokosc: 100, rozmach: 118, okres: 3.1, kolysanie: 8, podpowiedz: false,
    niebo: ['#0a1534', '#35508f'],
    sciana: '#3f9fc6', akcent: '#d8f3ff', rama: '#bfe9fa',
    wzor: 'szklo', okna: 'zwykle', balkony: false, dach: 'szklany',
  },
  {
    id: 'drapacz', nazwa: 'Drapacz chmur', pietra: 20, potrzeba: 180,
    szerokosc: 96, rozmach: 122, okres: 2.95, kolysanie: 10, podpowiedz: false,
    niebo: ['#08112c', '#3f4684'],
    sciana: '#d8b27a', akcent: '#6b4526', rama: '#f7e3bd',
    wzor: 'kamien', okna: 'zwykle', balkony: false, dach: 'iglica',
  },
  {
    id: 'gwiazdy', nazwa: 'Wieża do gwiazd', pietra: 25, potrzeba: 240,
    szerokosc: 92, rozmach: 126, okres: 2.8, kolysanie: 12, podpowiedz: false,
    niebo: ['#060b20', '#2b3573'],
    sciana: '#565ca3', akcent: '#ffd35c', rama: '#c9ceff',
    wzor: 'plyty', okna: 'lukowe', balkony: false, dach: 'obserwatorium',
  },
];
