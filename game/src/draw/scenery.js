// Latar berlapis: kandang ayam, lumbung, jerami, pagar, labu, pohon, hutan pinus, dan tanah.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.scenery = (() => {
  const { colors, view: stage, pxPerMeter, forest } = KK.CONFIG;
  const { oval, poly, box, line, limb, vertical, label, glow } = KK.draw.shapes;
  const { hash } = KK.random;
  const MID = ['coop', 'barn', 'tree', 'coop', 'windmill', 'tree'];

  const forestAt = (meters) => Math.max(0, Math.min(1, (meters - forest.from) / (forest.full - forest.from)));

  // Jalankan paint untuk tiap petak lapisan paralaks yang terlihat; hutan ditentukan per petak.
  function tiles(area, scroll, speed, spacing, shift, paintTile) {
    const offset = scroll * speed - shift;
    const first = Math.floor((area.left + offset - spacing) / spacing);
    for (let k = first; k * spacing - offset < area.right + spacing; k++) {
      const meters = (k * spacing + shift - 640) / speed / pxPerMeter;
      paintTile(k, k * spacing - offset, hash(k, spacing) < forestAt(meters));
    }
  }

  function pine(ctx, x, base, height, color) {
    box(ctx, x - height * 0.05, base - height * 0.2, height * 0.1, height * 0.2, 2, '#3d2415');
    for (let i = 0; i < 4; i++) {
      const y = base - height * (0.14 + i * 0.2);
      const half = height * (0.3 - i * 0.055);
      poly(ctx, [[x - half, y], [x, y - height * 0.34], [x + half, y]], color, colors.pineDark, 2.5);
    }
  }

  function tree(ctx, x, base, k) {
    limb(ctx, [[x, base], [x + 3, base - 70]], '#6b4124', 15);
    limb(ctx, [[x, base - 52], [x - 28, base - 82]], '#6b4124', 7);
    const tone = ['#d8641f', '#c2452a', '#dd9223'][Math.abs(k) % 3];
    for (const [dx, dy, r] of [[-38, -92, 36], [34, -96, 38], [-6, -128, 46], [4, -86, 34]]) oval(ctx, x + dx, base + dy, r, r * 0.88, tone, colors.ink, 2.5);
    for (let i = 0; i < 12; i++) oval(ctx, x - 52 + hash(i, k) * 104, base - 140 + hash(k, i) * 66, 5, 4, 'rgba(255, 214, 90, 0.75)');
  }

  function barn(ctx, x, base) {
    poly(ctx, [[x - 92, base], [x - 92, base - 104], [x - 66, base - 148], [x, base - 176], [x + 66, base - 148], [x + 92, base - 104], [x + 92, base]], colors.barn, colors.ink, 3.5);
    line(ctx, [[x - 102, base - 100], [x - 72, base - 151], [x, base - 183], [x + 72, base - 151], [x + 102, base - 100]], colors.roof, 12);
    for (let dx = -72; dx <= 72; dx += 24) line(ctx, [[x + dx, base - 100], [x + dx, base - 2]], colors.barnDark, 2.5);
    box(ctx, x - 40, base - 78, 80, 78, 2, colors.barnDark, colors.trim, 5);
    line(ctx, [[x - 40, base - 78], [x + 40, base]], colors.trim, 4);
    line(ctx, [[x + 40, base - 78], [x - 40, base]], colors.trim, 4);
    box(ctx, x - 19, base - 138, 38, 34, 3, '#ffcf5e', colors.trim, 5);
    line(ctx, [[x, base - 138], [x, base - 104]], colors.trim, 3);
  }

  function coop(ctx, x, base) {
    for (const dx of [-68, -20, 56]) box(ctx, x + dx, base - 30, 10, 30, 1, colors.woodDark, colors.ink, 2);
    box(ctx, x - 78, base - 112, 152, 84, 4, '#c98f52', colors.ink, 3.5);
    for (let y = base - 98; y < base - 30; y += 15) line(ctx, [[x - 76, y], [x + 72, y]], colors.woodDark, 2);
    poly(ctx, [[x - 96, base - 105], [x - 12, base - 160], [x + 92, base - 105]], colors.roof, colors.ink, 3.5);
    line(ctx, [[x - 84, base - 108], [x - 12, base - 154], [x + 80, base - 108]], '#8a4a4a', 5);
    box(ctx, x - 72, base - 98, 68, 26, 4, colors.cream, colors.ink, 2.5);
    label(ctx, 'KANDANG', x - 38, base - 84, 13, colors.ink, 'center', 0);
    box(ctx, x + 22, base - 80, 34, 52, 15, '#2c150c', colors.trim, 3);
    limb(ctx, [[x + 40, base - 30], [x + 92, base - 2]], colors.wood, 9);
    // Ayam betina kecil menonton pelarian.
    oval(ctx, x - 108, base - 20, 22, 17, '#fff6e6', colors.ink, 2.5);
    oval(ctx, x - 90, base - 37, 11, 11, '#fff6e6', colors.ink, 2.5);
    poly(ctx, [[x - 81, base - 39], [x - 70, base - 35], [x - 81, base - 31]], colors.beak, colors.ink, 2);
    oval(ctx, x - 90, base - 50, 5, 5, colors.wattle); oval(ctx, x - 87, base - 39, 2.4, 2.4, colors.ink);
    for (const dx of [-114, -102]) line(ctx, [[x + dx, base - 5], [x + dx, base]], colors.leg, 3);
  }

  function windmill(ctx, x, base, time) {
    for (const side of [-1, 1]) limb(ctx, [[x + side * 34, base], [x + side * 8, base - 165]], '#8a7468', 5);
    for (let i = 1; i < 5; i++) line(ctx, [[x - 34 + i * 5.5, base - i * 34], [x + 34 - i * 5.5, base - i * 34]], '#5d4a44', 4);
    for (let i = 0; i < 8; i++) {
      const a = time * 1.4 + (i * Math.PI) / 4;
      const point = (r, turn) => [x + Math.cos(a + turn) * r, base - 170 + Math.sin(a + turn) * r];
      poly(ctx, [point(8, 0), point(50, -0.17), point(50, 0.17)], '#e9d7c0', colors.ink, 2);
    }
    oval(ctx, x, base - 170, 9, 9, colors.barnDark, colors.ink, 2.5);
  }

  function pumpkin(ctx, x, base, size) {
    for (const [dx, rx] of [[-14, 15], [14, 15], [0, 18]]) oval(ctx, x + dx * size, base - 17 * size, rx * size, 17 * size, colors.pumpkin, colors.ink, 2.5);
    limb(ctx, [[x, base - 33 * size], [x + 5 * size, base - 43 * size]], colors.leaf, 5 * size);
    oval(ctx, x - 6 * size, base - 24 * size, 3.5 * size, 8 * size, 'rgba(255, 220, 150, 0.6)');
  }

  function hayRoll(ctx, x, base) {
    box(ctx, x - 44, base - 62, 88, 62, 22, colors.hay, colors.ink, 3);
    oval(ctx, x - 22, base - 31, 20, 29, '#f6cd62', colors.ink, 2.5);
    for (const r of [5, 11, 16]) oval(ctx, x - 22, base - 31, r, r * 1.4, null, colors.hayDark, 2);
    for (let i = 0; i < 7; i++) line(ctx, [[x + 2 + (i % 3) * 8, base - 52 + i * 7], [x + 26 + (i % 2) * 10, base - 54 + i * 7]], colors.hayDark, 2);
    box(ctx, x - 8, base - 108, 62, 44, 8, colors.hay, colors.ink, 3);
    line(ctx, [[x + 10, base - 106], [x + 10, base - 66]], colors.barn, 4);
  }

  function midLayer(ctx, area, scroll, time) {
    const base = stage.groundY - 34;
    tiles(area, scroll, 0.34, 345, 190, (k, x, isForest) => {
      if (isForest) {
        pine(ctx, x - 100, base, 150 + hash(k, 5) * 90, '#244f45');
        pine(ctx, x + 95, base, 130 + hash(k, 6) * 80, '#1d4239');
        pine(ctx, x, base + 6, 190 + hash(k, 7) * 100, colors.pine);
        return;
      }
      const kind = MID[((k % MID.length) + MID.length) % MID.length];
      if (kind === 'barn') barn(ctx, x, base);
      else if (kind === 'coop') coop(ctx, x, base);
      else if (kind === 'windmill') windmill(ctx, x, base, time);
      else tree(ctx, x, base, k);
    });
  }

  function nearLayer(ctx, area, scroll) {
    const base = stage.groundY - 8;
    tiles(area, scroll, 0.66, 232, 60, (k, x, isForest) => {
      const pick = ((k % 4) + 4) % 4;
      if (isForest) {
        if (pick % 2) pine(ctx, x, base, 105 + hash(k, 9) * 60, '#17382f');
        for (const [dx, r] of [[60, 24], [88, 31], [118, 20]]) oval(ctx, x + dx, base - r * 0.4, r, r * 0.8, '#2d5538', colors.pineDark, 2.5);
        if (pick === 2) {
          box(ctx, x + 150, base - 18, 8, 18, 2, colors.cream, colors.ink, 2);
          oval(ctx, x + 154, base - 20, 17, 11, colors.wattle, colors.ink, 2.5);
        }
        return;
      }
      for (const dy of [-50, -27]) box(ctx, x - 4, base + dy, 240, 9, 2, colors.woodDark, colors.ink, 2);
      for (const dx of [0, 77, 154]) {
        poly(ctx, [[x + dx, base], [x + dx, base - 62], [x + dx + 8, base - 72], [x + dx + 16, base - 62], [x + dx + 16, base]], '#9a6234', colors.ink, 2.5);
      }
      if (pick === 1) hayRoll(ctx, x + 116, base + 6);
      if (pick === 3) { pumpkin(ctx, x + 70, base + 6, 1.1); pumpkin(ctx, x + 118, base + 8, 0.75); }
    });
  }

  function backdrop(ctx, area, scroll, time) { midLayer(ctx, area, scroll, time); nearLayer(ctx, area, scroll); }

  function ground(ctx, area, scroll, mix) {
    const top = stage.groundY - 10;
    const width = area.right - area.left;
    ctx.fillStyle = colors.grass; ctx.fillRect(area.left, top, width, area.bottom - top);
    ctx.fillStyle = vertical(ctx, top + 6, top + 92, [[0, colors.dirt], [1, colors.dirtDark]]);
    ctx.fillRect(area.left, top + 8, width, 80); line(ctx, [[area.left, top + 8], [area.right, top + 8]], colors.ink, 4);
    line(ctx, [[area.left, top + 90], [area.right, top + 90]], colors.grassDark, 8);
    tiles(area, scroll, 1, 74, 0, (k, x) => {
      oval(ctx, x + hash(k, 11) * 60, top + 34 + hash(k, 12) * 46, 5 + hash(k, 13) * 8, 3.5, 'rgba(70, 38, 18, 0.55)');
      line(ctx, [[x, top + 52], [x + 34, top + 52]], 'rgba(255, 220, 165, 0.28)', 4);
      for (const dx of [-6, 0, 7]) line(ctx, [[x + 30, top + 9], [x + 30 + dx, top - 5 - hash(k, dx + 20) * 8]], colors.grassDark, 3);
      line(ctx, [[x + 12, top + 112], [x + 18, top + 100], [x + 24, top + 112]], colors.grassDark, 3);
    });
    ctx.fillStyle = `rgba(10, 22, 48, ${mix * 0.38})`; ctx.fillRect(area.left, top + 8, width, area.bottom - top);
    ctx.fillStyle = vertical(ctx, stage.groundY + 96, area.bottom, [[0, 'rgba(30, 12, 5, 0)'], [1, 'rgba(30, 12, 5, 0.7)']]);
    ctx.fillRect(area.left, stage.groundY + 96, width, Math.max(0, area.bottom - stage.groundY - 96));
  }

  // Rumput terdepan dan daun beterbangan memperkuat rasa lari.
  function foreground(ctx, area, scroll, mix, time) {
    tiles(area, scroll, 1.45, 310, 0, (k, x) => {
      for (let i = -3; i <= 3; i++) {
        line(ctx, [[x + i * 9, area.bottom + 4], [x + i * 17 - 8, area.bottom - 30 - hash(k, i + 40) * 26]], i % 2 ? '#27401a' : '#1b2e12', 7);
      }
    });
    for (let i = 0; i < 12; i++) {
      const x = KK.draw.sky.wrap(hash(i, 50) * 1500 - scroll * 1.1 - time * 40, area.right - area.left + 80) + area.left - 40;
      const y = 230 + hash(i, 51) * 330 + Math.sin(time * 2 + i) * 26;
      oval(ctx, x, y, 8, 4, mix > 0.5 ? '#6f9a52' : '#e8742a', colors.ink, 1.5, time * 3 + i);
    }
    if (mix > 0) {
      ctx.globalAlpha = mix;
      for (let i = 0; i < 10; i++) glow(ctx, area.left + hash(i, 60) * 1280, 330 + hash(i, 61) * 220 + Math.sin(time * 3 + i) * 14, 11, 'rgba(240, 255, 140, 0.9)');
      ctx.globalAlpha = 1;
    }
  }

  return { forestAt, backdrop, ground, foreground };
})();
