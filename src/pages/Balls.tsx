import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shuffle, PlayCircle, Eraser, RotateCcw, Volume2, VolumeX, ArrowLeft, Sparkles, Zap, Gauge } from "lucide-react";
import { AnimatedBackground } from "@/components/bingo/AnimatedBackground";
import { BallStage } from "@/components/balls/BallStage";
import { EFFECTS } from "@/components/balls/effects";
import { EffectId, EngineSettings } from "@/components/balls/types";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const Balls = () => {
  const [effect, setEffect] = useState<EffectId>("singularity");
  const [runKey, setRunKey] = useState(0);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1.12);
  const [intensity, setIntensity] = useState(1.35);
  const [particleQuality, setParticleQuality] = useState<"low" | "med" | "high">("high");
  const [soundOn, setSoundOn] = useState(false);
  const runAllRef = useRef<number | null>(null);

  const settings: EngineSettings = { speed, intensity, particleQuality, soundOn };

  const trigger = (id: EffectId) => {
    if (runAllRef.current) { clearInterval(runAllRef.current); runAllRef.current = null; }
    setEffect(id);
    setRunning(true);
    setRunKey((k) => k + 1);
  };

  const replay = () => { setRunning(true); setRunKey((k) => k + 1); };

  const clear = () => {
    if (runAllRef.current) { clearInterval(runAllRef.current); runAllRef.current = null; }
    setRunning(false);
  };

  const random = () => {
    const others = EFFECTS.filter((e) => e.id !== effect);
    const pick = others[Math.floor(Math.random() * others.length)];
    trigger(pick.id);
  };

  const runAll = () => {
    if (runAllRef.current) clearInterval(runAllRef.current);
    let i = 0;
    setEffect(EFFECTS[0].id);
    setRunning(true);
    setRunKey((k) => k + 1);
    runAllRef.current = window.setInterval(() => {
      i = (i + 1) % EFFECTS.length;
      setEffect(EFFECTS[i].id);
      setRunKey((k) => k + 1);
    }, 7600);
  };

  useEffect(() => () => { if (runAllRef.current) clearInterval(runAllRef.current); }, []);

  const current = EFFECTS.find((e) => e.id === effect)!;

  return (
    <>
      <AnimatedBackground />
      <main className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-4 md:px-10 pt-6 pb-2">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to effects
            </Link>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSoundOn((v) => !v)}
                aria-label="Toggle sound"
                className="border-white/15 bg-white/5 hover:bg-white/10"
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="ml-1.5 hidden sm:inline">{soundOn ? "Sound on" : "Muted"}</span>
              </Button>
            </div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-3xl md:text-6xl font-display font-bold tracking-tight text-center"
          >
            <span className="bg-gradient-primary bg-clip-text" style={{ WebkitTextFillColor: "transparent" }}>
              BINGO
            </span>{" "}
            <span className="text-foreground">Arena</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-2 text-sm md:text-base text-muted-foreground text-center"
          >
            Cinematic ball physics with neon beams, impact rings, particles, and premium finales
          </motion.p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> {EFFECTS.length} effects
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1">
              <Zap className="h-3.5 w-3.5 text-secondary" /> Ultra particles
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1">
              <Gauge className="h-3.5 w-3.5 text-accent" /> Live canvas
            </span>
          </div>
        </header>

        {/* Stage */}
        <section className="flex-1 px-4 md:px-10 py-3">
          <div className="relative w-full h-[58vh] md:h-[62vh] rounded-lg overflow-hidden border border-white/10 bg-[#050711] shadow-elegant">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/80 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent pointer-events-none" />
            <div className="absolute inset-0 pointer-events-none opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:42px_42px]" />

            {/* Effect label overlay */}
            {running && (
              <div className="absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-3">
                <div className="glass rounded-lg px-3 py-2 text-xs max-w-[calc(100%-80px)] sm:max-w-xl">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <span className="text-foreground font-semibold">{current.label}</span>
                  </div>
                  <span className="mt-0.5 hidden text-muted-foreground sm:block">{current.description}</span>
                </div>
                <div className="glass rounded-lg px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-secondary">
                  Live
                </div>
              </div>
            )}

            {running ? (
              <BallStage effect={effect} runKey={runKey} settings={settings} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                Stage cleared - pick an effect below
              </div>
            )}
          </div>
        </section>

        {/* Control sliders */}
        <section className="px-4 md:px-10 pt-2">
          <div className="glass rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">Speed</span>
                <span className="text-foreground font-medium">{speed.toFixed(2)}x</span>
              </div>
              <Slider min={0.3} max={2} step={0.05} value={[speed]} onValueChange={(v) => setSpeed(v[0])} />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">Intensity</span>
                <span className="text-foreground font-medium">{intensity.toFixed(2)}x</span>
              </div>
              <Slider min={0.3} max={2} step={0.05} value={[intensity]} onValueChange={(v) => setIntensity(v[0])} />
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1.5">Particle quality</div>
              <div className="flex gap-1.5">
                {(["low", "med", "high"] as const).map((q) => (
                  <Button
                    key={q}
                    size="sm"
                    variant={particleQuality === q ? "default" : "outline"}
                    onClick={() => setParticleQuality(q)}
                    className="flex-1 capitalize"
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Action buttons */}
        <section className="px-4 md:px-10 pt-3">
          <div className="flex flex-wrap gap-2 justify-center">
            <Button onClick={random} variant="secondary"><Shuffle className="w-4 h-4" /> Random</Button>
            <Button onClick={replay} variant="outline" className="border-white/15 bg-white/5 hover:bg-white/10"><RotateCcw className="w-4 h-4" /> Replay</Button>
            <Button onClick={runAll} className="bg-gradient-gold text-accent-foreground hover:opacity-90 shadow-gold">
              <PlayCircle className="w-4 h-4" /> Auto Show
            </Button>
            <Button onClick={clear} variant="destructive"><Eraser className="w-4 h-4" /> Clear Stage</Button>
          </div>
        </section>

        {/* Effect grid */}
        <section className="px-4 md:px-10 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {EFFECTS.map((e, idx) => (
              <motion.button
                key={e.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.015 }}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => trigger(e.id)}
                className={cn(
                  "group glass min-h-[92px] rounded-lg px-3 py-3 text-left transition-all border border-border/40",
                  "hover:border-primary/50 hover:shadow-glow hover:bg-white/10",
                  effect === e.id && running && "ring-2 ring-primary border-primary/60 shadow-glow",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "inline-flex items-center justify-center w-7 h-7 rounded-md text-[10px] font-bold shrink-0",
                    idx < 5 ? "bg-gradient-gold text-accent-foreground shadow-gold" : "bg-gradient-primary text-primary-foreground",
                  )}>
                    {idx < 5 ? <Sparkles className="h-3.5 w-3.5" /> : idx + 1}
                  </span>
                  <span className="text-sm font-medium leading-tight">{e.label}</span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{e.description}</p>
              </motion.button>
            ))}
          </div>
        </section>
      </main>
    </>
  );
};

export default Balls;
