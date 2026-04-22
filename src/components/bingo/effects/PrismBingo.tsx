import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const PrismBingo = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <motion.div
        className="absolute h-44 w-[min(760px,84vw)] rounded-lg bg-gradient-to-r from-primary/10 via-white/10 to-secondary/10 blur-2xl"
        animate={{ opacity: [0.35, 0.85, 0.35], rotate: [-1, 1, -1] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative flex gap-2 md:gap-3">
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="relative grid h-20 w-16 place-items-center text-5xl font-black md:h-28 md:w-24 md:text-7xl"
            animate={{ rotateZ: [-1.8, 1.8, -1.8], y: [0, -8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.08, ease: "easeInOut" }}
          >
            <span
              className="absolute translate-x-2 translate-y-1 text-secondary/70 blur-[1px]"
              style={{ textShadow: "0 0 18px hsl(var(--secondary))" }}
            >
              {letter}
            </span>
            <span
              className="absolute -translate-x-2 -translate-y-1 text-primary/70 blur-[1px]"
              style={{ textShadow: "0 0 18px hsl(var(--primary))" }}
            >
              {letter}
            </span>
            <span
              className="relative rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1 text-white"
              style={{
                boxShadow: `0 0 34px ${EFFECT_PALETTE[i]}45, inset 0 0 20px ${EFFECT_PALETTE[i]}22`,
                textShadow: "0 0 22px rgba(255,255,255,0.8)",
              }}
            >
              {letter}
            </span>
          </motion.span>
        ))}
      </div>
    </div>
  );
};
