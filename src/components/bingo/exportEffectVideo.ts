const WORD = ["B", "I", "N", "G", "O"];
const PALETTE = ["#7c3aed", "#0284c7", "#06b6d4", "#f59e0b", "#db2777"];

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const DURATION_MS = 4200;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const chooseMimeType = () => {
  const candidates = [
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4;codecs=h264",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
};

const slug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bingo-effect";

const positions = () => {
  const spacing = 245;
  return WORD.map((letter, i) => ({
    letter,
    color: PALETTE[i],
    x: WIDTH / 2 + (i - 2) * spacing,
    y: HEIGHT / 2,
  }));
};

const drawWhiteBackground = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 0, WIDTH / 2, HEIGHT / 2, 720);
  glow.addColorStop(0, "rgba(14,165,233,0.12)");
  glow.addColorStop(0.42, "rgba(124,58,237,0.08)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = "rgba(15,23,42,0.055)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= WIDTH; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= HEIGHT; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
};

const drawTileLetter = (
  ctx: CanvasRenderingContext2D,
  letter: string,
  x: number,
  y: number,
  color: string,
  opts: { scale?: number; rotate?: number; alpha?: number; gold?: boolean; outline?: boolean } = {},
) => {
  const scale = opts.scale ?? 1;
  const alpha = opts.alpha ?? 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(opts.rotate ?? 0);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const w = 160;
  const h = 205;
  ctx.shadowColor = opts.gold ? "rgba(245,158,11,0.5)" : `${color}66`;
  ctx.shadowBlur = 42;
  roundRect(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.fillStyle = opts.gold ? "#fff7d6" : "#ffffff";
  ctx.fill();
  ctx.shadowBlur = 0;

  const border = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  border.addColorStop(0, opts.gold ? "#f59e0b" : color);
  border.addColorStop(1, opts.gold ? "#fde68a" : "#0ea5e9");
  ctx.strokeStyle = border;
  ctx.lineWidth = opts.outline ? 7 : 4;
  roundRect(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.stroke();

  ctx.fillStyle = opts.gold ? "#92400e" : "#111827";
  ctx.font = "900 132px 'Space Grotesk', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = opts.gold ? "rgba(245,158,11,0.42)" : `${color}55`;
  ctx.shadowBlur = 12;
  ctx.fillText(letter, 0, 8);
  ctx.restore();
};

const drawWord = (
  ctx: CanvasRenderingContext2D,
  p: number,
  opts: { mode?: string; scale?: number; alpha?: number } = {},
) => {
  const mode = opts.mode ?? "default";
  positions().forEach((item, i) => {
    const pulse = 1 + Math.sin(p * Math.PI * 2 + i * 0.7) * 0.025;
    drawTileLetter(ctx, item.letter, item.x, item.y, item.color, {
      scale: (opts.scale ?? 1) * pulse,
      alpha: opts.alpha ?? 1,
      gold: mode === "gold",
      outline: mode === "laser",
    });
  });
};

const drawConfetti = (ctx: CanvasRenderingContext2D, p: number) => {
  for (let i = 0; i < 90; i++) {
    const color = PALETTE[i % PALETTE.length];
    const x = ((i * 97) % WIDTH) + Math.sin(p * 8 + i) * 22;
    const y = ((p * HEIGHT * 1.35 + i * 53) % (HEIGHT + 160)) - 80;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p * 10 + i);
    ctx.fillStyle = color;
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
};

const drawParticles = (ctx: CanvasRenderingContext2D, p: number, explode = false) => {
  for (let i = 0; i < 130; i++) {
    const color = PALETTE[i % PALETTE.length];
    const angle = (i / 130) * Math.PI * 2;
    const radius = explode ? lerp(0, 460 + (i % 9) * 22, easeOut(Math.min(1, p * 1.5))) : 320 + Math.sin(p * 6 + i) * 50;
    const x = WIDTH / 2 + Math.cos(angle * 3.7) * radius;
    const y = HEIGHT / 2 + Math.sin(angle * 2.9) * radius * 0.55;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(x, y, 4 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
};

const drawFireworks = (ctx: CanvasRenderingContext2D, p: number) => {
  for (let burst = 0; burst < 5; burst++) {
    const cx = 320 + burst * 320;
    const cy = 230 + (burst % 2) * 110;
    for (let i = 0; i < 24; i++) {
      const color = PALETTE[(i + burst) % PALETTE.length];
      const a = (i / 24) * Math.PI * 2;
      const r = ((p + burst * 0.11) % 1) * 170;
      ctx.globalAlpha = 1 - ((p + burst * 0.11) % 1);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
};

const drawExportFrame = (ctx: CanvasRenderingContext2D, effectId: string, p: number, label: string) => {
  drawWhiteBackground(ctx);
  const t = easeInOut(Math.min(1, p));

  switch (effectId) {
    case "shake":
      positions().forEach((item, i) => {
        drawTileLetter(ctx, item.letter, item.x + Math.sin(p * 32 + i) * 18, item.y + Math.cos(p * 29 + i) * 10, item.color, {
          rotate: Math.sin(p * 24 + i) * 0.08,
        });
      });
      break;
    case "zoom":
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = `rgba(14,165,233,${0.22 - i * 0.04})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(WIDTH / 2, HEIGHT / 2, 210 + p * 520 + i * 72, 110 + p * 240 + i * 36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawWord(ctx, p, { scale: lerp(0.65, 1, t) });
      break;
    case "split":
      positions().forEach((item, i) => {
        const startX = i % 2 === 0 ? -220 : WIDTH + 220;
        const startY = i % 2 === 0 ? 190 : HEIGHT - 190;
        drawTileLetter(ctx, item.letter, lerp(startX, item.x, t), lerp(startY, item.y, t), item.color, {
          rotate: lerp(i % 2 ? 1.1 : -1.1, 0, t),
        });
      });
      break;
    case "explosion":
      drawParticles(ctx, p, true);
      drawWord(ctx, p, { scale: lerp(0.75, 1, t) });
      break;
    case "particle":
      drawParticles(ctx, p, false);
      drawWord(ctx, p, { alpha: Math.min(1, p * 1.8) });
      break;
    case "confetti":
      drawConfetti(ctx, p);
      drawWord(ctx, p, { mode: "gold" });
      break;
    case "jackpot":
    case "slot":
      drawConfetti(ctx, p);
      drawWord(ctx, p, { mode: "gold", scale: 1 + Math.sin(p * Math.PI * 6) * 0.04 });
      break;
    case "firework":
      drawFireworks(ctx, p);
      drawWord(ctx, p);
      break;
    case "laser":
      ctx.strokeStyle = "rgba(2,132,199,0.75)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, lerp(180, 900, (Math.sin(p * Math.PI * 2) + 1) / 2));
      ctx.lineTo(WIDTH, lerp(900, 180, (Math.sin(p * Math.PI * 2) + 1) / 2));
      ctx.stroke();
      drawWord(ctx, p, { mode: "laser" });
      break;
    case "glitch":
      positions().forEach((item, i) => {
        drawTileLetter(ctx, item.letter, item.x + Math.sin(p * 80 + i) * 12, item.y, "#ef4444", { alpha: 0.35 });
        drawTileLetter(ctx, item.letter, item.x - Math.cos(p * 70 + i) * 12, item.y, "#06b6d4", { alpha: 0.35 });
        drawTileLetter(ctx, item.letter, item.x, item.y, item.color);
      });
      break;
    case "liquid":
      positions().forEach((item, i) => {
        drawTileLetter(ctx, item.letter, item.x, item.y + Math.sin(p * Math.PI * 4 + i) * 34, item.color, {
          scale: 1 + Math.sin(p * Math.PI * 4 + i) * 0.05,
        });
      });
      break;
    case "ripple":
    case "orbit":
      positions().forEach((item, i) => {
        for (let ring = 0; ring < 3; ring++) {
          ctx.strokeStyle = `${item.color}${Math.round((0.32 - ring * 0.08) * 255).toString(16).padStart(2, "0")}`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(item.x, item.y, 120 + ((p * 220 + ring * 62) % 220), 150 + ((p * 160 + ring * 42) % 160), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawTileLetter(ctx, item.letter, item.x, item.y, item.color);
      });
      break;
    case "matrix":
      ctx.fillStyle = "rgba(22,163,74,0.18)";
      ctx.font = "700 26px monospace";
      for (let i = 0; i < 42; i++) ctx.fillText("BINGO", (i * 83) % WIDTH, ((p * 900 + i * 97) % HEIGHT));
      drawWord(ctx, p);
      break;
    case "chrome":
    case "prism":
    case "spotlight":
    case "neon":
    case "rotate3d":
    case "balls":
    default:
      drawWord(ctx, p);
      break;
  }

  ctx.fillStyle = "rgba(15,23,42,0.55)";
  ctx.font = "700 34px 'Space Grotesk', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(label, WIDTH - 70, HEIGHT - 58);
};

export const exportBingoEffectVideo = async (effectId: string, label: string) => {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("MediaRecorder is not available in this browser.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create export canvas.");

  const stream = canvas.captureStream(FPS);
  const mimeType = chooseMimeType();
  if (!mimeType) throw new Error("No supported video format was found.");

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 9_000_000,
  });

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => reject(new Error("Video export failed."));
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  const start = performance.now();
  recorder.start();

  await new Promise<void>((resolve) => {
    const loop = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      drawExportFrame(ctx, effectId, progress, label);
      const [track] = stream.getVideoTracks();
      (track as CanvasCaptureMediaStreamTrack | undefined)?.requestFrame?.();
      if (progress < 1) requestAnimationFrame(loop);
      else {
        window.setTimeout(() => {
          recorder.stop();
          resolve();
        }, 120);
      }
    };
    requestAnimationFrame(loop);
  });

  const blob = await done;
  stream.getTracks().forEach((track) => track.stop());
  const ext = mimeType.includes("mp4") ? "mp4" : "webm";
  downloadBlob(blob, `${slug(label)}-white-bg.${ext}`);
};
