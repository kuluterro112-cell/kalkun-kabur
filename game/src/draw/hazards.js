// Kalkun Kabur — every track object: ovens, knives, fences, hay stacks,
// traps and mud, plus glowing corn kernels and the finish gate.
(function () {
  var NS = (window.KK = window.KK || {});
  NS.draw = NS.draw || {};
  var S = function () { return NS.draw.shapes; };

  function bobOf(ob, time) {
    if (NS.physics && NS.physics.bobOffset) return NS.physics.bobOffset(ob, time);
    return (ob && (ob.kind === 'knife' || ob.kind === 'knifeHigh')) ? Math.sin(time * 3 + (ob.x || 0) * 0.01) * 4 : 0;
  }

  // draw(ctx, obstacle, screenX, groundY, time). screenX may be a number
  // or a {x, y} position; groundY defaults to the configured ground line.
  function draw(ctx, ob, sx, gy, time) {
    if (!ob) return;
    var sh = S();
    var x = typeof sx === 'number' ? sx : (sx && sx.x) || 0;
    var ground = typeof gy === 'number' ? gy : ((NS.config && NS.config.groundY) || 640);
    var t = time || 0;
    var bob = bobOf(ob, t);
    ctx.save();
    if (ob.kind === 'oven') {
      // Steel oven with knobs, a glowing window and three layered flames.
      var w = ob.w || 62, h = 94;
      ctx.fillStyle = '#3c3f46';
      sh.box(ctx, x - w / 2, ground - h, w, h, 6); sh.paint(ctx, '#3c3f46', '#202226', 2);
      ctx.fillStyle = '#565b66';
      sh.box(ctx, x - w / 2 + 4, ground - h + 4, w - 8, 18, 4); sh.paint(ctx);
      for (var k = 0; k < 3; k++) {
        ctx.fillStyle = '#d94f2b';
        ctx.beginPath(); ctx.arc(x - 18 + k * 18, ground - h + 13, 4, 0, Math.PI * 2); ctx.fill();
      }
      var glowA = 0.55 + Math.sin(t * 6) * 0.2;
      ctx.fillStyle = 'rgba(255,170,40,' + glowA.toFixed(3) + ')';
      sh.box(ctx, x - 18, ground - 62, 36, 34, 4); sh.paint(ctx, 'rgba(255,170,40,' + glowA.toFixed(3) + ')', '#7a2e10', 2);
      ctx.fillStyle = '#7a2e10';
      ctx.fillRect(x - 18, ground - 46, 36, 3);
      // Three flames licking from the top vent.
      var flames = ['#ffdd55', '#ff9a2a', '#e2543e'];
      for (var f = 0; f < 3; f++) {
        var fh = 18 + Math.sin(t * 9 + f * 2.1) * 6 + f * 3;
        ctx.fillStyle = flames[f];
        ctx.beginPath();
        ctx.moveTo(x - 16 + f * 13, ground - h);
        ctx.quadraticCurveTo(x - 10 + f * 13, ground - h - fh, x - 4 + f * 13, ground - h);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#202226';
      ctx.fillRect(x - w / 2 - 3, ground - 6, w + 6, 6);
      // Little feet and a chimney on top.
      ctx.fillRect(x - w / 2 + 4, ground, 8, 5);
      ctx.fillRect(x + w / 2 - 12, ground, 8, 5);
      ctx.fillStyle = '#2a2d33';
      ctx.fillRect(x + w / 2 - 18, ground - h - 12, 12, 12);
    } else if (ob.kind === 'knife' || ob.kind === 'knifeHigh') {
      // Spinning carving knife with a white swirl trail, bobbing gently.
      var cy = ground - (ob.kind === 'knifeHigh' ? 150 : 86) + bob;
      ctx.save();
      ctx.translate(x, cy);
      ctx.rotate(Math.sin(t * 1.6) * 0.5 + t * 0.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 34, t * 2, t * 2 + 4.2); ctx.stroke();
      ctx.fillStyle = '#dfe6ee';
      sh.poly(ctx, [[-26, -6], [14, -7], [30, 0], [14, 7], [-26, 6]]);
      sh.paint(ctx, '#dfe6ee', '#8a97a5', 2);
      ctx.fillStyle = '#5a3a22';
      sh.box(ctx, -44, -6, 20, 12, 4); sh.paint(ctx, '#5a3a22', '#3a2417', 2);
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.arc(-34, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (ob.kind === 'fence') {
      // Three pointed pickets with two rails.
      ctx.fillStyle = '#7a4f28';
      ctx.fillRect(x - 18, ground - 44, 36, 6);
      ctx.fillRect(x - 18, ground - 24, 36, 6);
      for (var p = -1; p <= 1; p++) {
        var px = x + p * 14;
        sh.poly(ctx, [[px - 5, ground], [px - 5, ground - 62], [px, ground - 70], [px + 5, ground - 62], [px + 5, ground]]);
        sh.paint(ctx, '#8a5a30', '#5f3c1d', 1.5);
      }
    } else if (ob.kind === 'hay') {
      // Hay stack with a tunnel through it and a down arrow above.
      ctx.fillStyle = '#d9a441';
      sh.oval(ctx, x, ground - 40, 38, 40); sh.paint(ctx, '#d9a441', '#8a6a1e', 2);
      ctx.strokeStyle = 'rgba(138,106,30,0.8)'; ctx.lineWidth = 2;
      for (var s = -2; s <= 2; s++) {
        ctx.beginPath(); ctx.arc(x, ground - 40, 24 + Math.abs(s) * 3, 0.3 + s * 0.3, 1.6 + s * 0.3); ctx.stroke();
      }
      // Tunnel opening: dark arch the turkey ducks through.
      ctx.fillStyle = '#2b1a10';
      ctx.beginPath(); ctx.arc(x, ground, 22, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.arc(x, ground, 22, Math.PI, 0); ctx.closePath(); ctx.fill();
      // Down arrow bobbing above the stack.
      var ay = ground - 108 + Math.sin(t * 4) * 4;
      ctx.fillStyle = '#ffd94d';
      sh.poly(ctx, [[x - 8, ay - 10], [x + 8, ay - 10], [x + 8, ay], [x + 14, ay], [x, ay + 14], [x - 14, ay], [x - 8, ay]]);
      sh.paint(ctx, '#ffd94d', '#8a6a1e', 2);
    } else if (ob.kind === 'trap') {
      // A metal jaw with blinking red teeth.
      var blink = Math.sin(t * 5) > 0 ? 1 : 0.45;
      ctx.fillStyle = '#565b66';
      sh.box(ctx, x - 24, ground - 12, 48, 12, 3); sh.paint(ctx, '#565b66', '#202226', 2);
      ctx.fillStyle = '#8a97a5';
      sh.poly(ctx, [[x - 26, ground - 10], [x - 34, ground - 30], [x - 18, ground - 10]]);
      sh.paint(ctx);
      sh.poly(ctx, [[x + 26, ground - 10], [x + 34, ground - 30], [x + 18, ground - 10]]);
      sh.paint(ctx);
      for (var tooth = -2; tooth <= 2; tooth++) {
        ctx.fillStyle = 'rgba(217,43,43,' + blink + ')';
        sh.poly(ctx, [[x + tooth * 9 - 4, ground - 12], [x + tooth * 9, ground - 26], [x + tooth * 9 + 4, ground - 12]]);
        sh.paint(ctx);
      }
    } else if (ob.kind === 'mud') {
      // A brown puddle with rising bubbles.
      ctx.fillStyle = '#6b4a2a';
      sh.oval(ctx, x, ground - 4, 78, 9); sh.paint(ctx, '#6b4a2a', '#4a2f1a', 2);
      ctx.fillStyle = '#8a6238';
      sh.oval(ctx, x - 20, ground - 5, 34, 5); sh.paint(ctx);
      for (var b = 0; b < 4; b++) {
        var by = ground - 6 - ((t * 12 + b * 17) % 10);
        ctx.fillStyle = 'rgba(220,190,140,0.7)';
        ctx.beginPath(); ctx.arc(x - 48 + b * 30, by, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // A glowing bobbing golden corn kernel. pos may be {x, y} or (ctx, x, y, time).
  function corn(ctx, a, b, c) {
    var sh = S();
    var x, y, time;
    if (typeof a === 'number') { x = a; y = b; time = c || 0; }
    else { x = a ? a.x : 0; y = a ? a.y : 0; time = b || 0; }
    var bob = Math.sin(time * 3 + (x || 0) * 0.02) * 4;
    var gy = y + bob;
    var g = ctx.createRadialGradient(x, gy, 1, x, gy, 22);
    g.addColorStop(0, 'rgba(255,220,90,0.7)');
    g.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 22, gy - 22, 44, 44);
    ctx.fillStyle = '#ffd94d';
    sh.oval(ctx, x, gy, 9, 13, 0.15); sh.paint(ctx, '#ffd94d', '#b8860b', 2);
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.arc(x - 3, gy - 4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 3, gy + 2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f7a34';
    sh.poly(ctx, [[x, gy - 12], [x - 4, gy - 20], [x + 4, gy - 20]]);
    sh.paint(ctx);
  }

  // The finish gate: two posts, fluttering flags, and a board reading
  // the escape word.
  function finishGate(ctx, sx, gy, time) {
    var sh = S();
    var x = typeof sx === 'number' ? sx : (sx && sx.x) || 0;
    var ground = typeof gy === 'number' ? gy : ((NS.config && NS.config.groundY) || 640);
    var t = time || 0;
    ctx.save();
    ctx.fillStyle = '#7a4f28';
    ctx.fillRect(x - 96, ground - 150, 10, 150);
    ctx.fillRect(x + 86, ground - 150, 10, 150);
    ctx.fillStyle = '#f7e8c8';
    sh.box(ctx, x - 86, ground - 146, 172, 44, 8); sh.paint(ctx, '#f7e8c8', '#8a6a3a', 3);
    sh.label(ctx, 'BEBAS!', x, ground - 124, 26, '#b03a2e');
    // A row of small flags fluttering on a line between the posts.
    ctx.strokeStyle = '#5f3c1d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 91, ground - 150); ctx.lineTo(x + 91, ground - 150); ctx.stroke();
    var cols = ['#d94f2b', '#ffd94d', '#3f7a34', '#3a6fd9', '#e2701d'];
    for (var i = 0; i < 9; i++) {
      var fx = x - 80 + i * 20;
      var flutter = Math.sin(t * 6 + i * 1.3) * 4;
      ctx.fillStyle = cols[i % cols.length];
      sh.poly(ctx, [[fx, ground - 150], [fx + 14, ground - 150], [fx + 7 + flutter, ground - 134]]);
      sh.paint(ctx);
    }
    ctx.restore();
  }

  NS.draw.hazards = { draw: draw, corn: corn, finishGate: finishGate };
})();
