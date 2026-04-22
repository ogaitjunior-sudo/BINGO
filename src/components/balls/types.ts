export type LetterId = "B" | "I" | "N" | "G" | "O";
export const LETTERS: LetterId[] = ["B", "I", "N", "G", "O"];

export const LETTER_HUE: Record<LetterId, number> = {
  B: 280, // purple (matches --primary)
  I: 200, // cyan (matches --secondary)
  N: 320, // pink/magenta
  G: 45,  // gold (matches --accent)
  O: 160, // teal/green
};

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  baseR: number;
  hue: number;
  letter?: LetterId;
  alpha: number;
  squash: number; // 1 = round, <1 squashed
  trailHue?: number;
  glow: number;
  /** target position when "forming" the word */
  tx?: number;
  ty?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
  life: number;
  maxLife: number;
}

export interface EngineSettings {
  speed: number;       // 0.5 .. 2
  intensity: number;   // 0.5 .. 2 (particle/explosion strength)
  particleQuality: "low" | "med" | "high";
  soundOn: boolean;
}

export type EffectId =
  | "classic" | "collision" | "explode" | "swarm" | "magnetic"
  | "jackpot" | "neon" | "elastic" | "chain" | "orbit"
  | "portal" | "firework" | "gravity" | "chaos" | "merge"
  | "shockwave" | "freeze" | "pulse" | "spiral" | "singularity"
  | "prism" | "laser" | "meteor" | "hologram" | "finale";

export interface EffectMeta {
  id: EffectId;
  label: string;
  description: string;
}
