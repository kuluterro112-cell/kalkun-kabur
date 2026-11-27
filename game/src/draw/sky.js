// Langit senja yang berubah gelap saat masuk hutan: matahari, awan, bintang, burung, bukit.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.sky = (() => {
  const { colors, view: stage } = KK.CONFIG;
  const { oval, poly, line, vertical, glow, paint } = KK.draw.shapes;
  const wrap = (value, size) => ((value % size) + size) % size;

  function cloud(ctx, x, y, size) {
    ctx.beginPath(); ctx.ellipse(x, y, 90 * size, 17 * size, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 28 * size, y - 12 * size, 38 * size, 22 * size, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 24 * size, y - 16 * size, 44 * size, 27 * size, 0, 0, Math.PI * 2);
    paint(ctx, 'rgba(255, 190, 160, 0.55)');
    oval(ctx, x + 4 * size, y + 6 * size, 74 * size, 9 * size, 'rgba(255, 226, 170, 0.6)');
  }

  function ridge(ctx, area, scroll, baseY, height, color, pines) {
    const points = [[area.left, stage.groundY]];
    for (let x = area.left; x <= area.right + 40; x += 40) {
      const u = (x + scroll) / 190;
      const y = baseY - (Math.sin(u) * 0.55 + Math.sin(u * 2.3 + 1.7) * 0.3 + 0.5) * height;
      points.push([x, y]);
    }
    points.push([area.right + 40, stage.groundY]); poly(ctx, points, color);
    if (pines <= 0) return;
    const first = Math.floor((area.left + scroll) / 34);
    for (let i = first; i * 34 - scroll < area.right + 40; i++) {
      const x = i * 34 - scroll;
      const u = (x + scroll) / 190;
      const y = baseY - (Math.sin(u) * 0.55 + Math.sin(u * 2.3 + 1.7) * 0.3 + 0.5) * height + 8;
      const tall = (24 + KK.random.hash(i, 4) * 40) * pines;
      poly(ctx, [[x - 15, y], [x, y - tall], [x + 15, y]], color);
    }
  }

  function draw(ctx, area, scroll, forest, time) {
    const width = area.right - area.left;
    const height = area.bottom - area.top;
    ctx.fillStyle = vertical(ctx, 0, stage.groundY, colors.sky); ctx.fillRect(area.left, area.top, width, height);
    ctx.globalAlpha = forest; ctx.fillStyle = vertical(ctx, 0, stage.groundY, colors.nightSky);
    ctx.fillRect(area.left, area.top, width, height);
    for (let i = 0; i < 70; i++) {
      const x = area.left + KK.random.hash(i, 1) * width;
      const y = area.top + KK.random.hash(i, 2) * 300;
      ctx.globalAlpha = forest * (0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + i))); oval(ctx, x, y, 1.8, 1.8, '#ffffff');
    }
    ctx.globalAlpha = 1;
    const sunY = 282 + forest * 110;
    glow(ctx, 885, sunY, 330, 'rgba(255, 214, 120, 0.75)'); oval(ctx, 885, sunY, 78, 78, colors.sun);
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 331 - scroll * 0.03 - time * 7, 1900) - 300;
      cloud(ctx, x, 168 + KK.random.hash(i, 3) * 140, 0.6 + KK.random.hash(i, 8) * 0.6);
    }
    for (let i = 0; i < 5; i++) {
      const x = wrap(640 + i * 46 - scroll * 0.02 - time * 24, 1700) - 200;
      const y = 214 + (i % 3) * 22;
      const flap = Math.sin(time * 6 + i) * 6;
      line(ctx, [[x - 11, y - flap], [x, y + 3], [x + 11, y - flap]], 'rgba(60, 20, 40, 0.7)', 3);
    }
    ridge(ctx, area, scroll * 0.07 + 300, 462, 105, colors.farHill, forest * 0.7);
    ridge(ctx, area, scroll * 0.16, 520, 80, colors.nearHill, 0); ctx.globalAlpha = forest;
    ridge(ctx, area, scroll * 0.16, 520, 80, colors.forestHill, 1.5); ctx.globalAlpha = 1;
  }

  return { draw, wrap };
})();
