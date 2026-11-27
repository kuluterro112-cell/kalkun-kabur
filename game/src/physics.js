// Model lari: lompat + lompat ganda, selip, sprint, kecepatan, jarak, tabrakan, dan jarak petani.
window.KK = window.KK || {};

KK.physics = (() => {
  const { CONFIG } = KK;
  const { jump, sprint, crash: hurt, mud, farmer, speed, turkey, hazards } = CONFIG;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function createRunner() {
    return {
      x: 0, y: 0, vy: 0, grounded: true, jumps: 0, ducking: false, duckHeld: false,
      speed: speed.start, boost: 0, stride: 0, flap: 0,
      jumpBuffer: 0, sprintTime: 0, sprintCooldown: 0, slowTime: 0, invulnerable: 0,
      inMud: false, gap: farmer.startGap, shownGap: farmer.startGap,
    };
  }

  const meters = (runner) => runner.x / CONFIG.pxPerMeter;

  function countDown(runner, dt) {
    for (const key of ['sprintTime', 'sprintCooldown', 'slowTime', 'invulnerable', 'jumpBuffer', 'flap']) {
      runner[key] = Math.max(0, runner[key] - dt);
    }
  }

  function tryJump(runner, events) {
    if (runner.jumpBuffer <= 0) return;
    if (runner.grounded) {
      runner.vy = jump.first; runner.jumps = 1;
      events.push('jump');
    } else if (runner.jumps < 2) {
      runner.vy = jump.second; runner.jumps = 2;
      events.push('doublejump');
    } else {
      return; // simpan tekanan sebentar, dipakai begitu mendarat
    }
    runner.grounded = false; runner.ducking = false;
    runner.jumpBuffer = 0; runner.flap = 0.45;
  }

  function moveVertical(runner, input, dt, events) {
    // Menekan "merunduk" di udara membuat kalkun menukik turun.
    if (input.duck && !runner.duckHeld && !runner.grounded) runner.vy = Math.min(runner.vy, -jump.fastFall * 0.5);
    runner.duckHeld = input.duck;
    if (!runner.grounded) {
      runner.vy -= jump.gravity * (input.duck ? 1.9 : 1) * dt; runner.y += runner.vy * dt;
      if (runner.y <= 0) {
        runner.y = 0; runner.vy = 0;
        runner.grounded = true; runner.jumps = 0;
        events.push('land');
      }
    }
    runner.ducking = runner.grounded && input.duck;
  }

  function moveForward(runner, dt, events) {
    const progress = clamp(meters(runner) / CONFIG.goalMeters, 0, 1);
    let target = speed.start + (speed.end - speed.start) * progress + runner.boost;
    if (runner.sprintTime > 0) target *= sprint.factor;
    if (runner.slowTime > 0) target *= hurt.slowFactor;
    if (runner.inMud && runner.grounded) target *= mud.slowFactor;
    runner.speed += (target - runner.speed) * Math.min(1, dt * 9); runner.x += runner.speed * dt;
    runner.boost = Math.max(0, runner.boost - speed.boostDecay * dt);
    const before = Math.floor(runner.stride);
    runner.stride += (runner.speed * dt) / 105;
    if (runner.grounded && Math.floor(runner.stride) !== before) events.push('step');
  }

  // input: { jump, sprint } sekali tekan; { duck } ditahan.
  function step(runner, input, dt) {
    const events = [];
    countDown(runner, dt);
    if (input.sprint && runner.sprintCooldown <= 0) {
      runner.sprintTime = sprint.duration; runner.sprintCooldown = sprint.cooldown;
      events.push('sprint');
    }
    if (input.jump) runner.jumpBuffer = jump.buffer;
    tryJump(runner, events); moveVertical(runner, input, dt, events);
    tryJump(runner, events); moveForward(runner, dt, events);
    return events;
  }

  function turkeyBox(runner, grow = 0) {
    const w = runner.ducking ? turkey.duckW : turkey.w;
    const h = runner.ducking ? turkey.duckH : turkey.h;
    return { left: runner.x - w / 2 - grow, right: runner.x + w / 2 + grow, low: runner.y - grow, high: runner.y + h + grow };
  }

  const bobOffset = (obstacle, time) => (hazards[obstacle.type].bob || 0) * Math.sin(time * 5 + obstacle.phase);

  function hazardBox(obstacle, time) {
    const spec = hazards[obstacle.type];
    const bob = bobOffset(obstacle, time);
    return { left: obstacle.x - spec.w / 2, right: obstacle.x + spec.w / 2, low: spec.low + bob, high: spec.high + bob };
  }

  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.low < b.high && a.high > b.low;

  function crash(runner) {
    runner.slowTime = hurt.slowTime; runner.invulnerable = hurt.invulnerable;
    runner.sprintTime = 0; runner.boost = 0;
    runner.gap -= farmer.crashLoss;
  }

  function updateFarmer(runner, dt) {
    let change = farmer.recover;
    if (runner.sprintTime > 0) change += farmer.sprintGain / sprint.duration;
    if (runner.slowTime > 0) change = -20;
    if (runner.inMud && runner.grounded) change = -mud.gapLoss;
    runner.gap = clamp(runner.gap + change * dt, 0, farmer.maxGap);
    runner.shownGap += (runner.gap - runner.shownGap) * Math.min(1, dt * 6);
  }

  const farmerTouches = (runner) => runner.gap <= farmer.catchGap;

  return { createRunner, meters, step, turkeyBox, hazardBox, bobOffset, overlaps, crash, updateFarmer, farmerTouches };
})();
