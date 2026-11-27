// Kendali keyboard dan mouse. Semua aksi bisa dilakukan lewat keduanya.
window.KK = window.KK || {};

KK.input = (() => {
  const JUMP = ['Space', 'ArrowUp', 'KeyW'];
  const DUCK = ['ArrowDown', 'KeyS'];
  const SPRINT = ['ArrowRight', 'KeyD'];

  // toStage mengubah koordinat mouse ke panggung; onCommand menerima: confirm, pause, mute, button:<id>.
  function create(canvas, { toStage, buttonsNow, onCommand, onGesture }) {
    const held = new Set();
    let jumpQueued = false;
    let sprintQueued = false;
    let hover = null;
    const press = (action) => { if (action === 'jump') jumpQueued = true; if (action === 'sprint') sprintQueued = true; };
    function buttonAt(event) {
      const point = toStage(event.clientX, event.clientY);
      return buttonsNow().find((b) => point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) || null;
    }
    window.addEventListener('keydown', (event) => {
      const code = event.code;
      if (JUMP.includes(code) || DUCK.includes(code) || SPRINT.includes(code) || code === 'Enter') event.preventDefault();
      onGesture();
      if (DUCK.includes(code)) held.add(code);
      if (event.repeat) return;
      if (JUMP.includes(code)) press('jump');
      if (SPRINT.includes(code)) press('sprint');
      if (code === 'Enter' || code === 'NumpadEnter') onCommand('confirm');
      if (code === 'KeyP' || code === 'Escape') onCommand('pause');
      if (code === 'KeyM') onCommand('mute');
    });
    window.addEventListener('keyup', (event) => held.delete(event.code));
    canvas.addEventListener('mousedown', (event) => {
      event.preventDefault(); onGesture();
      if (event.button === 2) { held.add('MouseDuck'); return; }
      if (event.button === 1) { press('sprint'); return; }
      const button = buttonAt(event);
      if (!button) press('jump');
      else if (button.id === 'jump' || button.id === 'sprint') press(button.id);
      else if (button.id === 'duck') held.add('ButtonDuck');
      else onCommand(`button:${button.id}`);
    });
    window.addEventListener('mouseup', (event) => {
      if (event.button === 2) held.delete('MouseDuck');
      if (event.button === 0) held.delete('ButtonDuck');
    });
    canvas.addEventListener('mousemove', (event) => {
      const button = buttonAt(event);
      hover = button ? button.id : null; canvas.style.cursor = button ? 'pointer' : 'default';
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('blur', () => held.clear());
    return {
      // Dipanggil sekali per langkah simulasi: tekanan sekali-pakai langsung dikosongkan.
      read() {
        const state = {
          jump: jumpQueued,
          sprint: sprintQueued,
          duck: held.has('MouseDuck') || held.has('ButtonDuck') || DUCK.some((code) => held.has(code)),
        };
        jumpQueued = false; sprintQueued = false;
        return state;
      },
      clear() { jumpQueued = false; sprintQueued = false; },
      hover: () => hover,
    };
  }

  return { create };
})();
