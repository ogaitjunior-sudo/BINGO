import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  letter: string;
  color: string;
}

export const BouncingBalls = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"bouncing" | "forming" | "done">("bouncing");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const W = rect.width;
    const H = rect.height;

    const radius = Math.max(28, Math.min(W, H) / 11);
    const balls: Ball[] = EFFECT_WORD.map((letter, i) => ({
      x: 80 + Math.random() * (W - 160),
      y: 80 + Math.random() * (H - 160),
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      r: radius,
      letter,
      color: EFFECT_PALETTE[i],
    }));
    const trails: { x: number; y: number; color: string; life: number }[] = [];

    let phaseLocal: "bouncing" | "forming" | "done" = "bouncing";
    let raf: number;
    const start = performance.now();

    // Target positions (centered horizontally)
    const spacing = Math.min(96, W / 6.4);
    const totalW = spacing * (EFFECT_WORD.length - 1);
    const targets = EFFECT_WORD.map((_, i) => ({
      x: W / 2 - totalW / 2 + i * spacing,
      y: H / 2,
    }));

    const draw = (t: number) => {
      ctx.fillStyle = "rgba(3,7,18,0.28)";
      ctx.fillRect(0, 0, W, H);
      const wash = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.62);
      wash.addColorStop(0, "rgba(56,189,248,0.08)");
      wash.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);

      const elapsed = t - start;
      if (phaseLocal === "bouncing" && elapsed > 4000) {
        phaseLocal = "forming";
        setPhase("forming");
      }

      if (phaseLocal === "bouncing") {
        // Update physics
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          b.x += b.vx;
          b.y += b.vy;
          trails.push({ x: b.x, y: b.y, color: b.color, life: 22 });
          if (b.x - b.r < 0) { b.x = b.r; b.vx *= -1; }
          if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -1; }
          if (b.y - b.r < 0) { b.y = b.r; b.vy *= -1; }
          if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -1; }
        }
        // Collisions
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i], b = balls[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const min = a.r + b.r;
            if (dist < min && dist > 0) {
              const nx = dx / dist, ny = dy / dist;
              const overlap = (min - dist) / 2;
              a.x -= nx * overlap; a.y -= ny * overlap;
              b.x += nx * overlap; b.y += ny * overlap;
              // Elastic swap along normal
              const dvx = b.vx - a.vx, dvy = b.vy - a.vy;
              const dot = dvx * nx + dvy * ny;
              if (dot < 0) {
                a.vx += dot * nx; a.vy += dot * ny;
                b.vx -= dot * nx; b.vy -= dot * ny;
              }
            }
          }
        }
      } else if (phaseLocal === "forming") {
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          const tg = targets[i];
          b.x += (tg.x - b.x) * 0.12;
          b.y += (tg.y - b.y) * 0.12;
          trails.push({ x: b.x, y: b.y, color: b.color, life: 16 });
          b.vx = b.vy = 0;
        }
        if (elapsed > 4800) {
          phaseLocal = "done";
          setPhase("done");
        }
      } else {
        for (let i = 0; i < balls.length; i++) {
          balls[i].x = targets[i].x;
          balls[i].y = targets[i].y;
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        const a = tr.life / 22;
        ctx.fillStyle = `${tr.color}${Math.floor(a * 90).toString(16).padStart(2, "0")}`;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, radius * 0.52 * a, 0, Math.PI * 2);
        ctx.fill();
        tr.life -= 1;
        if (tr.life <= 0) trails.splice(i, 1);
      }
      ctx.restore();

      // Draw balls
      for (const b of balls) {
        ctx.save();
        const grd = ctx.createRadialGradient(b.x - 8, b.y - 8, 4, b.x, b.y, b.r);
        grd.addColorStop(0, "#ffffff");
        grd.addColorStop(0.3, b.color);
        grd.addColorStop(1, "#06111f");
        ctx.fillStyle = grd;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = phaseLocal === "done" ? 42 : 26;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,255,255,0.42)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.94, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = `900 ${Math.floor(b.r * 0.9)}px 'Space Grotesk', system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.letter, b.x, b.y);
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-full h-full">
      <canvas ref={canvasRef} className="w-full h-full" />
      <AnimatePresence>
        {phase === "forming" && (
          <motion.div
            key="flash"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.7, 0], scale: [0.5, 2.5, 3] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/40 blur-3xl"
          />
        )}
        {phase === "done" && (
          <motion.div
            key="word"
            initial={{ opacity: 0, scale: 1.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="absolute w-[500px] h-[200px] bg-primary/20 blur-3xl rounded-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
