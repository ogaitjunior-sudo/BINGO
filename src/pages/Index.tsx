import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Vibrate, ZoomIn, MoveHorizontal, CircleDot, Sparkles, Trophy,
  Lightbulb, RotateCw, Atom, PartyPopper, PlayCircle, Eraser, ArrowRight, Download,
} from "lucide-react";
import { AnimatedBackground } from "@/components/bingo/AnimatedBackground";
import { EffectButton } from "@/components/bingo/EffectButton";
import { exportBingoEffectVideo } from "@/components/bingo/exportEffectVideo";
import { ShakeLetters } from "@/components/bingo/effects/ShakeLetters";
import { ZoomGlow } from "@/components/bingo/effects/ZoomGlow";
import { SplitLetters } from "@/components/bingo/effects/SplitLetters";
import { BouncingBalls } from "@/components/bingo/effects/BouncingBalls";
import { Explosion } from "@/components/bingo/effects/Explosion";
import { Jackpot } from "@/components/bingo/effects/Jackpot";
import { Neon } from "@/components/bingo/effects/Neon";
import { Rotate3D } from "@/components/bingo/effects/Rotate3D";
import { ParticleBuild } from "@/components/bingo/effects/ParticleBuild";
import { ConfettiCelebration } from "@/components/bingo/effects/ConfettiCelebration";
import { GlitchBingo } from "@/components/bingo/effects/GlitchBingo";
import { LiquidBingo } from "@/components/bingo/effects/LiquidBingo";
import { SpotlightBingo } from "@/components/bingo/effects/SpotlightBingo";
import { PrismBingo } from "@/components/bingo/effects/PrismBingo";
import { SlotBingo } from "@/components/bingo/effects/SlotBingo";
import { FireworkBingo } from "@/components/bingo/effects/FireworkBingo";
import { RippleBingo } from "@/components/bingo/effects/RippleBingo";
import { LaserBingo } from "@/components/bingo/effects/LaserBingo";
import { MatrixBingo } from "@/components/bingo/effects/MatrixBingo";
import { OrbitBingo } from "@/components/bingo/effects/OrbitBingo";
import { ChromeBingo } from "@/components/bingo/effects/ChromeBingo";

type EffectId =
  | "shake" | "zoom" | "split" | "balls" | "explosion"
  | "jackpot" | "neon" | "rotate3d" | "particle" | "confetti"
  | "glitch" | "liquid" | "spotlight" | "prism"
  | "slot" | "firework" | "ripple" | "laser"
  | "matrix" | "orbit" | "chrome" | null;

const EFFECTS: { id: Exclude<EffectId, null>; label: string; icon: typeof Vibrate; canvas?: boolean }[] = [
  { id: "shake", label: "Kinetic Tiles", icon: Vibrate },
  { id: "zoom", label: "Pulse Reveal", icon: ZoomIn },
  { id: "split", label: "Shard Assemble", icon: MoveHorizontal },
  { id: "balls", label: "Impact Balls", icon: CircleDot, canvas: true },
  { id: "explosion", label: "Burst FX", icon: Sparkles, canvas: true },
  { id: "jackpot", label: "Gold Rush", icon: Trophy },
  { id: "neon", label: "Holo Tiles", icon: Lightbulb },
  { id: "glitch", label: "Glitch Bingo", icon: Sparkles },
  { id: "liquid", label: "Liquid Bingo", icon: Atom },
  { id: "spotlight", label: "Spotlight Bingo", icon: Lightbulb },
  { id: "prism", label: "Prism Bingo", icon: Sparkles },
  { id: "slot", label: "Slot Bingo", icon: Trophy },
  { id: "firework", label: "Firework Bingo", icon: PartyPopper },
  { id: "ripple", label: "Ripple Bingo", icon: CircleDot },
  { id: "laser", label: "Laser Bingo", icon: Sparkles },
  { id: "matrix", label: "Matrix Bingo", icon: Atom },
  { id: "orbit", label: "Orbit Bingo", icon: CircleDot },
  { id: "chrome", label: "Chrome Bingo", icon: Sparkles },
  { id: "rotate3d", label: "3D Flip", icon: RotateCw },
  { id: "particle", label: "Digital FX", icon: Atom, canvas: true },
  { id: "confetti", label: "Finale FX", icon: PartyPopper },
];

const renderEffect = (id: EffectId) => {
  switch (id) {
    case "shake": return <ShakeLetters />;
    case "zoom": return <ZoomGlow />;
    case "split": return <SplitLetters />;
    case "balls": return <BouncingBalls />;
    case "explosion": return <Explosion />;
    case "jackpot": return <Jackpot />;
    case "neon": return <Neon />;
    case "glitch": return <GlitchBingo />;
    case "liquid": return <LiquidBingo />;
    case "spotlight": return <SpotlightBingo />;
    case "prism": return <PrismBingo />;
    case "slot": return <SlotBingo />;
    case "firework": return <FireworkBingo />;
    case "ripple": return <RippleBingo />;
    case "laser": return <LaserBingo />;
    case "matrix": return <MatrixBingo />;
    case "orbit": return <OrbitBingo />;
    case "chrome": return <ChromeBingo />;
    case "rotate3d": return <Rotate3D />;
    case "particle": return <ParticleBuild />;
    case "confetti": return <ConfettiCelebration />;
    default: return null;
  }
};

