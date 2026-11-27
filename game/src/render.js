// Kalkun Kabur — frame composer.
//
// One job: take the current view (screen name, run, best score, record
// flag, clock, scroll, mute flag, hovered button) and paint one frame of
// the logical 1280x720 stage onto the full-window canvas, letterboxed at
// the device pixel ratio (capped at two). Every layer is drawn in a fixed
// order: sky, parallax backdrop and ground, the track and the chase (or
// the title idle scene when there is no run), fast foreground, ambience
// motes, particles and floating texts, the HUD while playing or paused,
// and finally the full-screen overlays.
//
// Coordinate note: the track stores heights above the ground (a kernel's
// y is how high it floats above the grass), while every painter wants
// screen coordinates. The composer converts with screenY = groundY - y
// before handing a position to a painter. That is the whole point of the
// corn conversion in drawTrack: a kernel bobbing just above the ground
// must be painted just above the ground line on screen, not near the top.

(function () {
  var C = KK.config;
  var STAGE_W = C.stageW;
  var STAGE_H = C.stageH;
  var GROUND = C.groundY;
  var TURKEY_X = C.turkeyX;

  // Clamp a number into a closed range.
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // A soft fading ellipse under a character standing (or jumping) on the
  // ground. The higher the character, the smaller and fainter the shadow.
  function shadow(ctx, x, heightAboveGround) {
    var lift = clamp(heightAboveGround, 0, 220);
    var w = 58 - lift * 0.14;
    var a = 0.32 - lift * 0.0011;
    if (w < 18 || a <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.ellipse(x, GROUND + 8, w, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // A white rounded speech bubble with a tail pointing down-left and red
  // bold text inside. x and y are the bubble's top-left corner.
  function bubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 20px sans-serif';
    var pad = 14;
    var tw = ctx.measureText(text).width;
    var bw = tw + pad * 2;
    var bh = 40;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 4, bw, bh, 14);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#c98f2e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, 14);
    ctx.fill();
    ctx.stroke();
    // Tail down toward the speaker.
    ctx.beginPath();
    ctx.moveTo(x + 26, y + bh - 2);
    ctx.lineTo(x + 14, y + bh + 16);
    ctx.lineTo(x + 44, y + bh - 2);
    ctx.closePath();
    ctx.fillStyle = '#fff8ea';
    ctx.fill();
    ctx.strokeStyle = '#c98f2e';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + bh - 2);
    ctx.lineTo(x + 14, y + bh + 16);
    ctx.lineTo(x + 44, y + bh - 2);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + pad, y + bh / 2 + 1);
    ctx.restore();
  }

  // A fan of pale streaks behind the turkey while it sprints.
  function speedLines(ctx, x, y, clock) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      var yy = y - 96 + i * 30 + Math.sin(clock * 9 + i * 2.1) * 4;
      var len = 46 + ((i * 37) % 50);
      var flick = 0.35 + 0.45 * Math.abs(Math.sin(clock * 7 + i * 1.7));
      ctx.globalAlpha = flick;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 58, yy);
      ctx.lineTo(x - 58 - len, yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Wooden distance markers, one every hundred metres.
  function signPosts(ctx, run) {
    for (var m = 100; m < C.goalMetres; m += 100) {
      var sx = KK.session.screenX(run, m * C.pxPerMetre);
      if (sx < -70 || sx > STAGE_W + 70) continue;
      ctx.save();
      // Post.
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(sx - 4, GROUND - 64, 8, 64);
      ctx.fillStyle = '#a5672f';
      ctx.fillRect(sx - 4, GROUND - 64, 3, 64);
      // Board.
      ctx.fillStyle = '#8b5a2b';
      ctx.strokeStyle = '#5d3a17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx - 34, GROUND - 96, 68, 34, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m + 'm', sx, GROUND - 78);
      ctx.restore();
    }
  }

  // The track: signposts, the finish gate, visible obstacles and every
  // corn kernel that has not been taken yet.
  function drawTrack(ctx, run, clock) {
    signPosts(ctx, run);

    // Finish gate, once it scrolls into view.
    var finishSx = KK.session.screenX(run, KK.world.finishX());
    if (finishSx > -120 && finishSx < STAGE_W + 120) {
      KK.draw.hazards.finishGate(ctx, finishSx, GROUND, clock);
    }

    // Obstacles: only the ones on screen, as a plain screen-x number.
    var obs = run.track.obstacles;
    for (var i = 0; i < obs.length; i++) {
      var sx = KK.session.screenX(run, obs[i].x);
      if (sx < -220 || sx > STAGE_W + 220) continue;
      KK.draw.hazards.draw(ctx, obs[i], sx, GROUND, clock);
    }

    // Corn: each kernel's stored y is its height above the ground, so it
    // must be converted to a screen vertical position with the ground
    // line before the corn painter sees it. Handing the raw height over
    // would paint the kernel near the top of the screen instead of just
    // above the grass.
    var corns = run.track.corns;
    for (var j = 0; j < corns.length; j++) {
      var k = corns[j];
      if (k.taken) continue;
      var cx = KK.session.screenX(run, k.x);
      if (cx < -40 || cx > STAGE_W + 40) continue;
      var cy = GROUND - k.y;
      KK.draw.hazards.corn(ctx, { x: cx, y: cy }, clock);
    }
  }

  // The chase: the farmer closing in behind, the turkey at its fixed
  // spot, and everything that hangs off the two of them.
  function drawChase(ctx, run, clock) {
    var r = run.runner;
    var farmerX = TURKEY_X - r.gapShown;
    var turkeyScreenY = GROUND - r.y;

    shadow(ctx, farmerX, 0);
    shadow(ctx, TURKEY_X, r.y);

    // Farmer, painted from his ground position.
    KK.draw.farmer.draw(ctx, { x: farmerX, y: GROUND }, {
      stride: clock * 9,
      time: clock,
      shouting: run.shoutT > 0,
      happy: run.status === 'escaped',
      still: run.status === 'caught' || run.status === 'escaped'
    });

    // Turkey, blinking while invulnerable after a crash.
    var blinkOff = r.invulnT > 0 && Math.floor(clock * 14) % 2 === 0;
    if (!blinkOff) {
      KK.draw.turkey.draw(ctx, { x: TURKEY_X, y: turkeyScreenY }, {
        stride: r.stride,
        time: clock,
        airborne: !r.grounded,
        ducking: r.ducking,
        flap: r.flap,
        tilt: r.grounded ? 0 : clamp(-r.vy * 0.00012, -0.22, 0.22),
        dizzy: run.status === 'caught',
        happy: run.status === 'escaped',
        scared: r.gapShown < 165 && run.status === 'running'
      });
    }

    // Speed lines while sprinting.
    if (r.sprintT > 0) speedLines(ctx, TURKEY_X, turkeyScreenY, clock);

    // The farmer's shout, as a bubble above his head, clamped so it
    // never slides off the left edge when he lags far behind.
    if (run.shoutT > 0 && run.shout) {
      var shoutX = clamp(farmerX - 30, 10, STAGE_W - 280);
      bubble(ctx, shoutX, GROUND - 218, run.shout);
    }

    // Net thrown over the turkey once caught: farmer x, turkey x, then
    // the ground line, in that order.
    if (run.status === 'caught') {
      KK.draw.farmer.net(ctx, farmerX, TURKEY_X, GROUND);
    }

    // A happy shout from the turkey once it escapes.
    if (run.status === 'escaped') {
      bubble(ctx, Math.min(TURKEY_X + 30, STAGE_W - 170), GROUND - 240, 'Bebas!');
    }
  }

  // The title idle scene: farmer and turkey running in place with dust
  // at their feet and a shout bubble, no run needed.
  function drawAttract(ctx, clock) {
    var fx = TURKEY_X + 150;
    var tx = TURKEY_X - 30;
    shadow(ctx, fx, 0);
    shadow(ctx, tx, 0);

    KK.draw.farmer.draw(ctx, { x: fx, y: GROUND }, {
      stride: clock * 9,
      time: clock,
      shouting: true,
      happy: false,
      still: false
    });
    KK.draw.turkey.draw(ctx, { x: tx, y: GROUND }, {
      stride: clock * 9,
      time: clock,
      airborne: false,
      ducking: false,
      flap: 0,
      tilt: 0,
      dizzy: false,
      happy: false,
      scared: true
    });

    // Dust puffs kicked up by both sets of feet.
    ctx.save();
    ctx.fillStyle = 'rgba(214,186,140,0.75)';
    for (var i = 0; i < 5; i++) {
      var ph = (clock * 1.4 + i * 0.2) % 1;
      var dx = tx - 30 - ph * 70;
      var dy = GROUND - 4 - ph * 22;
      var dr = 5 + ph * 11;
      ctx.globalAlpha = 0.7 * (1 - ph);
      ctx.beginPath();
      ctx.ellipse(dx, dy, dr, dr * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      var fx2 = fx - 26 - ph * 60;
      ctx.beginPath();
      ctx.ellipse(fx2, dy + 2, dr * 0.85, dr * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    bubble(ctx, fx - 40, GROUND - 218, 'Berhenti!');
  }

  // Particles and floating texts from the run's effects system.
  function drawEffects(ctx, run) {
    var fx = run.fx;
    var parts = fx.parts;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      if (p.kind === 'dust') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'sparkle') {
        ctx.fillStyle = p.color;
        var s = p.size * (0.6 + 0.4 * Math.sin(p.life * 12));
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.lineTo(p.x + s * 0.28, p.y - s * 0.28);
        ctx.lineTo(p.x + s, p.y);
        ctx.lineTo(p.x + s * 0.28, p.y + s * 0.28);
        ctx.lineTo(p.x, p.y + s);
        ctx.lineTo(p.x - s * 0.28, p.y + s * 0.28);
        ctx.lineTo(p.x - s, p.y);
        ctx.lineTo(p.x - s * 0.28, p.y - s * 0.28);
        ctx.closePath();
        ctx.fill();
      } else {
        // Confetti: a spinning coloured rectangle.
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }

    // Floating texts: pop up a little larger at first, then rise and fade.
    var texts = fx.texts;
    for (var j = 0; j < texts.length; j++) {
      var t = texts[j];
      var age = 1 - clamp(t.life / t.maxLife, 0, 1);
      var grow = age < 0.18 ? 1 + (0.18 - age) * 1.6 : 1;
      ctx.save();
      ctx.globalAlpha = clamp(t.life / t.maxLife, 0, 1);
      ctx.font = 'bold ' + Math.round(t.size * grow) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(40,20,8,0.85)';
      ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.str, t.x, t.y);
      ctx.restore();
    }
  }

  function create(canvas) {
    var ctx = canvas.getContext('2d');
    var view = { scale: 1, offX: 0, offY: 0, dpr: 1 };

    // Size the backing store to the CSS size times the pixel ratio
    // (capped at two) and work out the single letterbox transform.
    function fit() {
      var cssW = canvas.clientWidth || STAGE_W;
      var cssH = canvas.clientHeight || STAGE_H;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var bw = Math.round(cssW * dpr);
      var bh = Math.round(cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      var scale = Math.min(cssW / STAGE_W, cssH / STAGE_H);
      view.scale = scale;
      view.dpr = dpr;
      view.offX = (cssW - STAGE_W * scale) / 2;
      view.offY = (cssH - STAGE_H * scale) / 2;
    }

    function toStage(clientX, clientY) {
      fit();
      var rect = canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left - view.offX) / view.scale,
        y: (clientY - rect.top - view.offY) / view.scale
      };
    }

    function draw(v) {
      fit();
      var run = v.run;
      var clock = v.clock || 0;

      // Screen shake folds into the one transform for this frame.
      var shX = 0;
      var shY = 0;
      if (run && run.fx && run.fx.shake > 0.2) {
        shX = (Math.random() * 2 - 1) * run.fx.shake;
        shY = (Math.random() * 2 - 1) * run.fx.shake * 0.6;
      }

      // Exactly one transform per frame: device pixels, letterboxed.
      ctx.setTransform(
        view.dpr * view.scale, 0, 0, view.dpr * view.scale,
        view.dpr * (view.offX + shX), view.dpr * (view.offY + shY)
      );

      // Extend the background over the whole window (the letterbox bars)
      // by painting a wide rect in stage coordinates before the sky.
      ctx.fillStyle = '#1b1030';
      ctx.fillRect(
        -view.offX / view.scale - 2, -view.offY / view.scale - 2,
        STAGE_W + (view.offX * 2) / view.scale + 4,
        STAGE_H + (view.offY * 2) / view.scale + 4
      );

      // Sky, then the parallax backdrop and the ground.
      KK.draw.sky.draw(ctx, v);
      KK.draw.scenery.backdrop(ctx, v);
      KK.draw.scenery.ground(ctx, v);

      if (run) {
        drawTrack(ctx, run, clock);
        drawChase(ctx, run, clock);
      } else {
        drawAttract(ctx, clock);
      }

      // Fast foreground grass and drifting leaves.
      KK.draw.scenery.foreground(ctx, v);

      // Ambience motes: leaves and pollen on the farm, fireflies in the
      // forest. Owned by the run, so only when a run exists.
      if (run && run.ambience) {
        var metres = KK.physics.meters(run.runner.x);
        run.ambience.draw(ctx, v.scroll, KK.draw.scenery.forestAt(metres), clock);
      }

      // Particles and floating texts.
      if (run) drawEffects(ctx, run);

      // HUD while playing or paused.
      if (v.screen === 'playing' || v.screen === 'paused') {
        KK.draw.hud.draw(ctx, v);
      }

      // Full-screen overlays for every screen except live play.
      if (v.screen !== 'playing') {
        KK.draw.screens.draw(ctx, { x: 0, y: 0, w: STAGE_W, h: STAGE_H }, v);
      }
    }

    return { draw: draw, toStage: toStage };
  }

  KK.render = { create: create };
})();
