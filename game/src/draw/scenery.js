// Kalkun Kabur — layered parallax scenery: farm giving way to pine forest.
// Mid-distance buildings, near fences and pumpkins, then the grass strip
// and a fast foreground. Decoration is placed by a seeded hash, so the
// same stretch of track always looks the same.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var S = function () { return NS.draw.shapes; };
  var W = 1280, H = 720;

  function forestAt(metres) {
    var cfg = NS.config || {};
    var a = cfg.forestStart !== undefined ? cfg.forestStart : 210;
    var b = cfg.forestEnd !== undefined ? cfg.forestEnd : 330;
    if (metres <= a) return 0;
    if (metres >= b) return 1;
    return (metres - a) / (b - a);
  }

  function metresOf(view) {
    var cfg = NS.config || {};
    if (view && typeof view.metres === 'number') return view.metres;
    if (view && view.run && view.run.runner) return view.run.runner.x / (cfg.pxPerMetre || 40);
    if (view && typeof view.scroll === 'number') return view.scroll / (cfg.pxPerMetre || 40);
    return 0;
  }

  function hashAt(i, salt) {
    if (NS.random && NS.random.hash) return NS.random.hash(i, salt || 0);
    var v = Math.sin(i * 127.1 + (salt || 0) * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function groundYOf(view) {
    var cfg = NS.config || {};
    return (view && view.groundY) || cfg.groundY || 640;
  }

  // Paint one repeating unit per visible slot at a given parallax speed
  // and spacing. `fn(x, y, index, isForest)` draws a single tile.
  function tile(ctx, view, par, spacing, baseY, fn) {
    var scroll = (view && view.scroll) || 0;
    var first = Math.floor((scroll * par) / spacing) - 1;
    var count = Math.ceil(W / spacing) + 3;
    for (var k = 0; k < count; k++) {
      var i = first + k;
      var x = i * spacing - scroll * par;
      var isForest = hashAt(i, 7) < forestAt(metresOf(view));
      fn(x, baseY, i, isForest);
    }
  }

  function pine(ctx, x, y, h, color) {
    var sh = S();
    ctx.fillStyle = color || '#1f6b43';
    sh.poly(ctx, [[x, y - h], [x - h * 0.42, y], [x + h * 0.42, y]]);
    sh.paint(ctx, color || '#1f6b43');
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(x - 3, y - 2, 6, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    sh.poly(ctx, [[x, y - h], [x - h * 0.18, y - h * 0.45], [x, y - h * 0.25]]);
    sh.paint(ctx);
  }

  function coop(ctx, x, y) {
    var sh = S();
    ctx.fillStyle = '#8a5a30';
    sh.box(ctx, x - 52, y - 66, 104, 66, 6); sh.paint(ctx, '#8a5a30', '#5f3c1d', 2);
    sh.poly(ctx, [[x - 60, y - 64], [x, y - 96], [x + 60, y - 64]]);
    sh.paint(ctx, '#b5533c', '#7e3222', 2);
    ctx.fillStyle = '#5f3c1d';
    ctx.fillRect(x - 12, y - 34, 24, 34);
    ctx.fillStyle = '#f7e8c8';
    sh.box(ctx, x - 46, y - 58, 92, 20, 4); sh.paint(ctx, '#f7e8c8', '#8a6a3a', 2);
    sh.label(ctx, 'KANDANG', x, y - 48, 12, '#5f3c1d');
    // A small hen watching from the coop roof edge.
    ctx.fillStyle = '#f3ead2';
    sh.oval(ctx, x + 66, y - 8, 9, 7); sh.paint(ctx);
    sh.oval(ctx, x + 72, y - 16, 5, 5); sh.paint(ctx);
    ctx.fillStyle = '#e2543e';
    sh.poly(ctx, [[x + 70, y - 21], [x + 76, y - 21], [x + 73, y - 17]]); sh.paint(ctx);
    ctx.fillStyle = '#f2a007';
    sh.poly(ctx, [[x + 77, y - 16], [x + 82, y - 14], [x + 77, y - 12]]); sh.paint(ctx);
  }

  function barn(ctx, x, y) {
    var sh = S();
    ctx.fillStyle = '#b03a2e';
    sh.box(ctx, x - 70, y - 92, 140, 92, 4); sh.paint(ctx, '#b03a2e', '#7e241b', 2);
    sh.poly(ctx, [[x - 78, y - 90], [x, y - 128], [x + 78, y - 90]]);
    sh.paint(ctx, '#8e2f24', '#5f1d14', 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 26, y - 88); ctx.lineTo(x + i * 26, y - 2); ctx.stroke();
    }
    ctx.fillStyle = '#6e2a1e';
    sh.box(ctx, x - 22, y - 52, 44, 52, 3); sh.paint(ctx, '#6e2a1e', '#4c1a12', 2);
    ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 22, y - 52); ctx.lineTo(x + 22, y); ctx.moveTo(x + 22, y - 52); ctx.lineTo(x - 22, y); ctx.stroke();
    ctx.fillStyle = '#f7e8c8';
    sh.oval(ctx, x, y - 108, 9, 9); sh.paint(ctx);
  }

  function autumnTree(ctx, x, y, clock) {
    var sh = S();
    var tones = ['#d97b2f', '#e8a13c', '#c25e2e'];
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x - 5, y - 52, 10, 52);
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = tones[i];
      sh.oval(ctx, x + (i - 1) * 22, y - 62 - (i === 1 ? 16 : 0), 30, 24);
      sh.paint(ctx);
    }
    // A few leaves drifting down from the canopy.
    ctx.fillStyle = '#e8a13c';
    for (var d = 0; d < 3; d++) {
      var ly = y - 30 + ((clock * 14 + d * 37) % 60);
      var lx = x + Math.sin(clock + d * 2.1) * 12 + (d - 1) * 14;
      ctx.fillRect(lx, ly, 4, 3);
    }
  }

  function windmill(ctx, x, y, clock) {
    var sh = S();
    ctx.fillStyle = '#d9c39a';
    sh.poly(ctx, [[x - 22, y], [x - 12, y - 118], [x + 12, y - 118], [x + 22, y]]);
    sh.paint(ctx, '#d9c39a', '#8a6a3a', 2);
    ctx.fillStyle = '#b5533c';
    sh.poly(ctx, [[x - 16, y - 116], [x, y - 138], [x + 16, y - 116]]);
    sh.paint(ctx, '#b5533c', '#7e3222', 2);
    var a = clock * 1.1;
    ctx.save();
    ctx.translate(x, y - 112);
    for (var i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(a + i * Math.PI / 2);
      ctx.fillStyle = '#f3ead2';
      sh.poly(ctx, [[0, 0], [7, -14], [10, -52], [2, -52]]);
      sh.paint(ctx, '#f3ead2', '#8a6a3a', 1.5);
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#5f3c1d';
    ctx.beginPath(); ctx.arc(x, y - 112, 6, 0, Math.PI * 2); ctx.fill();
  }

  function backdrop(ctx, view) {
    var clock = (view && view.clock) || 0;
    var gy = groundYOf(view);
    var forest0 = forestAt(metresOf(view));
    var midY = gy - 6;
    tile(ctx, view, 0.18, 430, midY, function (x, y, i, isForest) {
      if (isForest) { pine(ctx, x, y, 120 + hashAt(i, 3) * 50, '#1c5c39'); return; }
      var kind = i % 4;
      if (kind === 0) coop(ctx, x, y);
      else if (kind === 1) barn(ctx, x, y);
      else if (kind === 2) autumnTree(ctx, x, y, clock);
      else windmill(ctx, x, y, clock);
    });
    tile(ctx, view, 0.42, 300, gy - 2, function (x, y, i, isForest) {
      if (isForest) {
        pine(ctx, x, y, 84 + hashAt(i, 5) * 34, '#26744a');
        if (hashAt(i, 9) > 0.5) {
          ctx.fillStyle = '#2c7a4b';
          S().oval(ctx, x + 34, y - 12, 22, 14); S().paint(ctx);
        }
        return;
      }
      var kind = i % 3;
      if (kind === 0) {
        // A low wooden fence run.
        ctx.fillStyle = '#7a4f28';
        ctx.fillRect(x - 60, y - 34, 120, 5);
        ctx.fillRect(x - 60, y - 18, 120, 5);
        for (var p = -2; p <= 2; p++) ctx.fillRect(x + p * 28 - 3, y - 42, 6, 42);
      } else if (kind === 1) {
        ctx.fillStyle = '#d9a441';
        S().oval(ctx, x, y - 16, 30, 20); S().paint(ctx, '#d9a441', '#8a6a1e', 2);
        ctx.strokeStyle = 'rgba(138,106,30,0.7)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y - 16, 20, 0.4, 2.4); ctx.stroke();
      } else {
        ctx.fillStyle = '#e2701d';
        S().oval(ctx, x, y - 14, 22, 17); S().paint(ctx, '#e2701d', '#9a4a10', 2);
        ctx.fillStyle = '#3f7a34';
        ctx.fillRect(x - 2, y - 34, 4, 12);
      }
    });
    // A faint dusk wash over the whole mid layer, deeper in the forest.
    ctx.fillStyle = 'rgba(90,50,110,' + (0.06 + forest0 * 0.12).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, gy);
  }

  function ground(ctx, view) {
    var forest = forestAt(metresOf(view));
    var gy = groundYOf(view);
    var scroll = (view && view.scroll) || 0;
    var g = ctx.createLinearGradient(0, gy - 26, 0, H);
    g.addColorStop(0, forest > 0.5 ? '#2e6b3c' : '#5da24a');
    g.addColorStop(0.25, forest > 0.5 ? '#3d7a44' : '#79b657');
    g.addColorStop(0.26, '#7a5230');
    g.addColorStop(1, '#5d3a20');
    ctx.fillStyle = g;
    ctx.fillRect(0, gy - 26, W, H - gy + 26);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, gy - 26, W, 4);
    // Pebbles and grass tufts, placed by hash so they never jump around.
    for (var i = 0; i < 60; i++) {
      var px = wrap2(i * 113 - scroll, W);
      var py = gy + 8 + hashAt(i, 11) * 60;
      if (hashAt(i, 13) > 0.5) {
        ctx.fillStyle = 'rgba(60,40,20,0.5)';
        ctx.beginPath(); ctx.ellipse(px, py, 4 + hashAt(i, 15) * 4, 3, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = forest > 0.5 ? '#2e6b3c' : '#4c8a3a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py); ctx.lineTo(px - 3, py - 9); ctx.moveTo(px, py); ctx.lineTo(px + 3, py - 10);
        ctx.stroke();
      }
    }
    // A dark vignette at the very bottom of the frame.
    var vg = ctx.createLinearGradient(0, H - 90, 0, H);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, H - 90, W, 90);
  }

  function wrap2(v, max) { var r = v % max; return r < 0 ? r + max : r; }

  function foreground(ctx, view) {
    var clock = (view && view.clock) || 0;
    var scroll = (view && view.scroll) || 0;
    var forest = forestAt(metresOf(view));
    // Fast grass blades whipping past at the bottom of the frame.
    for (var i = 0; i < 26; i++) {
      var x = wrap2(i * 97 - scroll * 1.6, W + 40) - 20;
      var sway = Math.sin(clock * 3 + i) * 6;
      ctx.strokeStyle = 'rgba(38,110,58,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.quadraticCurveTo(x + sway, H - 26, x + sway * 1.6, H - 44 - (i % 3) * 8);
      ctx.stroke();
    }
    // Drifting leaves in the farm air.
    for (var l = 0; l < 10; l++) {
      var lx = wrap2(l * 173 - scroll * 0.7 - clock * 12, W);
      var ly = 470 + ((l * 53 + clock * 9) % 200);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(clock * 2 + l) * 0.8);
      ctx.fillStyle = 'rgba(232,161,60,' + (0.75 - forest * 0.5) + ')';
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Fireflies glow in the forest.
    if (forest > 0.1) {
      for (var f = 0; f < 14; f++) {
        var fx = wrap2(f * 211 - scroll * 0.5, W);
        var fy = 420 + Math.sin(clock * 0.8 + f * 1.7) * 50 + (f % 5) * 18;
        var glowA = forest * (0.4 + 0.6 * Math.abs(Math.sin(clock * 2.2 + f * 2.4)));
        var fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 10);
        fg.addColorStop(0, 'rgba(190,255,120,' + glowA.toFixed(3) + ')');
        fg.addColorStop(1, 'rgba(190,255,120,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(fx - 10, fy - 10, 20, 20);
        ctx.fillStyle = 'rgba(230,255,170,' + glowA.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(fx, fy, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  NS.draw.scenery = { forestAt: forestAt, backdrop: backdrop, ground: ground, foreground: foreground };
})();
