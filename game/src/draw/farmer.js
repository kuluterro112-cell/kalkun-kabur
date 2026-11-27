// Kalkun Kabur — the farmer: straw hat with a red band, checked red shirt
// under blue overalls, and a pitchfork that jabs gently as he runs.
// Plus the net he throws over the turkey in the caught scene.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var S = function () { return NS.draw.shapes; };

  // draw(ctx, groundPos, pose, scale) — groundPos may be {x, y} or,
  // for callers that pass coordinates, (ctx, x, y, pose, scale).
  // Pose: stride, time, shouting, happy, still.
  function draw(ctx, a, b, c, d) {
    var gx, gy, pose, scale;
    if (typeof a === 'number') { gx = a; gy = b; pose = c || {}; scale = d || 1; }
    else { gx = a ? a.x : 0; gy = a ? a.y : 0; pose = b || {}; scale = c || 1; }
    var sh = S();
    var time = pose.time || 0;
    // When still, the run cycle freezes mid-stride.
    var stride = pose.still ? 0.6 : (pose.stride || 0);
    var swing = Math.sin(stride);

    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(scale, scale);

    // Legs: dark trousers swinging with the stride.
    var liftL = Math.max(0, Math.sin(stride)) * 9;
    var liftR = Math.max(0, -Math.sin(stride)) * 9;
    sh.limb(ctx, -7, -46, -14 + swing * 18, -liftL, 9, '#2e4a7a');
    sh.limb(ctx, 7, -46, 14 - swing * 18, -liftR, 9, '#2e4a7a');
    // Boots.
    ctx.fillStyle = '#4a2f1a';
    sh.oval(ctx, -14 + swing * 18, -liftL - 1, 10, 5); sh.paint(ctx);
    sh.oval(ctx, 14 - swing * 18, -liftR - 1, 10, 5); sh.paint(ctx);

    // Torso: blue overalls over a checked red shirt.
    ctx.fillStyle = '#c23b2e';
    sh.box(ctx, -24, -108, 48, 62, 10); sh.paint(ctx, '#c23b2e', '#7e241b', 2);
    // Shirt checks.
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
    for (var cx = -12; cx <= 12; cx += 12) {
      ctx.beginPath(); ctx.moveTo(cx, -106); ctx.lineTo(cx, -48); ctx.stroke();
    }
    for (var cy = -94; cy <= -58; cy += 12) {
      ctx.beginPath(); ctx.moveTo(-22, cy); ctx.lineTo(22, cy); ctx.stroke();
    }
    // Overall straps and bib.
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(-18, -108, 8, 30);
    ctx.fillRect(10, -108, 8, 30);
    sh.box(ctx, -20, -84, 40, 38, 6); sh.paint(ctx, '#2e4a7a', '#1d3157', 2);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(-14, -104, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -104, 3, 0, Math.PI * 2); ctx.fill();
    // Belt buckle on the bib and a small shirt pocket.
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(-4, -60, 8, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.strokeRect(-20, -100, 12, 12);

    // Arms: the back arm pumps, the front arm holds the pitchfork.
    var jab = Math.sin(time * 5) * 4;
    sh.limb(ctx, -20, -96, -34, -66 + swing * 8, 8, '#c23b2e');
    sh.limb(ctx, 20, -96, 34, -78 + jab, 8, '#c23b2e');
    // Hands.
    ctx.fillStyle = '#e8b98a';
    sh.oval(ctx, -34, -66 + swing * 8, 6, 6); sh.paint(ctx);
    sh.oval(ctx, 34, -78 + jab, 6, 6); sh.paint(ctx);

    // Pitchfork in the front hand, jabbing gently with time.
    var px = 34, py = -78 + jab;
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px - 8, py + 62); ctx.lineTo(px + 6, py - 34); ctx.stroke();
    ctx.strokeStyle = '#c8c8c8'; ctx.lineWidth = 3.5;
    for (var t = -1; t <= 1; t++) {
      ctx.beginPath();
      ctx.moveTo(px + 6 + t * 8, py - 34);
      ctx.lineTo(px + 10 + t * 9, py - 56);
      ctx.stroke();
    }

    // Head: skin, nose, moustache, and a mouth that opens to shout.
    ctx.fillStyle = '#e8b98a';
    sh.oval(ctx, 0, -128, 15, 16); sh.paint(ctx, '#e8b98a', '#a87a4a', 2);
    ctx.fillStyle = '#e8b98a';
    sh.oval(ctx, 15, -126, 4, 3); sh.paint(ctx);
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(-9, -122, 18, 4);
    var mouthOpen = (pose.shouting || pose.happy) ? 9 : 3;
    ctx.fillStyle = '#7a2e22';
    sh.oval(ctx, 3, -114, 5, mouthOpen); sh.paint(ctx);
    // Eyes, narrowed and angry when shouting.
    ctx.fillStyle = '#1d120a';
    if (pose.shouting) {
      ctx.fillRect(-8, -136, 7, 2.5);
      ctx.fillRect(2, -136, 7, 2.5);
    } else {
      ctx.beginPath(); ctx.arc(-5, -134, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -134, 2, 0, Math.PI * 2); ctx.fill();
    }

    // Straw hat with a red band, tilted slightly.
    ctx.save();
    ctx.translate(0, -142);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#e8c96a';
    sh.oval(ctx, 0, 0, 30, 7); sh.paint(ctx, '#e8c96a', '#a8852e', 2);
    ctx.fillStyle = '#f2d47e';
    sh.oval(ctx, 0, -6, 17, 10); sh.paint(ctx, '#f2d47e', '#a8852e', 2);
    ctx.fillStyle = '#c23b2e';
    ctx.fillRect(-17, -9, 34, 6);
    ctx.restore();
    ctx.restore();
  }

  // A net on a handle, thrown from the farmer's hand over the turkey,
  // with the turkey's head poking out of the top.
  function net(ctx, fx, fy, tx, ty, time) {
    var sh = S();
    time = time || 0;
    var wob = Math.sin(time * 3) * 3;
    // Handle from the farmer toward the turkey.
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx + 30, fy - 80); ctx.lineTo(tx + 6, ty - 78 + wob); ctx.stroke();
    // The net dome over the turkey.
    var cx = tx, cy = ty - 34;
    ctx.fillStyle = 'rgba(240,240,220,0.28)';
    ctx.beginPath(); ctx.arc(cx, cy, 46, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,110,80,0.85)'; ctx.lineWidth = 2;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * 13, cy - 44); ctx.lineTo(cx + i * 13, cy + 2); ctx.stroke();
    }
    for (var r = 0; r < 3; r++) {
      ctx.beginPath(); ctx.arc(cx, cy + 2, 46 - r * 15, Math.PI, 0); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy, 46, Math.PI, 0); ctx.stroke();
    // The turkey's head poking out.
    ctx.fillStyle = '#8a5a30';
    sh.oval(ctx, cx + 4, cy - 52, 11, 10); sh.paint(ctx, '#8a5a30', '#54341a', 2);
    ctx.fillStyle = '#f2a007';
    sh.poly(ctx, [[cx + 13, cy - 54], [cx + 26, cy - 50], [cx + 13, cy - 48]]);
    sh.paint(ctx);
    ctx.fillStyle = '#1d120a';
    ctx.beginPath(); ctx.arc(cx + 7, cy - 55, 2, 0, Math.PI * 2); ctx.fill();
  }

  NS.draw.farmer = { draw: draw, net: net };
})();
