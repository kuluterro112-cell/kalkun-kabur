// Aturan satu larian: hati, jagung, kombo, skor, teriakan petani, tertangkap atau lolos.
window.KK = window.KK || {};

KK.session = (() => {
  const { CONFIG, physics, world: terrain } = KK;
  const { view, colors, score: points, speed, farmer, goalMeters } = CONFIG;
  const SHOUTS = ['BERHENTI!', 'KALKUNKU!', 'JANGAN KABUR!', 'KE SINI KAU!'];

  function create(seed) {
    const world = terrain.create(KK.random.create(seed));
    terrain.extend(world, 1700);
    return {
      seed, world, status: 'running', time: 0, reason: '',
      runner: physics.createRunner(),
      effects: KK.effects.create(KK.random.create(seed + 101)),
      rng: KK.random.create(seed + 202),
      hearts: CONFIG.hearts, bonus: 0, score: 0, corn: 0, streak: 0, bestStreak: 0, multiplier: 1,
      shout: null, nextShout: 3.5, hurtTime: 0,
    };
  }

  const screenX = (session, worldX) => worldX - session.runner.x + view.turkeyX;
  const screenY = (height) => view.groundY - height;

  function shout(session, events) {
    session.shout = { text: session.rng.pick(SHOUTS), time: 1.5 }; session.nextShout = session.rng.range(4, 7.5);
    events.push('shout');
  }

  function hurt(session, hazard, events) {
    const { runner, effects } = session;
    hazard.hit = true; physics.crash(runner);
    session.hearts -= 1; session.streak = 0;
    session.multiplier = 1; session.hurtTime = 0.5;
    effects.shake = CONFIG.crash.shake; effects.feathers(view.turkeyX, screenY(runner.y + 55), 22);
    effects.text(view.turkeyX + 60, screenY(runner.y + 170), `ADUH! ${CONFIG.hazards[hazard.type].label}`, colors.danger, 40);
    events.push('crash'); shout(session, events);
  }

  function checkHazards(session, events) {
    const { runner } = session;
    const box = physics.turkeyBox(runner);
    runner.inMud = false;
    for (const hazard of session.world.obstacles) {
      if (!physics.overlaps(box, physics.hazardBox(hazard, session.time))) continue;
      if (hazard.type === 'mud') {
        runner.inMud = true;
        if (!hazard.hit) {
          session.effects.text(view.turkeyX + 50, screenY(150), 'LENGKET!', colors.cream, 36); events.push('mud');
        }
        hazard.hit = true;
      } else if (!hazard.hit && runner.invulnerable <= 0) {
        hurt(session, hazard, events);
      }
    }
  }

  function collectCorn(session, events) {
    const { runner, effects } = session;
    const box = physics.turkeyBox(runner, CONFIG.turkey.pickupReach);
    for (const corn of session.world.corns) {
      if (corn.taken || corn.x < box.left || corn.x > box.right || corn.y < box.low || corn.y > box.high) continue;
      corn.taken = true; session.corn += 1;
      session.streak += 1; session.bestStreak = Math.max(session.bestStreak, session.streak);
      const multiplier = Math.min(points.comboMax, 1 + Math.floor(session.streak / points.comboStep));
      if (multiplier > session.multiplier) {
        effects.text(view.turkeyX + 170, screenY(runner.y + 230), `KOMBO x${multiplier}!`, colors.ok, 54);
        events.push('combo');
      }
      session.multiplier = multiplier; session.bonus += points.corn * multiplier;
      runner.boost = Math.min(speed.boostMax, runner.boost + speed.boostPerCorn);
      runner.gap = Math.min(farmer.maxGap, runner.gap + farmer.cornGain);
      effects.sparkle(screenX(session, corn.x), screenY(corn.y));
      effects.text(screenX(session, corn.x) + 12, screenY(corn.y) - 30, `+${points.corn * multiplier}`, colors.gold, 32);
      events.push('pickup');
    }
  }

  function farmerVoice(session, events, dt) {
    if (session.shout) { session.shout.time -= dt; if (session.shout.time <= 0) session.shout = null; }
    session.nextShout -= dt;
    if (session.nextShout <= 0) shout(session, events);
  }

  function raiseDust(session, events) {
    const { runner, effects } = session;
    if (events.includes('step')) {
      effects.dust(view.turkeyX - 26, view.groundY, 3); effects.dust(view.turkeyX - runner.shownGap - 30, view.groundY, 2);
    }
    if (events.includes('land') || events.includes('jump')) effects.dust(view.turkeyX, view.groundY, 10);
    if (events.includes('doublejump')) effects.feathers(view.turkeyX - 10, screenY(runner.y + 30), 7);
    if (events.includes('sprint')) effects.dust(view.turkeyX - 40, view.groundY, 18);
    if (runner.ducking || runner.sprintTime > 0) effects.dust(view.turkeyX - 55, screenY(runner.y), 1);
  }

  function finish(session, status, reason, events) {
    session.status = status; session.reason = reason;
    session.shout = null; events.push(status === 'escaped' ? 'win' : 'lose');
  }

  function checkEnd(session, events) {
    const { runner } = session;
    if (session.hearts <= 0 || physics.farmerTouches(runner)) {
      runner.shownGap = farmer.catchGap;
      finish(session, 'caught', session.hearts <= 0 ? 'Hatimu habis, petani menyergapmu!' : 'Petani berhasil menyentuhmu!', events);
    } else if (physics.meters(runner) >= goalMeters) {
      session.bonus += points.escapeBonus + session.hearts * points.heartBonus;
      session.score = goalMeters * points.perMeter + session.bonus; session.effects.confetti(170);
      finish(session, 'escaped', 'Kamu bebas! Thanksgiving tanpa kalkun.', events);
    }
  }

  function update(session, input, dt) {
    if (session.status !== 'running') return [];
    const { runner } = session;
    session.time += dt; session.hurtTime = Math.max(0, session.hurtTime - dt);
    const events = physics.step(runner, input, dt);
    terrain.extend(session.world, runner.x + 1700); checkHazards(session, events);
    collectCorn(session, events); physics.updateFarmer(runner, dt);
    farmerVoice(session, events, dt); raiseDust(session, events);
    session.score = Math.floor(physics.meters(runner)) * points.perMeter + session.bonus; checkEnd(session, events);
    session.effects.update(dt, runner.speed); terrain.prune(session.world, runner.x - 800);
    return events;
  }

  // Setelah larian selesai, efek tetap bergerak di belakang layar akhir.
  function settle(session, dt) {
    session.time += dt; session.hurtTime = Math.max(0, session.hurtTime - dt);
    session.effects.update(dt, 0);
  }

  return { create, update, settle, screenX };
})();
