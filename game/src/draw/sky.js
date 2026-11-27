// Kalkun Kabur — the sky: sunset fading into night as the forest deepens.
// Stars, a sinking sun, drifting clouds, flapping birds and two rolling
// hill ridges, all scrolled by the run so the world feels endless.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var W = 1280, H = 720;

  // Wrap a value into a range for endless scrolling. Accepts a length
  // (wrap(v, 1280)), a [min, max] pair, or (v, min, max).
  function wrap(v, a, b) {
    var lo = 0, hi = 1;
    if (Array.isArray(a)) { lo = a[0]; hi = a[1]; }
    else if (typeof b === 'number') { lo = a; hi = b; }
    else if (typeof a === 'number') { lo = 0; hi = a; }
    var span = hi - lo;
    if (span <= 0) return lo;
    var r = (v - lo) % span;
    if (r < 0) r += span;
    return lo + r;
  }

  function forestOf(view) {
    if (view && typeof view.forest === 'number') return view.forest;
    var cfg = NS.config;
    var run = view && view.run;
    if (!run || !run.runner || !cfg) return 0;
    var m = run.runner.x / (cfg.pxPerMetre || 40);
    var f = (m - (cfg.forestStart || 210)) / ((cfg.forestEnd || 330) - (cfg.forestStart || 210));
    return Math.max(0, Math.min(1, f));
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  // Blend two [r,g,b] colours and return an rgba string.
  function mix(c1, c2, t, alpha) {
    var r = Math.round(lerp(c1[0], c2[0], t));
    var g = Math.round(lerp(c1[1], c2[1], t));
    var b = Math.round(lerp(c1[2], c2[2], t));
    return 'rgba(' + r + ',' + g + ',' + b + ',' + (alpha === undefined ? 1 : alpha) + ')';
  }

  var DAY = [[84, 52, 130], [214, 96, 90], [245, 158, 66], [252, 205, 110]];
  var NIGHT = [[10, 16, 48], [24, 34, 84], [48, 58, 118], [80, 88, 150]];

  function drawSky(ctx, view) {
    var clock = (view && view.clock) || 0;
    var scroll = (view && view.scroll) || 0;
    var forest = forestOf(view);
    var g = ctx.createLinearGradient(0, 0, 0, H * 0.75);
    for (var i = 0; i < DAY.length; i++) {
      g.addColorStop(i / (DAY.length - 1), mix(DAY[i], NIGHT[i], forest));
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Stars fade in with the night; each twinkles on its own clock.
    if (forest > 0.03) {
      for (var s = 0; s < 70; s++) {
        var sx = (s * 173.3) % W;
        var sy = (s * 97.7) % 300;
        var tw = 0.35 + 0.65 * Math.abs(Math.sin(clock * 1.4 + s * 1.7));
        ctx.fillStyle = 'rgba(255,255,240,' + (forest * tw * 0.9).toFixed(3) + ')';
        var sz = s % 5 === 0 ? 2.4 : 1.4;
        ctx.fillRect(sx, sy, sz, sz);
      }
    }

    // The sun sinks and dims a little as night falls.
    var sunX = W * 0.76;
    var sunY = 150 + forest * 70;
    var sunR = 58;
    var glowG = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR * 2.4);
    glowG.addColorStop(0, 'rgba(255,214,120,' + (0.85 - forest * 0.4) + ')');
    glowG.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = glowG;
    ctx.fillRect(sunX - sunR * 2.4, sunY - sunR * 2.4, sunR * 4.8, sunR * 4.8);
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fillStyle = mix([255, 205, 100], [240, 170, 120], forest);
    ctx.fill();

    // A soft haze band along the horizon so the sun melts into the hills.
    var haze = ctx.createLinearGradient(0, 400, 0, 560);
    haze.addColorStop(0, 'rgba(255,190,120,0)');
    haze.addColorStop(0.6, 'rgba(255,190,120,' + (0.14 - forest * 0.08) + ')');
    haze.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 400, W, 160);

    // Six soft clouds drifting slowly at different heights.
    for (var c = 0; c < 6; c++) {
      var cw = 150 + (c % 3) * 46;
      var cx = wrap(120 + c * 230 - scroll * 0.05 - clock * (4 + c), -cw, W + cw);
      var cy = 70 + (c % 4) * 42;
      ctx.fillStyle = 'rgba(255,235,220,' + (0.5 - forest * 0.28) + ')';
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw / 2, 20 + (c % 3) * 4, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - cw * 0.25, cy + 8, cw * 0.28, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cw * 0.26, cy + 7, cw * 0.3, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Five birds flapping across the sky, each on its own slow loop.
    ctx.strokeStyle = 'rgba(60,30,50,0.75)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (var b = 0; b < 5; b++) {
      var bx = wrap(80 + b * 260 - clock * (26 + b * 5) - scroll * 0.08, -40, W + 40);
      var by = 110 + b * 34 + Math.sin(clock * 0.9 + b * 2) * 10;
      var flap = Math.sin(clock * 7 + b * 1.9) * 7;
      var span = 11 + (b % 3) * 2;
      ctx.beginPath();
      ctx.moveTo(bx - span, by - flap);
      ctx.quadraticCurveTo(bx - 5, by + 3, bx, by);
      ctx.quadraticCurveTo(bx + 5, by + 3, bx + span, by - flap);
      ctx.stroke();
    }

    ridge(ctx, scroll, 0.16, 470, 46, '#7a4a72', forest, false, clock);
    ridge(ctx, scroll, 0.32, 540, 62, '#5d3760', forest, true, clock);
  }

  // One sine-wave hill ridge rolling past at its own parallax speed.
  // The nearer ridge grows little pine triangles once the forest sets in.
  function ridge(ctx, scroll, par, baseY, amp, color, forest, pines, clock) {
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x = 0; x <= W; x += 16) {
      var wx = x + scroll * par;
      var y = baseY + Math.sin(wx * 0.006) * amp * 0.6 + Math.sin(wx * 0.013 + 2) * amp * 0.4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = 1 - forest * 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (pines && forest > 0.15) {
      for (var i = 0; i < 14; i++) {
        var px = wrap(i * 97 - scroll * par, -30, W + 30);
        var wx2 = px + scroll * par;
        var py = baseY + Math.sin(wx2 * 0.006) * amp * 0.6 + Math.sin(wx2 * 0.013 + 2) * amp * 0.4;
        var ph = 26 + (i % 3) * 9;
        ctx.fillStyle = 'rgba(30,80,50,0.95)';
        ctx.beginPath();
        ctx.moveTo(px, py - ph);
        ctx.lineTo(px - 11, py + 2);
        ctx.lineTo(px + 11, py + 2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  NS.draw.sky = { draw: drawSky, wrap: wrap };
})();
