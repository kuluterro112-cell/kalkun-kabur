// HUD permainan: skor, jarak, nyawa, kombo, jarak petani, dan tombol sentuh mouse.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.hud = (() => {
  const { colors, goalMeters, pxPerMeter, farmer, score, sprint } = KK.CONFIG;
  const { oval, poly, box, line, label, star, paint } = KK.draw.shapes;

  const panel = (ctx, x, y, w, h) => box(ctx, x, y, w, h, 18, colors.panel, colors.gold, 3);

  function heart(ctx, x, y, size, full) {
    ctx.beginPath(); ctx.moveTo(x, y + size);
    ctx.bezierCurveTo(x - size * 1.7, y - size * 0.1, x - size * 0.8, y - size * 1.35, x, y - size * 0.45);
    ctx.bezierCurveTo(x + size * 0.8, y - size * 1.35, x + size * 1.7, y - size * 0.1, x, y + size);
    paint(ctx, full ? colors.danger : '#4a2d28', full ? colors.cream : '#7d5a4c', 3.5);
    if (full) oval(ctx, x - size * 0.5, y - size * 0.4, size * 0.22, size * 0.16, '#ffd0c8');
  }

  function scorePanel(ctx, session, best) {
    panel(ctx, 16, 14, 286, 104); label(ctx, 'SKOR', 34, 38, 24, colors.cream, 'left');
    label(ctx, String(session.score), 34, 84, 56, colors.gold, 'left');
    label(ctx, `TERBAIK ${Math.max(best, session.score)}`, 286, 38, 18, colors.cream, 'right');
  }

  function distancePanel(ctx, session) {
    const meters = Math.min(goalMeters, Math.floor(session.runner.x / pxPerMeter));
    const done = meters / goalMeters;
    panel(ctx, 318, 14, 602, 104); label(ctx, 'JARAK', 342, 46, 24, colors.cream, 'left');
    label(ctx, `${meters} / ${goalMeters} m`, 619, 48, 46, '#ffffff');
    label(ctx, meters < KK.CONFIG.forest.from ? 'PETERNAKAN' : 'HUTAN PINUS', 896, 46, 19, colors.ok, 'right');
    box(ctx, 342, 84, 526, 18, 9, '#2a130a', colors.cream, 2.5);
    const split = KK.CONFIG.forest.from / goalMeters;
    if (done > 0.005) {
      const fill = ctx.createLinearGradient(342, 0, 868, 0);
      fill.addColorStop(0, '#ffb02e'); fill.addColorStop(split, '#ffd23f');
      fill.addColorStop(1, '#58c46a'); box(ctx, 344, 86, Math.max(14, 522 * done), 14, 7, fill);
    }
    const mark = 344 + 522 * done;
    oval(ctx, mark, 91, 13, 12, colors.feather, colors.cream, 3);
    poly(ctx, [[mark + 10, 87], [mark + 21, 92], [mark + 10, 96]], colors.beak);
    line(ctx, [[889, 105], [889, 72]], colors.cream, 4);
    poly(ctx, [[891, 72], [914, 80], [891, 89]], colors.ok, colors.ink, 2);
  }

  function lifePanel(ctx, session) {
    panel(ctx, 936, 14, 328, 104); label(ctx, 'NYAWA', 954, 40, 22, colors.cream, 'left');
    for (let i = 0; i < KK.CONFIG.hearts; i++) {
      const beat = session.hearts === 1 && i === 0 ? 1 + Math.abs(Math.sin(session.time * 7)) * 0.18 : 1;
      heart(ctx, 1096 + i * 58, 42, 21 * beat, i < session.hearts);
    }
    const hot = session.multiplier > 1;
    label(ctx, 'KOMBO', 954, 91, 22, colors.cream, 'left');
    label(ctx, `x${session.multiplier}`, 1076, 90, hot ? 42 : 34, hot ? colors.ok : '#ffffff');
    const filled = session.multiplier >= score.comboMax ? score.comboStep : session.streak % score.comboStep;
    for (let i = 0; i < score.comboStep; i++) {
      box(ctx, 1114 + i * 14, 78, 10, 26, 4, i < filled ? colors.gold : '#4a2d28', colors.ink, 2);
    }
  }

  function farmerPanel(ctx, session) {
    const gap = session.runner.shownGap;
    const room = Math.max(0, Math.min(1, (gap - farmer.catchGap) / (farmer.maxGap - farmer.catchGap)));
    const close = room < 0.38;
    panel(ctx, 16, 128, 286, 54);
    label(ctx, close ? 'PETANI DEKAT!' : 'PETANI', 32, 156, 21, close ? colors.danger : colors.cream, 'left');
    const x = close ? 214 : 130;
    const w = close ? 72 : 156;
    box(ctx, x, 145, w, 20, 10, '#2a130a', colors.cream, 2);
    if (room > 0.02) box(ctx, x + 2, 147, (w - 4) * room, 16, 8, close ? colors.danger : colors.ok);
    if (close) {
      const pulse = 0.35 + Math.abs(Math.sin(session.time * 6)) * 0.3;
      const edge = ctx.createLinearGradient(0, 0, 190, 0);
      edge.addColorStop(0, `rgba(255, 40, 20, ${pulse})`); edge.addColorStop(1, 'rgba(255, 40, 20, 0)');
      ctx.fillStyle = edge; ctx.fillRect(0, 190, 190, 420);
    }
  }

  function icon(ctx, id, x, y, muted) {
    const c = colors.cream;
    if (id === 'jump') poly(ctx, [[x - 15, y + 9], [x, y - 13], [x + 15, y + 9]], c, colors.ink, 3);
    if (id === 'duck') poly(ctx, [[x - 15, y - 9], [x, y + 13], [x + 15, y - 9]], c, colors.ink, 3);
    if (id === 'sprint') {
      for (const dx of [-11, 7]) poly(ctx, [[x + dx - 8, y - 13], [x + dx + 11, y], [x + dx - 8, y + 13]], c, colors.ink, 3);
    }
    if (id === 'pause') for (const dx of [-10, 4]) box(ctx, x + dx, y - 14, 7, 28, 2, c, colors.ink, 2);
    if (id === 'mute') {
      poly(ctx, [[x - 18, y - 7], [x - 9, y - 7], [x + 2, y - 16], [x + 2, y + 16], [x - 9, y + 7], [x - 18, y + 7]], c, colors.ink, 2.5);
      if (muted) {
        line(ctx, [[x + 8, y - 8], [x + 22, y + 8]], colors.danger, 5);
        line(ctx, [[x + 22, y - 8], [x + 8, y + 8]], colors.danger, 5);
      } else {
        for (const r of [9, 17]) { ctx.beginPath(); ctx.arc(x + 4, y, r, -0.8, 0.8); paint(ctx, null, c, 3.5); }
      }
    }
  }

  // Gambar satu tombol; dipakai juga oleh layar judul, jeda, dan akhir.
  function button(ctx, b, view, primary = false) {
    const hover = view.hover === b.id;
    const fill = primary ? (hover ? '#ffb23d' : '#f1881b') : hover ? 'rgba(130, 68, 30, 0.95)' : colors.panel;
    box(ctx, b.x, b.y + 5, b.w, b.h, 18, 'rgba(25, 8, 2, 0.5)');
    box(ctx, b.x, b.y - (hover ? 2 : 0), b.w, b.h, 18, fill, hover ? colors.cream : colors.gold, 3.5);
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2 - (hover ? 2 : 0);
    if (b.id === 'pause' || b.id === 'mute') {
      icon(ctx, b.id, cx, cy, view.muted);
    } else if (b.id === 'jump' || b.id === 'duck' || b.id === 'sprint') {
      icon(ctx, b.id, b.x + 38, cy, false); label(ctx, b.label, b.x + 118, cy - 10, 27);
      label(ctx, { jump: 'Spasi / klik', duck: 'S / klik kanan', sprint: 'D / →' }[b.id], b.x + 118, cy + 19, 16, colors.gold);
    } else {
      label(ctx, b.label, cx, cy + 1, primary ? 34 : 28);
    }
  }

  function draw(ctx, session, view) {
    scorePanel(ctx, session, view.best); distancePanel(ctx, session);
    lifePanel(ctx, session); farmerPanel(ctx, session);
    for (const b of KK.ui.buttons('playing')) {
      button(ctx, b, view);
      const wait = session.runner.sprintCooldown / sprint.cooldown;
      if (b.id === 'sprint') {
        if (wait > 0) box(ctx, b.x + 4, b.y + 4, (b.w - 8) * wait, b.h - 8, 14, 'rgba(10, 4, 2, 0.66)');
        else star(ctx, b.x + b.w - 14, b.y + 4, 13, colors.ok, session.time * 3);
      }
    }
  }

  return { draw, button, heart };
})();
