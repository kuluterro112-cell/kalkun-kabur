// Kalkun Kabur — track builder (KK.world).
//
// Builds the endless track ahead of the turkey and prunes what falls
// behind. The track is two flat lists — obstacles and corn kernels — plus
// the position where the next pattern starts, a count of patterns served
// so far, the previous pattern (never repeated twice in a row), and the
// seeded random source that decides gaps and pattern picks.
//
// Retune note: hazards inside a pair or triple are spaced about 380
// pixels apart, so a player who clears the first hazard lands with room
// to react to the next instead of landing on it.
(function () {
  var KK = window.KK || (window.KK = {});

  // Spacing between hazards inside one pair or triple pattern.
  var PAIR_GAP = 380;
  // No hazard spawns in this stretch before the finish line.
  var CLEAR_BEFORE_FINISH = 800;
  // A gap wider than this earns an extra low row of corn in its middle.
  var WIDE_GAP = 680;

  function cfg() {
    return KK.config;
  }

  // Metres run at a track position, from the pixels-per-metre scale.
  function metresAt(x) {
    return x / cfg().pxPerMetre;
  }

  // The gap after a pattern: it shrinks from gapStart toward gapEnd as
  // the run progresses, is scaled by the current difficulty zone, and
  // gains a random spread on top.
  function gapAfter(track, metres) {
    var c = cfg();
    var progress = Math.min(1, Math.max(0, metres / c.goalMetres));
    var base = c.gapStart + (c.gapEnd - c.gapStart) * progress;
    var mul = 1;
    if (KK.difficulty && KK.difficulty.zoneFor) {
      mul = KK.difficulty.zoneFor(metres).gapMul;
    }
    return base * mul + track.rng.range(0, c.gapSpread);
  }

  // Lay one kernel of corn on the track.
  function addCorn(track, x, y) {
    track.corns.push({
      x: x,
      y: y,
      taken: false,
      phase: track.rng.next() * Math.PI * 2
    });
  }

  // Corn shapes. 'arc' arches five kernels over a hazard, 'low' puts a
  // low row of five along the ground, 'line' draws a straight line of six.
  function layCorn(track, layout, x, w) {
    var i;
    if (layout === 'arc') {
      var heights = [36, 84, 112, 84, 36];
      for (i = 0; i < 5; i++) {
        addCorn(track, x + (w * (i + 0.5)) / 5, heights[i]);
      }
    } else if (layout === 'low') {
      for (i = 0; i < 5; i++) {
        addCorn(track, x - 20 + (i * (w + 40)) / 4, 26);
      }
    } else {
      for (i = 0; i < 6; i++) {
        addCorn(track, x - 20 + i * 40, 52);
      }
    }
  }

  // Place one pattern's hazards at a base position and lay its corn.
  // Returns the track width the pattern occupies.
  function spawnPattern(track, pattern, baseX) {
    var c = cfg();
    var span = 0;
    var i;
    var kind;
    for (i = 0; i < pattern.kinds.length; i++) {
      kind = pattern.kinds[i];
      var x = baseX + i * PAIR_GAP;
      track.obstacles.push({
        kind: kind,
        x: x,
        w: c.hazards[kind].w,
        hit: false
      });
      layCorn(track, pattern.corn, x, c.hazards[kind].w);
      span = x + c.hazards[kind].w - baseX;
    }
    return span;
  }

  // Pick the next pattern once the fixed opening is over: from the ones
  // unlocked so far, half the time from the four newest, and never the
  // same pattern twice in a row.
  function pickPattern(track, metres) {
    var c = cfg();
    var unlocked = [];
    var i;
    for (i = 0; i < c.patterns.length; i++) {
      if (metres >= c.patterns[i].unlock) {
        unlocked.push(c.patterns[i]);
      }
    }
    if (unlocked.length === 0) {
      return c.patterns[0];
    }
    var newest = unlocked.slice(-4);
    var pool = unlocked;
    if (newest.length > 1 && track.rng.next() < 0.5) {
      pool = newest;
    }
    var choice = track.rng.pick(pool);
    var tries = 0;
    while (choice === track.prev && pool.length > 1 && tries < 3) {
      choice = track.rng.pick(pool);
      tries++;
    }
    track.prev = choice;
    return choice;
  }

  function create(rng) {
    return {
      obstacles: [],
      corns: [],
      nextX: cfg().firstX,
      count: 0,
      prev: null,
      rng: rng
    };
  }

  function finishX() {
    var c = cfg();
    return c.goalMetres * c.pxPerMetre;
  }

  function extend(track, untilX) {
    var c = cfg();
    while (track.nextX < untilX) {
      // Nothing spawns in the last stretch before the finish.
      if (track.nextX >= finishX() - CLEAR_BEFORE_FINISH) {
        track.nextX = finishX() + 1;
        break;
      }
      var baseX = track.nextX;
      var metres = metresAt(baseX);
      var span;
      if (track.count === 0) {
        // Opening: a plain straight line of corn, no hazard yet. The
        // line starts 20 px before its base, so the span covers that
        // overhang as well as the five 40 px steps between kernels.
        layCorn(track, 'line', baseX, 0);
        span = 5 * 40 + 20;
      } else if (track.count === 1) {
        span = spawnPattern(track, c.patterns[0], baseX);
      } else if (track.count === 2) {
        span = spawnPattern(track, c.patterns[3], baseX);
      } else if (track.count === 3) {
        span = spawnPattern(track, c.patterns[2], baseX);
      } else {
        span = spawnPattern(track, pickPattern(track, metres), baseX);
      }
      track.count++;

      // The gap to the next pattern. A wide gap earns an extra low row
      // of corn in its middle so the stretch still rewards the player.
      var gap = gapAfter(track, metres);
      if (gap > WIDE_GAP) {
        var midX = baseX + span + gap / 2;
        for (var i = 0; i < 5; i++) {
          addCorn(track, midX - 80 + i * 40, 26);
        }
      }
      track.nextX = baseX + span + gap;
    }
  }

  function prune(track, behindX) {
    var kept = [];
    var i;
    for (i = 0; i < track.obstacles.length; i++) {
      if (track.obstacles[i].x + track.obstacles[i].w > behindX) {
        kept.push(track.obstacles[i]);
      }
    }
    track.obstacles = kept;
    kept = [];
    for (i = 0; i < track.corns.length; i++) {
      if (!track.corns[i].taken && track.corns[i].x > behindX) {
        kept.push(track.corns[i]);
      }
    }
    track.corns = kept;
  }

  KK.world = {
    create: create,
    extend: extend,
    prune: prune,
    finishX: finishX
  };
})();
