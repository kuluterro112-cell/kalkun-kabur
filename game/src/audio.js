(function () {
  'use strict';
  // Fully synthesized WebAudio sound: no audio files. create(muted) returns
  // an engine with unlock, play, setMusic, update, setMuted and isMuted.
  var KK = window.KK = window.KK || {};

  var BPM = 138;
  var EIGHTH = 60 / BPM / 2; // seconds per eighth note at 138 bpm

  // Original cheerful lead melody (MIDI notes, 0 = rest), 32 eighth notes.
  var LEAD = [
    72, 76, 79, 76, 81, 79, 76, 74,
    72, 74, 76, 79, 76, 74, 72, 0,
    74, 76, 77, 76, 79, 77, 76, 74,
    76, 74, 72, 74, 76, 0, 72, 0
  ];
  // Bass line underneath, one root per half bar (MIDI notes, 0 = rest).
  var BASS = [
    48, 0, 48, 0, 55, 0, 48, 0,
    41, 0, 41, 0, 43, 0, 43, 0,
    45, 0, 45, 0, 43, 0, 43, 0,
    48, 0, 55, 0, 48, 0, 48, 0
  ];

  function midiFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function create(mutedFlag) {
    var muted = !!mutedFlag;
    var ctx = null;
    var master = null;
    var noiseBuf = null;
    var musicOn = false;
    var nextNoteT = 0;
    var eighthIdx = 0;
    var stepFlip = false;

    function unlock() {
      try {
        if (!ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return; // device without audio: game still runs, silently
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = muted ? 0 : 0.9;
          master.connect(ctx.destination);
          // One second of white noise, reused by every filtered effect.
          noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
          var data = noiseBuf.getChannelData(0);
          for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === 'suspended') ctx.resume();
      } catch (e) { /* silently give up on audio */ }
    }

    // A short oscillator tone with a quick attack and a fade-out.
    function tone(type, freq, when, dur, vol, slideTo) {
      if (!ctx || !master) return;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, when);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), when + dur);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      o.connect(g); g.connect(master);
      o.start(when); o.stop(when + dur + 0.05);
    }

    // A burst of the shared white-noise buffer through a filter.
    function noise(when, dur, vol, filterType, freq, freqEnd) {
      if (!ctx || !master || !noiseBuf) return;
      var src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      var f = ctx.createBiquadFilter();
      f.type = filterType || 'lowpass';
      f.frequency.setValueAtTime(freq || 800, when);
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), when + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(when); src.stop(when + dur + 0.05);
    }

    // Five-note descending gobble used by the double jump and the crash.
    function gobble(when, base) {
      var steps = [0, -1, -2, -3, -4];
      for (var i = 0; i < steps.length; i++) {
        tone('square', base + steps[i] * 45, when + i * 0.055, 0.06, 0.10);
      }
    }

    function play(name, detail) {
      if (muted || !ctx || ctx.state !== 'running') return;
      var t = ctx.currentTime + 0.01;
      var streak = (typeof detail === 'number' ? detail : 0);
      if (name === 'step') {
        stepFlip = !stepFlip;
        noise(t, 0.05, 0.10, 'lowpass', stepFlip ? 900 : 600);
      } else if (name === 'jump') {
        noise(t, 0.16, 0.12, 'bandpass', 500, 2400);
        tone('triangle', 300, t, 0.18, 0.16, 620);
      } else if (name === 'double') {
        noise(t, 0.14, 0.10, 'bandpass', 700, 2800);
        tone('triangle', 420, t, 0.16, 0.14, 760);
        gobble(t + 0.05, 720);
      } else if (name === 'land') {
        tone('sine', 130, t, 0.12, 0.28, 55);
        noise(t, 0.07, 0.10, 'lowpass', 350);
      } else if (name === 'pickup') {
        var base = 520 + Math.min(streak, 30) * 14;
        tone('triangle', base, t, 0.09, 0.18);
        tone('triangle', base * 1.25, t + 0.07, 0.12, 0.18);
      } else if (name === 'combo') {
        var notes = [440, 554, 659, 880];
        for (var i = 0; i < notes.length; i++) {
          tone('square', notes[i], t + i * 0.08, 0.10, 0.10);
        }
      } else if (name === 'crash') {
        noise(t, 0.30, 0.45, 'lowpass', 500, 120);
        tone('sawtooth', 220, t, 0.40, 0.22, 55);
        gobble(t + 0.08, 520);
      } else if (name === 'mud') {
        tone('sine', 180, t, 0.25, 0.22, 65);
        noise(t, 0.22, 0.14, 'lowpass', 320, 140);
      } else if (name === 'shout') {
        tone('sawtooth', 185, t, 0.12, 0.16, 150);
        tone('sawtooth', 165, t + 0.15, 0.14, 0.16, 120);
      }
      else if (name === 'sprint') {
        noise(t, 0.5, 0.14, 'highpass', 500, 4200);
      } else if (name === 'lose') {
        var down = [392, 330, 262, 196];
        for (var j = 0; j < down.length; j++) {
          tone('sawtooth', down[j], t + j * 0.24, 0.26, 0.14);
        }
      } else if (name === 'win') {
        var up = [523, 587, 659, 784, 880, 1047, 1319];
        for (var k = 0; k < up.length; k++) {
          tone('square', up[k], t + k * 0.11, 0.14, 0.11);
        }
      } else if (name === 'click') {
        tone('triangle', 880, t, 0.06, 0.18, 1180);
      }
    }

    function setMusic(on) {
      musicOn = !!on;
      if (musicOn && ctx) {
        // Restart the melody from the top on the next frame tick.
        nextNoteT = ctx.currentTime + 0.08;
        eighthIdx = 0;
      }
    }

    // Schedule one eighth-note slot: triangle lead, square bass, and a soft
    // high-hat noise on the off beats.
    function scheduleStep(idx, when) {
      var lead = LEAD[idx % LEAD.length];
      if (lead) tone('triangle', midiFreq(lead), when, EIGHTH * 0.92, 0.11);
      var bass = BASS[idx % BASS.length];
      if (bass) tone('square', midiFreq(bass), when, EIGHTH * 0.95, 0.07);
      if (idx % 2 === 1) noise(when, 0.03, 0.035, 'highpass', 6000);
    }

    function update() {
      if (!musicOn || !ctx || ctx.state !== 'running') return;
      if (nextNoteT < ctx.currentTime) nextNoteT = ctx.currentTime + 0.05;
      var ahead = ctx.currentTime + 0.18; // schedule a fraction of a second ahead
      while (nextNoteT < ahead) {
        scheduleStep(eighthIdx, nextNoteT);
        eighthIdx++;
        nextNoteT += EIGHTH;
      }
    }

    function setMuted(m) {
      muted = !!m;
      if (master) master.gain.value = muted ? 0 : 0.9;
    }
    function isMuted() { return muted; }

    return {
      unlock: unlock,
      play: play,
      setMusic: setMusic,
      update: update,
      setMuted: setMuted,
      isMuted: isMuted
    };
  }

  KK.audio = { create: create };
})();
