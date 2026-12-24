// Keyboard + mouse input. Keys are tracked as held state; one-shot actions
// (interact, map, sound) are queued for the main loop to consume.
export function createInput(canvas, onWaypoint) {
  const held = new Set();
  const queue = [];
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ShiftLeft: 'sprint', ShiftRight: 'sprint', Space: 'jump',
  };
  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) { held.add(KEYMAP[e.code]); e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'KeyE' || e.code === 'Enter') queue.push('interact');
    if (e.code === 'KeyM') queue.push('map');
    if (e.code === 'KeyF') queue.push('lantern');
    if (e.code === 'KeyO') queue.push('sound');
    if (e.code === 'KeyT') queue.push('time');
    if (e.code === 'Escape') queue.push('escape');
  });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.code]) held.delete(KEYMAP[e.code]); });
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    onWaypoint(e.clientX - rect.left, e.clientY - rect.top);
  });
  return {
    state: () => ({
      left: held.has('left'), right: held.has('right'), up: held.has('up'), down: held.has('down'),
      sprint: held.has('sprint'), jump: held.has('jump'),
    }),
    drainActions: () => queue.splice(0, queue.length),
  };
}
