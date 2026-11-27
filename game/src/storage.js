// Skor terbaik dan pilihan bisu di localStorage; aman kalau penyimpanan tidak tersedia.
window.KK = window.KK || {};

KK.storage = (() => {
  const memory = {};

  function load(key, fallback) {
    try {
      const raw = window.localStorage.getItem(`kalkunKabur.${key}`);
      if (raw !== null) return Number(raw) || 0;
    } catch (error) {
      // Penyimpanan diblokir: pakai ingatan sesi ini saja.
    }
    return key in memory ? memory[key] : fallback;
  }

  function save(key, value) {
    memory[key] = value;
    try {
      window.localStorage.setItem(`kalkunKabur.${key}`, String(value));
    } catch (error) {
      // Tidak apa-apa; nilai tetap tersimpan selama halaman terbuka.
    }
  }

  return { load, save };
})();
