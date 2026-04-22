import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

const STARTS = [
  { x: -800, y: -200, r: -45 },
  { x: 800, y: 200, r: 60 },
  { x: -600, y: 300, r: 90 },
  { x: 600, y: -300, r: -90 },
  { x: 0, y: -500, r: 180 },
];

export const SplitLetters = () => {
  return (
    <div className="relative flex gap-2 md:gap-3">
      <motion.div
        className="absolute left-1/2 top-1/2 h-px w-[min(720px,82vw)] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-secondary to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: [0, 1, 0.5] }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
      {EFFECT_WORD.map((letter, i) => (
        <motion.span
          key={letter}
          className="relative grid h-20 w-16 place-items-center rounded-lg border border-white/15 bg-white/[0.06] text-5xl font-black text-white md:h-28 md:w-24 md:text-7xl"
          style={{
            boxShadow: `0 0 42px ${EFFECT_PALETTE[i]}38, inset 0 0 24px ${EFFECT_PALETTE[i]}22`,
            textShadow: `0 0 18px ${EFFECT_PALETTE[i]}`,
          }}
          initial={{ x: STARTS[i].x, y: STARTS[i].y, rotate: STARTS[i].r, opacity: 0, scale: 0.55 }}
          animate={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 1.15, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          {letter}
        </motion.span>
      ))}
    </div>
  );
};
