'use strict';
// =====================================================
//   KOSMODROM – DŹWIĘKI (wszystkie robione w przeglądarce, bez plików)
//   Pomysł: Franek
// =====================================================

const Dzwiek = (() => {
  let audio = null;
  let glowny = null;
  let silnik = null;        // { zrodlo, filtr, glosnosc }
  let wyciszone = false;

  function przygotuj() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        audio = new AC();
      } catch (e) {
        return false;
      }
      glowny = audio.createGain();
      glowny.gain.value = wyciszone ? 0 : 0.5;
      const kompresor = audio.createDynamicsCompressor();
      glowny.connect(kompresor);
      kompresor.connect(audio.destination);
    }
    if (audio.state !== 'running') {
      const obietnica = audio.resume();
      if (obietnica && obietnica.catch) obietnica.catch(() => {});
      // iPhone włącza dźwięk dopiero, gdy coś zagra zaraz po dotknięciu – gramy chwilkę ciszy
      const cisza = audio.createBufferSource();
      cisza.buffer = audio.createBuffer(1, 1, audio.sampleRate);
      cisza.connect(audio.destination);
      cisza.start(0);
    }
    return true;
  }

  function szum(sekundy) {
    const bufor = audio.createBuffer(1, Math.floor(audio.sampleRate * sekundy), audio.sampleRate);
    const dane = bufor.getChannelData(0);
    for (let i = 0; i < dane.length; i++) dane[i] = Math.random() * 2 - 1;
    return bufor;
  }

  function ton(czestotliwosc, start, dlugosc, typ = 'square', glosnosc = 0.15) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = typ;
    o.frequency.value = czestotliwosc;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(glosnosc, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, start + dlugosc);
    o.connect(g);
    g.connect(glowny);
    o.start(start);
    o.stop(start + dlugosc + 0.05);
  }

  function wybuchSzumu(dlugosc, czestotliwosc, glosnosc) {
    const z = audio.createBufferSource();
    z.buffer = szum(dlugosc);
    const f = audio.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = czestotliwosc;
    const g = audio.createGain();
    const t = audio.currentTime;
    g.gain.setValueAtTime(glosnosc, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dlugosc);
    z.connect(f);
    f.connect(g);
    g.connect(glowny);
    z.start();
  }

  return {
    przygotuj,
    get wyciszone() { return wyciszone; },
    ustawWyciszenie(w) {
      wyciszone = w;
      if (glowny) glowny.gain.value = w ? 0 : 0.5;
    },

    // Szum silnika: moc 0..1 (0 = cisza), proznia = cichszy i wyższy
    silnik(moc, proznia) {
      if (!audio) return;
      if (!silnik) {
        const z = audio.createBufferSource();
        z.buffer = szum(2);
        z.loop = true;
        const filtr = audio.createBiquadFilter();
        filtr.type = 'lowpass';
        filtr.frequency.value = 400;
        const glosnosc = audio.createGain();
        glosnosc.gain.value = 0;
        z.connect(filtr);
        filtr.connect(glosnosc);
        glosnosc.connect(glowny);
        z.start();
        silnik = { z, filtr, glosnosc };
      }
      const t = audio.currentTime;
      silnik.glosnosc.gain.setTargetAtTime(moc * (proznia ? 0.18 : 0.55), t, 0.08);
      silnik.filtr.frequency.setTargetAtTime(proznia ? 900 : 300 + moc * 500, t, 0.1);
    },

    rozdzielenie() {
      if (!audio) return;
      wybuchSzumu(0.25, 2500, 0.6);
      ton(180, audio.currentTime, 0.15, 'square', 0.12);
    },

    spadochron() {
      if (!audio) return;
      wybuchSzumu(0.6, 1200, 0.4);
    },

    wybuch() {
      if (!audio) return;
      wybuchSzumu(1.4, 600, 1);
      ton(70, audio.currentTime, 0.8, 'sawtooth', 0.25);
    },

    klik() {
      if (!audio) return;
      ton(660, audio.currentTime, 0.06, 'square', 0.08);
    },

    moneta() {
      if (!audio) return;
      const t = audio.currentTime;
      ton(988, t, 0.1, 'square', 0.1);
      ton(1319, t + 0.08, 0.25, 'square', 0.1);
    },

    sukces() {
      if (!audio) return;
      const t = audio.currentTime;
      [523, 659, 784, 1047].forEach((f, i) => ton(f, t + i * 0.11, 0.3, 'square', 0.11));
      ton(1047, t + 0.5, 0.6, 'triangle', 0.14);
    },

    ladowanie() {
      if (!audio) return;
      const t = audio.currentTime;
      [392, 523, 659].forEach((f, i) => ton(f, t + i * 0.12, 0.35, 'triangle', 0.15));
    },
  };
})();
