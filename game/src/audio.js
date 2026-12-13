// Synthesized WebAudio cues — no audio files, nothing loaded over the network.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'triangle', gain = .12, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  select: () => tone(660, .08),
  move: () => tone(330, .12, 'sine', .08, 120),
  hit: () => { tone(180, .16, 'square', .10, -90); tone(90, .2, 'sawtooth', .06, -40); },
  heal: () => { tone(523, .14); setTimeout(() => tone(784, .18), 90); },
  fall: () => tone(392, .4, 'triangle', .12, -260),
  turn: () => { tone(440, .12); setTimeout(() => tone(587, .16), 110); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .3), i * 130)),
  buy: () => { tone(988, .1, 'sine', .1); setTimeout(() => tone(1319, .16, 'sine', .1), 80); },
};
