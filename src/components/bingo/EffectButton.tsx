import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EffectButtonProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  variant?: "default" | "gold" | "destructive";
}

export const EffectButton = ({ label, icon: Icon, onClick, active, disabled, variant = "default" }: EffectButtonProps) => {
  const variants = {
    default: "from-primary/80 to-secondary/80 hover:shadow-glow",
    gold: "from-accent/90 to-accent/60 hover:shadow-gold text-accent-foreground",
    destructive: "from-destructive/80 to-destructive/50 hover:shadow-elegant",
  };

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative group glass min-h-14 w-full rounded-lg px-4 py-3 text-sm font-semibold",
        "flex items-center gap-3 justify-start overflow-hidden text-left",
        "transition-all duration-300",
        "border border-border/40 hover:border-primary/50",
        active && "ring-2 ring-primary shadow-glow border-primary/60",
        disabled && "cursor-not-allowed opacity-55 hover:border-border/40"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br",
          variants[variant],
          active && "opacity-100"
        )}
      />
      <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white/10">
        <Icon className="h-4 w-4" />
      </span>
      <span className="relative z-10 min-w-0 leading-snug">{label}</span>
    </motion.button>
  );
};
