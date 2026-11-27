// Kalkun Kabur — seeded random helper.
// A tiny factory built on the mulberry32 recipe, plus a deterministic hash
// that always returns the same fraction for the same index and salt, so
// background decoration can be placed without storing anything.
(function () {
  var KK = (window.KK = window.KK || {});

  // One mulberry32 step: scramble the state and squeeze out a fraction.
  function mulberry32(state) {
    return function () {
      state = (state + 0x6d2b79f5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(seed) {
    var next = mulberry32(seed >>> 0);
    return {
      // A fresh fraction between zero and one.
      next: next,
      // A value between low and high.
      range: function (low, high) {
        return low + (high - low) * next();
      },
      // One item from a list, picked uniformly.
      pick: function (list) {
        if (!list || list.length === 0) return undefined;
        return list[Math.floor(next() * list.length)];
      }
    };
  }

  // Fixed fraction for an index and a salt: mix both into one seed, then
  // take a single mulberry32 draw from it.
  function hash(index, salt) {
    // Knuth's multiplicative constant mixes the index; a smaller odd
    // constant mixes the salt. Either input alone changes the draw.
    var seed = (Math.imul(index + 1, 2654435761) ^ Math.imul(salt + 1, 40503)) >>> 0;
    return mulberry32(seed)();
  }

  KK.random = { create: create, hash: hash };
})();
