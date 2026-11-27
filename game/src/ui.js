// Tata letak tombol tiap layar; dipakai bersama oleh gambar dan klik mouse.
window.KK = window.KK || {};

KK.ui = (() => {
  const button = (id, x, y, w, h, label) => ({ id, x, y, w, h, label });
  const corner = [button('pause', 1138, 128, 58, 54, 'Jeda'), button('mute', 1206, 128, 58, 54, 'Suara')];
  const result = [
    button('restart', 692, 538, 330, 70, 'MAIN LAGI'),
    button('menu', 1038, 538, 168, 70, 'MENU'),
    button('mute', 18, 18, 58, 54, 'Suara'),
  ];

  const layouts = {
    title: [button('start', 802, 484, 360, 80, 'MULAI KABUR'), button('mute', 1206, 18, 58, 54, 'Suara')],
    playing: [
      button('duck', 22, 626, 190, 76, 'SELIP'),
      button('jump', 1068, 626, 190, 76, 'LOMPAT'),
      button('sprint', 862, 626, 190, 76, 'SPRINT'),
      ...corner,
    ],
    paused: [
      button('resume', 470, 330, 340, 76, 'LANJUT'),
      button('restart', 470, 422, 340, 66, 'ULANG DARI AWAL'),
      button('menu', 470, 502, 340, 66, 'MENU UTAMA'),
      button('mute', 1206, 128, 58, 54, 'Suara'),
    ],
    caught: result,
    escaped: result,
  };

  return { buttons: (state) => layouts[state] || [] };
})();
