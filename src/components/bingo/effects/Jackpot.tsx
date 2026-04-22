import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { EFFECT_WORD } from "./word";

export const Jackpot = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 2500);
      setCount(Math.floor(p * 1000000));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      className="flex flex-col items-center gap-6"
      animate={{ x: [0, -3, 4, -2, 3, 0], y: [0, 2, -2, 1, -1, 0] }}
      transition={{ duration: 0.3, repeat: Infinity }}
    >
      <div className="relative flex gap-2 md:gap-3">
        <motion.div
          className="absolute inset-0 -m-12 rounded-lg bg-accent/35 blur-3xl"
          animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.2, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
        {EFFECT_WORD.map((letter, i) => (
          <motion.span
            key={letter}
            className="relative grid h-20 w-16 place-items-center rounded-lg border border-accent/35 bg-accent/10 text-5xl font-black text-accent shadow-gold md:h-28 md:w-24 md:text-7xl"
            animate={{ scale: [1, 1.1, 1], filter: ["brightness(1)", "brightness(1.5)", "brightness(1)"] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.08 }}
          >
            {letter}
          </motion.span>
        ))}
      </div>
      <motion.div
        className="text-3xl md:text-5xl font-display font-bold text-accent text-glow-gold tabular-nums"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        ${count.toLocaleString()}
      </motion.div>
    </motion.div>
  );
};
