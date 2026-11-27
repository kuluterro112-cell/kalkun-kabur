// Kalkun Kabur — one run's rules.
// Owns everything about a single run: the track, the runner, the effects,
// the ambience, the hearts, the score and the combo. One fixed step moves
// the runner, grows the track, checks hazards, collects corn, moves the
// farmer, handles his shouts, raises dust, recomputes the score and checks
// for the end. After the run ends, settle() keeps only time and effects
// moving behind the end screen.
(function () {
  var KK = (window.KK = window.KK || {});

  function cfg() { return KK.config; }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // Four short Indonesian taunts the farmer shouts while chasing.
  var SHOUTS = [
    "Berhenti, kalkunku!",
    "Kalkunku, kembali!",
    "Jangan lari!",
    "Sini, kalkun!"
  ];

  // Names shown in the floating label when a hazard is hit.
  var HAZARD_NAMES = {
    fence: "Pagar!",
    trap: "Jebakan!",
    oven: "Oven panas!",
    hay: "Jerami!",
    knife: "Pisau!",
    knifeHigh: "Pisau!",
    mud: "Lumpur!"
  };

  // Forest amount 0..1 for the ambience: farm below 210 m, full forest
  // from 330 m, blending in between.
  function forestAmount(metres) {
    return clamp((metres - cfg().forestStart) / (cfg().forestEnd - cfg().forestStart), 0, 1);
  }

  // Create one run from a seed: a fresh track, runner and effects, plus
  // two more random sources — one for effects, one for run events — and
  // an ambience layer of its own.
  function create(seed) {
    var c = cfg();
    var trackRng = KK.random.create(seed);
    var fxRng = KK.random.create(seed + 1009);
    var runRng = KK.random.create(seed + 2003);
    var ambience = null;
    if (KK.ambience) ambience = KK.ambience.create(KK.random.create(seed + 3001));
    return {
      seed: seed,
      track: KK.world.create(trackRng),
      status: "running",
      elapsed: 0,
      endReason: "",
      runner: KK.physics.createRunner(),
      fx: KK.effects.create(fxRng),
      ambience: ambience,
      rng: runRng,
      hearts: c.hearts,
      bonus: 0,
      score: 0,
      corn: 0,
      streak: 0,
      bestStreak: 0,
      combo: 1,
      shout: "",
      shoutT: 2.5 + runRng.next() * 1.5,
      hurtT: 0
    };
  }

  // Convert a track position to a screen position from the runner's
  // position and the turkey's fixed screen spot.
  function screenX(run, trackX) {
    return cfg().turkeyX + (trackX - run.runner.x);
  }

  // After the run ends, keep time and effects moving behind the end screen.
  function settle(run, dt) {
    run.elapsed += dt;
    run.fx.update(dt);
    if (run.ambience) {
      run.ambience.update(dt, forestAmount(KK.physics.meters(run.runner.x)), run.runner.speed);
    }
  }

  // One fixed step of a run. Returns every event that happened, including
  // the movement events passed through from the physics step.
  function update(run, input, dt) {
    var c = cfg();
    var phys = KK.physics;
    var runner = run.runner;
    var events = [];
    if (run.status !== "running") return events;

    var prevMetres = phys.meters(runner.x);
    var groundY = c.groundY;

    // Mud check first: the runner is in mud when its box overlaps a mud
    // patch, and mud slows it for the step that follows.
    runner.inMud = false;
    var near = nearby(run, runner.x);
    var i, ob;
    for (i = 0; i < near.length; i++) {
      ob = near[i];
      if (ob.kind === "mud" && phys.overlaps(phys.turkeyBox(runner, 0), phys.hazardBox(ob, run.elapsed))) {
        runner.inMud = true;
        if (!ob.hit) {
          ob.hit = true;
          events.push("mud");
          run.fx.text(screenX(run, ob.x + ob.w / 2), groundY - 130, "Lumpur!", "#c98a4b", 20);
        }
      }
    }

    // Advance the runner and pass its movement events straight through.
    var moved = phys.step(runner, input, dt);
    for (i = 0; i < moved.length; i++) events.push(moved[i]);
    run.elapsed += dt;
    if (run.hurtT > 0) run.hurtT -= dt;

    // Grow the track ahead of the turkey.
    KK.world.extend(run.track, runner.x + 1600);

    // Hazard checks: the turkey box against every nearby hazard box.
    // Recompute the nearby list after the step, since the turkey moved.
    near = nearby(run, runner.x);
    var tbox = phys.turkeyBox(runner, 0);
    for (i = 0; i < near.length; i++) {
      ob = near[i];
      if (ob.kind === "mud" || ob.hit) continue;
      if (runner.invulnT > 0) continue;
      if (!phys.overlaps(tbox, phys.hazardBox(ob, run.elapsed))) continue;
      ob.hit = true;
      phys.crash(runner);
      run.hearts -= 1;
      run.streak = 0;
      run.combo = 1;
      run.hurtT = 0.5;
      run.fx.shake = 14;
      run.fx.feathers(cfg().turkeyX, groundY - 70);
      run.fx.text(cfg().turkeyX, groundY - 150, HAZARD_NAMES[ob.kind] || "Aduh!", "#ff6b5e", 26);
      run.shout = run.rng.pick(SHOUTS);
      run.shoutT = 2.5 + run.rng.next() * 2;
      events.push("crash");
    }

    // Corn pickup: kernels inside the slightly grown turkey box are taken.
    var pbox = phys.turkeyBox(runner, c.pickupGrow);
    var corns = run.track.corns;
    for (i = 0; i < corns.length; i++) {
      var k = corns[i];
      if (k.taken) continue;
      if (Math.abs(k.x - runner.x) > 120) continue;
      // Corn height is above the ground; the box test uses the same frame.
      var kbox = { x: k.x - 10, y: k.y - 10, w: 20, h: 20 };
      if (!phys.overlaps(pbox, kbox)) continue;
      k.taken = true;
      run.corn += 1;
      run.streak += 1;
      if (run.streak > run.bestStreak) run.bestStreak = run.streak;
      if (run.streak % c.comboStep === 0 && run.combo < c.comboMax) {
        run.combo += 1;
        events.push("combo");
        run.fx.text(cfg().turkeyX, groundY - 180, "Combo x" + run.combo, "#ffd94d", 26);
      }
      var value = c.cornScore * run.combo;
      run.bonus += value;
      runner.boost = Math.min(c.cornBoostCap, runner.boost + c.cornBoost);
      runner.gap = Math.min(c.farmerMaxGap, runner.gap + 6);
      run.fx.sparkle(screenX(run, k.x), groundY - k.y);
      run.fx.text(screenX(run, k.x), groundY - k.y - 24, "+" + value, "#ffd94d", 18);
      events.push("pickup");
    }

    // The farmer gap moves each step, then the catch is checked.
    phys.updateFarmer(runner, dt);

    // The farmer shouts a taunt every few seconds at random.
    run.shoutT -= dt;
    if (run.shoutT <= 0) {
      run.shout = run.rng.pick(SHOUTS);
      run.shoutT = 2.5 + run.rng.next() * 2.5;
      events.push("shout");
    }

    // Dust rises on steps, landings, jumps, double jumps (with feathers),
    // sprints, and while ducking at speed.
    var feetY = groundY - 6;
    if (moved.indexOf("step") !== -1) run.fx.dust(cfg().turkeyX - 10, feetY);
    if (moved.indexOf("land") !== -1) run.fx.dust(cfg().turkeyX, feetY);
    if (moved.indexOf("jump") !== -1) run.fx.dust(cfg().turkeyX - 10, feetY);
    if (moved.indexOf("double") !== -1) {
      run.fx.dust(cfg().turkeyX - 10, feetY);
      run.fx.feathers(cfg().turkeyX, groundY - 60);
    }
    if (moved.indexOf("sprint") !== -1) run.fx.dust(cfg().turkeyX - 20, feetY);
    if (runner.ducking && runner.grounded && runner.speed > 200) {
      if (run.rng.next() < 0.25) run.fx.dust(cfg().turkeyX - 16, feetY);
    }

    // Score is whole metres run plus bonus.
    var metres = phys.meters(runner.x);
    run.score = Math.floor(metres) * c.metreScore + run.bonus;

    // A whole hundred metres crossed: show the milestone as floating text.
    if (KK.difficulty && Math.floor(metres / 100) > Math.floor(prevMetres / 100)) {
      var label = KK.difficulty.milestone(metres);
      if (label) run.fx.text(cfg().turkeyX, groundY - 210, label, "#7be495", 30);
    }

    // The end: hearts gone, or the farmer grabbing the turkey, ends caught.
    if (run.hearts <= 0 || phys.farmerTouches(runner)) {
      runner.gap = c.farmerCatchGap;
      run.status = "caught";
      run.endReason = run.hearts <= 0 ? "Hati habis!" : "Petani menangkapmu!";
      run.fx.feathers(cfg().turkeyX, groundY - 70);
      events.push("lose");
    } else if (runner.x >= KK.world.finishX()) {
      // Reaching 500 metres: escape bonus plus a bonus per heart left.
      run.bonus += c.escapeBonus + c.heartBonus * run.hearts;
      run.score = Math.floor(metres) * c.metreScore + run.bonus;
      run.status = "escaped";
      run.endReason = "Kamu bebas!";
      run.fx.confetti(cfg().turkeyX + 300, 0);
      run.fx.text(cfg().turkeyX, groundY - 210, "BEBAS!", "#7be495", 40);
      events.push("win");
    }

    // Age the effects and the ambience, then prune the track behind.
    run.fx.update(dt);
    if (run.ambience) {
      run.ambience.update(dt, forestAmount(metres), runner.speed);
    }
    KK.world.prune(run.track, runner.x - 420);

    return events;
  }

  // Obstacles near a track position (a few hundred pixels either way).
  function nearby(run, x) {
    var out = [];
    var obs = run.track.obstacles;
    for (var i = 0; i < obs.length; i++) {
      if (obs[i].x > x - 260 && obs[i].x < x + 260) out.push(obs[i]);
    }
    return out;
  }

  KK.session = {
    create: create,
    update: update,
    settle: settle,
    screenX: screenX
  };
})();
