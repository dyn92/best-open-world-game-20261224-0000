// Procedural WebAudio: a gentle pentatonic pluck loop plus interaction chimes.
// No audio files, starts only after a user gesture (browser policy friendly).

let ctx = null, master = null, enabled = true, nextNoteAt = 0, step = 0;
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const MELODY = [0, 2, 4, 5, 4, 2, 1, 2, 0, 2, 4, 7, 5, 4, 2, 1];

export function ensureAudio() {
  if (ctx || !enabled) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.16; master.connect(ctx.destination);
    nextNoteAt = ctx.currentTime + 0.1;
  } catch { ctx = null; }
}
export function toggleAudio() {
  enabled = !enabled;
  if (!enabled && ctx) ctx.suspend();
  if (enabled) { ensureAudio(); if (ctx) ctx.resume(); }
  return enabled;
}
export const audioEnabled = () => enabled;

function pluck(freq, at, dur = 0.9, gain = 0.5, type = 'triangle') {
  if (!ctx) return;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.connect(g); g.connect(master);
  osc.start(at); osc.stop(at + dur + 0.05);
}

// Called each frame; schedules the next melody note when due.
export function updateMusic() {
  if (!ctx || !enabled || ctx.state !== 'running') return;
  while (nextNoteAt < ctx.currentTime + 0.35) {
    const note = MELODY[step % MELODY.length];
    pluck(SCALE[note], nextNoteAt, 1.1, 0.34);
    if (step % 4 === 0) pluck(SCALE[note] / 2, nextNoteAt, 1.8, 0.22, 'sine'); // soft bass root
    if (step % 8 === 6) pluck(SCALE[(note + 2) % SCALE.length] * 2, nextNoteAt + 0.14, 0.7, 0.12);
    nextNoteAt += 0.42; step++;
  }
}

export function playChime(kind) {
  if (!ctx || !enabled) return;
  const now = ctx.currentTime;
  if (kind === 'pickup') { pluck(880, now, 0.5, 0.4, 'sine'); pluck(1318.5, now + 0.09, 0.7, 0.35, 'sine'); }
  else if (kind === 'beacon') { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, now + i * 0.13, 1.2, 0.4)); }
  else if (kind === 'mount') { pluck(392, now, 0.4, 0.3); pluck(587.33, now + 0.1, 0.5, 0.3); }
  else if (kind === 'talk') { pluck(659.25, now, 0.35, 0.28, 'sine'); }
  else if (kind === 'discover') { [440, 554.37, 659.25].forEach((f, i) => pluck(f, now + i * 0.11, 0.9, 0.32)); }
  else if (kind === 'win') { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => pluck(f, now + i * 0.16, 1.6, 0.42)); }
}
