import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const OrbitBingo = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <motion.div
        className="absolute h-64 w-64 rounded-full border border-secondary/25 md:h-80 md:w-80"
        animate={{ rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute h-44 w-[min(720px,82vw)] rounded-lg bg-primary/10 blur-2xl"
        animate={{ opacity: [0.35, 0.75, 0.35] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <div className="relative flex gap-2 md:gap-3">
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="grid h-20 w-16 place-items-center rounded-lg border border-white/15 bg-white/[0.06] text-5xl font-black text-white md:h-28 md:w-24 md:text-7xl"
            style={{
              boxShadow: `0 0 34px ${EFFECT_PALETTE[i]}40, inset 0 0 22px ${EFFECT_PALETTE[i]}22`,
              textShadow: `0 0 18px ${EFFECT_PALETTE[i]}`,
            }}
            animate={{ y: [0, -14, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.1 }}
          >
            {letter}
          </motion.span>
        ))}
      </div>
    </div>
  );
};
