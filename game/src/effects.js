// Data efek: partikel debu, bulu, kilau, konfeti, teks melayang, dan getaran layar.
window.KK = window.KK || {};

KK.effects = (() => {
  function create(rng) {
    const fx = { particles: [], texts: [], shake: 0 };
    function add(kind, x, y, vx, vy, life, size, gravity = 0) {
      fx.particles.push({ kind, x, y, vx, vy, life, size, gravity, age: 0, angle: rng.range(0, 6.28), spin: rng.range(-7, 7), tone: rng.next() });
      if (fx.particles.length > 320) fx.particles.shift();
    }
    fx.dust = (x, y, count) => {
      for (let i = 0; i < count; i++) {
        add('dust', x + rng.range(-18, 18), y - rng.range(0, 10), rng.range(-230, -70), rng.range(-80, -8), rng.range(0.35, 0.7), rng.range(6, 14));
      }
    };
    fx.feathers = (x, y, count) => {
      for (let i = 0; i < count; i++) {
        add('feather', x + rng.range(-30, 30), y + rng.range(-30, 20), rng.range(-260, 150), rng.range(-330, -40), rng.range(0.8, 1.5), rng.range(9, 17), 420);
      }
    };
    fx.sparkle = (x, y) => {
      for (let i = 0; i < 7; i++) {
        add('spark', x, y, rng.range(-170, 120), rng.range(-170, 90), rng.range(0.25, 0.5), rng.range(4, 8));
      }
    };
    fx.confetti = (count) => {
      for (let i = 0; i < count; i++) {
        add('confetti', rng.range(0, 1280), rng.range(-420, 0), rng.range(-50, 50), rng.range(90, 230), rng.range(3.5, 5.5), rng.range(7, 13), 20);
      }
    };
    fx.text = (x, y, label, color, size) => {
      fx.texts.push({ x, y, label, color, size, age: 0, life: size > 34 ? 1.3 : 0.8 });
      if (fx.texts.length > 14) fx.texts.shift();
    };
    fx.update = (dt, scroll) => {
      for (const p of fx.particles) {
        p.age += dt; p.vy += p.gravity * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.angle += p.spin * dt;
      }
      for (const t of fx.texts) { t.age += dt; t.y -= 62 * dt; t.x -= scroll * 0.12 * dt; }
      fx.particles = fx.particles.filter((p) => p.age < p.life); fx.texts = fx.texts.filter((t) => t.age < t.life);
      fx.shake = Math.max(0, fx.shake - 42 * dt);
    };
    return fx;
  }

  return { create };
})();
