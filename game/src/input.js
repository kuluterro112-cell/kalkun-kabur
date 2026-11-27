(function () {
  'use strict';
  // Keyboard and mouse input. Every action is available through both.
  // create(canvas, toStage, getButtons, onCommand, onFirstGesture) returns
  // a reader: read() gives one snapshot per simulation step, clear() drops
  // queued presses, hover() gives the button id under the mouse (or null).
  var KK = window.KK = window.KK || {};

  function isJumpKey(k) {
    return k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W';
  }
  function isDuckKey(k) {
    return k === 'ArrowDown' || k === 's' || k === 'S';
  }
  function isSprintKey(k) {
    return k === 'ArrowRight' || k === 'd' || k === 'D';
  }
  function isConfirmKey(k) { return k === 'Enter'; }
  function isPauseKey(k) { return k === 'p' || k === 'P' || k === 'Escape'; }
  function isMuteKey(k) { return k === 'm' || k === 'M'; }

  function create(canvas, toStage, getButtons, onCommand, onFirstGesture) {
    var jumpQueued = false;
    var sprintQueued = false;
    var heldKeys = {};       // key -> true while physically held down
    var duckMouse = false;   // right mouse button held
    var duckButton = false;  // on-screen duck button held
    var mouse = { x: -1, y: -1, inside: false };

    function gesture() {
      if (onFirstGesture) {
        try { onFirstGesture(); } catch (e) { /* hook must never break input */ }
      }
    }
    function command(name) {
      if (onCommand) {
        try { onCommand(name); } catch (e) { /* handler must never break input */ }
      }
    }
    function stageOf(e) {
      try {
        var p = toStage(e.clientX, e.clientY);
        if (p && typeof p.x === 'number' && typeof p.y === 'number') return p;
      } catch (e2) { /* fall through to raw client coords */ }
      return { x: e.clientX, y: e.clientY };
    }
    function buttonAt(p) {
      var list = [];
      try { list = getButtons() || []; } catch (e) { list = []; }
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b;
      }
      return null;
    }
    function duckHeld() {
      if (duckMouse || duckButton) return true;
      for (var k in heldKeys) {
        if (heldKeys[k] && isDuckKey(k)) return true;
      }
      return false;
    }
    function clearHeld() {
      heldKeys = {};
      duckMouse = false;
      duckButton = false;
      jumpQueued = false;
      sprintQueued = false;
    }

    window.addEventListener('keydown', function (e) {
      var k = e.key;
      if (isJumpKey(k) || isDuckKey(k) || isSprintKey(k) || k === 'ArrowLeft') {
        e.preventDefault(); // stop the page scrolling on game keys
      }
      if (e.repeat) return;
      gesture();
      heldKeys[k] = true;
      if (isJumpKey(k)) { jumpQueued = true; }
      else if (isSprintKey(k)) { sprintQueued = true; }
      else if (isConfirmKey(k)) { command('start'); }
      else if (isPauseKey(k)) { command('pause'); }
      else if (isMuteKey(k)) { command('mute'); }
    });
    window.addEventListener('keyup', function (e) {
      delete heldKeys[e.key];
    });
    window.addEventListener('blur', clearHeld);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearHeld();
    });

    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    canvas.addEventListener('mousemove', function (e) {
      var p = stageOf(e);
      mouse.x = p.x; mouse.y = p.y; mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', function () { mouse.inside = false; });
    canvas.addEventListener('mousedown', function (e) {
      gesture();
      if (e.button === 2) { duckMouse = true; return; } // right click held ducks
      if (e.button === 1) { // middle click sprints
        e.preventDefault();
        sprintQueued = true;
        command('sprint');
        return;
      }
      if (e.button !== 0) return;
      var b = buttonAt(stageOf(e));
      if (!b) { jumpQueued = true; return; } // empty ground: jump
      if (b.id === 'jump') { jumpQueued = true; command('jump'); }
      else if (b.id === 'sprint') { sprintQueued = true; command('sprint'); }
      else if (b.id === 'duck') { duckButton = true; command('duck'); }
      else { command(b.id); } // start, restart, menu, resume, pause, mute
    });
    function releaseMouse(e) {
      if (!e || e.button === 0) duckButton = false;
      if (!e || e.button === 2) duckMouse = false;
    }
    canvas.addEventListener('mouseup', releaseMouse);
    window.addEventListener('mouseup', releaseMouse);

    function read() {
      // One snapshot per simulation step; one-shot flags clear after read.
      var snap = { jump: jumpQueued, sprint: sprintQueued, duck: duckHeld() };
      jumpQueued = false;
      sprintQueued = false;
      return snap;
    }
    function clear() { jumpQueued = false; sprintQueued = false; }
    function hover() {
      if (!mouse.inside) return null;
      var b = buttonAt(mouse);
      return b ? b.id : null;
    }

    return { read: read, clear: clear, hover: hover };
  }

  KK.input = { create: create };
})();
