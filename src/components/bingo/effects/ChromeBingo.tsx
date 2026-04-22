import { motion } from "framer-motion";
import { EFFECT_WORD_TEXT } from "./word";

export const ChromeBingo = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <motion.div
        className="absolute h-52 w-[min(760px,84vw)] rounded-lg bg-white/10 blur-2xl"
        animate={{ opacity: [0.22, 0.55, 0.22], scaleX: [0.92, 1.04, 0.92] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.h1
        className="relative rounded-lg border border-white/20 bg-white/[0.06] px-8 py-5 text-6xl font-black md:text-9xl"
        style={{
          backgroundImage: "linear-gradient(180deg, #ffffff, #7dd3fc 32%, #8b5cf6 58%, #f8fafc 78%, #38bdf8)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          textShadow: "0 0 42px rgba(125,211,252,0.32)",
        }}
        animate={{ backgroundPosition: ["0% 0%", "0% 100%", "0% 0%"] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        {EFFECT_WORD_TEXT}
      </motion.h1>
    </div>
  );
};
