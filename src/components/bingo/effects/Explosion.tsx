import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT, EFFECT_PALETTE } from "./word";

const PARTICLES = Array.from({ length: 72 }, (_, i) => ({
  x: ((i * 37) % 240) - 120,
  y: ((i * 53) % 180) - 90,
  color: EFFECT_PALETTE[i % EFFECT_PALETTE.length],
  delay: (i % 18) * 0.025,
  size: 3 + (i % 4),
}));

export const Explosion = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <motion.div
        className="absolute h-44 w-[min(720px,82vw)] rounded-lg bg-primary/20 blur-3xl"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: [0.2, 1.25, 0.9], opacity: [0, 0.9, 0.35] }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      />

      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 18px ${p.color}`,
          }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
          animate={{
            x: [0, p.x, p.x * 0.18],
            y: [0, p.y, p.y * 0.14],
            scale: [0, 1.3, 0.65],
            opacity: [0, 1, 0.2],
          }}
          transition={{ duration: 1.6, delay: p.delay, repeat: Infinity, repeatDelay: 0.9 }}
        />
      ))}

      <motion.h1
        className="relative rounded-lg border border-white/15 bg-white/[0.06] px-8 py-5 text-6xl font-black text-white md:text-9xl"
        style={{ textShadow: "0 0 28px hsl(var(--secondary)), 0 0 58px hsl(var(--primary))" }}
        initial={{ scale: 0.55, opacity: 0, filter: "blur(18px)" }}
        animate={{ scale: [0.55, 1.12, 1], opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
