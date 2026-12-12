// Synthesized WebAudio blips — no audio files, everything is an oscillator
// envelope. Sounds are garnish: every call is safe before the first user
// gesture and when muted.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try { ctx = new AC(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.08, slide = 0, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  cardPlay() { tone(520, 0.09, { type: 'triangle', slide: 240 }); },
  hit()      { tone(160, 0.14, { type: 'sawtooth', gain: 0.06, slide: -90 }); },
  bigHit()   { tone(110, 0.22, { type: 'sawtooth', gain: 0.09, slide: -60 }); tone(70, 0.25, { gain: 0.1 }); },
  block()    { tone(300, 0.1, { type: 'square', gain: 0.04 }); tone(450, 0.12, { type: 'square', gain: 0.03, delay: 0.04 }); },
  burn()     { tone(700, 0.18, { type: 'sawtooth', gain: 0.035, slide: -420 }); },
  draw()     { tone(880, 0.05, { type: 'triangle', gain: 0.03 }); },
  coin()     { tone(1320, 0.07, { gain: 0.05 }); tone(1760, 0.12, { gain: 0.05, delay: 0.06 }); },
  heal()     { tone(523, 0.16, { gain: 0.05 }); tone(784, 0.2, { gain: 0.05, delay: 0.09 }); },
  hurt()     { tone(220, 0.16, { type: 'square', gain: 0.05, slide: -110 }); },
  turn()     { tone(392, 0.1, { type: 'triangle', gain: 0.045 }); },
  victory()  { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, { gain: 0.06, delay: i * 0.11 })); },
  defeat()   { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: 'triangle', gain: 0.06, delay: i * 0.16 })); },
  select()   { tone(660, 0.05, { type: 'triangle', gain: 0.03 }); },
};
