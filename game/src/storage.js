// Kalkun Kabur — save helper.
// Best score and mute choice live in local storage under keys prefixed with
// the game's name. When the store is blocked (private mode, disabled
// cookies) an in-memory fallback holds the values instead, and nothing
// ever throws — the game plays identically either way.
(function () {
  var KK = (window.KK = window.KK || {});

  var PREFIX = "kalkun-kabur:";
  var memory = {};

  function storeAvailable() {
    try {
      return typeof window.localStorage !== "undefined" && window.localStorage !== null;
    } catch (e) {
      return false;
    }
  }

  // Read a key, returning the fallback when it is missing or unreadable.
  // The in-memory copy is checked first, so a value saved earlier in
  // this session is returned even if the store has since gone away.
  function load(key, fallback) {
    var full = PREFIX + key;
    if (Object.prototype.hasOwnProperty.call(memory, full)) return memory[full];
    if (!storeAvailable()) return fallback;
    try {
      var raw = window.localStorage.getItem(full);
      if (raw === null || raw === undefined) return fallback;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return raw;
      }
    } catch (e) {
      return fallback;
    }
  }

  // Write a key, silently keeping the in-memory copy if the store refuses.
  function save(key, value) {
    var full = PREFIX + key;
    memory[full] = value;
    if (!storeAvailable()) return;
    try {
      window.localStorage.setItem(full, JSON.stringify(value));
    } catch (e) {
      // Blocked store: the in-memory copy above is the fallback.
    }
  }

  KK.storage = { load: load, save: save };
})();