const Index = () => {
  const [effect, setEffect] = useState<EffectId>("neon");
  const [key, setKey] = useState(0);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const runAllRef = useRef<number | null>(null);

  const trigger = (id: EffectId) => {
    if (runAllRef.current) {
      clearInterval(runAllRef.current);
      runAllRef.current = null;
    }
    setEffect(null);
    requestAnimationFrame(() => {
      setEffect(id);
      setKey((k) => k + 1);
    });
  };

  const runAll = () => {
    if (runAllRef.current) clearInterval(runAllRef.current);
    let i = 0;
    const order = EFFECTS.map((e) => e.id);
    setEffect(order[0]); setKey((k) => k + 1);
    runAllRef.current = window.setInterval(() => {
      i = (i + 1) % order.length;
      setEffect(null);
      requestAnimationFrame(() => {
        setEffect(order[i]); setKey((k) => k + 1);
      });
    }, 4500);
  };

  useEffect(() => () => { if (runAllRef.current) clearInterval(runAllRef.current); }, []);

  const current = EFFECTS.find((e) => e.id === effect);

  const downloadEffect = async (id: Exclude<EffectId, null>, label: string) => {
    if (exportingId) return;
    try {
      setExportingId(id);
      await exportBingoEffectVideo(id, label);
    } catch (error) {
      console.error(error);
      window.alert("Nao foi possivel gerar o video neste navegador.");
    } finally {
      setExportingId(null);
    }
  };

  return (
    <>
      <AnimatedBackground />
      <main className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 md:px-12 pt-8 pb-4 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-display font-bold tracking-tight"
          >
            <span className="bg-gradient-primary bg-clip-text" style={{ WebkitTextFillColor: "transparent" }}>
              BINGO
            </span>{" "}
            <span className="text-foreground">Effects Lab</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-2 text-sm md:text-base text-muted-foreground"
          >
            Trigger polished motion effects or jump into the cinematic ball arena
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-3 flex justify-center"
          >
            <Link
              to="/balls"
              className="inline-flex items-center gap-1.5 text-xs glass rounded-lg px-3 py-1.5 hover:border-primary/60 transition-colors"
            >
              <CircleDot className="w-3.5 h-3.5 text-primary" />
              <span>Open the Ball Effects Arena</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </header>

        {/* Stage */}
        <section className="flex-1 px-6 md:px-12 py-4">
          <div className="relative w-full h-[55vh] md:h-[60vh] rounded-lg glass overflow-hidden shadow-elegant">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-secondary/70 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent pointer-events-none" />

            {/* Active effect label */}
            {current && (
              <div className="absolute top-4 left-4 z-10 glass rounded-lg px-3 py-1.5 text-xs text-muted-foreground">
                {current.label}
              </div>
            )}

            <AnimatePresence mode="wait">
              {effect && (
                <motion.div
                  key={key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {current?.canvas ? (
                    <div className="w-full h-full">{renderEffect(effect)}</div>
                  ) : (
                    renderEffect(effect)
                  )}
                </motion.div>
              )}
              {!effect && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm"
                >
                  Screen cleared - pick an effect below
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Controls */}
        <section className="px-6 md:px-12 pb-10">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
            {EFFECTS.map((e) => (
              <div key={e.id} className="grid grid-cols-[1fr_auto] gap-2">
                <EffectButton
                  label={e.label}
                  icon={e.icon}
                  onClick={() => trigger(e.id)}
                  active={effect === e.id}
                />
                <button
                  type="button"
                  onClick={() => downloadEffect(e.id, e.label)}
                  disabled={Boolean(exportingId)}
                  aria-label={`Download ${e.label} MP4`}
                  className="glass grid min-h-14 w-[74px] place-items-center rounded-lg border border-border/40 px-2 text-xs font-bold uppercase text-foreground transition-all hover:border-accent/60 hover:shadow-gold disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <span className="flex flex-col items-center gap-1">
                    <Download className="h-4 w-4" />
                    <span>{exportingId === e.id ? "..." : "MP4"}</span>
                  </span>
                </button>
              </div>
            ))}
            <EffectButton label="Run All" icon={PlayCircle} onClick={runAll} variant="gold" />
            <EffectButton
              label="Clear"
              icon={Eraser}
              onClick={() => {
                if (runAllRef.current) { clearInterval(runAllRef.current); runAllRef.current = null; }
                setEffect(null);
              }}
              variant="destructive"
            />
          </div>
        </section>
      </main>
    </>
  );
};

export default Index;
