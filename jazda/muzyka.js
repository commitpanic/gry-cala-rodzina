'use strict';

// =====================================================
//   JAZDA HELENKI – muzyka
//   Sanki: „Jingle Bells” z dzwoneczkami (stara piosenka z 1857 roku, wolno jej używać).
//   Auto: nasza własna skoczna melodia z basem i perkusją.
//
//   Jak zapisujemy melodię: „E2” to nuta E o długości 2 ósemek.
//   Duże litery (C D E F G A B) to środek, małe (c d e...) to oktawa wyżej, „-” to cisza.
//   Kreska | oddziela takty, a każdy takt ma 8 ósemek.
//   akordy: jeden na takt (A to a-moll, D to D-dur).
// =====================================================

const GLOSNOSC_MUZYKI = 1;       // 0 = bez muzyki, 0.5 = o połowę ciszej

const PIOSENKI = {
  sanki: {
    osemka: 0.165,               // ile sekund trwa jedna ósemka
    melodia: `e2 e2 e4 | e2 e2 e4 | e2 g2 c3 d1 | e8 | f2 f2 f3 f1 | f2 e2 e2 e1 e1 | e2 d2 d2 e2 | d4 g4 |
      e2 e2 e4 | e2 e2 e4 | e2 g2 c3 d1 | e8 | f2 f2 f3 f1 | f2 e2 e2 e1 e1 | g2 g2 f2 d2 | c8 |
      G2 e2 d2 c2 | G6 G1 G1 | G2 e2 d2 c2 | A8 | A2 f2 e2 d2 | B8 | g2 g2 f2 d2 | e8 |
      G2 e2 d2 c2 | G8 | G2 e2 d2 c2 | A6 A2 | A2 f2 e2 d2 | g2 g2 g2 g2 | a2 g2 f2 d2 | c4 g4`,
    akordy: 'C C C C F C D G C C C C F C G C C C C F F G G C C C C F F G G C',
  },
  auto: {
    osemka: 0.2,
    melodia: `G1 G1 A1 G1 c2 e2 | d1 c1 A1 c1 G4 | A1 A1 c1 A1 f2 e2 | d1 e1 d1 B1 G4 |
      G1 G1 A1 G1 c2 e2 | e1 d1 c1 d1 A4 | A1 c1 f1 e1 d2 c2 | c1 c1 d1 B1 c4 |
      f2 f1 e1 f2 a2 | g1 e1 c1 e1 g4 | f2 f1 e1 f2 a2 | g1 a1 g1 e1 c4 |
      e2 e1 d1 e2 c2 | a1 g1 f1 e1 f2 c2 | d1 d1 e1 d1 g2 f2 | d1 B1 d1 g1 -4`,
    akordy: 'C C F G C A F C F C F C A F G G',
  },
};

