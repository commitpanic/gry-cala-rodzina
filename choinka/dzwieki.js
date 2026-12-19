'use strict';

// =====================================================
//   CHOINKA HELENKI – dźwięki i mowa
//   Wszystko robi przeglądarka, nie ma żadnych plików z dźwiękami.
// =====================================================

const Dzwiek = (() => {
  let audio = null;
  let glowny = null;
  let wyciszone = false;
  let petla = null;        // dźwięk, który gra, dopóki malujesz albo dmuchasz
  let nazwaPetli = null;
  const GLOSNOSC = 0.5;

  function przygotuj() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audio = new AC();
      glowny = audio.createGain();
      glowny.gain.value = wyciszone ? 0 : GLOSNOSC;
      const kompresor = audio.createDynamicsCompressor();
      glowny.connect(kompresor);
      kompresor.connect(audio.destination);
    }
    if (audio.state !== 'running') {
      const obietnica = audio.resume();
      if (obietnica && obietnica.catch) obietnica.catch(() => {});
    }
    return true;
  }

  // Dźwięk, który zjeżdża albo wjeżdża z jednej wysokości na drugą
  function slizg(od, doCz, dlugosc = 0.15, typ = 'sine', glosnosc = 0.1, opoznienie = 0) {
    if (wyciszone || !przygotuj()) return;
    const t = audio.currentTime + opoznienie;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = typ;
    o.frequency.setValueAtTime(od, t);
    o.frequency.exponentialRampToValueAtTime(doCz, t + dlugosc);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(glosnosc, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dlugosc);
    o.connect(g);
    g.connect(glowny);
    o.start(t);
    o.stop(t + dlugosc + 0.02);
  }

  const pisk = (f, dlugosc, typ, glosnosc, opoznienie) => slizg(f, f, dlugosc, typ, glosnosc, opoznienie);

  function buforSzumu(sekundy) {
    const bufor = audio.createBuffer(1, Math.ceil(audio.sampleRate * sekundy), audio.sampleRate);
    const dane = bufor.getChannelData(0);
    for (let i = 0; i < dane.length; i++) dane[i] = Math.random() * 2 - 1;
    return bufor;
  }

  function szum(dlugosc, typFiltra, od, doCz, glosnosc, opoznienie = 0) {
    if (wyciszone || !przygotuj()) return;
    const t = audio.currentTime + opoznienie;
    const z = audio.createBufferSource();
    z.buffer = buforSzumu(dlugosc);
    const f = audio.createBiquadFilter();
    f.type = typFiltra;
    f.frequency.setValueAtTime(od, t);
    f.frequency.exponentialRampToValueAtTime(doCz, t + dlugosc);
    const g = audio.createGain();
    g.gain.setValueAtTime(glosnosc, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dlugosc);
    z.connect(f);
    f.connect(g);
    g.connect(glowny);
    z.start(t);
  }

  // [rodzaj filtra, częstotliwość, głośność]
  const PETLE = {
    dmuchanie: ['bandpass', 700, 0.4],
    pedzel: ['bandpass', 2600, 0.1],
    brokat: ['highpass', 6000, 0.1],
  };

  function ustawPetle(nazwa) {
    if (nazwa === nazwaPetli) return;
    if (petla) {
      petla.g.gain.setTargetAtTime(0, audio.currentTime, 0.03);
      petla.z.stop(audio.currentTime + 0.2);
      petla = null;
    }
    nazwaPetli = nazwa;
    if (!nazwa || wyciszone || !przygotuj()) return;
    const [typ, czestotliwosc, glosnosc] = PETLE[nazwa];
    const z = audio.createBufferSource();
    z.buffer = buforSzumu(1);
    z.loop = true;
    const f = audio.createBiquadFilter();
    f.type = typ;
    f.frequency.value = czestotliwosc;
    const g = audio.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(glosnosc, audio.currentTime, 0.04);
    z.connect(f);
    f.connect(g);
    g.connect(glowny);
    z.start();
    petla = { z, g };
  }

  return {
    przygotuj,
    ustawPetle,
    get wyciszone() { return wyciszone; },
    ustawWyciszenie(w) {
      wyciszone = w;
      if (w) ustawPetle(null);
      if (glowny) glowny.gain.value = w ? 0 : GLOSNOSC;
    },
    chwyt: () => slizg(420, 720, 0.07, 'sine', 0.12),
    nieTo: () => { slizg(300, 170, 0.18, 'triangle', 0.16); slizg(260, 150, 0.2, 'triangle', 0.14, 0.18); },
    pyk: () => slizg(350, 1300, 0.11, 'sine', 0.2),
    chlup: () => { slizg(700, 180, 0.35, 'sine', 0.2); szum(0.5, 'lowpass', 1400, 300, 0.5); },
    szklo: () => [1568, 2093, 2637].forEach((f, i) => pisk(f, 0.5, 'sine', 0.1, i * 0.07)),
    kapturek: () => { pisk(900, 0.04, 'square', 0.07); pisk(1760, 0.3, 'sine', 0.12, 0.04); },
    naklejka: () => { szum(0.06, 'highpass', 2500, 5000, 0.2); slizg(500, 950, 0.12, 'sine', 0.14, 0.03); },
    powies: () => { pisk(1318, 0.25, 'sine', 0.12); pisk(1760, 0.35, 'sine', 0.1, 0.08); },
    dzyn: () => { const f = 1200 + Math.random() * 900; pisk(f, 0.5, 'sine', 0.13); pisk(f * 1.5, 0.3, 'sine', 0.06, 0.03); },
    szelest: () => { for (let i = 0; i < 5; i++) pisk(2200 + i * 260, 0.08, 'sine', 0.05, i * 0.05); szum(0.35, 'highpass', 3000, 6000, 0.12); },
    zdejmij: () => slizg(600, 260, 0.18, 'sine', 0.14),
    czubek: () => [784, 988, 1175, 1568].forEach((f, i) => pisk(f, 0.35, 'triangle', 0.15, i * 0.1)),
    brawo: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => pisk(f, i === 5 ? 0.7 : 0.2, 'triangle', 0.18, i * 0.14)),
    // jedna nuta z pozytywki
    pozytywka: (f) => { pisk(f * 2, 1.4, 'sine', 0.17); pisk(f * 4, 0.6, 'sine', 0.05); pisk(f, 1.2, 'triangle', 0.05); },
  };
})();

