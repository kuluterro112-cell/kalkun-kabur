// Kalkun Kabur — full screens: title, pause and end screens, all on
// wooden boards with gold trim and corner studs.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var S = function () { return NS.draw.shapes; };

  function board(ctx, x, y, w, h) {
    var sh = S();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    sh.box(ctx, x + 4, y + 6, w, h, 16); sh.paint(ctx);
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#f7e8c8'); g.addColorStop(1, '#e0c48f');
    ctx.fillStyle = g;
    sh.box(ctx, x, y, w, h, 16); sh.paint(ctx, g, '#c9a227', 4);
    ctx.fillStyle = '#c9a227';
    [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2); ctx.fill();
    });
  }

  function buttonsFor(screen) {
    if (NS.ui && NS.ui.buttons) return NS.ui.buttons(screen) || [];
    return [];
  }

  function paintButtons(ctx, view, screen) {
    var btns = buttonsFor(screen);
    for (var i = 0; i < btns.length; i++) {
      if (NS.draw.hud && NS.draw.hud.button) NS.draw.hud.button(ctx, btns[i], view.hover === btns[i].id);
    }
  }

  // draw(ctx, area, view). area may be {w, h} or {x, y, w, h}; view
  // carries screen, run, best, record, clock, hover.
  function draw(ctx, area, view) {
    var sh = S();
    var W = (area && area.w) || 1280;
    var H = (area && area.h) || 720;
    var ox = (area && area.x) || 0;
    var oy = (area && area.y) || 0;
    var screen = (view && view.screen) || 'title';
    var clock = (view && view.clock) || 0;
    if (screen === 'title') return drawTitle(ctx, ox, oy, W, H, view, clock);
    if (screen === 'paused') return drawPause(ctx, ox, oy, W, H, view, clock);
    if (screen === 'caught' || screen === 'escaped') return drawEnd(ctx, ox, oy, W, H, view, clock, screen);
  }

  function drawTitle(ctx, ox, oy, W, H, view, clock) {
    var sh = S();
    var bob = Math.sin(clock * 1.6) * 6;
    sh.label(ctx, 'KALKUN KABUR', ox + W / 2, oy + 108 + bob, 72, '#ffd94d', '#7a4a10');
    sh.label(ctx, 'Lari 500 meter dari petani — jangan sampai ditangkap!', ox + W / 2, oy + 168, 20, '#fff', '#3a2417');
    // How-to board with the controls in keyboard and mouse columns.
    board(ctx, ox + 300, oy + 200, 680, 250);
    sh.label(ctx, 'CARA MAIN', ox + 640, oy + 228, 24, '#5f3c1d');
    ctx.save();
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#8a6a3a';
    ctx.fillText('KEYBOARD', ox + 500, oy + 252);
    ctx.fillText('MOUSE', ox + 700, oy + 252);
    ctx.restore();
    var rows = [
      ['LOMPAT', 'Spasi / W / ↑', 'Klik kiri'],
      ['MENUNDUK', 'S / ↓ (tahan)', 'Klik kanan (tahan)'],
      ['SPRINT', 'D / →', 'Klik tengah'],
      ['JEDA', 'P / Esc', 'Tombol jeda']
    ];
    ctx.save();
    ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#5f3c1d';
    for (var i = 0; i < rows.length; i++) {
      var y = oy + 272 + i * 32;
      ctx.fillText(rows[i][0], ox + 340, y);
      ctx.fillText(rows[i][1], ox + 500, y);
      ctx.fillStyle = '#8a6a3a';
      ctx.fillText(rows[i][2], ox + 700, y);
      ctx.fillStyle = '#5f3c1d';
    }
    ctx.restore();
    sh.label(ctx, 'Kumpulkan jagung beruntun untuk menaikkan kombo sampai x5!', ox + 640, oy + 424, 16, '#8a6a3a');
    paintButtons(ctx, view, 'title');
    sh.label(ctx, 'SKOR TERBAIK: ' + (view.best || 0), ox + W / 2, oy + 520, 20, '#ffd94d', '#3a2417');
    sh.label(ctx, 'Awas oven panas, pisau berputar, pagar, jebakan, dan lumpur!', ox + W / 2, oy + 556, 16, '#fff', '#3a2417');
  }

  function drawPause(ctx, ox, oy, W, H, view, clock) {
    var sh = S();
    ctx.fillStyle = 'rgba(20,10,30,0.55)';
    ctx.fillRect(ox, oy, W, H);
    board(ctx, ox + W / 2 - 260, oy + H / 2 - 170, 520, 340);
    sh.label(ctx, 'JEDA', ox + W / 2, oy + H / 2 - 110, 56, '#ffd94d', '#7a4a10');
    sh.label(ctx, 'Istirahat sebentar, kalkunnya menunggu.', ox + W / 2, oy + H / 2 - 58, 17, '#5f3c1d');
    paintButtons(ctx, view, 'paused');
  }

  function drawEnd(ctx, ox, oy, W, H, view, clock, screen) {
    var sh = S();
    var run = view.run || {};
    var escaped = screen === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(20,40,20,0.4)' : 'rgba(30,10,10,0.5)';
    ctx.fillRect(ox, oy, W, H);
    if (escaped) {
      for (var s = 0; s < 12; s++) {
        var sa = clock * 0.7 + s * (Math.PI * 2 / 12);
        var sx = ox + W / 2 + Math.cos(sa) * 300;
        var sy = oy + 150 + Math.sin(sa) * 90;
        ctx.fillStyle = 'rgba(255,217,77,0.85)';
        sh.star(ctx, sx, sy, 10, 4, 5); sh.paint(ctx);
      }
      var gg = ctx.createRadialGradient(ox + W / 2, oy + 150, 10, ox + W / 2, oy + 150, 260);
      gg.addColorStop(0, 'rgba(255,217,77,0.25)');
      gg.addColorStop(1, 'rgba(255,217,77,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(ox + W / 2 - 260, oy - 110, 520, 520);
    }
    var word = escaped ? 'LOLOS!' : 'TERTANGKAP!';
    sh.label(ctx, word, ox + W / 2, oy + 128, 64, escaped ? '#7ddb6a' : '#ff6a5e', '#3a2417');
    sh.label(ctx, run.endReason || (escaped ? 'Kamu bebas!' : 'Petani menangkapmu.'), ox + W / 2, oy + 178, 19, '#fff', '#3a2417');
    board(ctx, ox + W / 2 - 300, oy + 205, 600, 240);
    sh.label(ctx, 'SKOR', ox + W / 2, oy + 238, 18, '#8a6a3a');
    sh.label(ctx, String(run.score || 0), ox + W / 2, oy + 292, 52, '#ffd94d', '#7a4a10');
    if (view.record) {
      sh.label(ctx, '★ REKOR BARU! ★', ox + W / 2, oy + 332, 20, '#e23b3b', '#fff');
    } else {
      sh.label(ctx, 'Skor terbaik: ' + (view.best || 0), ox + W / 2, oy + 332, 18, '#5f3c1d');
    }
    // Three stat boxes: distance, corn, best streak.
    var cfg = NS.config || {};
    var metres = run.runner ? Math.floor(run.runner.x / (cfg.pxPerMetre || 40)) : 0;
    var stats = [
      ['JARAK', metres + ' m'],
      ['JAGUNG', String(run.corn || 0)],
      ['KOMBO TERBAIK', String(run.bestStreak || 0)]
    ];
    for (var i = 0; i < 3; i++) {
      var bx = ox + W / 2 - 270 + i * 190;
      ctx.fillStyle = 'rgba(95,60,29,0.12)';
      sh.box(ctx, bx, oy + 356, 170, 66, 10); sh.paint(ctx);
      sh.label(ctx, stats[i][0], bx + 85, oy + 376, 13, '#8a6a3a');
      sh.label(ctx, stats[i][1], bx + 85, oy + 402, 22, '#5f3c1d');
    }
    sh.label(ctx, escaped ? 'Petani itu masih mencarimu di ladang...' : 'Coba lagi — lompat pagarnya, tunduk di bawah pisaunya!', ox + W / 2, oy + 478, 17, '#fff', '#3a2417');
    paintButtons(ctx, view, screen);
    sh.label(ctx, 'Tekan Enter untuk main lagi', ox + W / 2, oy + 640, 16, '#f3ead2', '#3a2417');
  }

  NS.draw.screens = { draw: draw };
})();
