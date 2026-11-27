// Kalkun Kabur — shared canvas primitives.
// Every painter in the game builds on these small helpers, so they stay
// deliberately boring: fill a path, stroke it, or draw one simple shape.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};

  // Fill the current path, and stroke it too when a stroke colour is given.
  // Called as paint(ctx), paint(ctx, fill) or paint(ctx, fill, stroke, width).
  function paint(ctx, fill, stroke, width) {
    if (fill !== undefined && fill !== null) ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width || 2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  // An ellipse centred at (x, y). Rotation is optional, in radians.
  function oval(ctx, x, y, rx, ry, rot) {
    if (!isFinite(x) || !isFinite(y)) return;
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.5, rx || 1), Math.max(0.5, ry || 1), rot || 0, 0, Math.PI * 2);
  }

  // A closed polygon through a list of [x, y] points.
  function poly(ctx, points) {
    if (!points || points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
  }

  // A rounded rectangle. The corner radius is clamped to half the short side.
  function box(ctx, x, y, w, h, r) {
    var rad = Math.max(0, Math.min(r || 0, w / 2, h / 2));
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, rad);
    } else {
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  }

  // A polyline through [x, y] points, with soft round caps and joins.
  function line(ctx, points, width, color) {
    if (!points || points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.lineWidth = width || 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (color) ctx.strokeStyle = color;
    ctx.stroke();
  }

  // A limb: a thick line first drawn wider in a dark outline colour, then
  // again in its real colour, so arms and legs read against any background.
  function limb(ctx, x1, y1, x2, y2, width, color, dark) {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = (width || 6) + 3;
    ctx.strokeStyle = dark || '#3a2417';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = width || 6;
    ctx.strokeStyle = color || '#e8821e';
    ctx.stroke();
  }

  // A top-to-bottom linear gradient. Stops are [offset, colour] pairs, or
  // plain colours which are then spaced evenly from top to bottom.
  function vertical(ctx, x, y, w, h, stops) {
    var g = ctx.createLinearGradient(x, y, x, y + h);
    if (!stops || !stops.length) return g;
    for (var i = 0; i < stops.length; i++) {
      var s = stops[i];
      if (Array.isArray(s)) g.addColorStop(s[0], s[1]);
      else g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), s);
    }
    return g;
  }

  // A radial glow that fades from a colour at the centre to transparent.
  function glow(ctx, x, y, r, color) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    return g;
  }

  // Bold text, optionally with a dark outline so it stays readable over
  // busy art. Signature: label(ctx, text, x, y, size, colour, outline?).
  function label(ctx, text, x, y, size, color, outline) {
    // The 6th argument may also be an options object {outline, align, baseline}.
    var opts = (outline && typeof outline === 'object') ? outline : null;
    if (opts) outline = opts.outline;
    ctx.save();
    ctx.font = 'bold ' + (size || 20) + 'px sans-serif';
    ctx.textAlign = (opts && opts.align) || 'center';
    ctx.textBaseline = (opts && opts.baseline) || 'middle';
    if (outline) {
      ctx.lineWidth = Math.max(2, (size || 20) / 5);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = outline;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = color || '#fff';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // A star polygon: outer and inner radii alternating around `points` tips.
  function star(ctx, x, y, outer, inner, points, rot) {
    var n = Math.max(3, points || 5);
    var start = rot || -Math.PI / 2;
    ctx.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = start + (i * Math.PI) / n;
      var px = x + Math.cos(a) * r;
      var py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  NS.draw.shapes = {
    paint: paint, oval: oval, poly: poly, box: box, line: line,
    limb: limb, vertical: vertical, glow: glow, label: label, star: star
  };
})();
