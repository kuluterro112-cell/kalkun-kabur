// Kalkun Kabur — the in-play heads-up display: score, distance, hearts
// and combo, the farmer-distance bar, and the touch buttons.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var S = function () { return NS.draw.shapes; };

  function buttonsFor(screen) {
    if (NS.ui && NS.ui.buttons) return NS.ui.buttons(screen) || [];
    return [];
  }

  function forestOf(view) {
    if (NS.draw.scenery && NS.draw.scenery.forestAt && view && view.run && view.run.runner) {
      var cfg = NS.config || {};
      return NS.draw.scenery.forestAt(view.run.runner.x / (cfg.pxPerMetre || 40));
    }
    return 0;
  }

  // One heart shape, full (red) or empty (dark outline only).
  // heart(ctx, pos, full) — pos may be {x, y} or (ctx, x, y, full).
  function heart(ctx, a, b, c) {
    var sh = S();
    var x, y, full;
    if (typeof a === 'number') { x = a; y = b; full = c; }
    else { x = a ? a.x : 0; y = a ? a.y : 0; full = b; }
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-14, -4, -10, -14, 0, -7);
    ctx.bezierCurveTo(10, -14, 14, -4, 0, 8);
    ctx.closePath();
    if (full) {
      ctx.fillStyle = '#e23b3b';
      ctx.fill();
      ctx.strokeStyle = '#7e1d1d'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(-5, -7, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(40,20,20,0.45)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  }

  function panel(ctx, x, y, w, h) {
    var sh = S();
    sh.box(ctx, x, y, w, h, 12);
    sh.paint(ctx, 'rgba(20,12,8,0.45)', 'rgba(255,217,77,0.5)', 2);
  }

  function draw(ctx, view) {
    var sh = S();
    var run = view && view.run;
    if (!run) return;
    var cfg = NS.config || {};
    var clock = (view && view.clock) || 0;
    var runner = run.runner || {};
    var metres = Math.floor((runner.x || 0) / (cfg.pxPerMetre || 40));
    var goal = cfg.goalMetres || 500;
    var forest = forestOf(view);

    // Score panel, top-left: big gold number plus the best.
    panel(ctx, 16, 14, 220, 62);
    sh.label(ctx, String(run.score || 0), 126, 38, 30, '#ffd94d', '#5f3c1d');
    ctx.save();
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3ead2';
    ctx.fillText('TERBAIK ' + (view.best || 0), 126, 64);
    ctx.restore();

    // Distance panel, top-centre: metres, a progress bar that changes
    // colour at the forest line, a turkey marker, and a zone label.
    panel(ctx, 420, 14, 440, 62);
    var zone = forest > 0.5 ? 'HUTAN PINUS' : 'PETERNAKAN';
    ctx.save();
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3ead2';
    ctx.fillText(metres + ' / ' + goal + ' m  •  ' + zone, 640, 34);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    sh.box(ctx, 440, 48, 400, 12, 6); sh.paint(ctx);
    var prog = Math.max(0, Math.min(1, metres / goal));
    var barGrad = ctx.createLinearGradient(440, 0, 840, 0);
    barGrad.addColorStop(0, '#f2b705');
    barGrad.addColorStop(0.42, '#f2b705');
    barGrad.addColorStop(0.66, '#3f7a34');
    barGrad.addColorStop(1, '#2c5c39');
    ctx.fillStyle = barGrad;
    if (prog > 0) { sh.box(ctx, 440, 48, 400 * prog, 12, 6); sh.paint(ctx); }
    // Turkey marker riding on the bar.
    var mx = 440 + 400 * prog;
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath(); ctx.arc(mx, 42, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2a007';
    sh.poly(ctx, [[mx + 6, 40], [mx + 12, 42], [mx + 6, 44]]); sh.paint(ctx);

    // Lives panel, top-right-ish: three hearts (the last one pulses when
    // only one is left), the combo multiplier and ten streak segments.
    panel(ctx, 880, 14, 240, 62);
    var hearts = run.hearts !== undefined ? run.hearts : 3;
    for (var h = 0; h < 3; h++) {
      var pulse = (hearts === 1 && h === 0) ? 1 + Math.sin(clock * 8) * 0.18 : 1;
      ctx.save();
      ctx.translate(908 + h * 36, 40);
      ctx.scale(pulse, pulse);
      heart(ctx, { x: 0, y: 0 }, h < hearts);
      ctx.restore();
    }
    ctx.save();
    ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd94d';
    ctx.fillText('x' + (run.combo || 1), 1022, 36);
    ctx.restore();
    for (var s = 0; s < 10; s++) {
      ctx.fillStyle = s < ((run.streak || 0) % 10) ? '#ffd94d' : 'rgba(255,255,255,0.18)';
      ctx.fillRect(1022 + s * 9, 46, 7, 8);
    }

    // Farmer-distance bar, bottom-centre: turns red and warns when the
    // farmer is close, with a red edge glow.
    var gap = runner.gapShown !== undefined ? runner.gapShown : (runner.gap || 300);
    var maxGap = cfg.farmerMaxGap || 340;
    var catchGap = cfg.farmerCatchGap || 108;
    var frac = Math.max(0, Math.min(1, (gap - catchGap) / (maxGap - catchGap)));
    var close = gap < (catchGap + 60);
    if (close) {
      ctx.save();
      ctx.strokeStyle = 'rgba(217,43,43,' + (0.35 + Math.sin(clock * 8) * 0.2).toFixed(3) + ')';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 1274, 714);
      ctx.restore();
    }
    panel(ctx, 440, 648, 400, 52);
    ctx.save();
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = close ? '#ff7a6e' : '#f3ead2';
    ctx.fillText(close ? 'AWAS! PETANI MENDEKAT!' : 'JARAK PETANI', 640, 666);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    sh.box(ctx, 460, 676, 360, 12, 6); sh.paint(ctx);
    ctx.fillStyle = close ? '#e23b3b' : '#f2b705';
    if (frac > 0) { sh.box(ctx, 460, 676, 360 * frac, 12, 6); sh.paint(ctx); }

    // Touch buttons from the shared layouts.
    var btns = buttonsFor(view.screen || 'playing');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.id === 'mute') continue; // mute is drawn on the screens layer corner
      var hov = view.hover === b.id;
      var extra = null;
      if (b.id === 'sprint') {
        if (runner.sprintCd > 0) extra = 'cool';
        else if (runner.sprintT > 0) extra = 'active';
        else extra = 'ready';
      }
      button(ctx, b, hov, extra);
    }
    // Mute button, top-right corner.
    for (var j = 0; j < btns.length; j++) {
      if (btns[j].id === 'mute') button(ctx, btns[j], view.hover === 'mute');
    }
  }

  // Paint one button for any screen, with hover lift and highlight, and
  // icons for jump, duck, sprint, pause and mute. The fourth argument is
  // an optional sprint state: 'ready' | 'cool' | 'active'.
  function button(ctx, b, hovered, sprintState) {
    var sh = S();
    var lift = hovered ? -4 : 0;
    var x = b.x, y = b.y + lift, w = b.w, h = b.h;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    sh.box(ctx, x + 2, y + 5, w, h, 12); sh.paint(ctx);
    var bg = ctx.createLinearGradient(0, y, 0, y + h);
    if (hovered) { bg.addColorStop(0, '#ffe08a'); bg.addColorStop(1, '#f2b705'); }
    else { bg.addColorStop(0, '#f7e8c8'); bg.addColorStop(1, '#e0c48f'); }
    ctx.fillStyle = bg;
    sh.box(ctx, x, y, w, h, 12); sh.paint(ctx, bg, '#8a6a3a', 2.5);
    if (hovered) {
      ctx.strokeStyle = 'rgba(255,217,77,0.9)'; ctx.lineWidth = 3;
      sh.box(ctx, x - 2, y - 2, w + 4, h + 4, 14); sh.paint(ctx, 'rgba(0,0,0,0)', 'rgba(255,217,77,0.9)', 3);
    }
    var cx = x + w / 2, cy = y + h / 2;
    var ink = '#5f3c1d';
    if (b.id === 'jump') {
      ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 14, cy + 6); ctx.lineTo(cx, cy - 10); ctx.lineTo(cx + 14, cy + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 12); ctx.stroke();
    } else if (b.id === 'duck') {
      ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 14, cy - 8); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx + 14, cy - 8); ctx.stroke();
    } else if (b.id === 'sprint') {
      ctx.fillStyle = ink;
      sh.poly(ctx, [[cx - 12, cy - 12], [cx + 2, cy - 12], [cx - 4, cy - 1], [cx + 12, cy - 1], [cx - 6, cy + 12], [cx - 1, cy + 1], [cx - 12, cy + 1]]);
      sh.paint(ctx);
      if (sprintState === 'ready') {
        ctx.fillStyle = '#2c7a2e';
        sh.star(ctx, x + w - 12, y + 12, 9, 4, 5); sh.paint(ctx);
      } else if (sprintState === 'cool') {
        ctx.fillStyle = 'rgba(20,12,8,0.55)';
        sh.box(ctx, x + 3, y + 3, w - 6, h - 6, 9); sh.paint(ctx);
      }
    } else if (b.id === 'pause') {
      ctx.fillStyle = ink;
      ctx.fillRect(cx - 9, cy - 11, 6, 22);
      ctx.fillRect(cx + 3, cy - 11, 6, 22);
    } else if (b.id === 'mute') {
      ctx.fillStyle = ink;
      sh.poly(ctx, [[cx - 14, cy - 6], [cx - 6, cy - 6], [cx + 2, cy - 14], [cx + 2, cy + 14], [cx - 6, cy + 6], [cx - 14, cy + 6]]);
      sh.paint(ctx);
      ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx + 4, cy, 10, -0.9, 0.9); ctx.stroke();
    } else {
      sh.label(ctx, b.label || '', cx, cy + 1, Math.min(22, h * 0.42), ink);
    }
    ctx.restore();
  }

  NS.draw.hud = { draw: draw, button: button, heart: heart };
})();
