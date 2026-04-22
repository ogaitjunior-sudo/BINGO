import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

export const Rotate3D = () => {
  return (
    <div className="flex gap-2 md:gap-3 perspective-1000">
      {EFFECT_WORD.map((letter, i) => (
        <motion.span
          key={letter}
          className="grid h-20 w-16 place-items-center rounded-lg border border-white/15 bg-white/[0.06] text-5xl font-black text-white md:h-28 md:w-24 md:text-7xl"
          style={{
            transformStyle: "preserve-3d",
            textShadow: `0 0 20px ${EFFECT_PALETTE[i]}`,
            boxShadow: `0 0 38px ${EFFECT_PALETTE[i]}35, inset 0 0 22px ${EFFECT_PALETTE[i]}20`,
          }}
          initial={{ rotateY: 720, rotateX: 360, opacity: 0, z: -220 }}
          animate={{ rotateY: 0, rotateX: 0, opacity: 1, z: 0 }}
          transition={{ duration: 1.45, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          {letter}
        </motion.span>
      ))}
    </div>
  );
};
