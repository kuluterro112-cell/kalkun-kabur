// Medan prosedural: menaruh rintangan dan biji jagung di depan kalkun, makin sulit seiring jarak.
window.KK = window.KK || {};

KK.world = (() => {
  const { CONFIG } = KK;
  const { spawn, patterns, pxPerMeter, goalMeters } = CONFIG;
  const finishX = goalMeters * pxPerMeter;
  const lastHazardX = finishX - 520;

  const opening = {
    line: { items: [], corn: 'line' },
    fence: { items: [['fence', 0]], corn: 'arc' },
    knife: { items: [['knife', 0]], corn: 'low' },
    oven: { items: [['oven', 0]], corn: 'arc' },
  };

  // Bentuk deretan jagung relatif terhadap titik pola: [geser x, tinggi].
  const cornShapes = {
    arc: [[-150, 108], [-76, 168], [0, 192], [76, 168], [150, 108]],
    low: [[-120, 30], [-60, 30], [0, 30], [60, 30], [120, 30]],
    line: [[-130, 46], [-78, 46], [-26, 46], [26, 46], [78, 46], [130, 46]],
  };

  function create(rng) { return { rng, obstacles: [], corns: [], nextX: spawn.firstX, count: 0, last: null }; }

  function addCorn(world, x, shape) {
    for (const [dx, height] of cornShapes[shape]) {
      if (x + dx < finishX - 80) world.corns.push({ x: x + dx, y: height, taken: false, phase: (x + dx) / 90 });
    }
  }

  function choosePattern(world, meters) {
    if (world.count < spawn.opening.length) return opening[spawn.opening[world.count]];
    const open = patterns.filter((pattern) => pattern.from <= meters && pattern !== world.last);
    // Separuh waktu pilih dari pola terbaru supaya tantangannya terus naik.
    const pool = world.rng.next() < 0.5 ? open.slice(-4) : open;
    return world.rng.pick(pool);
  }

  function spawnNext(world) {
    const base = world.nextX;
    const progress = Math.min(1, base / finishX);
    const pattern = choosePattern(world, base / pxPerMeter);
    let length = 0;
    for (const [type, offset] of pattern.items) {
      if (base + offset > lastHazardX) continue;
      world.obstacles.push({ type, x: base + offset, phase: world.rng.range(0, 6.28), hit: false });
      length = Math.max(length, offset);
    }
    addCorn(world, base, pattern.corn);
    const gap = spawn.gapStart + (spawn.gapEnd - spawn.gapStart) * progress + world.rng.range(0, spawn.gapRandom);
    // Celah lebar diisi jagung tambahan di tengahnya.
    if (gap > 650) addCorn(world, base + length + gap / 2, 'low');
    world.nextX = base + length + gap; world.last = pattern;
    world.count += 1;
  }

  function extend(world, untilX) { while (world.nextX < Math.min(untilX, finishX - 200)) spawnNext(world); }

  function prune(world, behindX) {
    world.obstacles = world.obstacles.filter((item) => item.x > behindX);
    world.corns = world.corns.filter((item) => item.x > behindX && !item.taken);
  }

  return { create, extend, prune, finishX };
})();
