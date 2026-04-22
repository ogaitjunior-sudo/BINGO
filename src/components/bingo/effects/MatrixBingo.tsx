import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT } from "./word";

export const MatrixBingo = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      {Array.from({ length: 22 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute top-0 text-xs font-bold text-secondary/45"
          style={{ left: `${(i * 47) % 100}%` }}
          animate={{ y: ["-20%", "120%"], opacity: [0, 1, 0] }}
          transition={{ duration: 1.7 + (i % 5) * 0.24, repeat: Infinity, delay: (i % 7) * 0.16 }}
        >
          {"BINGO".repeat(6)}
        </motion.div>
      ))}
      <motion.h1
        className="relative rounded-lg border border-secondary/30 bg-black/35 px-8 py-5 text-6xl font-black text-white md:text-9xl"
        style={{ textShadow: "0 0 26px hsl(var(--secondary)), 0 0 60px hsl(var(--primary))" }}
        animate={{ filter: ["brightness(1)", "brightness(1.45)", "brightness(1)"] }}
        transition={{ duration: 1.2, repeat: Infinity }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
