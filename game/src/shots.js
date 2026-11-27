// Mode screenshot deterministik: ?shot=start|play|end&seed=N menyusun satu bingkai beku.
window.KK = window.KK || {};

KK.shots = (() => {
  const { view: stage, pxPerMeter, farmer, colors } = KK.CONFIG;
  const BEST = 2480; // skor terbaik contoh, tidak membaca penyimpanan agar hasil selalu sama

  function read(search) {
    const params = new URLSearchParams(search);
    const shot = params.get('shot');
    const seed = Math.floor(Number(params.get('seed'))) || 1;
    return { shot: ['start', 'play', 'end'].includes(shot) ? shot : null, seed: params.has('seed') ? seed : null };
  }

  function runningSession(seed, meters) {
    const session = KK.session.create(seed);
    session.runner.x = meters * pxPerMeter; session.world.obstacles = [];
    session.world.corns = [];
    return session;
  }

  // Tengah permainan: petani mengejar, jagung berjejer, oven dan pisau menghadang.
  function playScene(seed) {
    const session = runningSession(seed, 119.1);
    const jitter = KK.random.create(seed + 9);
    const { runner, effects, world } = session;
    const at = (x) => runner.x - stage.turkeyX + x;
    Object.assign(runner, { stride: 40.32, gap: 268, shownGap: 268, speed: 372, sprintCooldown: 0 });
    Object.assign(session, { time: 3.42, hearts: 2, corn: 34, streak: 14, bestStreak: 14, multiplier: 2, bonus: 520 });
    session.score = 119 + session.bonus; session.shout = { text: 'KE SINI KAU!', time: 1 };
    const ovenX = 826 + jitter.range(-12, 12);
    world.obstacles.push({ type: 'oven', x: at(ovenX), phase: 0.6, hit: false });
    world.obstacles.push({ type: 'knife', x: at(ovenX + 292), phase: 2.2, hit: false });
    const corns = [[562, 56], [622, 70], [ovenX - 142, 128], [ovenX - 78, 190], [ovenX, 218], [ovenX + 78, 190], [ovenX + 150, 124], [1262, 34]];
    corns.forEach(([x, y], i) => world.corns.push({ x: at(x), y, taken: false, phase: i * 0.7 }));
    for (let i = 0; i < 5; i++) {
      effects.dust(stage.turkeyX - 34, stage.groundY, 3); effects.dust(stage.turkeyX - runner.gap - 40, stage.groundY, 2);
      effects.update(0.06, runner.speed);
    }
    effects.sparkle(stage.turkeyX + 52, stage.groundY - 58); effects.update(0.08, 0);
    effects.text(stage.turkeyX + 122, stage.groundY - 184, '+20', colors.gold, 36);
    effects.text(stage.turkeyX + 168, stage.groundY - 304, 'KOMBO x2!', colors.ok, 54);
    for (const t of effects.texts) t.age = 0.22;
    return session;
  }

  function endScene(seed) {
    const session = runningSession(seed, 187.5);
    Object.assign(session.runner, { gap: farmer.catchGap, shownGap: farmer.catchGap });
    Object.assign(session, {
      status: 'caught', time: 5.2, hearts: 0, corn: 52, streak: 0, bestStreak: 23, bonus: 910,
      reason: 'Hatimu habis, petani menyergapmu!',
    });
    session.score = 187 + session.bonus; session.effects.feathers(stage.turkeyX - 50, stage.groundY - 235, 7);
    session.effects.feathers(stage.turkeyX + 110, stage.groundY - 180, 5); session.effects.update(0.3, 0);
    return session;
  }

  function build({ shot, seed }) {
    const base = { best: BEST, record: false, muted: false, hover: null };
    if (shot === 'start') return { ...base, state: 'title', session: null, time: 1.37, scroll: 188 };
    const session = shot === 'play' ? playScene(seed || 1) : endScene(seed || 1);
    const state = shot === 'play' ? 'playing' : 'caught';
    return { ...base, state, session, time: session.time, scroll: session.runner.x };
  }

  return { read, build };
})();
