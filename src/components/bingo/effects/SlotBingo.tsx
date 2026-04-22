import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

const REEL = ["7", "*", "$", "B", "I", "N", "G", "O"];

export const SlotBingo = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <motion.div
        className="absolute h-56 w-[min(780px,86vw)] rounded-lg border border-accent/20 bg-accent/5 blur-sm"
        animate={{ boxShadow: ["0 0 24px rgba(245,158,11,0.18)", "0 0 80px rgba(245,158,11,0.38)", "0 0 24px rgba(245,158,11,0.18)"] }}
        transition={{ duration: 1.4, repeat: Infinity }}
      />
      <div className="relative flex gap-2 md:gap-3">
        {EFFECT_WORD.map((letter, i) => (
          <div
            key={letter}
            className="relative h-24 w-16 overflow-hidden rounded-lg border border-accent/30 bg-black/30 shadow-gold md:h-32 md:w-24"
          >
            <div className="absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-black/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-black/70 to-transparent" />
            <motion.div
              className="absolute inset-x-0 flex flex-col items-center opacity-45"
              initial={{ y: -REEL.length * 58 }}
              animate={{ y: [-(REEL.length - 1) * 58, -i * 58, -i * 58] }}
              transition={{ duration: 1.15, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              {[...REEL, letter].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="grid h-[58px] place-items-center text-4xl font-black md:h-[72px] md:text-6xl"
                  style={{ color: idx === REEL.length ? EFFECT_PALETTE[i] : "rgba(255,255,255,0.42)" }}
                >
                  {idx === REEL.length ? letter : item}
                </span>
              ))}
            </motion.div>
            <motion.span
              className="absolute inset-0 z-20 grid place-items-center text-5xl font-black md:text-7xl"
              style={{
                color: EFFECT_PALETTE[i],
                textShadow: `0 0 24px ${EFFECT_PALETTE[i]}`,
              }}
              initial={{ opacity: 0, scale: 0.6, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ delay: 0.72 + i * 0.12, duration: 0.35 }}
            >
              {letter}
            </motion.span>
          </div>
        ))}
      </div>
    </div>
  );
};
