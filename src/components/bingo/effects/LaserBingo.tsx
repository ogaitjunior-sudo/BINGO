import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT } from "./word";

export const LaserBingo = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <motion.div
        className="absolute h-1 w-[min(780px,88vw)] bg-secondary shadow-[0_0_28px_hsl(var(--secondary))]"
        animate={{ y: [-96, 96, -96], opacity: [0.15, 0.9, 0.15] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute h-[min(300px,48vh)] w-1 bg-primary shadow-[0_0_28px_hsl(var(--primary))]"
        animate={{ x: [-330, 330, -330], opacity: [0.1, 0.75, 0.1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.h1
        className="relative rounded-lg border border-white/15 bg-black/25 px-8 py-5 text-6xl font-black text-white md:text-9xl"
        style={{
          WebkitTextStroke: "1px rgba(255,255,255,0.28)",
          textShadow: "0 0 24px hsl(var(--secondary)), 0 0 54px hsl(var(--primary))",
        }}
        animate={{ clipPath: ["inset(0 0 0 0)", "inset(8% 0 12% 0)", "inset(0 0 0 0)"] }}
        transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 0.5 }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
