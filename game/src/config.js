// Kalkun Kabur — tuning data (KK.config).
//
// One plain object holding every number the rest of the game reads: the
// stage size, the run length, the turkey's movement, the farmer chase, the
// scoring rules, the hazard shapes, and the obstacle patterns. Nothing in
// here draws or moves anything; other modules just read these values.
//
// Retune note: the first jump is a little stronger than the original
// design (1020) so a single jump carries the turkey over a wide oven with
// margin at low speed. All other movement numbers follow the spec.
(function () {
  var KK = window.KK || (window.KK = {});

  KK.config = {
    // Stage and track.
    stageW: 1280,
    stageH: 720,
    groundY: 640,
    turkeyX: 420,
    pxPerMetre: 40,
    goalMetres: 500,

    // Running speed: starts near 320 px/s and rises toward 490 as the run
    // progresses. Each corn adds a small temporary boost that decays.
    baseSpeed: 320,
    topSpeed: 490,
    cornBoost: 14,
    cornBoostCap: 70,

    // Sprint: speed multiplier, how long it lasts, and its cooldown.
    sprintMul: 1.5,
    sprintTime: 1,
    sprintCd: 4.5,

    // Vertical movement: gravity, first jump, double jump, the fast dive
    // when duck is pressed mid-air, and the short jump input buffer.
    gravity: 2600,
    jumpV1: 1020,
    jumpV2: 880,
    diveV: 1500,
    jumpBuf: 0.12,

    // Crashing: slowdown, how long it lasts, and invulnerability after it.
    crashSlowMul: 0.5,
    crashSlowTime: 0.8,
    invulnTime: 1.5,

    // Mud only slows the turkey to about two thirds of its speed.
    mudSlowMul: 0.67,

    // The farmer chase: starting gap, furthest he ever falls behind, the
    // gap at which he catches the turkey, and what one crash costs.
    farmerStartGap: 292,
    farmerMaxGap: 340,
    farmerCatchGap: 108,
    crashGapCost: 82,

    // Lives and scoring.
    hearts: 3,
    cornScore: 10,
    metreScore: 1,
    comboStep: 10,
    comboMax: 5,
    escapeBonus: 500,
    heartBonus: 200,

    // Turkey hitbox, standing and ducking, and how far beyond its box the
    // turkey can still pick up corn.
    standW: 52,
    standH: 92,
    duckW: 78,
    duckH: 46,
    pickupGrow: 12,

    // Where the farm gives way to pine forest (in metres).
    forestStart: 210,
    forestEnd: 330,

    // Spawning: where the first pattern starts, how the gap between
    // patterns shrinks over the run, and its random spread.
    firstX: 820,
    gapStart: 600,
    gapEnd: 480,
    gapSpread: 170,

    // The fixed simulation step: one one-hundred-and-twentieth of a second.
    fixedStep: 1 / 120,

    // Hazard kinds. Each entry gives the width, the low and high edges of
    // its collision band above the ground, whether it bobs up and down,
    // and whether it slows the turkey instead of hurting it. Low hazards
    // are jumped; high ones are ducked under; mud is endured.
    hazards: {
      fence: { w: 30, low: 0, high: 70, bob: false, slow: false },
      trap: { w: 44, low: 0, high: 30, bob: false, slow: false },
      oven: { w: 62, low: 0, high: 94, bob: false, slow: false },
      hay: { w: 70, low: 60, high: 98, bob: false, slow: false },
      knife: { w: 48, low: 64, high: 110, bob: true, slow: false },
      knifeHigh: { w: 48, low: 128, high: 174, bob: true, slow: false },
      mud: { w: 150, low: 0, high: 6, bob: false, slow: true }
    },

    // Obstacle patterns, in unlock order. Each entry lists the hazard kinds
    // in the pattern, how its corn is laid out ('arc' is five kernels over
    // the hazard, 'low' is a low row of five, 'line' is a straight line of
    // six), and the distance in metres at which it unlocks. The first four
    // patterns are served in a fixed order by the track builder; after
    // that each new pattern is picked from the ones unlocked so far.
    patterns: [
      { kinds: ['fence'], corn: 'arc', unlock: 0 },
      { kinds: ['trap'], corn: 'arc', unlock: 0 },
      { kinds: ['oven'], corn: 'arc', unlock: 30 },
      { kinds: ['knife'], corn: 'arc', unlock: 60 },
      { kinds: ['mud'], corn: 'low', unlock: 90 },
      { kinds: ['hay'], corn: 'low', unlock: 120 },
      { kinds: ['knifeHigh'], corn: 'arc', unlock: 150 },
      { kinds: ['fence', 'oven'], corn: 'arc', unlock: 180 },
      { kinds: ['trap', 'knife'], corn: 'arc', unlock: 210 },
      { kinds: ['fence', 'knife'], corn: 'arc', unlock: 240 },
      { kinds: ['hay', 'knifeHigh'], corn: 'low', unlock: 270 },
      { kinds: ['fence', 'oven', 'knife'], corn: 'arc', unlock: 300 },
      { kinds: ['trap', 'mud', 'knifeHigh'], corn: 'line', unlock: 330 }
    ]
  };
})();
