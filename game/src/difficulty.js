// Kalkun Kabur — difficulty zones (new module).
// The run deepens in three zones as metres grow: the open farm, the
// forest edge where the pines begin, and the deep forest toward the goal.
// Deeper zones squeeze the gaps between obstacle patterns a little and
// add a small speed bonus, so the end of the run feels faster and denser.
// The track builder reads gapMul when it spaces patterns; the run shows
// the milestone label as floating text when a whole hundred metres is
// crossed.
(function () {
  var KK = (window.KK = window.KK || {});

  var ZONES = [
    { name: "farm",        gapMul: 1.0,  speedBonus: 0,  label: "Farm" },
    { name: "forest edge", gapMul: 0.92, speedBonus: 12, label: "Forest Edge" },
    { name: "deep forest", gapMul: 0.85, speedBonus: 25, label: "Deep Forest" }
  ];

  // The zone for a distance run: farm below 210 m, forest edge 210-330 m,
  // deep forest from 330 m to the goal. A fresh copy is returned each time
  // so callers cannot mutate the shared table.
  function zoneFor(metres) {
    var z = metres < 210 ? ZONES[0] : metres < 330 ? ZONES[1] : ZONES[2];
    return { name: z.name, gapMul: z.gapMul, speedBonus: z.speedBonus, label: z.label };
  }

  // Just the zone name as a word: "farm", "forest edge" or "deep forest".
  function zoneName(metres) {
    return zoneFor(metres).name;
  }

  // A celebration label for the hundred-metre mark just crossed (the
  // floor of metres/100, so 247 m still labels the 200 m mark), or an
  // empty string below the first hundred. The run only calls this when it
  // has itself detected a crossing, so the label fires exactly once.
  function milestone(metres) {
    if (metres < 100) return "";
    return Math.floor(metres / 100) * 100 + " m!";
  }

  KK.difficulty = {
    zoneFor: zoneFor,
    zoneName: zoneName,
    milestone: milestone
  };
})();
