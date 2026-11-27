// Semua data dan angka tuning Kalkun Kabur.
// Satuan: piksel logis (panggung 1280x720), detik, dan meter untuk jarak.
window.KK = window.KK || {};

KK.CONFIG = {
  view: { w: 1280, h: 720, groundY: 592, turkeyX: 470 },
  pxPerMeter: 40,
  goalMeters: 500,
  forest: { from: 210, full: 330 },
  speed: { start: 320, end: 490, boostPerCorn: 7, boostMax: 56, boostDecay: 24 },
  jump: { gravity: 2200, first: 880, second: 760, fastFall: 1600, buffer: 0.12 },
  sprint: { factor: 1.45, duration: 1.0, cooldown: 4.5 },
  crash: { slowFactor: 0.55, slowTime: 0.8, invulnerable: 1.4, shake: 16 },
  mud: { slowFactor: 0.66, gapLoss: 55 },
  farmer: { startGap: 292, maxGap: 340, catchGap: 108, crashLoss: 82, recover: 6, sprintGain: 70, cornGain: 2 },
  hearts: 3,
  score: { corn: 10, perMeter: 1, comboStep: 10, comboMax: 5, escapeBonus: 500, heartBonus: 200 },
  turkey: { w: 52, h: 92, duckW: 78, duckH: 46, pickupReach: 24 },

  // Kotak tabrakan tiap bahaya. low/high = tinggi di atas tanah.
  hazards: {
    fence: { w: 30, low: 0, high: 70, label: 'pagar kayu' },
    trap: { w: 44, low: 0, high: 30, label: 'jebakan' },
    oven: { w: 62, low: 0, high: 94, label: 'oven panas' },
    hay: { w: 70, low: 60, high: 98, label: 'tumpukan jerami' },
    knife: { w: 48, low: 64, high: 110, bob: 5, label: 'pisau ukir' },
    knifeHigh: { w: 48, low: 128, high: 174, bob: 5, label: 'pisau ukir' },
    mud: { w: 150, low: 0, high: 6, label: 'lumpur' },
  },

  // Pola rintangan: muncul mulai jarak `from` (meter). items = [jenis, geser piksel].
  patterns: [
    { from: 0, items: [['fence', 0]], corn: 'arc' },
    { from: 0, items: [['trap', 0]], corn: 'arc' },
    { from: 0, items: [], corn: 'line' },
    { from: 25, items: [['oven', 0]], corn: 'arc' },
    { from: 45, items: [['knife', 0]], corn: 'low' },
    { from: 70, items: [['mud', 0]], corn: 'arc' },
    { from: 90, items: [['hay', 0]], corn: 'low' },
    { from: 130, items: [['knifeHigh', 0]], corn: 'low' },
    { from: 170, items: [['fence', 0], ['knife', 520]], corn: 'arc' },
    { from: 230, items: [['mud', 0], ['oven', 470]], corn: 'arc' },
    { from: 290, items: [['oven', 0], ['knife', 540]], corn: 'arc' },
    { from: 350, items: [['knife', 0], ['trap', 430], ['hay', 920]], corn: 'low' },
    { from: 410, items: [['fence', 0], ['oven', 480], ['knife', 1000]], corn: 'arc' },
  ],
  spawn: { opening: ['line', 'fence', 'knife', 'oven'], firstX: 820, gapStart: 600, gapEnd: 480, gapRandom: 170 },

  colors: {
    sky: [[0, '#3b2a63'], [0.35, '#9a4a7c'], [0.62, '#ee7752'], [0.82, '#ffaa4d'], [1, '#ffd98a']],
    nightSky: [[0, '#101a3a'], [0.4, '#2c2f62'], [0.68, '#7a4a72'], [0.86, '#d57a58'], [1, '#f0b070']],
    sun: '#ffe9a8', farHill: '#a4567a', nearHill: '#70425f', forestHill: '#2c3a55',
    barn: '#b33a2e', barnDark: '#7c241f', roof: '#4e2a33', trim: '#ffe8c2',
    wood: '#b4773f', woodDark: '#6e4222', hay: '#e9b23f', hayDark: '#a8741f',
    pumpkin: '#ee7a1c', leaf: '#4f7a34', pine: '#1f4a3c', pineDark: '#133029',
    grass: '#5f8a32', grassDark: '#3f6023', dirt: '#b57a45', dirtDark: '#7d4f2b',
    feather: '#8a5127', featherDark: '#573017', featherLight: '#c98a4b', tip: '#f3d9a4',
    wattle: '#e0262f', leg: '#f08a1d', beak: '#ffb52e',
    shirt: '#c93b34', overall: '#2f5d9a', skin: '#e9aa7c', straw: '#f2c85a',
    ink: '#2a1608', cream: '#fff3d6', gold: '#ffd23f', danger: '#ff4b3e', ok: '#8ee04a',
    panel: 'rgba(43, 20, 10, 0.82)',
  },
  font: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
};
