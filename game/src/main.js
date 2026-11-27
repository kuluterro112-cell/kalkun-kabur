// Kalkun Kabur - bootstrap and game loop.
//
// Owns the screen state machine (title, playing, paused, caught, escaped),
// the animation-frame loop, the first-gesture sound unlock and the tiny
// read-only test view KK.main (screen name under screen, run object under
// run, both as read-only getters).
//
// Frozen frames: the frozen-frame query is read once at load. While a
// frozen frame is active it IS the current view: KK.main.screen and
// KK.main.run report the frozen frame's screen and run, and the composer
// draws the frozen view. Any first input drops back to the ordinary title.
//
// Sound: the engine is created once, muted from saved storage. The factory
// stays untouched on KK.audio; the created engine instance is exposed
// separately as KK.audioEngine so its muted state can be observed.
(function () {
  'use strict';

  var KK = window.KK;
  var cfg = KK.config;
  var canvas = document.querySelector('canvas');

  var best = 0;
  var muted = false;
  try { best = KK.storage.load('best', 0) || 0; } catch (e) { best = 0; }
  try { muted = !!KK.storage.load('muted', false); } catch (e) { muted = false; }

  var screen = 'title';
  var run = null;
  var record = false;
  var seed = 1;
  var clock = 0;
  var endAt = 0;
  var acc = 0;

  // Frozen screenshot frame, read once at load.
  var frozen = null;
  var frozenActive = false;
  try {
    var query = KK.shots.read();
    if (query && (query.shot === 'start' || query.shot === 'play' || query.shot === 'end')) {
      frozen = KK.shots.build(query);
      frozenActive = !!frozen;
    }
  } catch (e) {
    frozen = null;
    frozenActive = false;
  }

  // Sound engine, muted from saved storage. Factory untouched on KK.audio;
  // the live instance is reachable as KK.audioEngine.
  var audio = KK.audio.create(muted);
  KK.audioEngine = audio;

  var renderer = KK.render.create(canvas);

  // Set by the gesture hook when it dismisses a frozen frame, so the
  // command that belongs to that same gesture is swallowed instead of
  // acting on the fresh title. Cleared at the top of every frame.
  var swallowNext = false;

  function currentView() {
    if (frozenActive) return frozen;
    return {
      screen: screen,
      run: run,
      best: best,
      record: record,
      clock: clock,
      scroll: run ? run.runner.x : clock * 140,
      muted: muted,
      hover: input.hover()
    };
  }

  function dismissFrozen() {
    frozenActive = false;
    screen = 'title';
    run = null;
    record = false;
    input.clear();
    renderer.draw(currentView());
  }

  // First-gesture hook: unlock sound on every gesture, and drop a frozen
  // frame back to the ordinary title on the first one.
  function onGesture() {
    audio.unlock();
    if (frozenActive) {
      dismissFrozen();
      swallowNext = true;
    }
  }

  function startRun() {
    run = KK.session.create(seed);
    seed += 1;
    screen = 'playing';
    record = false;
    endAt = 0;
    acc = 0;
    input.clear();
    lastT = performance.now();
    audio.setMusic(true);
    audio.play('click');
  }

  function toTitle() {
    screen = 'title';
    run = null;
    record = false;
    acc = 0;
    input.clear();
    audio.setMusic(false);
    audio.play('click');
  }

  function resumeRun() {
    if (screen !== 'paused') return;
    screen = 'playing';
    acc = 0;
    audio.setMusic(true);
    audio.play('click');
  }

  function togglePause() {
    if (screen === 'playing') {
      screen = 'paused';
      acc = 0;
      audio.setMusic(false);
      audio.play('click');
    } else if (screen === 'paused') {
      resumeRun();
    }
  }

  function toggleMute() {
    muted = !muted;
    audio.setMuted(muted);
    try { KK.storage.save('muted', muted); } catch (e) {}
    audio.play('click');
  }

  // Confirm (Enter): start from the title, resume from pause, restart from
  // an end screen once half a second has passed since the run ended.
  function confirmAction() {
    if (screen === 'title') {
      startRun();
    } else if (screen === 'paused') {
      resumeRun();
    } else if ((screen === 'caught' || screen === 'escaped') && clock - endAt >= 0.5) {
      startRun();
    }
  }

  // Commands from the input handler. Jump, sprint and duck need no action
  // here: the per-step input snapshot is authoritative for those.
  function onCommand(cmd) {
    if (frozenActive) {
      dismissFrozen();
      return;
    }
    if (swallowNext) {
      swallowNext = false;
      return;
    }
    if (cmd === 'start' || cmd === 'confirm') {
      confirmAction();
    } else if (cmd === 'restart') {
      if (screen === 'paused' || screen === 'caught' || screen === 'escaped') startRun();
    } else if (cmd === 'menu') {
      toTitle();
    } else if (cmd === 'resume') {
      if (screen === 'paused') resumeRun();
    } else if (cmd === 'pause') {
      togglePause();
    } else if (cmd === 'mute') {
      toggleMute();
    }
  }

  function currentButtons() {
    return KK.ui.buttons(frozenActive ? frozen.screen : screen);
  }

  var input = KK.input.create(
    canvas,
    function (x, y) { return renderer.toStage(x, y); },
    currentButtons,
    onCommand,
    onGesture
  );

  // Tiny read-only test view. While a frozen frame is active these report
  // the frozen frame's screen and run, not the ordinary title / empty run.
  KK.main = {};
  Object.defineProperties(KK.main, {
    screen: {
      enumerable: true,
      get: function () { return frozenActive ? frozen.screen : screen; }
    },
    run: {
      enumerable: true,
      get: function () { return frozenActive ? frozen.run : run; }
    }
  });

  // Run-update events are objects carrying a type field; a plain string is
  // also accepted as a fallback. A pickup event carries its streak count.
  function eventType(ev) {
    if (!ev) return '';
    if (typeof ev === 'string') return ev;
    return ev.type || '';
  }

  function handleEvents(events) {
    if (!events) return;
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      var type = eventType(ev);
      var streak = (ev && typeof ev === 'object' && ev.streak !== undefined)
        ? ev.streak
        : undefined;
      if (type === 'pickup') audio.play('pickup', streak);
      else if (type === 'combo') audio.play('combo');
      else if (type === 'crash') audio.play('crash');
      else if (type === 'shout') audio.play('shout');
      else if (type === 'mud') audio.play('mud');
      else if (type === 'win') audio.play('win');
      else if (type === 'lose') audio.play('lose');
      else if (type === 'jump') audio.play('jump');
      else if (type === 'double') audio.play('double');
      else if (type === 'land') audio.play('land');
      else if (type === 'step') audio.play('step');
      else if (type === 'sprint') audio.play('sprint');
    }
  }

  function endRun() {
    screen = run.status;
    endAt = clock;
    input.clear();
    if (run.score > best) {
      best = run.score;
      record = true;
      try { KK.storage.save('best', best); } catch (e) {}
    }
    audio.setMusic(false);
  }

  function autoPause() {
    if (screen === 'playing') {
      screen = 'paused';
      acc = 0;
      audio.setMusic(false);
    }
  }

  window.addEventListener('blur', autoPause);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) autoPause();
  });

  var lastT = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = (now - lastT) / 1000;
    lastT = now;
    if (!(dt >= 0)) dt = 0;
    if (dt > 0.1) dt = 0.1;
    swallowNext = false;
    audio.update();

    if (frozenActive) {
      renderer.draw(frozen);
      return;
    }

    clock += dt;

    if (screen === 'playing' && run) {
      acc += dt;
      var guard = 0;
      while (acc >= cfg.fixedStep && guard < 40) {
        var snap = input.read();
        var events = KK.session.update(run, snap, cfg.fixedStep);
        acc -= cfg.fixedStep;
        guard++;
        handleEvents(events);
        if (run.status !== 'running') {
          endRun();
          acc = 0;
          break;
        }
      }
      if (guard >= 40) acc = 0;
    } else if ((screen === 'caught' || screen === 'escaped') && run) {
      // After a run ends only its visual effects keep settling.
      KK.session.settle(run, dt);
    }

    renderer.draw(currentView());
  }

  // First frame immediately, then the animation-frame loop.
  renderer.draw(currentView());
  requestAnimationFrame(frame);
})();
