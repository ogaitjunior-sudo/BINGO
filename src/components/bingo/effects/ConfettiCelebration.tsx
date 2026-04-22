import { motion } from "framer-motion";
import { EFFECT_WORD, EFFECT_PALETTE } from "./word";

const CONFETTI = Array.from({ length: 90 }, (_, i) => ({
  left: `${(i * 17) % 100}%`,
  color: EFFECT_PALETTE[i % EFFECT_PALETTE.length],
  delay: (i % 30) * 0.045,
  rotate: (i % 2 ? 1 : -1) * (120 + (i % 5) * 30),
}));

export const ConfettiCelebration = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      {CONFETTI.map((piece, i) => (
        <motion.span
          key={i}
          className="absolute top-[-12%] h-3 w-1.5 rounded-sm"
          style={{ left: piece.left, background: piece.color, boxShadow: `0 0 10px ${piece.color}` }}
          animate={{
            y: [0, 720],
            x: [0, (i % 2 ? 1 : -1) * (20 + (i % 7) * 5), 0],
            rotate: [0, piece.rotate],
            opacity: [0, 1, 0],
          }}
          transition={{ duration: 2.2 + (i % 5) * 0.12, repeat: Infinity, delay: piece.delay }}
        />
      ))}

      {Array.from({ length: 24 }).map((_, i) => {
        const color = EFFECT_PALETTE[i % EFFECT_PALETTE.length];
        return (
          <motion.span
            key={`spark-${i}`}
            className="absolute h-2 w-2 rounded-full"
            style={{ background: color, boxShadow: `0 0 18px ${color}` }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{
              x: [0, Math.cos((i / 24) * Math.PI * 2) * (120 + (i % 4) * 24)],
              y: [0, Math.sin((i / 24) * Math.PI * 2) * (80 + (i % 5) * 18)],
              scale: [0, 1.2, 0],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 1.35, repeat: Infinity, repeatDelay: 0.7, delay: (i % 8) * 0.05 }}
          />
        );
      })}

      <motion.div
        className="absolute h-[260px] w-[min(720px,84vw)] rounded-lg bg-accent/20 blur-3xl"
        animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.35, 0.85, 0.35] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />

      <motion.div
        className="relative flex gap-2 md:gap-3"
        initial={{ scale: 0.5, rotate: -10, opacity: 0 }}
        animate={{ scale: [0.5, 1.12, 1], rotate: [-10, 2, 0], opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="grid h-20 w-16 place-items-center rounded-lg border border-accent/40 bg-accent/15 text-5xl font-black text-accent shadow-gold md:h-28 md:w-24 md:text-7xl"
            style={{ textShadow: "0 0 22px hsl(var(--accent))" }}
            animate={{
              y: [0, -12, 0],
              filter: ["brightness(1)", "brightness(1.45)", "brightness(1)"],
            }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.08 }}
          >
            {letter}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
};
