import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const RippleBingo = () => {
  return (
    <div className="relative flex items-center justify-center px-6">
      <div className="relative flex gap-2 md:gap-4">
        {EFFECT_WORD.map((letter, i) => (
          <motion.div
            key={letter}
            className="relative grid h-20 w-16 place-items-center md:h-28 md:w-24"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 1.7, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
          >
            {[0, 1, 2].map((ring) => (
              <motion.span
                key={ring}
                className="absolute inset-0 rounded-lg border"
                style={{ borderColor: EFFECT_PALETTE[i] }}
                animate={{ scale: [0.85, 1.65], opacity: [0.65, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.12 + ring * 0.22 }}
              />
            ))}
            <span
              className="relative grid h-full w-full place-items-center rounded-lg border border-white/15 bg-white/[0.06] text-5xl font-black text-white md:text-7xl"
              style={{
                boxShadow: `0 0 36px ${EFFECT_PALETTE[i]}40, inset 0 0 24px ${EFFECT_PALETTE[i]}24`,
                textShadow: `0 0 20px ${EFFECT_PALETTE[i]}`,
              }}
            >
              {letter}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
