// Bootstrap, game loop berlangkah tetap, dan mesin keadaan: title, playing, paused, caught, escaped.
window.KK = window.KK || {};

KK.main = (() => {
  const STEP = 1 / 120;
  const canvas = document.getElementById('game');
  const renderer = KK.render.create(canvas);
  const query = KK.shots.read(window.location.search);
  const audio = KK.audio.create(KK.storage.load('muted', 0) === 1);

  let state = 'title';
  let session = null;
  let frozen = query.shot ? KK.shots.build(query) : null;
  let best = KK.storage.load('best', 0);
  let record = false;
  let seed = query.seed ?? (Date.now() % 100000) + 1;
  let clock = 0;
  let endedAt = 0;
  let last = null;
  let pending = 0;

  function currentView() {
    if (frozen) return { ...frozen, muted: audio.isMuted(), hover: input.hover() };
    return {
      state, session, best, record, time: clock, scroll: session ? session.runner.x : clock * 300,
      muted: audio.isMuted(), hover: input.hover(),
    };
  }

  function setState(next) { state = next; input.clear(); audio.setMusic(next === 'playing'); }

  function startRun() {
    session = KK.session.create(seed); seed += 1;
    record = false; pending = 0;
    setState('playing');
  }

  function openMenu() { session = null; setState('title'); }

  function togglePause() { if (state === 'playing') setState('paused'); else if (state === 'paused') setState('playing'); }

  function toggleMute() { audio.setMuted(!audio.isMuted()); KK.storage.save('muted', audio.isMuted() ? 1 : 0); }

  function endRun() {
    record = session.score > best;
    if (record) { best = session.score; KK.storage.save('best', best); }
    endedAt = clock; setState(session.status);
  }

  function onCommand(command) {
    if (command === 'mute' || command === 'button:mute') { toggleMute(); return; }
    if (frozen) {
      // Interaksi pertama di mode screenshot membawa pemain ke game biasa.
      frozen = null; openMenu();
    }
    const over = state === 'caught' || state === 'escaped';
    if (command === 'pause' || command === 'button:pause' || command === 'button:resume') {
      togglePause();
    } else if (command === 'confirm') {
      if (state === 'paused') togglePause();
      else if (state === 'title' || (over && clock - endedAt > 0.5)) startRun();
    } else if (command === 'button:start' || command === 'button:restart') {
      audio.play('click'); startRun();
    } else if (command === 'button:menu') {
      audio.play('click'); openMenu();
    }
  }

  const input = KK.input.create(canvas, {
    toStage: renderer.toStage,
    buttonsNow: () => KK.ui.buttons(frozen ? frozen.state : state),
    onCommand,
    onGesture() { audio.unlock(); if (state === 'playing') audio.setMusic(true); },
  });

  function simulate() {
    const events = KK.session.update(session, input.read(), STEP);
    for (const name of events) audio.play(name, session.streak);
    if (session.status !== 'running') endRun();
  }

  function advance(dt) {
    if (state === 'paused') return;
    clock += dt;
    if (state === 'playing') {
      pending += dt;
      while (pending >= STEP && state === 'playing') { pending -= STEP; simulate(); }
    } else if (session) {
      KK.session.settle(session, dt);
    }
  }

  function frame(now) {
    const dt = last === null ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (!frozen) advance(dt);
    audio.update(); renderer.draw(currentView());
    window.requestAnimationFrame(frame);
  }

  // Jeda otomatis saat pemain meninggalkan jendela.
  const autoPause = () => { if (!frozen && state === 'playing') setState('paused'); };
  window.addEventListener('blur', autoPause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });

  renderer.draw(currentView());
  window.requestAnimationFrame(frame);

  // Jendela baca-saja untuk pengujian.
  return { get state() { return frozen ? frozen.state : state; }, get session() { return frozen ? frozen.session : session; } };
})();
