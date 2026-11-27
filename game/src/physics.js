// Kalkun Kabur — movement model.
// The runner state and the fixed-step movement rules: jumping (with a
// double jump and a dive), sprinting, crashing, mud, and the farmer gap.
// A box here carries x, y, w, h, where y is the height of its bottom edge
// above the ground — so a standing turkey's box sits at y = its height.
(function () {
  var KK = (window.KK = window.KK || {});

  function cfg() { return KK.config; }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // A fresh runner at the start line: on the ground, full farmer gap.
  function createRunner() {
    var c = cfg();
    return {
      x: 0,
      y: 0,
      vy: 0,
      grounded: true,
      jumps: 0,
      ducking: false,
      duckHeld: false,
      speed: c.baseSpeed,
      boost: 0,
      stride: 0,
      flap: 0,
      jumpBuf: 0,
      sprintT: 0,
      sprintCd: 0,
      slowT: 0,
      invulnT: 0,
      inMud: false,
      gap: c.farmerStartGap,
      gapShown: c.farmerStartGap
    };
  }

  // Horizontal track position in pixels, converted to metres run.
  function meters(x) {
    return x / cfg().pxPerMetre;
  }

  // The turkey's collision box, optionally grown (corn pickup reaches
  // slightly beyond the body). Standing is tall and narrow; ducking is
  // low and wide. The box is centred on the runner's track position.
  function turkeyBox(runner, grow) {
    var c = cfg();
    var g = grow || 0;
    var w = runner.ducking ? c.duckW : c.standW;
    var h = runner.ducking ? c.duckH : c.standH;
    return { x: runner.x - w / 2 - g, y: runner.y - g, w: w + g * 2, h: h + g * 2 };
  }

  // The bob of a bobbing hazard (a few pixels, swaying with time and
  // position so neighbouring knives do not move in lockstep).
  function bobOffset(hazard, time) {
    var spec = cfg().hazards[hazard.kind];
    if (!spec || !spec.bob) return 0;
    return Math.sin(time * 3 + hazard.x * 0.013) * 5;
  }

  // A hazard's collision box at the current time, including its bob.
  // The band sits above the ground: bottom edge at low (+ bob), top at high.
  function hazardBox(hazard, time) {
    var spec = cfg().hazards[hazard.kind];
    if (!spec) return { x: hazard.x, y: 0, w: hazard.w || 0, h: 0 };
    var bob = bobOffset(hazard, time);
    return {
      x: hazard.x,
      y: spec.low + bob,
      w: hazard.w,
      h: Math.max(0, spec.high - spec.low)
    };
  }

  // Whether two boxes intersect (touching edges does not count).
  function overlaps(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w &&
           a.y < b.y + b.h && b.y < a.y + a.h;
  }

  // The crash penalty: slow down, a spell of invulnerability, lose any
  // sprint and corn boost, and let the farmer close in by the crash cost.
  function crash(runner) {
    var c = cfg();
    runner.slowT = c.crashSlowTime;
    runner.invulnT = c.invulnTime;
    runner.sprintT = 0;
    runner.boost = 0;
    runner.gap = Math.max(c.farmerCatchGap, runner.gap - c.crashGapCost);
  }

  // Move the farmer gap one step: it recovers slowly on its own, grows
  // faster while sprinting, and shrinks while slowed or stuck in mud.
  // Clamped between the catch distance and the furthest it may fall back.
  function updateFarmer(runner, dt) {
    var c = cfg();
    var gain = 18;
    if (runner.sprintT > 0) gain = 95;
    if (runner.slowT > 0) gain = -45;
    if (runner.inMud) gain -= 28;
    runner.gap = clamp(runner.gap + gain * dt, c.farmerCatchGap, c.farmerMaxGap);
    // The displayed gap eases toward the real one so the HUD bar is smooth.
    runner.gapShown += (runner.gap - runner.gapShown) * Math.min(1, dt * 8);
  }

  // True when the farmer is close enough to grab the turkey.
  function farmerTouches(runner) {
    return runner.gap <= cfg().farmerCatchGap;
  }

  // One fixed step from an input snapshot { jump, sprint, duck }.
  // Returns the list of events that happened: "jump", "double", "land",
  // "step" (one full stride), "sprint", "dive".
  function step(runner, input, dt) {
    var c = cfg();
    if (dt === undefined || dt === null) dt = c.fixedStep;
    var events = [];
    var wasAirborne = !runner.grounded;

    // Count every timer down.
    if (runner.jumpBuf > 0) runner.jumpBuf -= dt;
    if (runner.sprintT > 0) runner.sprintT -= dt;
    if (runner.sprintCd > 0) runner.sprintCd -= dt;
    if (runner.slowT > 0) runner.slowT -= dt;
    if (runner.invulnT > 0) runner.invulnT -= dt;
    if (runner.flap > 0) runner.flap -= dt;

    runner.duckHeld = !!input.duck;
    runner.ducking = runner.duckHeld && runner.grounded;

    // Sprint: a fresh press with a ready cooldown starts one second of it.
    if (input.sprint && runner.sprintCd <= 0 && runner.sprintT <= 0) {
      runner.sprintT = c.sprintTime;
      runner.sprintCd = c.sprintCd;
      events.push("sprint");
    }

    // Jump: a press fills the buffer so a slightly early press still
    // fires on landing. From the ground it is the strong first jump; in
    // the air, with a jump left, it is the weaker double jump.
    if (input.jump) runner.jumpBuf = c.jumpBuf;
    if (runner.jumpBuf > 0) {
      if (runner.grounded) {
        runner.vy = c.jumpV1;
        runner.grounded = false;
        runner.jumps = 1;
        runner.jumpBuf = 0;
        runner.flap = 0.5;
        events.push("jump");
      } else if (runner.jumps < 2) {
        runner.vy = c.jumpV2;
        runner.jumps = 2;
        runner.jumpBuf = 0;
        runner.flap = 0.6;
        events.push("double");
      }
    }

    // Dive: pressing duck in the air slams the turkey down fast.
    if (runner.duckHeld && !runner.grounded && runner.vy > -c.diveV) {
      runner.vy = -c.diveV;
      events.push("dive");
    }

    // Gravity pulls down harder while duck is held in the air.
    var pull = c.gravity * (runner.duckHeld && !runner.grounded ? 1.6 : 1);
    runner.vy -= pull * dt;
    runner.y += runner.vy * dt;

    // Landing resets the jumps and reports the touchdown.
    if (runner.y <= 0) {
      runner.y = 0;
      runner.vy = 0;
      if (wasAirborne) events.push("land");
      runner.grounded = true;
      runner.jumps = 0;
    }

    // Forward speed eases toward a target that grows with distance, adds
    // the decaying corn boost, multiplies while sprinting, and is cut
    // while slowed by a crash or stuck in mud.
    var progress = clamp(meters(runner.x) / c.goalMetres, 0, 1);
    var target = c.baseSpeed + (c.topSpeed - c.baseSpeed) * progress;
    // Deeper difficulty zones add a small speed bonus on top.
    if (KK.difficulty) target += KK.difficulty.zoneFor(meters(runner.x)).speedBonus;
    if (runner.boost > 0) runner.boost = Math.max(0, runner.boost - 40 * dt);
    target += runner.boost;
    if (runner.sprintT > 0) target *= c.sprintMul;
    if (runner.slowT > 0) target *= c.crashSlowMul;
    if (runner.inMud) target *= c.mudSlowMul;
    runner.speed += (target - runner.speed) * Math.min(1, dt * 6);
    runner.x += runner.speed * dt;

    // The stride phase advances with speed; each whole cycle is a step.
    runner.stride += dt * runner.speed / 26;
    if (runner.stride >= Math.PI * 2) {
      runner.stride -= Math.PI * 2;
      events.push("step");
    }

    return events;
  }

  KK.physics = {
    createRunner: createRunner,
    meters: meters,
    step: step,
    turkeyBox: turkeyBox,
    hazardBox: hazardBox,
    bobOffset: bobOffset,
    overlaps: overlaps,
    crash: crash,
    updateFarmer: updateFarmer,
    farmerTouches: farmerTouches
  };
})();
