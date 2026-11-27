(function () {
  'use strict';
  // Deterministic frozen frames for screenshots, driven by the page query:
  // ?shot=start|play|end&seed=N. read() parses the query; build() returns
  // a frozen view. Any first input on a frozen frame returns to the title.
  var KK = window.KK = window.KK || {};

  var SHOTS = ['start', 'play', 'end'];
  // The farmer's four short Indonesian taunts, shared with the run rules.
  var TAUNTS = ['BERHENTI!', 'KALKUNKU!', 'JANGAN LARI!', 'SINI KAU!'];

  function read() {
    var shot = null;
    var seed = 1;
    try {
      var q = new URLSearchParams(window.location.search);
      var s = q.get('shot') || q.get('name');
      if (SHOTS.indexOf(s) >= 0) shot = s;
      var n = parseInt(q.get('seed') || '1', 10);
      if (isFinite(n)) seed = n;
    } catch (e) { /* no query: ordinary title */ }
    return { shot: shot, seed: seed };
  }

  // A mid-run scene at about 119 metres: farmer chasing and shouting, a row
  // of corn, an oven and a knife ahead, two hearts, combo of two, floating
  // score labels and dust.
  function playFrame(seed) {
    var cfg = KK.config;
    var run = KK.session.create(seed);
    run.runner.x = 119 * cfg.pxPerMetre;
    run.runner.y = 0;
    run.runner.grounded = true;
    run.runner.gap = 180;
    run.runner.gapShown = 180;
    run.hearts = 2;
    run.combo = 2;
    run.streak = 20;
    run.bestStreak = 20;
    run.corn = 20;
    run.bonus = 240;
    run.score = 119 + 240;
    run.elapsed = 14;
    run.shout = TAUNTS[2];
    run.shoutT = 1.5;
    run.status = 'running';
    var ahead = run.runner.x;
    run.track.obstacles.push(
      { kind: 'oven', x: ahead + 520, w: 62, hit: false },
      { kind: 'knife', x: ahead + 830, w: 48, hit: false }
    );
    for (var i = 0; i < 5; i++) {
      run.track.corns.push({ x: ahead + 250 + i * 36, y: 42, taken: false, phase: i * 0.7 });
    }
    run.fx.text(540, 380, '+20', '#ffd94a', 22);
    run.fx.text(660, 340, '+10', '#ffffff', 18);
    run.fx.dust(cfg.turkeyX, cfg.groundY - 4);
    run.fx.dust(cfg.turkeyX - 60, cfg.groundY - 2);
    return {
      screen: 'playing', run: run, best: 1250, record: false,
      clock: 12.0, scroll: run.runner.x - cfg.turkeyX, muted: false, hover: null
    };
  }

  // A caught scene at about 187 metres: hearts gone, farmer at the catch
  // gap, feathers bursting around the turkey.
  function endFrame(seed) {
    var cfg = KK.config;
    var run = KK.session.create(seed);
    run.runner.x = 187 * cfg.pxPerMetre;
    run.runner.y = 0;
    run.runner.grounded = true;
    run.runner.gap = cfg.farmerCatchGap;
    run.runner.gapShown = cfg.farmerCatchGap;
    run.hearts = 0;
    run.combo = 1;
    run.streak = 0;
    run.score = 187 + 310;
    run.bonus = 310;
    run.elapsed = 22;
    run.status = 'caught';
    run.endReason = 'Petani menangkap kalkun!';
    run.shout = '';
    run.shoutT = 0;
    run.fx.feathers(cfg.turkeyX, cfg.groundY - 60);
    run.fx.feathers(cfg.turkeyX + 20, cfg.groundY - 80);
    run.fx.text(cfg.turkeyX, cfg.groundY - 150, 'TERTANGKAP!', '#ff5a4e', 28);
    return {
      screen: 'caught', run: run, best: 1250, record: false,
      clock: 18.0, scroll: run.runner.x - cfg.turkeyX, muted: false, hover: null
    };
  }

  function build(parsed) {
    if (!parsed || !parsed.shot) return null;
    var seed = parsed.seed || 1;
    if (parsed.shot === 'start') {
      // Title at a fixed moment, fixed scroll and fixed example best score,
      // without reading storage so it is always identical.
      return {
        screen: 'title', run: null, best: 1250, record: false,
        clock: 2.5, scroll: 480, muted: false, hover: null
      };
    }
    if (parsed.shot === 'play') return playFrame(seed);
    if (parsed.shot === 'end') return endFrame(seed);
    return null;
  }

  KK.shots = { read: read, build: build };
})();
