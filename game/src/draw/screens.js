// Layar judul, jeda, tertangkap, dan lolos.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.screens = (() => {
  const { colors, goalMeters, pxPerMeter } = KK.CONFIG;
  const { box, line, label, star, oval, glow } = KK.draw.shapes;

  const buttons = (ctx, state, view) => {
    for (const b of KK.ui.buttons(state)) KK.draw.hud.button(ctx, b, view, b.id === 'start' || b.id === 'resume' || (b.id === 'restart' && state !== 'paused'));
  };

  const dim = (ctx, area, alpha) => {
    ctx.fillStyle = `rgba(22, 8, 20, ${alpha})`;
    ctx.fillRect(area.left, area.top, area.right - area.left, area.bottom - area.top);
  };

  function board(ctx, x, y, w, h) {
    box(ctx, x, y + 8, w, h, 24, 'rgba(25, 8, 2, 0.45)'); box(ctx, x, y, w, h, 24, '#6f3f1f', colors.ink, 5);
    box(ctx, x + 11, y + 11, w - 22, h - 22, 17, colors.panel, colors.gold, 3);
    for (const [px, py] of [[x + 24, y + 24], [x + w - 24, y + 24], [x + 24, y + h - 24], [x + w - 24, y + h - 24]]) {
      oval(ctx, px, py, 5, 5, colors.gold, colors.ink, 2);
    }
  }

  function title(ctx, view) {
    board(ctx, 218, 14, 844, 164);
    const bob = Math.sin(view.time * 2.4) * 3;
    label(ctx, 'KALKUN KABUR', 640, 82 + bob, 96, colors.gold, 'center', 0.2);
    label(ctx, 'Lari 500 meter sebelum jadi hidangan Thanksgiving!', 640, 144, 29, colors.cream);
    board(ctx, 700, 194, 564, 390); label(ctx, 'CARA MAIN', 982, 232, 34, colors.ok);
    const rows = [
      ['LOMPAT 2x', 'Spasi / W / ↑', 'klik kiri'],
      ['SELIP', 'S / ↓', 'tahan klik kanan'],
      ['SPRINT', 'D / →', 'tombol SPRINT'],
      ['JEDA · BISU', 'P · M', 'tombol pojok'],
    ];
    label(ctx, 'KEYBOARD', 916, 267, 17, colors.gold, 'left'); label(ctx, 'MOUSE', 1086, 267, 17, colors.gold, 'left');
    rows.forEach(([action, keys, mouse], i) => {
      const y = 297 + i * 34;
      label(ctx, action, 724, y, 23, colors.cream, 'left'); label(ctx, keys, 916, y, 21, '#ffffff', 'left');
      label(ctx, mouse, 1086, y, 19, '#ffffff', 'left');
    });
    line(ctx, [[726, 430], [1238, 430]], colors.gold, 2);
    label(ctx, 'Pungut jagung: 10 beruntun = KOMBO!', 982, 452, 22, colors.gold); buttons(ctx, 'title', view);
    label(ctx, `tekan ENTER  ·  skor terbaik: ${view.best}`, 640, 662, 28, colors.cream);
    label(ctx, 'Hindari oven, pisau, pagar, jerami, jebakan, lumpur — dan petani!', 640, 698, 21, colors.gold);
  }

  function paused(ctx, area, view) {
    dim(ctx, area, 0.55); board(ctx, 420, 208, 440, 388);
    label(ctx, 'JEDA', 640, 272, 70, colors.gold); buttons(ctx, 'paused', view);
  }

  function result(ctx, area, session, view, state) {
    const won = state === 'escaped';
    dim(ctx, area, 0.12);
    if (won) {
      glow(ctx, 330, 420, 340, 'rgba(255, 240, 150, 0.2)');
      for (let i = 0; i < 7; i++) star(ctx, 80 + i * 90, 170 + (i % 3) * 52, 16 + (i % 2) * 8, colors.gold, view.time + i);
    }
    board(ctx, 636, 26, 624, 628);
    label(ctx, won ? 'LOLOS!' : 'TERTANGKAP!', 948, 102, won ? 100 : 78, won ? colors.ok : colors.danger);
    label(ctx, session.reason, 948, 168, 26, colors.cream); label(ctx, 'SKOR AKHIR', 948, 216, 27, colors.cream);
    label(ctx, String(session.score), 948, 284, 100, colors.gold);
    const record = view.record;
    label(ctx, record ? '★ REKOR BARU! ★' : `Skor terbaik: ${view.best}`, 948, 355, 32, record ? colors.ok : '#ffffff');
    const stats = [
      ['JARAK', `${Math.min(goalMeters, Math.floor(session.runner.x / pxPerMeter))} m`],
      ['JAGUNG', String(session.corn)],
      ['BERUNTUN', String(session.bestStreak)],
    ];
    stats.forEach(([name, value], i) => {
      const x = 668 + i * 190;
      box(ctx, x, 390, 180, 100, 14, 'rgba(120, 66, 28, 0.9)', colors.gold, 2.5);
      label(ctx, name, x + 90, 416, 21, colors.cream); label(ctx, value, x + 90, 458, 44, '#ffffff');
    });
    label(ctx, won ? `Bonus lolos + ${session.hearts} hati tersisa` : 'Coba lagi, kalkun!', 948, 518, 23, colors.gold);
    // Tombol berada di dalam papan hasil.
    buttons(ctx, state, view); label(ctx, 'tekan ENTER untuk main lagi', 948, 628, 19, colors.cream);
  }

  function draw(ctx, area, view) {
    if (view.state === 'title') title(ctx, view);
    else if (view.state === 'paused') paused(ctx, area, view);
    else if (view.state === 'caught' || view.state === 'escaped') result(ctx, area, view.session, view, view.state);
  }

  return { draw };
})();
