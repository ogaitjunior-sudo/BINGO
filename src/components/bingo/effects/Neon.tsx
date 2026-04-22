import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const Neon = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <motion.div
        className="absolute h-28 w-[min(760px,82vw)] rounded-lg bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 blur-2xl"
        animate={{ opacity: [0.35, 0.75, 0.35], scaleX: [0.9, 1.04, 0.9] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative flex gap-2 md:gap-3">
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="relative grid h-20 w-16 place-items-center overflow-hidden rounded-lg border border-white/15 bg-white/[0.06] text-5xl font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] md:h-28 md:w-24 md:text-7xl"
            style={{
              textShadow: `0 0 22px ${EFFECT_PALETTE[i]}aa`,
              boxShadow: `0 0 34px ${EFFECT_PALETTE[i]}40, inset 0 0 28px ${EFFECT_PALETTE[i]}20`,
            }}
            initial={{ opacity: 0, y: 28, rotateX: 65 }}
            animate={{
              opacity: 1,
              y: 0,
              rotateX: 0,
              filter: ["brightness(1)", "brightness(1.35)", "brightness(1)"],
            }}
            transition={{ delay: i * 0.08, duration: 0.65, repeat: Infinity, repeatDelay: 1.8 }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-white/60" />
            <span
              className="absolute inset-y-0 left-0 w-1"
              style={{ background: EFFECT_PALETTE[i] }}
            />
            <span className="relative">{letter}</span>
          </motion.span>
        ))}
      </div>
    </div>
  );
};
