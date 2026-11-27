// Petani bertopi jerami dengan garpu rumput, plus jaring untuk adegan tertangkap.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.farmer = (() => {
  const { colors } = KK.CONFIG;
  const { oval, poly, box, limb, line, paint } = KK.draw.shapes;

  function leg(ctx, hipX, phase, color) {
    const swing = Math.sin(phase);
    const lift = Math.max(0, Math.cos(phase));
    const foot = [hipX + swing * 48, -12 - lift * 34];
    const knee = [(hipX + foot[0]) / 2 + 17, -52 - lift * 18];
    limb(ctx, [[hipX, -90], knee, foot], color, 22);
    oval(ctx, foot[0] + 9, foot[1] + 4, 21, 11, '#5a3417', colors.ink, 3, -lift * 0.3);
  }

  function pitchfork(ctx, angle) {
    ctx.save(); ctx.translate(34, -116); ctx.rotate(angle);
    limb(ctx, [[-88, 0], [66, 0]], colors.wood, 7);
    const metal = '#dfe6ee';
    limb(ctx, [[66, -20], [66, 20]], metal, 6);
    for (const offset of [-20, 0, 20]) {
      ctx.beginPath(); ctx.moveTo(66, offset); ctx.quadraticCurveTo(88, offset, 112, offset * 0.8 - 5);
      ctx.lineCap = 'round'; paint(ctx, null, colors.ink, 10);
      paint(ctx, null, metal, 5);
    }
    ctx.restore();
  }

  function torso(ctx) {
    const shirt = [[-30, -94], [22, -92], [52, -140], [44, -160], [4, -164], [-16, -148]];
    poly(ctx, shirt, colors.shirt, colors.ink, 4); ctx.save();
    ctx.clip();
    for (let i = -60; i < 70; i += 17) {
      line(ctx, [[i, -176], [i - 16, -80]], 'rgba(90, 10, 20, 0.5)', 5);
      line(ctx, [[-50, -100 - (i + 60) * 0.55], [70, -108 - (i + 60) * 0.55]], 'rgba(255, 214, 190, 0.28)', 3);
    }
    ctx.restore();
    poly(ctx, [[-31, -100], [24, -96], [42, -126], [12, -138], [-6, -118], [-26, -122]], colors.overall, colors.ink, 3.5);
    limb(ctx, [[14, -135], [20, -160]], colors.overall, 7); oval(ctx, 16, -130, 4, 4, colors.gold, colors.ink, 1.5);
    box(ctx, 2, -120, 20, 15, 3, null, '#7fa6da', 2);
  }

  function hat(ctx) {
    ctx.save(); ctx.translate(40, -208); ctx.rotate(-0.1);
    oval(ctx, 0, 4, 55, 12, colors.straw, colors.ink, 3.5); ctx.beginPath(); ctx.moveTo(-28, 2);
    ctx.bezierCurveTo(-28, -38, 28, -38, 28, 2); ctx.quadraticCurveTo(0, 11, -28, 2);
    paint(ctx, colors.straw, colors.ink, 3.5); line(ctx, [[-26, -3], [0, 3], [26, -3]], colors.shirt, 8);
    for (let i = -42; i <= 42; i += 14) line(ctx, [[i, 7], [i + 6, 12]], colors.hayDark, 2);
    for (let i = -14; i <= 14; i += 14) line(ctx, [[i, -24], [i * 1.3, -10]], colors.hayDark, 2);
    ctx.restore();
  }

  function face(ctx, shouting, happy) {
    oval(ctx, 40, -182, 28, 29, colors.skin, colors.ink, 3.5); oval(ctx, 22, -180, 7, 9, colors.skin, colors.ink, 2.5);
    oval(ctx, 53, -187, 7, 7, '#ffffff', colors.ink, 2); oval(ctx, 56, -186, 3.2, 3.6, colors.ink);
    line(ctx, happy ? [[43, -198], [63, -200]] : [[42, -201], [64, -192]], colors.ink, 5);
    oval(ctx, 68, -177, 12, 9, '#d98a63', colors.ink, 2.5, 0.25);
    if (shouting || happy) {
      oval(ctx, 52, -162, 11, shouting ? 11 : 8, '#4a0f12', colors.ink, 2.5);
      line(ctx, [[45, -167], [59, -167]], '#ffffff', 4);
    }
    ctx.beginPath(); ctx.moveTo(66, -171); ctx.quadraticCurveTo(52, -176, 34, -161);
    ctx.quadraticCurveTo(48, -164, 56, -166); ctx.quadraticCurveTo(66, -158, 76, -165);
    ctx.quadraticCurveTo(74, -171, 66, -171); paint(ctx, '#6b3a1c', colors.ink, 2);
  }

  // x,y = telapak kaki. pose: stride, time, shouting, happy, still.
  function draw(ctx, x, y, pose, scale = 1) {
    const cycle = pose.still ? 0.9 : pose.stride * Math.PI;
    const bounce = pose.still ? 0 : -Math.abs(Math.cos(cycle)) * 8;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    leg(ctx, -10, cycle + Math.PI, '#24487c'); ctx.translate(0, bounce);
    limb(ctx, [[6, -150], [-26, -126], [-12, -108]], '#9c2f2a', 16); ctx.translate(0, -bounce);
    leg(ctx, 4, cycle, colors.overall); ctx.translate(0, bounce);
    torso(ctx); face(ctx, pose.shouting, pose.happy);
    hat(ctx);
    const jab = pose.still ? -0.5 : Math.sin(pose.time * 8) * 0.07 - 0.08;
    pitchfork(ctx, jab); limb(ctx, [[30, -148], [24, -116], [54, -116 + jab * 20]], colors.shirt, 17);
    oval(ctx, 57, -116 + jab * 20, 10, 10, colors.skin, colors.ink, 3); ctx.restore();
  }

  // Jaring dengan gagang dari tangan petani, menangkup badan kalkun; kepalanya menyembul.
  function net(ctx, fromX, x, y, time) {
    const sway = Math.sin(time * 5) * 3;
    ctx.save(); limb(ctx, [[fromX, y - 118], [x - 92, y - 128 + sway]], colors.wood, 8); ctx.beginPath();
    ctx.moveTo(x - 128, y); ctx.bezierCurveTo(x - 140, y - 180 + sway, x + 38, y - 180 + sway, x + 44, y); ctx.closePath();
    paint(ctx, null, colors.ink, 9); paint(ctx, null, '#f3e2b4', 4.5);
    ctx.clip();
    for (let i = -190; i <= 190; i += 38) {
      line(ctx, [[x + i, y], [x + i + 120, y - 180]], 'rgba(255, 238, 196, 0.7)', 2);
      line(ctx, [[x + i, y], [x + i - 120, y - 180]], 'rgba(255, 238, 196, 0.7)', 2);
    }
    ctx.restore();
  }

  return { draw, net };
})();
