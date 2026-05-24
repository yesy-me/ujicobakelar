// ============================================================
// KELAR — Audio Module (8-bit Web Audio API)
// ============================================================

let ctx = null;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function beep(freq, duration, type = 'square', gain = 0.3) {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.connect(g);
    g.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  } catch (e) {}
}

function sequence(notes, tempo = 0.1) {
  try {
    const c = getCtx();
    notes.forEach(([freq, duration], i) => {
      const t = c.currentTime + i * tempo;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.connect(g);
      g.connect(c.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.start(t);
      osc.stop(t + duration);
    });
  } catch (e) {}
}

export function playClick() {
  beep(880, 0.05, 'square', 0.2);
}

export function playCoin() {
  sequence([[523, 0.1], [659, 0.1], [784, 0.15]], 0.08);
}

export function playLevelUp() {
  sequence([
    [262, 0.1], [330, 0.1], [392, 0.1], [523, 0.1],
    [659, 0.1], [784, 0.1], [1047, 0.3]
  ], 0.1);
}

export function playClear() {
  sequence([
    [523, 0.1], [523, 0.05], [523, 0.05], [523, 0.2],
    [415, 0.2], [466, 0.2], [523, 0.4]
  ], 0.12);
}

export function playWarning() {
  sequence([[440, 0.15], [330, 0.15], [220, 0.3]], 0.15);
}

export function playSelect() {
  sequence([[330, 0.08], [440, 0.08]], 0.09);
}

export function playError() {
  beep(150, 0.3, 'sawtooth', 0.2);
}

export function playUnlock() {
  sequence([
    [523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.08], [1319, 0.3]
  ], 0.09);
}