// iPhone: dźwięk gra nawet wtedy, gdy telefon jest wyciszony przełącznikiem z boku
try {
  if (navigator.audioSession) navigator.audioSession.type = 'playback';
} catch (e) {
  // starszy iPhone – trudno
}


// =====================================================
//   MOWA – Helenka mówi, co można zrobić
// =====================================================
const Mowa = (() => {
  const jest = 'speechSynthesis' in window;
  let glos = null;
  let odblokowana = false;

  function znajdzGlos() {
    glos = window.speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('pl')) || null;
  }
  if (jest) {
    znajdzGlos();
    window.speechSynthesis.onvoiceschanged = znajdzGlos;
  }

  return {
    // iPhone pozwala mówić dopiero po pierwszym puszczeniu palca
    odblokuj() {
      if (!jest || odblokowana) return;
      odblokowana = true;
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    },
    // przerwij = czy przerwać to, co gra teraz mówi
    powiedz(tekst, wysokosc = 1.2, przerwij = true) {
      if (!jest || Dzwiek.wyciszone) return;
      if (!glos) znajdzGlos();
      if (!glos) return;   // nie ma polskiego głosu: angielski czytałby śmiesznie
      if (przerwij) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(tekst);
      u.voice = glos;
      u.lang = glos.lang;
      u.pitch = wysokosc;
      window.speechSynthesis.speak(u);
    },
    ucisz() {
      if (jest) window.speechSynthesis.cancel();
    },
  };
})();

for (const zdarzenie of ['touchend', 'click', 'keydown']) {
  window.addEventListener(zdarzenie, () => {
    Dzwiek.przygotuj();
    Mowa.odblokuj();
  });
}
