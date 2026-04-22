import { useEffect, useRef } from "react";
import {
  Ball, EffectId, EngineSettings, LETTERS, LETTER_HUE, Particle,
} from "./types";
import {
  ballRadius, bingoTargets, collideWalls, drawGlossyBall, drawNeonBall,
  drawParticle, easeOutCubic, lerp, makeLetterBalls,
  particleCount, resolveCollision, sound, spawnBurst, updateParticles,
} from "./engine";

interface Props {
  effect: EffectId;
  runKey: number;
  settings: EngineSettings;
}

interface Beam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hue: number;
  life: number;
  maxLife: number;
  width: number;
}

/** Generic state stored per run */
interface RunState {
  balls: Ball[];
  particles: Particle[];
  miniBalls: Ball[];
  beams: Beam[];
  shockwaves: { x: number; y: number; r: number; alpha: number; hue: number }[];
  trails: { x: number; y: number; hue: number; life: number }[];
  phase: number;       // 0..N
  phaseT: number;      // time in current phase (frames)
  globalT: number;     // total frames
  flash: number;       // 0..1 white flash
  golden: boolean;
  neon: boolean;
  formed: boolean;
  shake: number;
}

const newState = (): RunState => ({
  balls: [],
  particles: [],
  miniBalls: [],
  beams: [],
  shockwaves: [],
  trails: [],
  phase: 0,
  phaseT: 0,
  globalT: 0,
  flash: 0,
  golden: false,
  neon: false,
  formed: false,
  shake: 0,
});

