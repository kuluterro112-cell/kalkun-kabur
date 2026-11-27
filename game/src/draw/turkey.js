// Kalkun Kabur — the turkey: a fat cartoon bird with a fanned tail,
// a flapping wing, a red wattle and orange legs. Two body shapes:
// upright running and a long low duck.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var S = function () { return NS.draw.shapes; };

  // draw(ctx, groundPos, pose, scale) — groundPos may be {x, y} or, for
  // callers that pass coordinates, (ctx, x, y, pose, scale).
  function draw(ctx, a, b, c, d) {
    var gx, gy, pose, scale;
    if (typeof a === 'number') { gx = a; gy = b; pose = c || {}; scale = d || 1; }
    else { gx = a ? a.x : 0; gy = a ? a.y : 0; pose = b || {}; scale = c || 1; }
    var sh = S();
    var stride = pose.stride || 0;
    var time = pose.time || 0;
    var ducking = !!pose.ducking;
    var airborne = !!pose.airborne;
    var tilt = pose.tilt || 0;
    var flapT = pose.flap || 0;

    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);
    if (ducking) ctx.scale(1.25, 0.82);

    var legSwing = Math.sin(stride) * (airborne ? 0.4 : 1);
    var lift = airborne ? 10 : Math.max(0, Math.sin(stride * 2)) * 3;

    // Tail first, so the body overlaps its base: nine fanned feathers.
    var tailSway = Math.sin(time * 2.2) * 0.06;
    for (var f = -4; f <= 4; f++) {
      var ang = f * 0.22 + tailSway - Math.PI / 2 + (ducking ? 0.55 : 0);
      var len = 62 - Math.abs(f) * 5;
      var fx = Math.cos(ang) * len * 0.55;
      var fy = -38 + Math.sin(ang) * len * 0.55;
      ctx.save();
      ctx.translate(-14, -34);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillStyle = f % 2 === 0 ? '#6b4423' : '#7d5230';
      sh.oval(ctx, 0, -len / 2, 9, len / 2);
      sh.paint(ctx);
      ctx.fillStyle = '#f3e3c0';
      sh.oval(ctx, 0, -len + 8, 6, 8);
      sh.paint(ctx);
      ctx.restore();
    }

    // Legs swing with the stride and lift on steps.
    var hipY = -34;
    var footL = -8 + legSwing * 16;
    var footR = 8 - legSwing * 16;
    var liftL = Math.max(0, Math.sin(stride)) * 8 + lift;
    var liftR = Math.max(0, -Math.sin(stride)) * 8 + lift;
    sh.limb(ctx, -6, hipY, footL, -liftL, 7, '#e8821e');
    sh.limb(ctx, 6, hipY, footR, -liftR, 7, '#e8821e');
    // Three-toed feet.
    ctx.strokeStyle = '#e8821e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [[footL, -liftL], [footR, -liftR]].forEach(function (ft) {
      ctx.beginPath();
      ctx.moveTo(ft[0], ft[1]); ctx.lineTo(ft[0] - 7, ft[1] + 2);
      ctx.moveTo(ft[0], ft[1]); ctx.lineTo(ft[0], ft[1] + 4);
      ctx.moveTo(ft[0], ft[1]); ctx.lineTo(ft[0] + 7, ft[1] + 2);
      ctx.stroke();
    });

    // Body: a shaded oval with scalloped feather arcs.
    var bodyGrad = ctx.createLinearGradient(0, -90, 0, -10);
    bodyGrad.addColorStop(0, '#8a5a30');
    bodyGrad.addColorStop(0.6, '#6b4423');
    bodyGrad.addColorStop(1, '#54341a');
    ctx.fillStyle = bodyGrad;
    sh.oval(ctx, 0, -48, 34, 42); sh.paint(ctx);
    ctx.strokeStyle = 'rgba(243,227,192,0.5)';
    ctx.lineWidth = 2;
    for (var r = 0; r < 3; r++) {
      for (var col = -1; col <= 1; col++) {
        ctx.beginPath();
        ctx.arc(col * 16, -62 + r * 16, 9, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(243,227,192,0.35)';
    sh.oval(ctx, 0, -28, 22, 16); sh.paint(ctx);

    // Wing: flaps fast in the air, when happy, or after a flap trigger.
    var flapping = airborne || pose.happy || flapT > 0;
    var wingA = flapping ? Math.sin(time * 18) * 0.9 - 0.4 : Math.sin(stride) * 0.15 - 0.2;
    ctx.save();
    ctx.translate(4, -52);
    ctx.rotate(wingA);
    ctx.fillStyle = '#54341a';
    sh.oval(ctx, -12, 0, 20, 11, -0.4); sh.paint(ctx, '#54341a', '#3a2417', 2);
    ctx.fillStyle = '#7d5230';
    sh.oval(ctx, -14, -2, 13, 7, -0.4); sh.paint(ctx);
    ctx.restore();

    // A little tuft of head feathers on top of the body, before the head.
    ctx.strokeStyle = '#54341a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -86); ctx.lineTo(-10, -96);
    ctx.moveTo(0, -88); ctx.lineTo(0, -99);
    ctx.moveTo(4, -86); ctx.lineTo(10, -96);
    ctx.stroke();
    // Head and neck, high when upright, low when ducking.
    var headX = ducking ? 26 : 14;
    var headY = ducking ? -66 : -96;
    ctx.fillStyle = '#6b4423';
    sh.oval(ctx, (headX + 2) / 2, (headY - 52) / 2 + 4, 8, 26, 0.35); sh.paint(ctx);
    // Wattle: a wobbling red drop under the beak.
    var wob = Math.sin(time * 6) * 2;
    ctx.fillStyle = '#d92b2b';
    sh.oval(ctx, headX + 8 + wob, headY + 12, 5, 9); sh.paint(ctx);
    // Comb on top.
    ctx.fillStyle = '#d92b2b';
    sh.oval(ctx, headX - 2, headY - 14, 4, 6); sh.paint(ctx);
    sh.oval(ctx, headX + 4, headY - 15, 4, 6); sh.paint(ctx);
    // Head.
    ctx.fillStyle = '#8a5a30';
    sh.oval(ctx, headX, headY, 13, 12); sh.paint(ctx, '#8a5a30', '#54341a', 2);
    // Beak: opens when scared, dizzy or happy.
    var open = (pose.scared || pose.dizzy || pose.happy) ? 7 : 2;
    ctx.fillStyle = '#f2a007';
    sh.poly(ctx, [[headX + 10, headY - 3], [headX + 26, headY + 1], [headX + 10, headY + 3]]);
    sh.paint(ctx, '#f2a007', '#c77f00', 1.5);
    ctx.fillStyle = '#e8821e';
    sh.poly(ctx, [[headX + 10, headY + 3], [headX + 24, headY + 3 + open], [headX + 10, headY + 6]]);
    sh.paint(ctx);
    // Eyes: X eyes when dizzy, wide dots otherwise.
    if (pose.dizzy) {
      ctx.strokeStyle = '#2b1a10'; ctx.lineWidth = 2.5;
      var ex = headX + 2, ey = headY - 3;
      ctx.beginPath();
      ctx.moveTo(ex - 4, ey - 4); ctx.lineTo(ex + 4, ey + 4);
      ctx.moveTo(ex + 4, ey - 4); ctx.lineTo(ex - 4, ey + 4);
      ctx.stroke();
      // Circling stars overhead.
      for (var st = 0; st < 3; st++) {
        var sa = time * 2.4 + st * (Math.PI * 2 / 3);
        var sx2 = headX + Math.cos(sa) * 22;
        var sy2 = headY - 22 + Math.sin(sa) * 6;
        ctx.fillStyle = '#ffd94d';
        sh.star(ctx, sx2, sy2, 6, 2.6, 5); sh.paint(ctx);
      }
    } else {
      ctx.fillStyle = '#fff';
      sh.oval(ctx, headX + 3, headY - 4, 4.5, 5); sh.paint(ctx);
      ctx.fillStyle = '#1d120a';
      sh.oval(ctx, headX + 4.5, headY - 4, 2.2, 2.6); sh.paint(ctx);
    }
    // Sweat drops when scared.
    if (pose.scared) {
      ctx.fillStyle = '#9fd8ff';
      sh.oval(ctx, headX - 12, headY - 18, 3.5, 5); sh.paint(ctx);
      sh.oval(ctx, headX + 14, headY - 22, 3, 4.5); sh.paint(ctx);
    }
    ctx.restore();
  }

  NS.draw.turkey = { draw: draw };
})();
