import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT } from "./word";

export const ZoomGlow = () => {
  return (
    <div className="relative flex items-center justify-center">
      <motion.div
        className="absolute h-[260px] w-[min(720px,82vw)] rounded-lg bg-primary/30 blur-3xl"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0.35, 1.12, 0.96], opacity: [0, 0.8, 0.45] }}
        transition={{ duration: 1.4, ease: "easeOut", repeat: Infinity, repeatDelay: 0.6 }}
      />
      <motion.div
        className="absolute h-[170px] w-[min(560px,72vw)] rounded-lg bg-secondary/25 blur-2xl"
        initial={{ scale: 0 }}
        animate={{ scale: [0.2, 1.25, 1] }}
        transition={{ duration: 1.4, ease: "easeOut", repeat: Infinity, repeatDelay: 0.6 }}
      />
      <motion.h1
        className="relative rounded-lg border border-white/15 bg-white/[0.06] px-8 py-5 text-5xl font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] md:text-8xl"
        style={{ textShadow: "0 0 24px hsl(var(--secondary)), 0 0 46px hsl(var(--primary))" }}
        initial={{ scale: 0, opacity: 0, filter: "blur(20px)" }}
        animate={{ scale: [0, 1.16, 1], opacity: [0, 1, 1], filter: ["blur(20px)", "blur(0px)", "blur(0px)"] }}
        transition={{ duration: 1.2, ease: "easeOut", repeat: Infinity, repeatDelay: 0.8 }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
