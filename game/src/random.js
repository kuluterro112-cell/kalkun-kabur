// Angka acak dengan seed (mulberry32) agar larian dan mode screenshot bisa diulang persis.
window.KK = window.KK || {};

KK.random = (() => {
  function create(seed) {
    let state = seed >>> 0 || 1;
    function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return { next, range: (min, max) => min + next() * (max - min), pick: (list) => list[Math.floor(next() * list.length)] };
  }

  // Nilai acak tetap 0..1 untuk (indeks, garam): dipakai dekorasi latar tanpa menyimpan data.
  function hash(index, salt = 0) { return create(Math.imul(index + 7919, 374761393) ^ Math.imul(salt + 31, 668265263)).next(); }

  return { create, hash };
})();
