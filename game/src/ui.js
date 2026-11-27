(function () {
  'use strict';
  // Button rectangles for every screen, shared by the painter and the mouse
  // handling so a click and a drawing always agree. Stage is 1280 x 720.
  var KK = window.KK = window.KK || {};

  // Small corner button used for mute (and pause) in the top corners.
  function corner(id, x, y, label) {
    return { id: id, x: x, y: y, w: 48, h: 48, label: label };
  }

  // A centred button of the standard menu width.
  function centred(id, y, label) {
    return { id: id, x: 490, y: y, w: 300, h: 60, label: label };
  }

  // One of the two side-by-side buttons low on the result board.
  function resultBtn(id, x, label) {
    return { id: id, x: x, y: 500, w: 190, h: 60, label: label };
  }

  function buttons(screen) {
    if (screen === 'title') {
      // Large start button on the right of the how-to panel, mute top-right.
      return [
        { id: 'start', x: 830, y: 470, w: 280, h: 76, label: 'MULAI' },
        corner('mute', 1216, 16, 'MUTE')
      ];
    }
    if (screen === 'playing') {
      // Duck bottom-left, sprint and jump bottom-right, pause + mute top-right.
      return [
        { id: 'duck', x: 24, y: 600, w: 110, h: 96, label: 'DUCK' },
        { id: 'sprint', x: 1004, y: 600, w: 110, h: 96, label: 'SPRINT' },
        { id: 'jump', x: 1130, y: 600, w: 126, h: 96, label: 'JUMP' },
        corner('pause', 1152, 16, 'II'),
        corner('mute', 1216, 16, 'MUTE')
      ];
    }
    if (screen === 'paused') {
      // Resume, restart and menu stacked in the centre, mute top-right.
      return [
        centred('resume', 290, 'LANJUT'),
        centred('restart', 366, 'ULANG'),
        centred('menu', 442, 'MENU'),
        corner('mute', 1216, 16, 'MUTE')
      ];
    }
    if (screen === 'caught' || screen === 'escaped') {
      // Restart and menu side by side low on the result board, mute top-left.
      return [
        resultBtn('restart', 440, 'ULANG'),
        resultBtn('menu', 650, 'MENU'),
        corner('mute', 16, 16, 'MUTE')
      ];
    }
    // Unknown screen: only the mute corner, so sound can always be silenced.
    return [corner('mute', 1216, 16, 'MUTE')];
  }

  KK.ui = { buttons: buttons };
})();
