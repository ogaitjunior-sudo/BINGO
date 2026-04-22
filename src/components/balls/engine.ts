import { Ball, EngineSettings, LetterId, LETTERS, LETTER_HUE, Particle } from "./types";
import { playCollision, playExplosion, playWin } from "./sound";

export const drawGlossyBall = (
  ctx: CanvasRenderingContext2D,
  b: Ball,
) => {
  if (b.alpha <= 0 || b.r <= 0) return;
  ctx.save();
  ctx.globalAlpha = b.alpha;
  ctx.translate(b.x, b.y);
  // squash & stretch (along velocity direction approximated as horizontal)
  const sx = b.squash;
  const sy = 1 / b.squash;
  ctx.scale(sx, sy);

  // outer glow
  const glow = ctx.createRadialGradient(0, 0, b.r * 0.2, 0, 0, b.r * 2.2);
  glow.addColorStop(0, `hsla(${b.hue}, 100%, 70%, ${0.7 * b.glow})`);
  glow.addColorStop(1, `hsla(${b.hue}, 100%, 50%, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, b.r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // ball body — radial gradient for glossy depth
  const body = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.45, b.r * 0.1, 0, 0, b.r);
  body.addColorStop(0, `hsl(${b.hue}, 100%, 92%)`);
  body.addColorStop(0.35, `hsl(${b.hue}, 95%, 70%)`);
  body.addColorStop(0.75, `hsl(${b.hue}, 90%, 45%)`);
  body.addColorStop(1, `hsl(${b.hue}, 95%, 25%)`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, Math.PI * 2);
  ctx.fill();

  // rim highlight
  ctx.strokeStyle = `hsla(${b.hue}, 100%, 85%, 0.6)`;
  ctx.lineWidth = Math.max(1, b.r * 0.06);
  ctx.beginPath();
  ctx.arc(0, 0, b.r * 0.96, 0, Math.PI * 2);
  ctx.stroke();

  // specular highlight
  const spec = ctx.createRadialGradient(-b.r * 0.4, -b.r * 0.5, 0, -b.r * 0.4, -b.r * 0.5, b.r * 0.7);
  spec.addColorStop(0, "rgba(255,255,255,0.95)");
  spec.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.ellipse(-b.r * 0.35, -b.r * 0.45, b.r * 0.5, b.r * 0.35, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // letter
  if (b.letter) {
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.font = `bold ${Math.floor(b.r * 1.05)}px 'Space Grotesk', system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = `hsla(${b.hue}, 100%, 60%, 0.9)`;
    ctx.shadowBlur = b.r * 0.6;
    ctx.fillText(b.letter, 0, b.r * 0.04);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
};

export const drawNeonBall = (ctx: CanvasRenderingContext2D, b: Ball) => {
  if (b.alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = b.alpha;
  ctx.translate(b.x, b.y);
  ctx.shadowColor = `hsl(${b.hue}, 100%, 60%)`;
  ctx.shadowBlur = 30 * b.glow;
  ctx.strokeStyle = `hsl(${b.hue}, 100%, 70%)`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 60 * b.glow;
  ctx.beginPath();
  ctx.arc(0, 0, b.r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  if (b.letter) {
    ctx.shadowBlur = 20;
    ctx.fillStyle = `hsl(${b.hue}, 100%, 85%)`;
    ctx.font = `bold ${Math.floor(b.r * 1.05)}px 'Space Grotesk', system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(b.letter, 0, b.r * 0.04);
  }
  ctx.restore();
};

export const drawParticle = (ctx: CanvasRenderingContext2D, p: Particle) => {
  const a = Math.max(0, p.life / p.maxLife);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(1, p.r * 5 * a));
  glow.addColorStop(0, `hsla(${p.hue}, 100%, 92%, ${0.85 * a})`);
  glow.addColorStop(0.35, `hsla(${p.hue}, 100%, 68%, ${0.45 * a})`);
  glow.addColorStop(1, `hsla(${p.hue}, 100%, 55%, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, Math.max(1, p.r * 5 * a), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `hsla(${p.hue}, 100%, 95%, ${a})`;
  ctx.beginPath();
  ctx.arc(p.x, p.y, Math.max(0.4, p.r * a), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const spawnBurst = (
  particles: Particle[],
  x: number,
  y: number,
  hue: number,
  count: number,
  speed = 4,
) => {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.4 + Math.random() * 0.8) * speed;
    particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      r: 1.5 + Math.random() * 2,
      hue: hue + (Math.random() - 0.5) * 30,
      life: 40 + Math.random() * 30,
      maxLife: 70,
    });
  }
};

export const updateParticles = (particles: Particle[], dt: number, gravity = 0) => {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += gravity * dt;
    p.vx *= 0.99;
    p.vy *= 0.99;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
};

/** Compute target positions for the BINGO word, centered. */
export const bingoTargets = (w: number, h: number, scale = 1) => {
  const spacing = Math.min(w / 6.5, 130) * scale;
  const cy = h / 2;
  const startX = w / 2 - spacing * 2;
  return LETTERS.map((L, i) => ({
    letter: L,
    x: startX + i * spacing,
    y: cy,
    hue: LETTER_HUE[L],
  }));
};

export const ballRadius = (w: number, h: number) =>
  Math.max(28, Math.min(w, h) / 12);

/** Resolve collision between two balls (elastic-ish). */
export const resolveCollision = (a: Ball, b: Ball, restitution = 0.92): boolean => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const minDist = a.r + b.r;
  if (dist === 0 || dist >= minDist) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  // separate
  a.x -= nx * overlap * 0.5;
  a.y -= ny * overlap * 0.5;
  b.x += nx * overlap * 0.5;
  b.y += ny * overlap * 0.5;
  // relative velocity along normal
  const dvx = b.vx - a.vx;
  const dvy = b.vy - a.vy;
  const vn = dvx * nx + dvy * ny;
  if (vn > 0) return true;
  const j = -(1 + restitution) * vn / 2; // equal mass
  a.vx -= j * nx;
  a.vy -= j * ny;
  b.vx += j * nx;
  b.vy += j * ny;
  return true;
};

export const collideWalls = (b: Ball, w: number, h: number, restitution = 0.9) => {
  let hit = false;
  if (b.x - b.r < 0) { b.x = b.r; b.vx = -b.vx * restitution; hit = true; }
  else if (b.x + b.r > w) { b.x = w - b.r; b.vx = -b.vx * restitution; hit = true; }
  if (b.y - b.r < 0) { b.y = b.r; b.vy = -b.vy * restitution; hit = true; }
  else if (b.y + b.r > h) { b.y = h - b.r; b.vy = -b.vy * restitution; hit = true; }
  return hit;
};

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const sound = { playCollision, playExplosion, playWin };

export const particleCount = (settings: EngineSettings, base: number) => {
  const mult = settings.particleQuality === "low" ? 0.4 : settings.particleQuality === "high" ? 1.5 : 1;
  return Math.round(base * mult * settings.intensity);
};

export const makeLetterBalls = (w: number, h: number, randomize = true): Ball[] => {
  const r = ballRadius(w, h);
  return LETTERS.map((L) => ({
    x: randomize ? Math.random() * (w - 2 * r) + r : w / 2,
    y: randomize ? Math.random() * (h - 2 * r) + r : h / 2,
    vx: randomize ? (Math.random() - 0.5) * 6 : 0,
    vy: randomize ? (Math.random() - 0.5) * 6 : 0,
    r,
    baseR: r,
    hue: LETTER_HUE[L],
    letter: L,
    alpha: 1,
    squash: 1,
    glow: 1,
  }));
};
