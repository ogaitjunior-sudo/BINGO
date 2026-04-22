import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

const DOTS = Array.from({ length: 110 }, (_, i) => ({
  x: ((i * 41) % 680) - 340,
  y: ((i * 29) % 260) - 130,
  tx: ((i % 22) - 11) * 16,
  ty: (Math.floor(i / 22) - 2) * 16,
  color: EFFECT_PALETTE[i % EFFECT_PALETTE.length],
  delay: (i % 28) * 0.018,
}));

export const ParticleBuild = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <motion.div
        className="absolute h-52 w-[min(760px,84vw)] rounded-lg border border-secondary/20 bg-secondary/5"
        animate={{ boxShadow: ["0 0 24px rgba(56,189,248,0.14)", "0 0 72px rgba(139,92,246,0.28)", "0 0 24px rgba(56,189,248,0.14)"] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {DOTS.map((dot, i) => (
        <motion.span
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full"
          style={{ background: dot.color, boxShadow: `0 0 14px ${dot.color}` }}
          initial={{ x: dot.x, y: dot.y, opacity: 0, scale: 0.2 }}
          animate={{ x: dot.tx, y: dot.ty, opacity: [0, 1, 0.38], scale: [0.2, 1, 0.75] }}
          transition={{ duration: 1.2, delay: dot.delay, repeat: Infinity, repeatDelay: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}

      <div className="relative flex gap-2 md:gap-3">
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="grid h-20 w-16 place-items-center rounded-lg border border-white/15 bg-black/25 text-5xl font-black text-white md:h-28 md:w-24 md:text-7xl"
            style={{
              boxShadow: `0 0 32px ${EFFECT_PALETTE[i]}35, inset 0 0 22px ${EFFECT_PALETTE[i]}20`,
              textShadow: `0 0 18px ${EFFECT_PALETTE[i]}`,
            }}
            initial={{ opacity: 0, y: 26, filter: "blur(14px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.65, delay: 0.45 + i * 0.08 }}
          >
            {letter}
          </motion.span>
        ))}
      </div>
    </div>
  );
};
