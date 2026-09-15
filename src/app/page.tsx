"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileImage,
  Calculator,
  Box,
  Mic,
  BrainCircuit,
  Sparkles,
  ArrowRight,
  Flame,
  CheckCircle2,
  Atom,
  Clock,
  TrendingUp,
  Cpu,
  Compass,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { LatexRenderer } from "@/components/ui/LatexRenderer";
import { AtomLabCanvas } from "@/components/3d/AtomLabCanvas";
import { sounds } from "@/lib/sound-effects";

export default function DashboardPage() {
  const [quickQuery, setQuickQuery] = useState("");

  const FEATURE_CARDS = [
    {
      title: "Photo Notes Maker",
      tag: "Multimodal Vision",
      desc: "Upload textbook scans or handwritten notes to instantly generate structured summaries, formulas & mind maps.",
      href: "/notes",
      icon: FileImage,
      color: "cyan",
      action: "Upload Scans",
    },
    {
      title: "Answer Finder",
      tag: "KaTeX LaTeX Solver",
      desc: "Step-by-step mathematical & scientific derivations with physical intuition and unit dimensional analysis.",
      href: "/solver",
      icon: Calculator,
      color: "purple",
      action: "Solve Problem",
    },
    {
      title: "3D Experiment Labs",
      tag: "Interactive Three.js",
      desc: "Manipulate Bohr-Rutherford atomic shells, VSEPR 3D molecules, and gravitational orbital physics.",
      href: "/lab",
      icon: Box,
      color: "emerald",
      action: "Launch 3D Lab",
    },
    {
      title: "Voice Assistant",
      tag: "Web Speech AI",
      desc: "Hands-free STEM voice tutoring with real-time speech recognition and synthesized explanations.",
      href: "/voice",
      icon: Mic,
      color: "cyan",
      action: "Start Speaking",
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Hero Glass Banner */}
      <GlassCard
        variant="active"
        className="p-8 md:p-10 border-cyan-500/40 relative overflow-hidden"
      >
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            <span>NIMO QUANTUM INTELLIGENCE v2.0 • GEMINI FLASH POWERED</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
            Supercharge Your STEM Mastery with{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent text-glow-cyan">
              Autonomous AI
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            From textbook photo OCR to step-by-step LaTeX formula derivations and 3D quantum simulations, NIMO is your all-in-one AI study companion.
          </p>

          {/* Fast Solver Input Bar */}
          <div className="pt-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sounds.playSuccess();
                if (quickQuery) {
                  window.location.href = `/solver?q=${encodeURIComponent(quickQuery)}`;
                }
              }}
              className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-950/80 border border-cyan-500/40 focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-500/20 shadow-2xl transition-all"
            >
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Ask any math or physics question (e.g. Solve Schrödinger equation for 1D potential well)..."
                className="flex-1 bg-transparent px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold shadow-neon-cyan transition-all flex items-center gap-2 shrink-0"
              >
                <span>Solve Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Decorative Background Cyber Grid */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 pointer-events-none hidden lg:block bg-[radial-gradient(#00f0ff_1px,transparent_1px)] [background-size:16px_16px]" />
      </GlassCard>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">5 Days</div>
            <div className="text-xs text-slate-400">Study Streak</div>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">48 Problems</div>
            <div className="text-xs text-slate-400">Solved with LaTeX</div>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <FileImage className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">14 Photos</div>
            <div className="text-xs text-slate-400">Notes Transcribed</div>
          </div>
        </GlassCard>

        <GlassCard className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">92%</div>
            <div className="text-xs text-slate-400">Quiz Accuracy</div>
          </div>
        </GlassCard>
      </div>

      {/* 4 Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              onClick={() => sounds.playClick()}
              className="group block"
            >
              <GlassCard
                variant={card.color as any}
                className="h-full flex flex-col justify-between p-6 group-hover:scale-[1.01] transition-transform duration-300"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-white/10 text-cyan-400 group-hover:text-cyan-300 transition-colors shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                      {card.tag}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-cyan-400 group-hover:text-cyan-300 transition-colors">
                  <span>{card.action}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>

      {/* Live Interactive 3D Lab Spotlight */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Atom className="w-5 h-5 text-cyan-400 animate-spin-slow" />
            <h2 className="text-lg font-bold text-white">Live 3D Atomic Structure Sandbox</h2>
          </div>
          <Link
            href="/lab"
            onClick={() => sounds.playClick()}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            Open Full 3D Labs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <AtomLabCanvas />
      </div>

      {/* Recent Solved LaTeX Formula Deck */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-400" />
          <span>Recently Explored Mathematical & Physical Models</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard className="p-4 space-y-2">
            <div className="text-xs font-mono text-cyan-400">Quantum Mechanics</div>
            <div className="font-bold text-sm text-white">Time-Dependent Schrödinger</div>
            <div className="py-2">
              <LatexRenderer latex="i\hbar \frac{\partial}{\partial t}\Psi(\mathbf{r}, t) = \hat{H}\Psi(\mathbf{r}, t)" displayMode={false} />
            </div>
            <p className="text-[11px] text-slate-400">Wavefunction probability density evolution in Hilbert space.</p>
          </GlassCard>

          <GlassCard className="p-4 space-y-2">
            <div className="text-xs font-mono text-purple-400">Electrodynamics</div>
            <div className="font-bold text-sm text-white">Maxwell-Faraday Induction</div>
            <div className="py-2">
              <LatexRenderer latex="\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}" displayMode={false} />
            </div>
            <p className="text-[11px] text-slate-400">Time-varying magnetic flux generates circulating electric fields.</p>
          </GlassCard>

          <GlassCard className="p-4 space-y-2">
            <div className="text-xs font-mono text-emerald-400">Thermodynamics</div>
            <div className="font-bold text-sm text-white">Carnot Maximum Efficiency</div>
            <div className="py-2">
              <LatexRenderer latex="\eta = 1 - \frac{T_C}{T_H} \leq \frac{W_{\text{out}}}{Q_{\text{in}}}" displayMode={false} />
            </div>
            <p className="text-[11px] text-slate-400">Upper bound efficiency limit for any cyclical thermodynamic engine.</p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
