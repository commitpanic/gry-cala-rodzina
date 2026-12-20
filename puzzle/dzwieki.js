'use strict';

// =====================================================
//   PUZZLE HELENKI – dźwięki i mowa
//   Wszystko robi przeglądarka, nie ma żadnych plików z dźwiękami.
// =====================================================

const Dzwiek = (() => {
  let audio = null;
  let glowny = null;
  let wyciszone = false;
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

  return {
    przygotuj,
    get wyciszone() { return wyciszone; },
    ustawWyciszenie(w) {
      wyciszone = w;
      if (glowny) glowny.gain.value = w ? 0 : GLOSNOSC;
    },
    chwyt: () => slizg(420, 720, 0.07, 'sine', 0.12),
    nieTo: () => { slizg(300, 170, 0.18, 'triangle', 0.16); slizg(260, 150, 0.2, 'triangle', 0.14, 0.18); },
    pyk: () => slizg(350, 1300, 0.11, 'sine', 0.2),
    odloz: () => slizg(600, 260, 0.18, 'sine', 0.14),
    // kawałek wskoczył na miejsce: klik i wesoły dźwięk, za każdym razem trochę wyższy
    pasuje: (nr) => {
      const f = [523, 587, 659, 784, 880][nr % 5] * (1 + Math.floor(nr / 5) % 2);
      szum(0.04, 'highpass', 1800, 4000, 0.3);
      pisk(f, 0.18, 'triangle', 0.2, 0.02);
      pisk(f * 1.5, 0.3, 'sine', 0.12, 0.1);
    },
    rozsyp: () => { for (let i = 0; i < 7; i++) szum(0.05, 'bandpass', 900 + i * 180, 1500, 0.35, i * 0.06); },
    dzyn: () => { const f = 1200 + Math.random() * 900; pisk(f, 0.5, 'sine', 0.13); pisk(f * 1.5, 0.3, 'sine', 0.06, 0.03); },
    miau: () => { slizg(520, 900, 0.16, 'triangle', 0.2); slizg(900, 480, 0.34, 'triangle', 0.2, 0.15); },
    brawo: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => pisk(f, i === 5 ? 0.7 : 0.2, 'triangle', 0.18, i * 0.14)),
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
