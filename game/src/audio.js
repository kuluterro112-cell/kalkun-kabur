// Semua bunyi disintesis dengan WebAudio: efek suara dan musik latar. Tanpa file suara.
window.KK = window.KK || {};

KK.audio = (() => {
  const EIGHTH = 60 / 138 / 2;
  // Melodi dan bas orisinal, nomor nada MIDI; 0 = diam.
  const MELODY = [67, 0, 71, 74, 76, 74, 71, 0, 72, 0, 76, 79, 76, 72, 74, 0,
    67, 69, 71, 0, 74, 0, 79, 76, 74, 71, 69, 0, 66, 69, 67, 0];
  const BASS = [43, 50, 43, 50, 48, 55, 48, 55, 43, 50, 40, 47, 50, 45, 43, 50];
  const hz = (note) => 440 * 2 ** ((note - 69) / 12);

  function create(startMuted) {
    let ctx = null;
    let master = null;
    let noiseData = null;
    let muted = startMuted;
    let music = false;
    let nextTime = 0;
    let beat = 0;
    let stepSide = 0;
    // Browser baru mengizinkan suara setelah ada ketukan tombol atau klik.
    function unlock() {
      try {
        if (!ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          ctx = new Context(); master = ctx.createGain();
          master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
          noiseData = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
          const samples = noiseData.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      } catch (error) {
        ctx = null; // Perangkat tanpa audio: game tetap jalan.
      }
    }
    function envelope(volume, start, length) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start); gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length); gain.connect(master);
      return gain;
    }
    function tone(type, from, to, length, volume, delay = 0, filter = 0) {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      osc.type = type; osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + length);
      let out = envelope(volume, start, length);
      if (filter) {
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass'; band.frequency.value = filter;
        band.Q.value = 3; band.connect(out);
        out = band;
      }
      osc.connect(out); osc.start(start);
      osc.stop(start + length + 0.02);
    }
    function noise(kind, from, to, length, volume, delay = 0) {
      const start = ctx.currentTime + delay;
      const source = ctx.createBufferSource();
      source.buffer = noiseData;
      const filter = ctx.createBiquadFilter();
      filter.type = kind; filter.frequency.setValueAtTime(from, start);
      filter.frequency.exponentialRampToValueAtTime(to, start + length); source.connect(filter);
      filter.connect(envelope(volume, start, length)); source.start(start, Math.random() * 0.4);
      source.stop(start + length + 0.02);
    }
    function gobble(delay) {
      for (let i = 0; i < 5; i++) tone('square', 520 - i * 25, 300, 0.055, 0.09, delay + i * 0.055, 900);
    }
    const sounds = {
      step() { stepSide = 1 - stepSide; noise('lowpass', 520 + stepSide * 220, 120, 0.07, 0.16); },
      jump() {
        noise('bandpass', 500, 1800, 0.16, 0.35); noise('bandpass', 700, 2000, 0.12, 0.25, 0.1);
        tone('triangle', 300, 620, 0.16, 0.16);
      },
      doublejump() { sounds.jump(); gobble(0.05); },
      land: () => noise('lowpass', 800, 90, 0.12, 0.25),
      pickup(streak) {
        const base = 76 + (streak % 10);
        tone('triangle', hz(base), hz(base), 0.09, 0.2); tone('sine', hz(base + 7), hz(base + 7), 0.14, 0.18, 0.055);
      },
      combo: () => [72, 76, 79, 84].forEach((n, i) => tone('square', hz(n), hz(n), 0.14, 0.12, i * 0.07)),
      crash() { noise('lowpass', 2400, 80, 0.45, 0.6); tone('sawtooth', 190, 45, 0.4, 0.3); gobble(0.12); },
      mud() { noise('lowpass', 900, 150, 0.35, 0.35); tone('sine', 220, 70, 0.3, 0.2); },
      shout() { tone('sawtooth', 175, 215, 0.18, 0.28, 0, 750); tone('sawtooth', 220, 125, 0.4, 0.34, 0.17, 1050); },
      sprint: () => noise('bandpass', 300, 3200, 0.5, 0.3),
      lose: () => [67, 63, 60, 55].forEach((n, i) => tone('sawtooth', hz(n), hz(n - 1), 0.34, 0.18, 0.25 + i * 0.22, 800)),
      win: () => [67, 71, 74, 79, 74, 79, 83].forEach((n, i) => tone('square', hz(n), hz(n), 0.22, 0.14, i * 0.13)),
      click: () => tone('triangle', 660, 880, 0.08, 0.18),
    };
    function scheduleBeat(delay) {
      const lead = MELODY[beat];
      if (lead) tone('triangle', hz(lead), hz(lead), EIGHTH * 1.6, 0.11, delay);
      if (beat % 2 === 0) {
        const low = BASS[beat / 2];
        tone('square', hz(low), hz(low), EIGHTH * 1.1, 0.05, delay);
      } else {
        noise('highpass', 6000, 8000, 0.05, 0.05, delay);
      }
    }
    return {
      unlock,
      play(name, detail) { if (ctx && !muted && sounds[name]) sounds[name](detail || 0); },
      setMusic(on) { if (on && !music && ctx) nextTime = ctx.currentTime + 0.08; music = on && Boolean(ctx); },
      // Penjadwal musik: dipanggil tiap frame, menjadwalkan nada sedikit di depan.
      update() {
        if (!ctx || !music || muted || ctx.state !== 'running') return;
        if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
        while (nextTime < ctx.currentTime + 0.22) {
          scheduleBeat(nextTime - ctx.currentTime); beat = (beat + 1) % MELODY.length;
          nextTime += EIGHTH;
        }
      },
      setMuted(value) { muted = value; if (master) master.gain.value = muted ? 0 : 0.8; },
      isMuted: () => muted,
    };
  }

  return { create };
})();
