import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "default" | "cyan" | "purple" | "emerald" | "active";
  glow?: boolean;
}

export function GlassCard({
  children,
  className,
  variant = "default",
  glow = false,
  ...props
}: GlassCardProps) {
  const variantStyles = {
    default:
      "bg-slate-900/60 border-white/10 hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]",
    cyan: "bg-cyan-950/20 border-cyan-500/30 hover:border-cyan-400/50 hover:shadow-[0_0_25px_rgba(6,182,212,0.25)]",
    purple:
      "bg-purple-950/20 border-purple-500/30 hover:border-purple-400/50 hover:shadow-[0_0_25px_rgba(168,85,247,0.25)]",
    emerald:
      "bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-400/50 hover:shadow-[0_0_25px_rgba(16,185,129,0.25)]",
    active:
      "bg-gradient-to-br from-cyan-950/40 via-slate-900/80 to-purple-950/40 border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.3)]",
  };

  return (
    <div
      className={twMerge(
        clsx(
          "backdrop-blur-xl border rounded-2xl p-5 transition-all duration-300 relative overflow-hidden",
          variantStyles[variant],
          glow && "animate-glow-slow",
          className
        )
      )}
      {...props}
    >
      {/* Subtle top glare highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      {children}
    </div>
  );
}
