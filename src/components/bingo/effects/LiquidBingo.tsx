import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const LiquidBingo = () => {
  return (
    <div className="relative flex flex-col items-center justify-center gap-5 px-6">
      <motion.div
        className="absolute h-48 w-[min(740px,82vw)] rounded-lg bg-gradient-to-r from-primary/15 via-secondary/20 to-accent/15 blur-2xl"
        animate={{ scaleX: [0.9, 1.05, 0.9], opacity: [0.35, 0.8, 0.35] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative flex gap-1 md:gap-3">
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="text-6xl font-black md:text-9xl"
            style={{
              color: EFFECT_PALETTE[i],
              textShadow: `0 0 24px ${EFFECT_PALETTE[i]}99`,
            }}
            animate={{
              y: [0, -18, 0, 10, 0],
              scaleY: [1, 1.12, 0.92, 1.06, 1],
              filter: ["brightness(1)", "brightness(1.45)", "brightness(1)"],
            }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
          >
            {letter}
          </motion.span>
        ))}
      </div>
      <div className="relative h-6 w-[min(620px,76vw)] overflow-hidden rounded-full border border-white/10 bg-white/[0.035]">
        <motion.div
          className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-primary via-secondary to-accent blur-sm"
          animate={{ x: ["-40%", "150%"] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};
