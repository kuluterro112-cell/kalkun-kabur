// Penyusun gambar: menskalakan panggung ke layar lalu memanggil penggambar sesuai urutan lapisan.
window.KK = window.KK || {};

KK.render = (() => {
  const { CONFIG } = KK;
  const { view: stage, colors, pxPerMeter, goalMeters } = CONFIG;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function shadow(ctx, x, rx, height) {
    const fade = Math.max(0.25, 1 - height / 260);
    KK.draw.shapes.oval(ctx, x, stage.groundY + 5, rx * fade, 10 * fade, `rgba(35, 12, 4, ${0.4 * fade})`);
  }

  function bubble(ctx, x, y, text) {
    const { box, poly, label } = KK.draw.shapes;
    const w = text.length * 18 + 44;
    poly(ctx, [[x - 8, y + 22], [x - 26, y + 55], [x + 22, y + 24]], '#ffffff', colors.ink, 4);
    box(ctx, x - w / 2, y - 27, w, 54, 24, '#ffffff', colors.ink, 4);
    label(ctx, text, x, y + 1, 28, '#b3231c', 'center', 0);
  }

  function speedLines(ctx, y, time) {
    for (let i = 0; i < 9; i++) {
      const x = stage.turkeyX - 90 - ((time * 900 + i * 71) % 190);
      KK.draw.shapes.line(ctx, [[x, y - 14 - i * 14], [x - 55 - (i % 3) * 24, y - 14 - i * 14]], 'rgba(255, 255, 255, 0.75)', 4);
    }
  }

  function signPosts(ctx, session, area) {
    const { box, label } = KK.draw.shapes;
    for (let meters = 100; meters < goalMeters; meters += 100) {
      const x = KK.session.screenX(session, meters * pxPerMeter);
      if (x < area.left - 80 || x > area.right + 80) continue;
      box(ctx, x - 5, stage.groundY - 78, 10, 80, 2, colors.woodDark, colors.ink, 2.5);
      box(ctx, x - 48, stage.groundY - 112, 96, 40, 7, colors.cream, colors.ink, 3);
      label(ctx, `${meters} m`, x, stage.groundY - 91, 24, colors.ink, 'center', 0);
    }
  }

  function drawTrack(ctx, session, area, time) {
    const { hazards } = KK.draw;
    const visible = (x) => x > area.left - 180 && x < area.right + 180;
    signPosts(ctx, session, area);
    const gate = KK.session.screenX(session, KK.world.finishX);
    if (session.status !== 'escaped' && visible(gate - 160)) hazards.finishGate(ctx, gate, stage.groundY, time);
    for (const item of session.world.obstacles) {
      const x = KK.session.screenX(session, item.x);
      if (visible(x)) hazards.draw(ctx, item, x, stage.groundY, session.time);
    }
    for (const corn of session.world.corns) {
      const x = KK.session.screenX(session, corn.x);
      if (!corn.taken && visible(x)) hazards.corn(ctx, x, stage.groundY - corn.y, time, corn.phase);
    }
  }

  function drawChase(ctx, session, time) {
    const { turkey, farmer } = KK.draw;
    const r = session.runner;
    const caught = session.status === 'caught';
    const escaped = session.status === 'escaped';
    const ground = stage.groundY;
    const farmerX = caught ? stage.turkeyX - 250 : escaped ? 120 : stage.turkeyX - r.shownGap;
    const height = caught ? 0 : escaped ? Math.abs(Math.sin(time * 4.5)) * 80 : r.y;
    shadow(ctx, farmerX + 6, 74, 0);
    farmer.draw(ctx, farmerX, ground, {
      stride: r.stride * 0.78, time, shouting: Boolean(session.shout) || escaped, happy: caught, still: caught || escaped,
    });
    if (caught) KK.draw.shapes.glow(ctx, stage.turkeyX, ground - 80, 210, 'rgba(255, 236, 170, 0.7)');
    shadow(ctx, stage.turkeyX, 62, height);
    if (r.sprintTime > 0 && !caught && !escaped) speedLines(ctx, ground - r.y, time);
    const rising = !r.grounded && !caught && !escaped;
    ctx.globalAlpha = r.invulnerable > 0 && session.status === 'running' && Math.floor(session.time * 12) % 2 ? 0.45 : 1;
    turkey.draw(ctx, stage.turkeyX, ground - height, {
      stride: caught || escaped ? 0.5 : r.stride,
      time,
      air: rising || (escaped && height > 8),
      duck: r.ducking && !caught && !escaped,
      flap: r.flap,
      tilt: rising ? clamp(-r.vy * 0.00022, -0.2, 0.2) : r.sprintTime > 0 ? 0.09 : 0,
      dizzy: caught || (session.hurtTime > 0 && !escaped),
      happy: escaped,
      scared: r.shownGap < 210 && !escaped,
    }, escaped ? 1.2 : 1);
    ctx.globalAlpha = 1;
    if (caught) farmer.net(ctx, farmerX + 56, stage.turkeyX, ground + 4, time);
    if (session.shout && session.status === 'running') bubble(ctx, clamp(farmerX + 30, 120, 700), ground - 288, session.shout.text);
    if (escaped) bubble(ctx, 150, ground - 304, 'YAAAH...!');
  }

  // Layar judul: kalkun dan petani berlari di tempat sementara latar bergerak.
  function drawAttract(ctx, time) {
    const ground = stage.groundY;
    for (let i = 0; i < 2; i++) KK.draw.hazards.corn(ctx, 636 + i * 44, ground - 44 - i * 22, time, i * 2);
    shadow(ctx, 196, 84, 0); KK.draw.farmer.draw(ctx, 190, ground, { stride: time * 2.5, time, shouting: true }, 1.18);
    shadow(ctx, 508, 80, 0);
    for (let i = 0; i < 8; i++) {
      const age = (time * 2.1 + i / 8) % 1;
      KK.draw.shapes.oval(ctx, 440 - age * 120, ground - 6 - age * 26, 6 + age * 18, 5 + age * 13, `rgba(240, 205, 160, ${0.7 * (1 - age)})`);
    }
    KK.draw.turkey.draw(ctx, 510, ground, { stride: time * 3.2, time, scared: true }, 1.36);
    bubble(ctx, 214, ground - 338, 'KALKUNKU!');
  }

  function drawEffects(ctx, effects) {
    const { oval, box, star, label } = KK.draw.shapes;
    for (const p of effects.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1 - p.age / p.life) * 1.5));
      if (p.kind === 'dust') {
        oval(ctx, p.x, p.y, p.size * (1 + p.age * 1.8), p.size * (0.8 + p.age * 1.3), 'rgba(238, 200, 150, 0.7)');
      } else if (p.kind === 'feather') {
        oval(ctx, p.x, p.y, p.size, p.size * 0.38, p.tone > 0.7 ? colors.tip : colors.featherLight, colors.ink, 2, p.angle);
      } else if (p.kind === 'spark') {
        star(ctx, p.x, p.y, p.size * 1.4, colors.gold, p.angle, 4);
      } else {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
        box(ctx, -p.size / 2, -p.size / 4, p.size, p.size / 2 + Math.abs(Math.sin(p.angle * 2)) * 4, 2, [colors.gold, colors.ok, colors.danger, '#5ac8ff', colors.cream][Math.floor(p.tone * 5)]);
        ctx.restore();
      }
    }
    for (const t of effects.texts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1 - t.age / t.life) * 2));
      label(ctx, t.label, t.x, t.y, t.size * (1 + Math.max(0, 0.16 - t.age) * 2.2), t.color);
    }
    ctx.globalAlpha = 1;
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    let area = { left: 0, top: 0, right: stage.w, bottom: stage.h };
    // Panggung 1280x720 dipaskan di tengah; latar diperluas sampai menutup seluruh jendela.
    function resize() {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(window.innerWidth * ratio));
      canvas.height = Math.max(1, Math.round(window.innerHeight * ratio));
      scale = Math.min(canvas.width / stage.w, canvas.height / stage.h); offsetX = (canvas.width - stage.w * scale) / 2;
      offsetY = (canvas.height - stage.h * scale) / 2;
      area = {
        left: -offsetX / scale, top: -offsetY / scale,
        right: (canvas.width - offsetX) / scale, bottom: (canvas.height - offsetY) / scale,
      };
    }
    function toStage(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) * canvas.width) / rect.width;
      const y = ((clientY - rect.top) * canvas.height) / rect.height;
      return { x: (x - offsetX) / scale, y: (y - offsetY) / scale };
    }
    // view: { state, session, time, scroll, best, record, muted, hover }
    function draw(view) {
      const { session, time, scroll } = view;
      const { sky, scenery, hud, screens } = KK.draw;
      const forest = scenery.forestAt(scroll / pxPerMeter);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY); sky.draw(ctx, area, scroll, forest, time); ctx.save();
      const shake = session ? session.effects.shake : 0;
      if (shake > 0) ctx.translate(Math.sin(time * 91) * shake * 0.65, Math.cos(time * 77) * shake * 0.5);
      scenery.backdrop(ctx, area, scroll, time); scenery.ground(ctx, area, scroll, forest);
      if (session) {
        drawTrack(ctx, session, area, time); drawChase(ctx, session, time);
      } else {
        drawAttract(ctx, time);
      }
      scenery.foreground(ctx, area, scroll, forest, time); ctx.restore();
      if (session) drawEffects(ctx, session.effects);
      if (view.state === 'playing' || view.state === 'paused') hud.draw(ctx, session, view);
      screens.draw(ctx, area, view);
    }
    resize(); window.addEventListener('resize', resize);
    return { draw, toStage };
  }

  return { create };
})();