export const BallStage = ({ effect, runKey, settings }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<RunState>(newState());
  const sizeRef = useRef({ w: 0, h: 0 });
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Reset and init when effect/runKey changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      sizeRef.current = { w: rect.width, h: rect.height };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const s = newState();
    stateRef.current = s;
    initEffect(effect, s, sizeRef.current.w, sizeRef.current.h, settingsRef.current);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dtMs = Math.min(50, now - last);
      last = now;
      const dt = (dtMs / 16.67) * settingsRef.current.speed;
      const { w, h } = sizeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawStageBackdrop(ctx, w, h, s.globalT, effect);

      // shake
      if (s.shake > 0.01) {
        const sh = s.shake;
        ctx.translate((Math.random() - 0.5) * sh * 14, (Math.random() - 0.5) * sh * 14);
        s.shake *= 0.92;
      }

      stepEffect(effect, s, w, h, dt, settingsRef.current);

      drawEnergyLinks(ctx, s.balls, effect);

      // draw shockwaves
      for (let i = s.shockwaves.length - 1; i >= 0; i--) {
        const sw = s.shockwaves[i];
        ctx.save();
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = `hsla(${sw.hue}, 100%, 70%, ${sw.alpha})`;
        ctx.lineWidth = 4;
        ctx.shadowColor = `hsl(${sw.hue}, 100%, 60%)`;
        ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        sw.r += 8 * dt;
        sw.alpha -= 0.015 * dt;
        if (sw.alpha <= 0) s.shockwaves.splice(i, 1);
      }

      drawBeams(ctx, s, dt);

      // draw particles
      for (const p of s.particles) drawParticle(ctx, p);

      // draw trails (neon)
      if (s.neon) {
        for (let i = s.trails.length - 1; i >= 0; i--) {
          const t = s.trails[i];
          ctx.fillStyle = `hsla(${t.hue}, 100%, 65%, ${t.life / 30})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 3 * (t.life / 30) + 1, 0, Math.PI * 2);
          ctx.fill();
          t.life -= dt;
          if (t.life <= 0) s.trails.splice(i, 1);
        }
      }

      // draw mini balls (smaller, no letter)
      for (const b of s.miniBalls) drawGlossyBall(ctx, b);

      // draw main balls
      for (const b of s.balls) {
        if (s.neon) drawNeonBall(ctx, b);
        else drawGlossyBall(ctx, b);
      }

      // flash overlay
      if (s.flash > 0.01) {
        ctx.fillStyle = `rgba(255,255,255,${s.flash})`;
        ctx.fillRect(0, 0, w, h);
        s.flash *= 0.85;
      }

      s.phaseT += dt;
      s.globalT += dt;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [effect, runKey]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
};

// =================== EFFECT IMPLEMENTATIONS ===================

const goToPhase = (s: RunState, n: number) => { s.phase = n; s.phaseT = 0; };

const playWinIfSound = (settings: EngineSettings) => settings.soundOn && sound.playWin();
const playColIfSound = (settings: EngineSettings) => settings.soundOn && sound.playCollision();
const playExpIfSound = (settings: EngineSettings) => settings.soundOn && sound.playExplosion();

const PREMIUM_EFFECTS: EffectId[] = ["singularity", "prism", "laser", "meteor", "hologram", "finale"];

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const spawnBeam = (
  s: RunState,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hue: number,
  width = 2,
  life = 24,
) => {
  s.beams.push({ x1, y1, x2, y2, hue, width, life, maxLife: life });
  if (s.beams.length > 90) s.beams.splice(0, s.beams.length - 90);
};

const spawnImpact = (s: RunState, x: number, y: number, hue: number, settings: EngineSettings, strength = 1) => {
  spawnBurst(s.particles, x, y, hue, particleCount(settings, 22 * strength), 7 * strength);
  s.shockwaves.push({ x, y, r: 6, alpha: 0.9, hue });
  s.flash = Math.max(s.flash, 0.18 * strength);
  s.shake = Math.max(s.shake, 0.25 * strength);
};

const drawStageBackdrop = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  effect: EffectId,
) => {
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#070812");
  bg.addColorStop(0.42, "#0a1025");
  bg.addColorStop(1, "#031820");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = "lighter";
  const sweep = ctx.createLinearGradient(0, h * 0.12, w, h * 0.92);
  sweep.addColorStop(0, "rgba(162, 90, 255, 0)");
  sweep.addColorStop(0.28, "rgba(162, 90, 255, 0.12)");
  sweep.addColorStop(0.58, "rgba(62, 220, 255, 0.10)");
  sweep.addColorStop(1, "rgba(255, 206, 80, 0)");
  ctx.fillStyle = sweep;
  ctx.fillRect(0, 0, w, h);

  const pulse = 0.5 + Math.sin(t * 0.022) * 0.5;
  const core = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
  core.addColorStop(0, `rgba(92, 214, 255, ${0.09 + pulse * 0.04})`);
  core.addColorStop(0.35, "rgba(174, 85, 255, 0.07)");
  core.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, w, h);

  const gridSize = effect === "laser" || effect === "hologram" ? 32 : 48;
  const gridAlpha = PREMIUM_EFFECTS.includes(effect) ? 0.16 : 0.08;
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(115, 226, 255, ${gridAlpha})`;
  const offset = (t * 0.35) % gridSize;
  for (let x = -gridSize + offset; x < w + gridSize; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h * 0.16, h);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(181, 112, 255, ${gridAlpha * 0.8})`;
  for (let y = -gridSize + offset; y < h + gridSize; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y - w * 0.05);
    ctx.stroke();
  }

  if (effect === "hologram" || effect === "laser") {
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (let y = (t * 1.3) % 9; y < h; y += 9) ctx.fillRect(0, y, w, 1);
  }

  ctx.globalCompositeOperation = "source-over";
  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.58)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
};

const drawEnergyLinks = (ctx: CanvasRenderingContext2D, balls: Ball[], effect: EffectId) => {
  if (!PREMIUM_EFFECTS.includes(effect) && effect !== "neon" && effect !== "magnetic") return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i];
      const b = balls[j];
      if (a.alpha <= 0 || b.alpha <= 0) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const maxD = effect === "laser" ? 420 : 260;
      const alpha = clamp01(1 - d / maxD);
      if (alpha <= 0.03) continue;
      const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      grad.addColorStop(0, `hsla(${a.hue}, 100%, 70%, ${alpha * 0.55})`);
      grad.addColorStop(1, `hsla(${b.hue}, 100%, 70%, ${alpha * 0.55})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1 + alpha * 2;
      ctx.shadowColor = `hsl(${a.hue}, 100%, 62%)`;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  ctx.restore();
};

const drawBeams = (ctx: CanvasRenderingContext2D, s: RunState, dt: number) => {
  for (let i = s.beams.length - 1; i >= 0; i--) {
    const beam = s.beams[i];
    const a = clamp01(beam.life / beam.maxLife);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.shadowColor = `hsl(${beam.hue}, 100%, 65%)`;
    ctx.shadowBlur = 28 * a;
    ctx.strokeStyle = `hsla(${beam.hue}, 100%, 72%, ${0.7 * a})`;
    ctx.lineWidth = beam.width * (1 + (1 - a) * 1.5);
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();
    ctx.shadowBlur = 8 * a;
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`;
    ctx.lineWidth = Math.max(1, beam.width * 0.32);
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();
    ctx.restore();
    beam.life -= dt;
    if (beam.life <= 0) s.beams.splice(i, 1);
  }
};

/** Move balls toward target tx/ty smoothly. Returns true when settled. */
const driveToTargets = (s: RunState, ease = 0.12) => {
  let settled = true;
  for (const b of s.balls) {
    if (b.tx == null || b.ty == null) continue;
    const dx = b.tx - b.x;
    const dy = b.ty - b.y;
    b.x += dx * ease;
    b.y += dy * ease;
    b.vx *= 0.7; b.vy *= 0.7;
    if (Math.hypot(dx, dy) > 0.5) settled = false;
  }
  return settled;
};

const setBingoTargets = (s: RunState, w: number, h: number) => {
  const targets = bingoTargets(w, h);
  for (const b of s.balls) {
    const t = targets.find((t) => t.letter === b.letter)!;
    b.tx = t.x; b.ty = t.y;
  }
};

const initEffect = (id: EffectId, s: RunState, w: number, h: number, settings: EngineSettings) => {
  const r = ballRadius(w, h);
  switch (id) {
    case "singularity": {
      s.neon = true;
      s.balls = LETTERS.map((L, i) => {
        const side = i % 2 === 0 ? -r * 2 : w + r * 2;
        return {
          x: side,
          y: h * (0.18 + i * 0.16),
          vx: (i % 2 === 0 ? 1 : -1) * (6 + i),
          vy: (Math.random() - 0.5) * 3,
          r,
          baseR: r,
          hue: LETTER_HUE[L],
          letter: L,
          alpha: 1,
          squash: 1,
          glow: 1.4,
        };
      });
      for (let i = 0; i < particleCount(settings, 85); i++) {
        const a = Math.random() * Math.PI * 2;
        const radius = Math.min(w, h) * (0.2 + Math.random() * 0.45);
        const mr = 3 + Math.random() * 7;
        s.miniBalls.push({
          x: w / 2 + Math.cos(a) * radius,
          y: h / 2 + Math.sin(a) * radius,
          vx: -Math.sin(a) * (1.5 + Math.random() * 2),
          vy: Math.cos(a) * (1.5 + Math.random() * 2),
          r: mr,
          baseR: mr,
          hue: 180 + Math.random() * 180,
          alpha: 0.8,
          squash: 1,
          glow: 1.2,
        });
      }
      break;
    }
    case "prism": {
      s.neon = true;
      s.balls = LETTERS.map((L, i) => ({
        x: w * 0.12,
        y: h * (0.18 + i * 0.16),
        vx: 0,
        vy: 0,
        r,
        baseR: r,
        hue: LETTER_HUE[L],
        letter: L,
        alpha: 1,
        squash: 1,
        glow: 1.8,
      }));
      break;
    }
    case "laser": {
      s.neon = true;
      s.balls = makeLetterBalls(w, h);
      s.balls.forEach((b, i) => {
        b.vx = (i % 2 === 0 ? 1 : -1) * (9 + Math.random() * 4);
        b.vy = (Math.random() - 0.5) * 14;
        b.glow = 1.7;
      });
      break;
    }
    case "meteor": {
      s.neon = true;
      s.balls = LETTERS.map((L, i) => ({
        x: w * (0.14 + i * 0.18),
        y: -r * (2 + i * 0.6),
        vx: (Math.random() - 0.5) * 3,
        vy: 9 + i * 0.7,
        r,
        baseR: r,
        hue: LETTER_HUE[L],
        letter: L,
        alpha: 1,
        squash: 1,
        glow: 1.5,
      }));
      break;
    }
    case "hologram": {
      s.neon = true;
      const targets = bingoTargets(w, h);
      s.balls = targets.map((target, i) => ({
        x: target.x + (Math.random() - 0.5) * w * 0.22,
        y: target.y + (Math.random() - 0.5) * h * 0.5,
        vx: 0,
        vy: 0,
        r: r * 0.68,
        baseR: r,
        hue: LETTER_HUE[LETTERS[i]],
        letter: LETTERS[i],
        alpha: 0.08,
        squash: 1,
        glow: 2,
        tx: target.x,
        ty: target.y,
      }));
      break;
    }
    case "classic":
    case "collision":
    case "neon":
    case "elastic":
    case "freeze":
    case "shockwave": {
      s.balls = makeLetterBalls(w, h);
      s.balls.forEach((b) => {
        const sp = id === "shockwave" ? 8 : 6;
        b.vx = (Math.random() - 0.5) * sp * 2;
        b.vy = (Math.random() - 0.5) * sp * 2;
      });
      if (id === "neon") s.neon = true;
      break;
    }
    case "explode":
    case "pulse": {
      // gather in center
      s.balls = LETTERS.map((L, i) => ({
        x: w / 2 + Math.cos((i / 5) * Math.PI * 2) * r * 1.4,
        y: h / 2 + Math.sin((i / 5) * Math.PI * 2) * r * 1.4,
        vx: 0, vy: 0, r, baseR: r,
        hue: LETTER_HUE[L], letter: L, alpha: 1, squash: 1, glow: 1,
      }));
      break;
    }
    case "swarm": {
      s.balls = makeLetterBalls(w, h);
      const miniCount = particleCount(settings, 40);
      for (let i = 0; i < miniCount; i++) {
        const mr = 6 + Math.random() * 10;
        s.miniBalls.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
          r: mr, baseR: mr,
          hue: Math.random() * 360, alpha: 1, squash: 1, glow: 0.6,
        });
      }
      break;
    }
    case "magnetic":
    case "chaos": {
      s.balls = makeLetterBalls(w, h);
      s.balls.forEach((b) => { b.vx = (Math.random() - 0.5) * 8; b.vy = (Math.random() - 0.5) * 8; });
      break;
    }
    case "jackpot": {
      s.balls = makeLetterBalls(w, h);
      s.balls.forEach((b) => { b.hue = 45; b.vx = (Math.random() - 0.5) * 5; b.vy = (Math.random() - 0.5) * 5; });
      s.golden = true;
      break;
    }
    case "chain": {
      s.balls = LETTERS.map((L, i) => ({
        x: w * 0.15 + i * (w * 0.7 / 4),
        y: h / 2 + (i % 2 === 0 ? -10 : 10),
        vx: 0, vy: 0, r, baseR: r, hue: LETTER_HUE[L],
        letter: L, alpha: 1, squash: 1, glow: 1,
      }));
      // first ball gets pushed
      s.balls[0].vx = 9;
      break;
    }
    case "orbit":
    case "spiral": {
      s.balls = LETTERS.map((L, i) => {
        const angle = (i / 5) * Math.PI * 2;
        const radius = id === "spiral" ? Math.min(w, h) * 0.42 : Math.min(w, h) * 0.32;
        return {
          x: w / 2 + Math.cos(angle) * radius,
          y: h / 2 + Math.sin(angle) * radius,
          vx: 0, vy: 0, r, baseR: r, hue: LETTER_HUE[L],
          letter: L, alpha: 1, squash: 1, glow: 1,
        };
      });
      break;
    }
    case "portal": {
      s.balls = LETTERS.map((L, i) => {
        const sides = [
          { x: -r, y: h * 0.3 }, { x: w + r, y: h * 0.4 },
          { x: w * 0.3, y: -r }, { x: w * 0.7, y: h + r },
          { x: -r, y: h * 0.7 },
        ];
        const start = sides[i];
        return {
          x: start.x, y: start.y,
          vx: 0, vy: 0, r, baseR: r, hue: LETTER_HUE[L],
          letter: L, alpha: 0, squash: 1, glow: 1,
        };
      });
      break;
    }
    case "firework": {
      s.balls = LETTERS.map((L, i) => ({
        x: w * (0.15 + i * 0.175),
        y: h + r,
        vx: 0, vy: -14 - Math.random() * 3,
        r, baseR: r, hue: LETTER_HUE[L],
        letter: L, alpha: 1, squash: 1, glow: 1,
      }));
      break;
    }
    case "gravity": {
      s.balls = LETTERS.map((L, i) => ({
        x: w * (0.15 + i * 0.175) + (Math.random() - 0.5) * 30,
        y: -r - i * 40,
        vx: 0, vy: 0, r, baseR: r, hue: LETTER_HUE[L],
        letter: L, alpha: 1, squash: 1, glow: 1,
      }));
      break;
    }
    case "merge": {
      s.balls = LETTERS.map((L) => ({
        x: w / 2, y: h / 2, vx: 0, vy: 0, r: 0, baseR: r,
        hue: LETTER_HUE[L], letter: L, alpha: 0, squash: 1, glow: 1,
      }));
      const miniCount = particleCount(settings, 30);
      for (let i = 0; i < miniCount; i++) {
        const idx = i % 5;
        const L = LETTERS[idx];
        const mr = 8 + Math.random() * 8;
        s.miniBalls.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
          r: mr, baseR: mr, hue: LETTER_HUE[L],
          letter: undefined, alpha: 1, squash: 1, glow: 0.7,
        });
      }
      break;
    }
    case "finale": {
      s.balls = makeLetterBalls(w, h);
      s.balls.forEach((b) => { b.vx = (Math.random() - 0.5) * 8; b.vy = (Math.random() - 0.5) * 8; });
      s.golden = false;
      break;
    }
  }
};

const stepEffect = (id: EffectId, s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  switch (id) {
    case "classic": return runClassic(s, w, h, dt, settings);
    case "collision": return runCollisionBurst(s, w, h, dt, settings);
    case "explode": return runExplode(s, w, h, dt, settings);
    case "swarm": return runSwarm(s, w, h, dt, settings);
    case "magnetic": return runMagnetic(s, w, h, dt, settings);
    case "jackpot": return runJackpot(s, w, h, dt, settings);
    case "neon": return runNeon(s, w, h, dt, settings);
    case "elastic": return runElastic(s, w, h, dt, settings);
    case "chain": return runChain(s, w, h, dt, settings);
    case "orbit": return runOrbit(s, w, h, dt, settings);
    case "portal": return runPortal(s, w, h, dt, settings);
    case "firework": return runFirework(s, w, h, dt, settings);
    case "gravity": return runGravity(s, w, h, dt, settings);
    case "chaos": return runChaos(s, w, h, dt, settings);
    case "merge": return runMerge(s, w, h, dt, settings);
    case "shockwave": return runShockwave(s, w, h, dt, settings);
    case "freeze": return runFreeze(s, w, h, dt, settings);
    case "pulse": return runPulse(s, w, h, dt, settings);
    case "spiral": return runSpiral(s, w, h, dt, settings);
    case "singularity": return runSingularity(s, w, h, dt, settings);
    case "prism": return runPrism(s, w, h, dt, settings);
    case "laser": return runLaser(s, w, h, dt, settings);
    case "meteor": return runMeteor(s, w, h, dt, settings);
    case "hologram": return runHologram(s, w, h, dt, settings);
    case "finale": return runFinale(s, w, h, dt, settings);
  }
};

// ---- helpers ----
const stepBallsBounce = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings, opts?: { particles?: boolean; particleHue?: number; sparkCount?: number }) => {
  for (const b of s.balls) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (collideWalls(b, w, h, 0.92)) {
      if (opts?.particles) spawnBurst(s.particles, b.x, b.y, opts.particleHue ?? b.hue, particleCount(settings, opts.sparkCount ?? 6), 3);
      if (settings.soundOn) sound.playCollision();
    }
    // squash recovery
    b.squash = lerp(b.squash, 1, 0.15);
  }
  for (let i = 0; i < s.balls.length; i++) {
    for (let j = i + 1; j < s.balls.length; j++) {
      if (resolveCollision(s.balls[i], s.balls[j])) {
        if (opts?.particles) {
          const mx = (s.balls[i].x + s.balls[j].x) / 2;
          const my = (s.balls[i].y + s.balls[j].y) / 2;
          spawnBurst(s.particles, mx, my, opts.particleHue ?? s.balls[i].hue, particleCount(settings, opts.sparkCount ?? 8), 3);
        }
        if (settings.soundOn) sound.playCollision();
      }
    }
  }
  updateParticles(s.particles, dt);
};

const formAndFinish = (s: RunState, w: number, h: number, settings: EngineSettings, opts?: { confetti?: boolean; golden?: boolean }) => {
  setBingoTargets(s, w, h);
  if (opts?.golden) s.golden = true;
  if (driveToTargets(s, 0.15) && !s.formed) {
    s.formed = true;
    s.flash = 0.6;
    s.shockwaves.push({ x: w / 2, y: h / 2, r: 8, alpha: 0.85, hue: opts?.golden ? 45 : 200 });
    s.shockwaves.push({ x: w / 2, y: h / 2, r: 24, alpha: 0.65, hue: opts?.golden ? 48 : 285 });
    for (let i = 0; i < s.balls.length; i++) {
      const a = s.balls[i];
      const b = s.balls[(i + 1) % s.balls.length];
      spawnBeam(s, a.x, a.y, b.x, b.y, opts?.golden ? 45 : a.hue, 2.5, 32);
    }
    if (opts?.confetti) {
      for (let i = 0; i < particleCount(settings, 60); i++) {
        s.particles.push({
          x: w / 2 + (Math.random() - 0.5) * w * 0.6,
          y: h / 2,
          vx: (Math.random() - 0.5) * 8,
          vy: -2 - Math.random() * 6,
          r: 2 + Math.random() * 3,
          hue: Math.random() * 360,
          life: 100, maxLife: 100,
        });
      }
    }
    playWinIfSound(settings);
  }
  if (s.formed) {
    const pulse = 1 + Math.sin(s.globalT * 0.08) * 0.12;
    for (const b of s.balls) {
      b.glow = lerp(b.glow, opts?.golden ? 1.9 : 1.55, 0.05);
      b.r = lerp(b.r, b.baseR * pulse, 0.05);
      if (Math.random() < 0.015 * settings.intensity) spawnBurst(s.particles, b.x, b.y, opts?.golden ? 45 : b.hue, 1, 1.4);
    }
    updateParticles(s.particles, 1, 0.15);
  }
};

// ---- 1. Classic ----
const runClassic = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  const ACTION = 180; // ~3s
  if (s.phase === 0) {
    stepBallsBounce(s, w, h, dt, settings, { particles: true, sparkCount: 4 });
    if (s.phaseT > ACTION) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 2. Collision Burst ----
const runCollisionBurst = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    // speed up
    for (const b of s.balls) { b.vx *= 1.005; b.vy *= 1.005; }
    stepBallsBounce(s, w, h, dt, settings, { particles: true, sparkCount: 12 });
    if (s.phaseT > 220) {
      // big finale: pull to center
      goToPhase(s, 1);
      for (const b of s.balls) { b.tx = w / 2; b.ty = h / 2; }
    }
  } else if (s.phase === 1) {
    driveToTargets(s, 0.18);
    updateParticles(s.particles, dt);
    if (s.phaseT > 25) {
      playExpIfSound(settings);
      s.flash = 0.9;
      s.shake = 1;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 10, alpha: 1, hue: 280 });
      for (const b of s.balls) spawnBurst(s.particles, w / 2, h / 2, b.hue, particleCount(settings, 25), 8);
      goToPhase(s, 2);
    }
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 3. Explode ----
const runExplode = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    if (s.phaseT > 40) {
      playExpIfSound(settings);
      s.flash = 0.8; s.shake = 0.8;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 5, alpha: 1, hue: 280 });
      for (const b of s.balls) {
        const a = Math.atan2(b.y - h / 2, b.x - w / 2) || Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 14;
        b.vy = Math.sin(a) * 14;
        spawnBurst(s.particles, b.x, b.y, b.hue, particleCount(settings, 30), 6);
      }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 0.97; b.vy *= 0.97;
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 60) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 4. Swarm ----
const runSwarm = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    // mini balls orbit toward main balls
    for (let i = s.miniBalls.length - 1; i >= 0; i--) {
      const m = s.miniBalls[i];
      // closest main ball
      let target = s.balls[0];
      let bestD = Infinity;
      for (const b of s.balls) {
        const d = Math.hypot(b.x - m.x, b.y - m.y);
        if (d < bestD) { bestD = d; target = b; }
      }
      const dx = target.x - m.x, dy = target.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      m.vx += (dx / d) * 0.25 * dt;
      m.vy += (dy / d) * 0.25 * dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
      m.vx *= 0.99; m.vy *= 0.99;
      if (d < target.r) {
        spawnBurst(s.particles, m.x, m.y, m.hue, particleCount(settings, 6), 2);
        target.glow = Math.min(2, target.glow + 0.05);
        s.miniBalls.splice(i, 1);
      }
    }
    stepBallsBounce(s, w, h, dt, settings);
    if (s.miniBalls.length === 0 || s.phaseT > 240) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 5. Magnetic ----
const runMagnetic = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    stepBallsBounce(s, w, h, dt, settings);
    if (s.phaseT > 100) goToPhase(s, 1);
  } else if (s.phase === 1) {
    setBingoTargets(s, w, h);
    for (const b of s.balls) {
      const dx = (b.tx ?? b.x) - b.x;
      const dy = (b.ty ?? b.y) - b.y;
      const d = Math.hypot(dx, dy) || 1;
      b.vx += (dx / d) * 0.6 * dt;
      b.vy += (dy / d) * 0.6 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 0.96; b.vy *= 0.96;
      if (Math.random() < 0.3) spawnBurst(s.particles, b.x, b.y, b.hue, 1, 1);
    }
    for (let i = 0; i < s.balls.length; i++)
      for (let j = i + 1; j < s.balls.length; j++)
        resolveCollision(s.balls[i], s.balls[j], 0.6);
    updateParticles(s.particles, dt);
    let near = true;
    for (const b of s.balls) if (Math.hypot((b.tx! - b.x), (b.ty! - b.y)) > 4) near = false;
    if (near) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 6. Jackpot ----
const runJackpot = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    stepBallsBounce(s, w, h, dt, settings, { particles: true, particleHue: 45, sparkCount: 10 });
    if (Math.random() < 0.15 * dt) s.flash = 0.15;
    if (s.phaseT > 180) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings, { confetti: true, golden: true });
    if (Math.random() < 0.3) {
      s.particles.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: 0, vy: -1, r: 2, hue: 45, life: 40, maxLife: 40,
      });
    }
  }
};

// ---- 7. Neon ----
const runNeon = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 30 });
    }
    stepBallsBounce(s, w, h, dt, settings, { particles: true, sparkCount: 14 });
    if (s.phaseT > 200) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 8. Elastic ----
const runElastic = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (collideWalls(b, w, h, 0.85)) {
        b.squash = 0.55;
        if (settings.soundOn) sound.playCollision();
      }
      b.squash = lerp(b.squash, 1, 0.18);
    }
    for (let i = 0; i < s.balls.length; i++)
      for (let j = i + 1; j < s.balls.length; j++)
        if (resolveCollision(s.balls[i], s.balls[j], 0.7)) {
          s.balls[i].squash = 0.6; s.balls[j].squash = 0.6;
        }
    updateParticles(s.particles, dt);
    if (s.phaseT > 200) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 9. Chain ----
const runChain = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 0.995; b.vy *= 0.995;
    }
    for (let i = 0; i < s.balls.length; i++)
      for (let j = i + 1; j < s.balls.length; j++)
        if (resolveCollision(s.balls[i], s.balls[j], 1)) {
          spawnBurst(s.particles, (s.balls[i].x + s.balls[j].x) / 2, (s.balls[i].y + s.balls[j].y) / 2, s.balls[j].hue, particleCount(settings, 12), 4);
          if (settings.soundOn) sound.playCollision();
        }
    updateParticles(s.particles, dt);
    if (s.phaseT > 180) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 10. Orbit ----
const runOrbit = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    const speed = 0.04 + Math.min(0.05, s.phaseT * 0.0003);
    s.balls.forEach((b, i) => {
      const angle = (i / 5) * Math.PI * 2 + s.globalT * speed;
      const radius = lerp(Math.min(w, h) * 0.35, Math.min(w, h) * 0.15, Math.min(1, s.phaseT / 220));
      b.x = w / 2 + Math.cos(angle) * radius;
      b.y = h / 2 + Math.sin(angle) * radius;
    });
    if (s.phaseT > 220) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 11. Portal ----
const runPortal = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    s.balls.forEach((b, i) => {
      b.alpha = Math.min(1, b.alpha + 0.04 * dt);
      const angle = Math.atan2(h / 2 - b.y, w / 2 - b.x);
      b.vx = Math.cos(angle) * 7;
      b.vy = Math.sin(angle) * 7;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (Math.random() < 0.5) spawnBurst(s.particles, b.x, b.y, b.hue, 2, 1);
    });
    if (Math.hypot(s.balls[0].x - w / 2, s.balls[0].y - h / 2) < 80) {
      playExpIfSound(settings);
      s.flash = 0.7; s.shake = 0.7;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 10, alpha: 1, hue: 280 });
      for (const b of s.balls) spawnBurst(s.particles, w / 2, h / 2, b.hue, particleCount(settings, 18), 5);
      goToPhase(s, 1);
    }
    updateParticles(s.particles, dt);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 12. Firework ----
const runFirework = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vy += 0.25 * dt;
      if (Math.random() < 0.4) spawnBurst(s.particles, b.x, b.y, b.hue, 2, 1);
    }
    updateParticles(s.particles, dt);
    if (s.balls.every((b) => b.vy > -1)) {
      // burst
      playExpIfSound(settings);
      s.flash = 0.5;
      for (const b of s.balls) {
        spawnBurst(s.particles, b.x, b.y, b.hue, particleCount(settings, 30), 6);
        b.vx = (Math.random() - 0.5) * 4;
        b.vy = (Math.random() - 0.5) * 2;
      }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vy += 0.15 * dt;
      b.vx *= 0.98;
    }
    updateParticles(s.particles, dt, 0.1);
    if (s.phaseT > 50) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 13. Gravity Drop ----
const runGravity = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      b.vy += 0.4 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y + b.r > h) {
        b.y = h - b.r;
        b.vy = -b.vy * 0.65;
        b.vx += (Math.random() - 0.5) * 2;
        b.squash = 0.6;
        if (settings.soundOn) sound.playCollision();
        spawnBurst(s.particles, b.x, h, b.hue, particleCount(settings, 8), 2);
      }
      if (b.x - b.r < 0) { b.x = b.r; b.vx = -b.vx * 0.8; }
      if (b.x + b.r > w) { b.x = w - b.r; b.vx = -b.vx * 0.8; }
      b.squash = lerp(b.squash, 1, 0.15);
    }
    for (let i = 0; i < s.balls.length; i++)
      for (let j = i + 1; j < s.balls.length; j++)
        resolveCollision(s.balls[i], s.balls[j], 0.7);
    updateParticles(s.particles, dt, 0.1);
    if (s.phaseT > 220 && s.balls.every((b) => Math.abs(b.vy) < 1)) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 14. Chaos ----
const runChaos = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    const damp = lerp(1.0, 0.9, Math.min(1, s.phaseT / 250));
    for (const b of s.balls) {
      b.vx += (Math.random() - 0.5) * 1.5 * dt * (1 - s.phaseT / 250);
      b.vy += (Math.random() - 0.5) * 1.5 * dt * (1 - s.phaseT / 250);
      b.vx *= damp; b.vy *= damp;
    }
    stepBallsBounce(s, w, h, dt, settings, { particles: true, sparkCount: 6 });
    if (s.phaseT > 250) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 15. Merge ----
const runMerge = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    // mini balls fly toward where main ball will be (target letter positions)
    const targets = bingoTargets(w, h);
    for (let i = s.miniBalls.length - 1; i >= 0; i--) {
      const m = s.miniBalls[i];
      // pick by hue → letter
      const t = targets.find((t) => Math.abs(t.hue - m.hue) < 5) ?? targets[0];
      const dx = t.x - m.x, dy = t.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      m.vx += (dx / d) * 0.4 * dt;
      m.vy += (dy / d) * 0.4 * dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
      m.vx *= 0.98; m.vy *= 0.98;
      if (d < 30) {
        const main = s.balls.find((b) => b.letter && LETTER_HUE[b.letter] === t.hue);
        if (main) {
          main.alpha = Math.min(1, main.alpha + 0.05);
          main.r = Math.min(main.baseR, main.r + 1.5);
          main.x = t.x; main.y = t.y;
          spawnBurst(s.particles, m.x, m.y, m.hue, 4, 2);
        }
        s.miniBalls.splice(i, 1);
      }
    }
    updateParticles(s.particles, dt);
    if (s.miniBalls.length === 0) goToPhase(s, 1);
  } else {
    setBingoTargets(s, w, h);
    formAndFinish(s, w, h, settings);
  }
};

// ---- 16. Shockwave ----
const runShockwave = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    // pull all balls to center
    for (const b of s.balls) { b.tx = w / 2; b.ty = h / 2; }
    driveToTargets(s, 0.08);
    if (s.phaseT > 50) {
      playExpIfSound(settings);
      s.flash = 1; s.shake = 1.2;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 5, alpha: 1, hue: 280 });
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 5, alpha: 1, hue: 200 });
      for (const b of s.balls) {
        spawnBurst(s.particles, w / 2, h / 2, b.hue, particleCount(settings, 25), 9);
        b.vx = (Math.random() - 0.5) * 12;
        b.vy = (Math.random() - 0.5) * 12;
        b.tx = undefined; b.ty = undefined;
      }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 0.95; b.vy *= 0.95;
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 50) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 17. Freeze ----
const runFreeze = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    stepBallsBounce(s, w, h, dt, settings);
    if (s.phaseT > 150) {
      // freeze: zero velocity, brief flash
      for (const b of s.balls) { b.vx = 0; b.vy = 0; }
      s.flash = 0.4;
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    // hold
    if (s.phaseT > 25) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 18. Pulse ----
const runPulse = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    const t = Math.min(1, s.phaseT / 150);
    for (const b of s.balls) {
      b.glow = 1 + Math.sin(s.globalT * 0.15) * 0.5 + t * 1.5;
      b.r = b.baseR * (1 + Math.sin(s.globalT * 0.2) * 0.05 * t);
    }
    if (s.phaseT > 150) {
      playExpIfSound(settings);
      s.flash = 1; s.shake = 1;
      for (const b of s.balls) {
        spawnBurst(s.particles, b.x, b.y, b.hue, particleCount(settings, 30), 7);
        const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 10; b.vy = Math.sin(a) * 10;
      }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 0.93; b.vy *= 0.93;
      b.r = lerp(b.r, b.baseR, 0.1);
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 50) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 19. Spiral ----
const runSpiral = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    s.balls.forEach((b, i) => {
      const t = Math.min(1, s.phaseT / 200);
      const angle = (i / 5) * Math.PI * 2 + s.globalT * 0.08;
      const radius = lerp(Math.min(w, h) * 0.42, 30, easeOutCubic(t));
      b.x = w / 2 + Math.cos(angle) * radius;
      b.y = h / 2 + Math.sin(angle) * radius;
      if (Math.random() < 0.3) spawnBurst(s.particles, b.x, b.y, b.hue, 1, 0.5);
    });
    updateParticles(s.particles, dt);
    if (s.phaseT > 200) goToPhase(s, 1);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 20. Singularity Core ----
const runSingularity = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  const cx = w / 2;
  const cy = h / 2;
  if (s.phase === 0) {
    const pull = Math.min(1, s.phaseT / 150);
    for (let i = s.miniBalls.length - 1; i >= 0; i--) {
      const m = s.miniBalls[i];
      const dx = cx - m.x;
      const dy = cy - m.y;
      const d = Math.hypot(dx, dy) || 1;
      m.vx += ((dx / d) * (0.22 + pull * 0.2) + (-dy / d) * 0.13) * dt;
      m.vy += ((dy / d) * (0.22 + pull * 0.2) + (dx / d) * 0.13) * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vx *= 0.985;
      m.vy *= 0.985;
      m.alpha = clamp01(d / (Math.min(w, h) * 0.45));
      if (Math.random() < 0.06) spawnBeam(s, m.x, m.y, cx, cy, m.hue, 0.9, 14);
      if (d < 16) {
        spawnBurst(s.particles, cx, cy, m.hue, 3, 2.8);
        s.miniBalls.splice(i, 1);
      }
    }

    for (const b of s.balls) {
      const dx = cx - b.x;
      const dy = cy - b.y;
      const d = Math.hypot(dx, dy) || 1;
      b.vx += ((dx / d) * (0.18 + pull * 0.45) + (-dy / d) * 0.18) * dt;
      b.vy += ((dy / d) * (0.18 + pull * 0.45) + (dx / d) * 0.18) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.975;
      b.vy *= 0.975;
      b.glow = 1.5 + pull * 1.2;
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 34 });
      if (Math.random() < 0.04) spawnBeam(s, b.x, b.y, cx, cy, b.hue, 1.4, 18);
    }

    updateParticles(s.particles, dt);
    if (s.phaseT > 170 || s.miniBalls.length < 8) {
      playExpIfSound(settings);
      spawnImpact(s, cx, cy, 280, settings, 1.8);
      s.shockwaves.push({ x: cx, y: cy, r: 28, alpha: 1, hue: 190 });
      for (const b of s.balls) {
        const a = Math.atan2(b.y - cy, b.x - cx) || Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 14;
        b.vy = Math.sin(a) * 14;
        b.tx = undefined;
        b.ty = undefined;
      }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    for (const b of s.balls) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.93;
      b.vy *= 0.93;
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 28 });
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 54) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings, { confetti: true });
  }
};

// ---- 21. Prism Storm ----
const runPrism = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    const t = easeOutCubic(Math.min(1, s.phaseT / 210));
    s.balls.forEach((b, i) => {
      const baseHue = LETTER_HUE[b.letter ?? LETTERS[i]];
      b.hue = (baseHue + s.globalT * 1.8 + i * 38) % 360;
      b.x = lerp(w * 0.1, w * 0.54, t) + Math.sin(s.globalT * 0.075 + i * 1.7) * w * 0.12 * (1 - t * 0.25);
      b.y = h / 2 + Math.sin(s.globalT * 0.055 + i * 1.25) * h * 0.26 * (1 - t * 0.45);
      b.glow = 1.8 + Math.sin(s.globalT * 0.12 + i) * 0.35;
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 32 });
      if (Math.random() < 0.32) {
        spawnBeam(s, 0, b.y + Math.sin(s.globalT * 0.05 + i) * 18, b.x, b.y, b.hue, 1.3, 16);
        spawnBurst(s.particles, b.x, b.y, b.hue, 1, 1.4);
      }
      if (i > 0 && Math.random() < 0.22) {
        const prev = s.balls[i - 1];
        spawnBeam(s, prev.x, prev.y, b.x, b.y, (prev.hue + b.hue) / 2, 1.8, 18);
      }
    });
    updateParticles(s.particles, dt);
    if (s.phaseT > 210) {
      s.flash = 0.45;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 10, alpha: 0.8, hue: 210 });
      goToPhase(s, 1);
    }
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 22. Laser Grid ----
const runLaser = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 26 });
      if (Math.random() < 0.14) {
        const edgeX = Math.random() < 0.5 ? 0 : w;
        const edgeY = Math.random() * h;
        spawnBeam(s, edgeX, edgeY, b.x, b.y, b.hue, 1.6, 13);
      }
    }
    stepBallsBounce(s, w, h, dt, settings, { particles: true, sparkCount: 18 });
    if (Math.random() < 0.22) {
      const a = s.balls[Math.floor(Math.random() * s.balls.length)];
      const b = s.balls[Math.floor(Math.random() * s.balls.length)];
      if (a !== b) spawnBeam(s, a.x, a.y, b.x, b.y, (a.hue + b.hue) / 2, 2.4, 18);
    }
    if (s.phaseT > 175) {
      playExpIfSound(settings);
      spawnImpact(s, w / 2, h / 2, 195, settings, 1.35);
      for (const b of s.balls) {
        b.tx = w / 2;
        b.ty = h / 2;
      }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    driveToTargets(s, 0.2);
    for (const b of s.balls) spawnBeam(s, b.x, b.y, w / 2, h / 2, b.hue, 1.2, 10);
    updateParticles(s.particles, dt);
    if (s.phaseT > 32) {
      for (const b of s.balls) {
        const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 11;
        b.vy = Math.sin(a) * 11;
        b.tx = undefined;
        b.ty = undefined;
      }
      s.flash = 0.65;
      goToPhase(s, 2);
    }
  } else if (s.phase === 2) {
    for (const b of s.balls) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.92;
      b.vy *= 0.92;
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 22 });
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 42) goToPhase(s, 3);
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 23. Meteor Impact ----
const runMeteor = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    for (const b of s.balls) {
      for (let i = 0; i < 2; i++) {
        s.trails.push({ x: b.x - b.vx * i * 2, y: b.y - b.vy * i * 2, hue: b.hue, life: 42 - i * 8 });
      }
      b.vy += 0.16 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.glow = 1.5 + Math.max(0, b.vy) * 0.035;
      if (b.y + b.r > h * 0.78 && b.trailHue !== 1) {
        b.y = h * 0.78 - b.r;
        b.vy = -Math.abs(b.vy) * 0.48;
        b.vx += (Math.random() - 0.5) * 5;
        b.squash = 0.52;
        b.trailHue = 1;
        playColIfSound(settings);
        spawnImpact(s, b.x, b.y + b.r, b.hue, settings, 1.15);
      }
      b.squash = lerp(b.squash, 1, 0.16);
    }
    updateParticles(s.particles, dt, 0.08);
    if (s.balls.every((b) => b.trailHue === 1) && s.phaseT > 80) goToPhase(s, 1);
  } else if (s.phase === 1) {
    for (const b of s.balls) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 0.12 * dt;
      b.vx *= 0.97;
      b.vy *= 0.96;
      if (b.y + b.r > h * 0.82) {
        b.y = h * 0.82 - b.r;
        b.vy = -Math.abs(b.vy) * 0.35;
      }
      s.trails.push({ x: b.x, y: b.y, hue: b.hue, life: 24 });
    }
    updateParticles(s.particles, dt, 0.1);
    if (s.phaseT > 72) goToPhase(s, 2);
  } else {
    formAndFinish(s, w, h, settings, { confetti: true });
  }
};

// ---- 24. Hologram Shift ----
const runHologram = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    setBingoTargets(s, w, h);
    const t = Math.min(1, s.phaseT / 190);
    for (const b of s.balls) {
      const jitter = (1 - t) * (10 + Math.sin(s.globalT * 0.25 + b.hue) * 8);
      const targetX = (b.tx ?? b.x) + (Math.random() - 0.5) * jitter;
      const targetY = (b.ty ?? b.y) + (Math.random() - 0.5) * jitter * 2.2;
      b.x += (targetX - b.x) * 0.1;
      b.y += (targetY - b.y) * 0.1;
      b.alpha = lerp(b.alpha, 0.96, 0.035 + t * 0.04);
      b.r = lerp(b.r, b.baseR * (0.82 + t * 0.18), 0.08);
      b.glow = 1.6 + (1 - t) * 1.2;
      if (Math.random() < 0.28) {
        spawnBeam(s, b.x, 0, b.x + (Math.random() - 0.5) * 18, h, b.hue, 0.8, 12);
        spawnBurst(s.particles, b.x, b.y, b.hue, 1, 0.8);
      }
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 190) {
      s.flash = 0.35;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 8, alpha: 0.7, hue: 190 });
      goToPhase(s, 1);
    }
  } else {
    formAndFinish(s, w, h, settings);
  }
};

// ---- 25. Finale ----
const runFinale = (s: RunState, w: number, h: number, dt: number, settings: EngineSettings) => {
  if (s.phase === 0) {
    // bounce + collision sparks
    stepBallsBounce(s, w, h, dt, settings, { particles: true, sparkCount: 14 });
    if (s.phaseT > 140) {
      // pull to center
      for (const b of s.balls) { b.tx = w / 2; b.ty = h / 2; }
      goToPhase(s, 1);
    }
  } else if (s.phase === 1) {
    driveToTargets(s, 0.18);
    if (s.phaseT > 30) {
      playExpIfSound(settings);
      s.flash = 1; s.shake = 1.4;
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 5, alpha: 1, hue: 45 });
      s.shockwaves.push({ x: w / 2, y: h / 2, r: 5, alpha: 1, hue: 280 });
      for (const b of s.balls) {
        spawnBurst(s.particles, w / 2, h / 2, b.hue, particleCount(settings, 35), 9);
        const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * 12; b.vy = Math.sin(a) * 12;
        b.tx = undefined; b.ty = undefined;
      }
      goToPhase(s, 2);
    }
  } else if (s.phase === 2) {
    for (const b of s.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= 0.94; b.vy *= 0.94;
    }
    updateParticles(s.particles, dt);
    if (s.phaseT > 45) goToPhase(s, 3);
  } else {
    formAndFinish(s, w, h, settings, { confetti: true });
  }
};