const Muzyka = (() => {
  // ile półtonów nad C jest każda nuta
  const NUTY = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const AKORDY = { C: [0, 4, 7], D: [2, 6, 9], F: [5, 9, 12], G: [7, 11, 14], A: [9, 12, 16] };
  const wysokosc = (poltony) => 261.63 * 2 ** (poltony / 12);

  // Zamieniamy napisy na listę: w której ósemce zaczyna się jaka nuta
  for (const p of Object.values(PIOSENKI)) {
    p.nuty = {};
    let ile = 0;
    for (const n of p.melodia.split(/[\s|]+/).filter(Boolean)) {
      const dlugosc = parseInt(n.slice(1), 10);
      const litera = n[0].toUpperCase();
      if (litera in NUTY) p.nuty[ile] = { f: wysokosc(NUTY[litera] + (n[0] === litera ? 0 : 12)), dlugosc };
      ile += dlugosc;
    }
    p.ile = ile;
    p.takty = p.akordy.split(' ').map((a) => AKORDY[a]);
  }

  let nazwa = null;        // co teraz gra
  let ostatnia = null;     // co grało przed pauzą
  let glosnosc = 1;
  let szybciej = 1;
  let ktora = 0;           // która ósemka będzie następna
  let kiedy = 0;           // o której (na zegarze dźwięku) ma zabrzmieć
  let wyjscie = null;
  let audio = null;
  let szumik = null;

  function podlacz() {
    if (wyjscie) return true;
    const d = Dzwiek.wyjscie();
    if (!d) return false;  // przeglądarka pozwala grać dopiero po pierwszym kliknięciu
    audio = d.audio;
    wyjscie = audio.createGain();
    wyjscie.gain.value = 0;
    wyjscie.connect(d.glowny);
    szumik = audio.createBuffer(1, audio.sampleRate * 0.3, audio.sampleRate);
    const dane = szumik.getChannelData(0);
    for (let i = 0; i < dane.length; i++) dane[i] = Math.random() * 2 - 1;
    return true;
  }

  function nuta(f, t, dlugosc, typ, sila, doF = f) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = typ;
    o.frequency.setValueAtTime(f, t);
    if (doF !== f) o.frequency.exponentialRampToValueAtTime(doF, t + dlugosc);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(sila, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dlugosc);
    o.connect(g);
    g.connect(wyjscie);
    o.start(t);
    o.stop(t + dlugosc + 0.02);
  }

  function szelest(t, dlugosc, czestotliwosc, sila) {
    const z = audio.createBufferSource();
    z.buffer = szumik;
    const f = audio.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = czestotliwosc;
    const g = audio.createGain();
    g.gain.setValueAtTime(sila, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dlugosc);
    z.connect(f);
    f.connect(g);
    g.connect(wyjscie);
    z.start(t);
    z.stop(t + dlugosc);
  }

  // Dzwoneczki przy sankach: dzyń, dzyń!
  function dzwoneczki(t, sila) {
    szelest(t, 0.13, 7000, 0.1 * sila);
    for (const f of [4186, 5274, 6645]) nuta(f, t, 0.16, 'sine', 0.018 * sila);
  }

  const INSTRUMENTY = {
    sanki(p, nr, t, os) {
      const n = p.nuty[nr];
      const akord = p.takty[Math.floor(nr / 8)];
      const wTakcie = nr % 8;
      if (n) {                                   // melodia na dzwonkach
        const dl = Math.max(0.5, n.dlugosc * os * 1.3);
        nuta(n.f * 2, t, dl, 'sine', 0.13);
        nuta(n.f * 4, t, dl * 0.4, 'sine', 0.035);
        nuta(n.f, t, dl * 0.7, 'triangle', 0.07);
      }
      if (wTakcie % 2 === 0) dzwoneczki(t, wTakcie % 4 === 0 ? 1 : 0.6);
      if (wTakcie % 4 === 0) nuta(wysokosc(akord[wTakcie ? 2 : 0] - 24), t, os * 3, 'triangle', 0.16);
      if (wTakcie % 4 === 2) for (const a of akord) nuta(wysokosc(a), t, os * 1.6, 'triangle', 0.03);
    },
    auto(p, nr, t, os) {
      const n = p.nuty[nr];
      const akord = p.takty[Math.floor(nr / 8)];
      const wTakcie = nr % 8;
      if (n) {                                   // melodia jak z gry na automacie
        nuta(n.f, t, n.dlugosc * os * 0.95, 'square', 0.055);
        nuta(n.f * 2, t, n.dlugosc * os * 0.6, 'triangle', 0.05);
      }
      nuta(wysokosc(akord[[0, 0, 2, 0, 0, 0, 1, 2][wTakcie]] - 24), t, os * 0.85, 'triangle', 0.17);
      if (wTakcie % 4 === 0) nuta(140, t, 0.14, 'sine', 0.3, 45);        // bęben
      if (wTakcie % 4 === 2) szelest(t, 0.12, 1800, 0.12);               // werbel
      szelest(t, 0.04, 8000, wTakcie % 2 ? 0.05 : 0.03);                 // talerz
      if (wTakcie === 3 || wTakcie === 6) for (const a of akord) nuta(wysokosc(a), t, os * 0.7, 'square', 0.014);
    },
  };

  // Co chwilę planujemy nuty na najbliższe ćwierć sekundy – wtedy rytm jest równy
  function tyknij() {
    if (!nazwa || document.hidden || !podlacz() || audio.state !== 'running') return;
    // kiedy Helenka mówi, muzyka gra ciszej
    const mowi = 'speechSynthesis' in window && window.speechSynthesis.speaking;
    wyjscie.gain.setTargetAtTime(GLOSNOSC_MUZYKI * glosnosc * (mowi ? 0.4 : 1), audio.currentTime, 0.08);
    const p = PIOSENKI[nazwa];
    const os = p.osemka / szybciej;
    if (kiedy < audio.currentTime) kiedy = audio.currentTime + 0.05;
    while (kiedy < audio.currentTime + 0.25) {
      INSTRUMENTY[nazwa](p, ktora, kiedy, os);
      ktora = (ktora + 1) % p.ile;
      kiedy += os;
    }
  }
  setInterval(tyknij, 60);

  return {
    // nowa = 'auto', 'sanki' albo null (cisza). Można wołać w każdej klatce
    graj(nowa, jakGlosno = 1, jakSzybko = 1) {
      glosnosc = jakGlosno;
      szybciej = jakSzybko;
      if (nowa === nazwa) return;
      nazwa = nowa;
      if (!nowa) {
        if (wyjscie) wyjscie.gain.setTargetAtTime(0, audio.currentTime, 0.05);
      } else if (nowa !== ostatnia) {
        ostatnia = nowa;
        ktora = 0;
      }
    },
    odPoczatku() { ktora = 0; },
  };
})();
