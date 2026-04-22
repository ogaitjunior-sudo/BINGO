import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT } from "./word";

export const SpotlightBingo = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="absolute h-[230px] w-[min(780px,86vw)] rounded-lg border border-white/10 bg-black/20" />
      <motion.div
        className="absolute h-[360px] w-36 rotate-12 rounded-full bg-white/25 blur-2xl"
        animate={{ x: ["-360%", "360%"], opacity: [0, 0.9, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute h-[220px] w-[min(650px,76vw)] rounded-lg bg-accent/15 blur-3xl"
        animate={{ opacity: [0.2, 0.65, 0.2] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      />
      <motion.h1
        className="relative rounded-lg px-8 py-5 text-6xl font-black text-white md:text-9xl"
        style={{
          WebkitTextStroke: "1px rgba(255,255,255,0.45)",
          textShadow: "0 18px 80px rgba(245,158,11,0.35)",
        }}
        animate={{ letterSpacing: ["0em", "0.05em", "0em"], scale: [1, 1.03, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
