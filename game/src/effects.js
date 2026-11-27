// Kalkun Kabur — particle and floating-text effects.
// Dust puffs, feathers, gold sparkles, confetti and rising labels, all
// aged by update(). Counts are capped by dropping the oldest items so a
// long run can never grow the lists without bound.
(function () {
  var KK = (window.KK = window.KK || {});

  var MAX_PARTS = 320;
  var MAX_TEXTS = 14;

  function create(rng) {
    var fx = {
      parts: [],
      texts: [],
      shake: 0
    };

    function pushPart(p) {
      fx.parts.push(p);
      while (fx.parts.length > MAX_PARTS) fx.parts.shift();
    }

    function pushText(t) {
      fx.texts.push(t);
      while (fx.texts.length > MAX_TEXTS) fx.texts.shift();
    }

    // A few tan puffs drifting back at a spot (running feet, landings).
    fx.dust = function (x, y) {
      var n = 5;
      for (var i = 0; i < n; i++) {
        var life = 0.45 + rng.next() * 0.45;
        pushPart({
          x: x + (rng.next() - 0.5) * 26,
          y: y - rng.next() * 8,
          vx: -40 - rng.next() * 60,
          vy: -18 - rng.next() * 30,
          life: life,
          maxLife: life,
          size: 6 + rng.next() * 7,
          color: i % 2 ? "#d8b98a" : "#c9a86a",
          kind: "dust",
          rot: 0,
          vr: 0
        });
      }
    };

    // Brown feathers arcing up and falling with gravity (a crash).
    fx.feathers = function (x, y) {
      for (var i = 0; i < 9; i++) {
        var life = 0.9 + rng.next() * 0.7;
        pushPart({
          x: x + (rng.next() - 0.5) * 30,
          y: y - rng.next() * 20,
          vx: (rng.next() - 0.5) * 220,
          vy: -(120 + rng.next() * 180),
          life: life,
          maxLife: life,
          size: 7 + rng.next() * 7,
          color: i % 3 === 0 ? "#8a5a2b" : i % 3 === 1 ? "#6b4423" : "#a9743f",
          kind: "feather",
          rot: rng.next() * Math.PI * 2,
          vr: (rng.next() - 0.5) * 10
        });
      }
    };

    // A burst of gold stars (corn pickup).
    fx.sparkle = function (x, y) {
      for (var i = 0; i < 10; i++) {
        var a = rng.next() * Math.PI * 2;
        var sp = 60 + rng.next() * 140;
        var life = 0.4 + rng.next() * 0.35;
        pushPart({
          x: x,
          y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 40,
          life: life,
          maxLife: life,
          size: 4 + rng.next() * 5,
          color: i % 2 ? "#ffd94d" : "#ffb347",
          kind: "star",
          rot: rng.next() * Math.PI * 2,
          vr: (rng.next() - 0.5) * 12
        });
      }
    };

    // Coloured rectangles raining from above the screen (escaping).
    fx.confetti = function (x, y) {
      var colors = ["#ff5a5a", "#ffd94d", "#5ad17a", "#5aa8ff", "#c98aff", "#ff9d5c"];
      for (var i = 0; i < 42; i++) {
        var life = 1.6 + rng.next() * 1.2;
        pushPart({
          x: x + (rng.next() - 0.5) * 700,
          y: y - rng.next() * 120,
          vx: (rng.next() - 0.5) * 90,
          vy: 120 + rng.next() * 160,
          life: life,
          maxLife: life,
          size: 6 + rng.next() * 6,
          color: colors[i % colors.length],
          kind: "confetti",
          rot: rng.next() * Math.PI * 2,
          vr: (rng.next() - 0.5) * 14
        });
      }
    };

    // A floating label in a colour and size that rises and fades.
    fx.text = function (x, y, str, color, size) {
      var life = 1.15;
      pushText({
        x: x,
        y: y,
        str: String(str),
        color: color || "#ffffff",
        size: size || 22,
        life: life,
        maxLife: life
      });
    };

    // Age everything: move, apply gravity and spin, drift texts upward
    // and slightly backward, drop dead items, decay the shake.
    fx.update = function (dt) {
      var i, p;
      for (i = fx.parts.length - 1; i >= 0; i--) {
        p = fx.parts[i];
        p.life -= dt;
        if (p.life <= 0) { fx.parts.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "feather" || p.kind === "confetti") p.vy += 520 * dt;
        if (p.kind === "dust") { p.vy -= 12 * dt; p.size += 6 * dt; }
        p.rot += p.vr * dt;
      }
      for (i = fx.texts.length - 1; i >= 0; i--) {
        var t = fx.texts[i];
        t.life -= dt;
        if (t.life <= 0) { fx.texts.splice(i, 1); continue; }
        t.y -= 42 * dt;
        t.x -= 14 * dt;
      }
      if (fx.shake > 0) fx.shake = Math.max(0, fx.shake - 34 * dt);
    };

    return fx;
  }

  KK.effects = { create: create };
})();
