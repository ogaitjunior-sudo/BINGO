import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT, EFFECT_PALETTE } from "./word";

export const FireworkBingo = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      {Array.from({ length: 34 }).map((_, i) => {
        const hue = EFFECT_PALETTE[i % EFFECT_PALETTE.length];
        return (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full"
            style={{
              left: `${16 + (i * 19) % 70}%`,
              top: `${18 + (i * 23) % 62}%`,
              background: hue,
              boxShadow: `0 0 18px ${hue}`,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
              x: [0, (i % 2 ? 1 : -1) * (28 + (i % 5) * 16)],
              y: [0, -30 - (i % 7) * 10],
            }}
            transition={{ duration: 1.4, repeat: Infinity, delay: (i % 10) * 0.12 }}
          />
        );
      })}
      <motion.h1
        className="relative rounded-lg border border-white/15 bg-white/[0.06] px-8 py-5 text-6xl font-black text-white md:text-9xl"
        style={{ textShadow: "0 0 30px hsl(var(--accent)), 0 0 60px hsl(var(--primary))" }}
        initial={{ scale: 0.65, opacity: 0 }}
        animate={{ scale: [0.65, 1.08, 1], opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
