// Pembantu bentuk dasar canvas yang dipakai semua penggambar.
window.KK = window.KK || {};
KK.draw = KK.draw || {};

KK.draw.shapes = (() => {
  const { colors, font } = KK.CONFIG;

  function paint(ctx, fill, stroke, width = 3) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width, angle = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), angle, 0, Math.PI * 2);
    paint(ctx, fill, stroke, width);
  }

  function poly(ctx, points, fill, stroke, width) {
    ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    paint(ctx, fill, stroke, width);
  }

  function box(ctx, x, y, w, h, radius, fill, stroke, width) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
    paint(ctx, fill, stroke, width);
  }

  function line(ctx, points, color, width) {
    ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineCap = 'round';
    ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.stroke();
  }

  // Tungkai bergaris tepi: garis tebal gelap lalu warna di atasnya.
  function limb(ctx, points, color, width) { line(ctx, points, colors.ink, width + 5); line(ctx, points, color, width); }

  function vertical(ctx, top, bottom, stops) {
    const gradient = ctx.createLinearGradient(0, top, 0, bottom);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    return gradient;
  }

  function glow(ctx, x, y, radius, color) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color); gradient.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = gradient; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // Teks besar bergaris tepi supaya tetap terbaca saat gambar diperkecil.
  function label(ctx, value, x, y, size, color = colors.cream, align = 'center', outline = 0.18) {
    ctx.font = `bold ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    if (outline) {
      ctx.lineJoin = 'round'; ctx.strokeStyle = colors.ink; ctx.lineWidth = size * outline;
      ctx.strokeText(value, x, y);
    }
    ctx.fillStyle = color; ctx.fillText(value, x, y);
  }

  function star(ctx, x, y, radius, color, angle = 0, points = 5) {
    const list = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? radius * 0.45 : radius;
      const a = angle + (i * Math.PI) / points - Math.PI / 2;
      list.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    poly(ctx, list, color);
  }

  return { paint, oval, poly, box, line, limb, vertical, glow, label, star };
})();
