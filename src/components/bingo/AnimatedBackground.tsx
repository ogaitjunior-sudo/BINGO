export const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 opacity-80"
        style={{
          background:
            "linear-gradient(120deg, hsl(276 78% 12% / 0.55), transparent 35%, hsl(190 85% 10% / 0.45) 64%, transparent), linear-gradient(180deg, hsl(230 60% 4%), hsl(220 70% 2%))",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage: "linear-gradient(to bottom, transparent, black 15%, black 80%, transparent)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.16] animate-pulse-glow"
        style={{
          background:
            "linear-gradient(90deg, transparent, hsl(var(--secondary) / 0.22), transparent), linear-gradient(135deg, transparent 35%, hsl(var(--accent) / 0.12), transparent 62%)",
        }}
      />
    </div>
  );
};
