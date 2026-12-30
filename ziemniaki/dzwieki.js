'use strict';

// =====================================================
//   FRY! FRY! FRYTECZKI! – dźwięki jak ze starej konsoli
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
      glowny.gain.value = GLOSNOSC;
      glowny.connect(audio.destination);
    }
    if (audio.state !== 'running') audio.resume().catch(() => {});
    return true;
  }

  // Ton, który zjeżdża albo wjeżdża z jednej wysokości na drugą
  function ton(od, doCz, dlugosc, opoznienie = 0, typ = 'square', glosnosc = 0.1) {
    if (wyciszone || !przygotuj()) return;
    const t = audio.currentTime + opoznienie;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = typ;
    o.frequency.setValueAtTime(od, t);
    o.frequency.exponentialRampToValueAtTime(doCz, t + dlugosc);
    g.gain.setValueAtTime(glosnosc, t);
    g.gain.setValueAtTime(glosnosc, t + dlugosc * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dlugosc);
    o.connect(g);
    g.connect(glowny);
    o.start(t);
    o.stop(t + dlugosc);
  }

  function szum(dlugosc, glosnosc, czestotliwosc) {
    if (wyciszone || !przygotuj()) return;
    const t = audio.currentTime;
    const bufor = audio.createBuffer(1, Math.ceil(audio.sampleRate * dlugosc), audio.sampleRate);
    const dane = bufor.getChannelData(0);
    for (let i = 0; i < dane.length; i++) dane[i] = Math.random() * 2 - 1;
    const z = audio.createBufferSource();
    z.buffer = bufor;
    const f = audio.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = czestotliwosc;
    const g = audio.createGain();
    g.gain.setValueAtTime(glosnosc, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dlugosc);
    z.connect(f);
    f.connect(g);
    g.connect(glowny);
    z.start(t);
  }

  // Nuty po kolei; każda trwa tyle samo
  const melodia = (nuty, krok) => nuty.forEach((f, i) => f && ton(f, f, krok * 0.9, i * krok));

  return {
    przygotuj,
    ustawWyciszenie(w) {
      wyciszone = w;
      if (glowny) glowny.gain.value = w ? 0 : GLOSNOSC;
    },
    strzal() { szum(0.22, 0.5, 2600); ton(260, 50, 0.12, 0, 'square', 0.1); },
    pusto() { ton(900, 700, 0.03, 0, 'square', 0.05); },
    przeladuj() { szum(0.05, 0.3, 3000); ton(300, 520, 0.05, 0.12); ton(520, 800, 0.05, 0.3); },
    hop() { ton(240, 620, 0.09, 0, 'triangle', 0.12); ton(300, 760, 0.1, 0.12, 'triangle', 0.1); },
    trafienie() { ton(500, 1100, 0.08); ton(1400, 420, 0.7, 0.12, 'triangle', 0.1); },
    brzdek() { ton(1900, 1500, 0.12); },
    bonus() { melodia([784, 988, 1175, 1568], 0.07); },
    niespodzianka() { melodia([523, 784, 659, 1047], 0.09); },
    smiech() { for (let i = 0; i < 6; i++) ton(520 - i * 25, 340 - i * 15, 0.1, i * 0.15, 'square', 0.07); },
    brawo() { melodia([659, 784, 1047], 0.1); },
    start() { melodia([392, 392, 523, 659, 587, 523, 784], 0.13); },
    runda() { melodia([523, 659, 784, 1047, 784, 1047], 0.11); },
    koniec() { melodia([523, 494, 440, 392, 330, 262], 0.17); },
  };
})();
