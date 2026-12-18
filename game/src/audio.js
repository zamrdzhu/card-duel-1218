// audio.js — tiny WebAudio voices, no files: a paper snap when a card
// lands, a thud for a hit, a small arpeggio when the duel is won.

let ctx = null;
function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  pick() { tone(660, 0.07, 'triangle', 0.04); },
  play() { tone(220, 0.12, 'triangle', 0.09); tone(440, 0.1, 'sine', 0.05, 0.04); },
  hit() { tone(110, 0.18, 'square', 0.06); tone(70, 0.22, 'sine', 0.1, 0.02); },
  slain() { tone(520, 0.25, 'sawtooth', 0.04); tone(260, 0.3, 'sawtooth', 0.04, 0.08); },
  heal() { tone(523, 0.16, 'sine', 0.06); tone(784, 0.2, 'sine', 0.06, 0.09); },
  turn() { tone(392, 0.1, 'triangle', 0.05); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, i * 0.16)); },
};
