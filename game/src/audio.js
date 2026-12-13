// Tiny WebAudio chimes, made in code. Silent until the first click or key,
// and never required: the game reads perfectly with the sound off.
let ctx = null;
export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
}
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain || 0.08, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  select: () => tone(660, 0.09, 'triangle', 0.05),
  move: () => tone(330, 0.14, 'triangle', 0.05, 440),
  hit: () => { tone(180, 0.16, 'square', 0.06, 90); tone(720, 0.08, 'triangle', 0.04); },
  miss: () => tone(520, 0.18, 'sine', 0.05, 260),
  heal: () => { tone(523, 0.16, 'sine', 0.06); setTimeout(() => tone(784, 0.2, 'sine', 0.06), 90); },
  turn: () => tone(440, 0.18, 'triangle', 0.06, 587),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'sine', 0.07), i * 160)),
};
