// Bahaya di jalur (oven, pisau ukir, pagar, jerami, jebakan, lumpur), biji jagung, dan gerbang lolos.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.hazards = (() => {
  const { colors } = KK.CONFIG;
  const { oval, poly, box, line, limb, paint, glow, vertical, label } = KK.draw.shapes;

  function flame(ctx, x, y, width, height, lean, color) {
    ctx.beginPath(); ctx.moveTo(x - width, y);
    ctx.bezierCurveTo(x - width * 1.2, y - height * 0.45, x + lean * 0.3, y - height * 0.5, x + lean, y - height);
    ctx.bezierCurveTo(x + width * 0.2, y - height * 0.55, x + width * 1.3, y - height * 0.4, x + width, y);
    paint(ctx, color);
  }

  function oven(ctx, x, ground, time) {
    glow(ctx, x, ground - 80, 150, 'rgba(255, 130, 30, 0.5)');
    for (const [tint, size] of [['#e8351c', 1], ['#ff8a1a', 0.72], ['#ffe14a', 0.42]]) {
      [-32, -13, 8, 29].forEach((dx, i) => {
        const wave = Math.sin(time * 13 + i * 2.1 + size * 4);
        flame(ctx, x + dx, ground - 92, 17 * size, (52 + wave * 13 + (i % 2) * 12) * size, wave * 11, tint);
      });
    }
    limb(ctx, [[x - 34, ground - 8], [x - 38, ground - 1]], '#3a3f4a', 9);
    limb(ctx, [[x + 34, ground - 8], [x + 38, ground - 1]], '#3a3f4a', 9);
    const steel = vertical(ctx, ground - 94, ground - 8, [[0, '#8b93a3'], [1, '#3d4250']]);
    box(ctx, x - 48, ground - 92, 96, 84, 9, steel, colors.ink, 4);
    box(ctx, x - 53, ground - 98, 106, 13, 5, '#b9c1cd', colors.ink, 3.5);
    for (const dx of [-30, -10, 10]) oval(ctx, x + dx, ground - 73, 6, 6, colors.cream, colors.ink, 2.5);
    oval(ctx, x + 31, ground - 73, 6, 6, colors.danger, colors.ink, 2.5);
    box(ctx, x - 37, ground - 61, 74, 44, 6, '#2b2e38', colors.ink, 3);
    const heat = 0.8 + Math.sin(time * 17) * 0.2;
    ctx.globalAlpha = heat;
    box(ctx, x - 29, ground - 50, 58, 27, 5, vertical(ctx, ground - 50, ground - 23, [[0, '#ffe46b'], [1, '#e2451b']]));
    ctx.globalAlpha = 1; line(ctx, [[x - 29, ground - 36], [x + 29, ground - 36]], 'rgba(60, 20, 10, 0.6)', 3);
    limb(ctx, [[x - 24, ground - 56], [x + 24, ground - 56]], '#e5e9ef', 4);
  }

  function knife(ctx, x, y, time, phase, ground) {
    oval(ctx, x, ground + 2, 34, 7, 'rgba(30, 10, 5, 0.32)'); glow(ctx, x, y, 80, 'rgba(255, 244, 214, 0.35)');
    const angle = time * 7 + phase;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.arc(x, y, 54 - i * 10, angle + 3.4 + i * Math.PI, angle + 5.1 + i * Math.PI);
      ctx.lineCap = 'round'; paint(ctx, null, `rgba(255, 255, 255, ${0.75 - i * 0.3})`, 5);
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(34, -12);
    ctx.quadraticCurveTo(56, -9, 66, 3); ctx.quadraticCurveTo(34, 17, -8, 11); ctx.closePath();
    paint(ctx, vertical(ctx, -13, 14, [[0, '#8d9bb0'], [0.45, '#f7fbff'], [1, '#b9c6d8']]), colors.ink, 3.5);
    line(ctx, [[0, -6], [46, -5]], '#ffffff', 2.5); box(ctx, -15, -13, 10, 26, 3, '#c9ced8', colors.ink, 2.5);
    box(ctx, -52, -10, 38, 20, 8, '#7a3f1d', colors.ink, 3.5);
    for (const dx of [-43, -27]) oval(ctx, dx, 0, 3.5, 3.5, colors.gold);
    ctx.restore();
  }

  function fence(ctx, x, ground) {
    for (const dy of [-52, -24]) box(ctx, x - 36, ground + dy, 72, 11, 3, colors.woodDark, colors.ink, 3);
    for (const dx of [-24, 0, 24]) {
      poly(ctx, [[x + dx - 9, ground], [x + dx - 9, ground - 66], [x + dx, ground - 78], [x + dx + 9, ground - 66], [x + dx + 9, ground]], colors.wood, colors.ink, 3.5);
      line(ctx, [[x + dx - 3, ground - 60], [x + dx - 3, ground - 8]], '#e0a566', 2.5);
      oval(ctx, x + dx + 2, ground - 46, 2.5, 2.5, colors.ink); oval(ctx, x + dx + 2, ground - 18, 2.5, 2.5, colors.ink);
    }
  }

  function straw(ctx, x, y, w, h, seed) {
    for (let i = 0; i < 26; i++) {
      const px = x + ((i * 47 + seed) % w);
      const py = y + ((i * 29 + seed * 3) % h);
      line(ctx, [[px, py], [px + 11, py - 4 + (i % 3) * 4]], i % 2 ? '#ffdc72' : colors.hayDark, 2);
    }
  }

  // Tumpukan jerami berlubang: bisa dilompati atau diselip lewat terowongannya.
  function hay(ctx, x, ground) {
    const bale = (bx, by, w, h) => {
      box(ctx, bx, by, w, h, 10, colors.hay, colors.ink, 3.5); straw(ctx, bx + 4, by + 8, w - 16, h - 14, Math.round(w));
    };
    box(ctx, x - 44, ground - 64, 88, 64, 4, 'rgba(70, 36, 8, 0.45)'); bale(x - 70, ground - 62, 30, 62);
    bale(x + 40, ground - 62, 30, 62); bale(x - 66, ground - 104, 132, 44);
    for (const dx of [-30, 30]) line(ctx, [[x + dx, ground - 102], [x + dx, ground - 62]], colors.shirt, 5);
    oval(ctx, x, ground - 110, 34, 11, colors.hay, colors.ink, 3);
    poly(ctx, [[x - 13, ground - 40], [x + 13, ground - 40], [x, ground - 20]], colors.cream, colors.ink, 3);
    label(ctx, '↓', x, ground - 33, 17, colors.ink, 'center', 0);
  }

  function trap(ctx, x, ground, time) {
    oval(ctx, x, ground - 3, 36, 8, '#555b66', colors.ink, 3);
    for (const side of [-1, 1]) {
      const points = [[x + side * 33, ground - 5]];
      for (let i = 0; i <= 4; i++) {
        points.push([x + side * (31 - i * 6), ground - 14 - i * 4], [x + side * (24 - i * 6), ground - 12 - i * 3]);
      }
      points.push([x + side * 3, ground - 6]); poly(ctx, points, '#c3cbd6', colors.ink, 2.5);
    }
    oval(ctx, x, ground - 7, 8, 5, Math.sin(time * 8) > 0 ? colors.danger : '#8d2017', colors.ink, 2);
    for (let i = 0; i < 4; i++) oval(ctx, x + 40 + i * 10, ground - 2, 7, 4, null, '#9aa3b0', 3);
  }

  function mud(ctx, x, ground, time) {
    oval(ctx, x, ground + 7, 88, 17, '#4a2b16', colors.ink, 3); oval(ctx, x - 8, ground + 5, 70, 11, '#6b4122');
    oval(ctx, x - 34, ground + 2, 22, 3.5, 'rgba(255, 220, 170, 0.5)');
    for (let i = 0; i < 4; i++) {
      const grow = (time * 1.3 + i * 0.27) % 1;
      oval(ctx, x - 48 + i * 32, ground + 5 - grow * 7, 3 + grow * 6, 3 + grow * 5, '#8a5a30', colors.ink, 1.5);
    }
  }

  function corn(ctx, x, y, time, phase) {
    const bob = Math.sin(time * 5 + phase) * 4;
    glow(ctx, x, y + bob, 30, 'rgba(255, 232, 100, 0.6)'); ctx.save();
    ctx.translate(x, y + bob); ctx.rotate(Math.sin(time * 3 + phase) * 0.25); ctx.beginPath();
    ctx.moveTo(0, 17); ctx.bezierCurveTo(-9, 12, -17, -8, -9, -14); ctx.quadraticCurveTo(0, -20, 9, -14);
    ctx.bezierCurveTo(17, -8, 9, 12, 0, 17); paint(ctx, colors.gold, colors.ink, 3); oval(ctx, 0, 10, 4, 6, colors.cream);
    oval(ctx, -5, -8, 3, 5, '#fff8c4', null, 0, 0.5); ctx.restore();
  }

  function finishGate(ctx, x, ground, time) {
    for (const side of [-1, 1]) box(ctx, x + side * 120 - 14, ground - 270, 28, 270, 6, colors.wood, colors.ink, 4);
    for (let i = 0; i < 10; i++) {
      const fx = x - 118 + i * 24;
      const flutter = Math.sin(time * 6 + i) * 5;
      poly(ctx, [[fx, ground - 208], [fx + 22, ground - 208], [fx + 11, ground - 180 + flutter]], i % 2 ? colors.gold : colors.ok, colors.ink, 2);
    }
    box(ctx, x - 158, ground - 290, 316, 80, 12, colors.cream, colors.ink, 5);
    label(ctx, 'LOLOS!', x, ground - 250, 58, colors.ok);
  }

  function draw(ctx, obstacle, x, ground, time) {
    if (obstacle.type === 'oven') oven(ctx, x, ground, time + obstacle.phase);
    else if (obstacle.type === 'fence') fence(ctx, x, ground);
    else if (obstacle.type === 'hay') hay(ctx, x, ground);
    else if (obstacle.type === 'trap') trap(ctx, x, ground, time);
    else if (obstacle.type === 'mud') mud(ctx, x, ground, time);
    else {
      const area = KK.physics.hazardBox(obstacle, time);
      knife(ctx, x, ground - (area.low + area.high) / 2, time, obstacle.phase, ground);
    }
  }

  return { draw, corn, finishGate };
})();
