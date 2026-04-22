import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT } from "./word";

export const GlitchBingo = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <div className="absolute h-40 w-[min(760px,84vw)] rounded-lg border border-white/10 bg-white/[0.035]" />
      <div className="absolute h-40 w-[min(760px,84vw)] overflow-hidden rounded-lg opacity-35">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            className="h-px w-full bg-secondary/70"
            style={{ marginTop: 10 }}
            animate={{ x: ["-110%", "110%"], opacity: [0, 1, 0] }}
            transition={{ duration: 1.3 + i * 0.04, repeat: Infinity, delay: i * 0.08 }}
          />
        ))}
      </div>
      <motion.h1
        className="relative text-6xl font-black text-white md:text-9xl"
        style={{ textShadow: "0 0 30px hsl(var(--secondary)), 0 0 54px hsl(var(--primary))" }}
        animate={{
          x: [0, -4, 5, 0, 2, 0],
          filter: ["hue-rotate(0deg)", "hue-rotate(35deg)", "hue-rotate(-20deg)", "hue-rotate(0deg)"],
        }}
        transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 1.1 }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
      <motion.h1
        className="absolute text-6xl font-black text-secondary/80 md:text-9xl"
        animate={{ x: [2, -7, 3, 0], opacity: [0.65, 0.2, 0.75, 0] }}
        transition={{ duration: 0.42, repeat: Infinity, repeatDelay: 1.35 }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
      <motion.h1
        className="absolute text-6xl font-black text-primary/70 md:text-9xl"
        animate={{ x: [-2, 6, -4, 0], opacity: [0.45, 0.75, 0.25, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1.15 }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
