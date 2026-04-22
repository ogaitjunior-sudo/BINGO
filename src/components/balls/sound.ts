// Tiny WebAudio helper for collision/explosion blips. No assets.
let ctx: AudioContext | null = null;

const getCtx = () => {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); }
    catch { ctx = null; }
  }
  return ctx;
};

export const playBlip = (freq = 440, duration = 0.08, type: OscillatorType = "sine", gain = 0.05) => {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
  osc.connect(g).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + duration);
};

export const playCollision = () => playBlip(200 + Math.random() * 300, 0.06, "triangle", 0.04);
export const playExplosion = () => {
  playBlip(80, 0.5, "sawtooth", 0.08);
  playBlip(160, 0.3, "square", 0.04);
};
export const playWin = () => {
  [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => playBlip(f, 0.18, "triangle", 0.06), i * 90)
  );
};
