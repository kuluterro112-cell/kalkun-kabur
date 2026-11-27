// Kalkun gemuk: ekor mengembang, sayap mengepak, pial merah, kaki oranye.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.turkey = (() => {
  const { colors } = KK.CONFIG;
  const { oval, poly, limb, line, paint, star } = KK.draw.shapes;
  const RUN = { body: [-4, -62, 52, 44], head: [56, -124], tail: [-36, -68, 1], neck: [26, -72] };
  const DUCK = { body: [-6, -31, 60, 27], head: [68, -44], tail: [-48, -32, 0.62], neck: [32, -32] };

  function leg(ctx, hipX, hipY, swing, lift, sliding) {
    const footX = sliding ? hipX + 46 : hipX + swing * 30;
    const footY = sliding ? -5 : -4 - lift * 22;
    const knee = [(hipX + footX) / 2 - 9, (hipY + footY) / 2 + 3];
    limb(ctx, [[hipX, hipY], knee, [footX, footY]], colors.leg, 7);
    for (const [dx, dy] of [[17, 3], [13, -5], [-9, 3]]) limb(ctx, [[footX, footY], [footX + dx, footY + dy]], colors.leg, 4);
  }

  function tail(ctx, [x, y, size], sway) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size < 1 ? 1.05 : 1, size);
    for (let i = 0; i < 9; i++) {
      const angle = -1.72 - i * 0.245 + sway * (i % 2 ? 1 : -1) * 0.5;
      ctx.save(); ctx.rotate(angle); oval(ctx, 48, 0, 42, 15, i % 2 ? colors.feather : colors.featherDark, colors.ink, 3);
      oval(ctx, 73, 0, 15, 12, colors.tip, colors.ink, 2); oval(ctx, 62, 0, 6, 11, colors.wattle);
      line(ctx, [[12, 0], [54, 0]], colors.featherLight, 3); ctx.restore();
    }
    ctx.restore();
  }

  function body(ctx, [x, y, rx, ry]) {
    const shade = ctx.createRadialGradient(x + 14, y - ry * 0.5, 6, x, y, rx * 1.25);
    shade.addColorStop(0, colors.featherLight); shade.addColorStop(0.55, colors.feather);
    shade.addColorStop(1, colors.featherDark); oval(ctx, x, y, rx, ry, shade, colors.ink, 4);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 4 - (row % 2); i++) {
        ctx.beginPath();
        ctx.arc(x - rx * 0.45 + i * rx * 0.3 + (row % 2) * 8, y - ry * 0.28 + row * ry * 0.34, rx * 0.13, 0.15, Math.PI - 0.15);
        paint(ctx, null, 'rgba(255, 214, 150, 0.55)', 2.5);
      }
    }
  }

  function wing(ctx, [x, y, , ry], angle) {
    ctx.save(); ctx.translate(x + 15, y - ry * 0.25); ctx.rotate(angle);
    ctx.scale(1, ry / 44); ctx.beginPath(); ctx.moveTo(8, -10);
    ctx.quadraticCurveTo(-30, -24, -62, 2); ctx.quadraticCurveTo(-46, 4, -52, 18); ctx.quadraticCurveTo(-34, 14, -36, 29);
    ctx.quadraticCurveTo(-18, 20, -14, 30); ctx.quadraticCurveTo(14, 20, 8, -10);
    paint(ctx, colors.featherDark, colors.ink, 3.5);
    for (const [fromY, toX, toY] of [[-6, -46, 3], [3, -38, 14], [11, -24, 21]]) {
      line(ctx, [[0, fromY], [toX, toY]], colors.featherLight, 3);
    }
    ctx.restore();
  }

  function head(ctx, [x, y], neck, pose) {
    limb(ctx, [neck, [neck[0] + 18, (neck[1] + y) / 2], [x - 5, y + 6]], '#d98f72', 22);
    for (const [dx, dy] of [[-16, 22], [-9, 28], [-18, 33]]) oval(ctx, x + dx, y + dy, 5, 5, colors.wattle);
    oval(ctx, x, y, 23, 22, '#e6a584', colors.ink, 3.5);
    const gape = pose.open;
    poly(ctx, [[x + 17, y + 3], [x + 40, y + 7 + gape], [x + 15, y + 13]], '#e08a17', colors.ink, 2.5);
    poly(ctx, [[x + 16, y - 9], [x + 45, y + 1 - gape * 0.4], [x + 17, y + 6]], colors.beak, colors.ink, 2.5);
    // Pial merah dan jambul daging yang bergoyang mengikuti lari.
    const swing = pose.swing * 6;
    ctx.beginPath(); ctx.moveTo(x + 12, y + 10);
    ctx.bezierCurveTo(x + 30 + swing, y + 20, x + 22 + swing, y + 45, x + 9 + swing, y + 36);
    ctx.bezierCurveTo(x + 2 + swing, y + 28, x + 7, y + 18, x + 5, y + 13); paint(ctx, colors.wattle, colors.ink, 2.5);
    ctx.beginPath(); ctx.moveTo(x + 15, y - 13); ctx.quadraticCurveTo(x + 36, y - 17, x + 36 + swing * 0.5, y + 10);
    ctx.quadraticCurveTo(x + 26, y - 5, x + 12, y - 6); paint(ctx, colors.wattle, colors.ink, 2);
    if (pose.dizzy) {
      line(ctx, [[x + 1, y - 13], [x + 15, y + 1]], colors.ink, 4);
      line(ctx, [[x + 15, y - 13], [x + 1, y + 1]], colors.ink, 4);
    } else {
      oval(ctx, x + 6, y - 6, 10, 11, '#ffffff', colors.ink, 2.5); oval(ctx, x + 9, y - 5, 4.5, 5.5, colors.ink);
      oval(ctx, x + 11, y - 8, 1.8, 1.8, '#ffffff');
      line(ctx, pose.happy ? [[x - 5, y - 20], [x + 14, y - 22]] : [[x - 6, y - 17], [x + 13, y - 24]], colors.ink, 4);
    }
  }

  // x,y = titik di antara kedua kaki pada tanah. pose: stride, time, air, duck, flap, tilt, dizzy, happy, scared.
  function draw(ctx, x, y, pose, scale = 1) {
    const shape = pose.duck ? DUCK : RUN;
    const cycle = pose.stride * Math.PI;
    const swing = pose.air ? 0.2 : Math.sin(cycle);
    const bounce = pose.air || pose.duck ? 0 : -Math.abs(Math.cos(cycle)) * 6;
    const flapping = pose.air || pose.happy || pose.flap > 0;
    const wingAngle = flapping ? Math.sin(pose.time * 27) * 0.85 + 0.25 : Math.sin(cycle * 2) * 0.16 - 0.08;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.rotate(pose.tilt || 0);
    const hip = pose.duck ? -22 : -32 + bounce;
    if (pose.air) leg(ctx, -16, hip, -0.9, 0.5, false);
    else leg(ctx, -16, hip, -swing, Math.max(0, -Math.cos(cycle)), pose.duck);
    ctx.translate(0, bounce); tail(ctx, shape.tail, Math.sin(pose.time * 9) * 0.05); ctx.translate(0, -bounce);
    if (pose.air) leg(ctx, 12, hip, -0.3, 0.8, false);
    else leg(ctx, 12, hip, swing, Math.max(0, Math.cos(cycle)), pose.duck);
    ctx.translate(0, bounce); body(ctx, shape.body);
    head(ctx, shape.head, shape.neck, {
      swing: Math.sin(cycle * 2), open: pose.scared || pose.dizzy || pose.happy ? 8 : 2 + Math.abs(swing) * 3,
      dizzy: pose.dizzy, happy: pose.happy,
    });
    wing(ctx, shape.body, wingAngle);
    if (pose.scared && !pose.dizzy) {
      for (const [dx, dy] of [[24, -168], [4, -156]]) {
        oval(ctx, shape.head[0] - 56 + dx, shape.head[1] + 124 + dy + Math.sin(pose.time * 12 + dx) * 4, 5, 8, '#9fe3ff', colors.ink, 2, 0.5);
      }
    }
    if (pose.dizzy) {
      for (let i = 0; i < 3; i++) {
        const a = pose.time * 4 + (i * Math.PI * 2) / 3;
        star(ctx, shape.head[0] + Math.cos(a) * 40, shape.head[1] - 34 + Math.sin(a) * 10, 11, colors.gold, a);
      }
    }
    ctx.restore();
  }

  return { draw };
})();
