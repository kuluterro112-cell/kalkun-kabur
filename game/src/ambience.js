// Kalkun Kabur — ambience: a drifting layer of leaves, pollen and
// fireflies owned by the run. The composer draws it after the foreground
// and before the particles.
(function () {
  var NS = (window.KK = window.KK || {});
  var W = 1280, H = 720;
  var COUNT = 64;

  function rnd(rng) {
    if (rng && typeof rng.next === 'function') return rng.next();
    return Math.random();
  }
  function range(rng, lo, hi) {
    if (rng && typeof rng.range === 'function') return rng.range(lo, hi);
    return lo + Math.random() * (hi - lo);
  }

  function makeMote(rng, anywhere) {
    var roll = rnd(rng);
    var kind = roll < 0.35 ? 'leaf' : (roll < 0.75 ? 'mote' : 'firefly');
    var colors = kind === 'leaf'
      ? ['#e8a13c', '#d97b2f', '#c25e2e']
      : kind === 'firefly' ? ['#beff78', '#e6ffaa'] : ['#fff3c4', '#ffe9a8'];
    return {
      x: range(rng, 0, W),
      y: anywhere ? range(rng, 0, H) : range(rng, -20, H),
      size: range(rng, 2, kind === 'leaf' ? 7 : 4),
      color: colors[Math.floor(rnd(rng) * colors.length)],
      kind: kind,
      phase: range(rng, 0, Math.PI * 2)
    };
  }

  function create(rng) {
    var motes = [];
    for (var i = 0; i < COUNT; i++) motes.push(makeMote(rng, true));
    var amb = { motes: motes };

    // Drift the motes: leaves tumble down and sideways, pollen floats
    // slowly, fireflies hover and fade in as the forest deepens.
    amb.update = function (dt, forest, speed) {
      forest = forest || 0;
      speed = speed || 0;
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var drift = speed * 0.12;
        // A slow gust that swells and fades, shared by every mote.
        var gust = 6 * Math.sin(m.phase * 0.4 + dt * 20 * 0.05);
        if (m.kind === 'leaf') {
          m.x -= drift * dt + (Math.sin(m.phase) * 8 + gust) * dt;
          m.y += 26 * dt + Math.cos(m.phase * 1.3) * 10 * dt;
          m.phase += dt * 1.5;
        } else if (m.kind === 'mote') {
          m.x -= drift * 0.5 * dt + gust * 0.4 * dt;
          m.y += Math.sin(m.phase) * 6 * dt;
          m.phase += dt * 0.8;
        } else {
          m.x += Math.sin(m.phase) * 14 * dt;
          m.y += Math.cos(m.phase * 0.9) * 12 * dt;
          m.phase += dt * 1.2;
        }
        if (m.x < -20) m.x += W + 40;
        if (m.x > W + 20) m.x -= W + 40;
        if (m.y > H + 20) { m.y = -12; m.x = (m.x + 97) % W; }
        if (m.y < -20) m.y = H + 10;
      }
    };

    // Paint drifting leaves and pollen in the farm and glowing fireflies
    // in the forest. scroll gives the layer a slow parallax drift.
    amb.draw = function (ctx, scroll, forest, clock) {
      forest = forest || 0;
      clock = clock || 0;
      scroll = scroll || 0;
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var x = m.x - scroll * 0.08;
        x = ((x % W) + W) % W;
        if (m.kind === 'firefly') {
          if (forest < 0.08) continue;
          var pulse = 0.35 + 0.65 * Math.abs(Math.sin(clock * 2 + m.phase));
          var a = forest * pulse;
          var g = ctx.createRadialGradient(x, m.y, 0, x, m.y, 12);
          g.addColorStop(0, 'rgba(190,255,120,' + a.toFixed(3) + ')');
          g.addColorStop(1, 'rgba(190,255,120,0)');
          ctx.fillStyle = g;
          ctx.fillRect(x - 12, m.y - 12, 24, 24);
          ctx.fillStyle = 'rgba(235,255,180,' + a.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x, m.y, m.size * 0.6, 0, Math.PI * 2); ctx.fill();
        } else if (m.kind === 'leaf') {
          ctx.save();
          ctx.translate(x, m.y);
          ctx.rotate(Math.sin(clock * 1.5 + m.phase) * 0.9);
          ctx.globalAlpha = 0.9 - forest * 0.45;
          ctx.fillStyle = m.color;
          ctx.beginPath(); ctx.ellipse(0, 0, m.size, m.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          ctx.globalAlpha = 0.55 - forest * 0.2;
          ctx.fillStyle = m.color;
          ctx.beginPath(); ctx.arc(x, m.y, m.size * 0.5, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    };

    return amb;
  }

  NS.ambience = { create: create };
})();
