import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const ShakeLetters = () => {
  return (
    <div className="relative flex gap-2 md:gap-3">
      <div className="absolute inset-0 -m-8 rounded-lg bg-secondary/10 blur-3xl" />
      {EFFECT_WORD.map((letter, i) => (
        <motion.span
          key={letter}
          className="relative grid h-20 w-16 place-items-center rounded-lg border border-white/15 bg-white/[0.055] text-5xl font-black text-white md:h-28 md:w-24 md:text-7xl"
          style={{
            boxShadow: `0 18px 60px ${EFFECT_PALETTE[i]}2e, inset 0 0 22px ${EFFECT_PALETTE[i]}24`,
            textShadow: `0 0 18px ${EFFECT_PALETTE[i]}`,
          }}
          animate={{
            x: [0, -5, 6, -3, 4, -6, 2, 0],
            y: [0, 3, -5, 2, -3, 4, -1, 0],
            rotate: [0, -2.5, 2.2, -1.4, 1.6, -1.7, 0.9, 0],
            scale: [1, 1.03, 0.99, 1.02, 1],
          }}
          transition={{
            duration: 0.55,
            repeat: Infinity,
            delay: i * 0.05,
            ease: "easeInOut",
          }}
        >
          <span
            className="absolute inset-x-3 top-0 h-px"
            style={{ background: EFFECT_PALETTE[i] }}
          />
          {letter}
        </motion.span>
      ))}
    </div>
  );
};
