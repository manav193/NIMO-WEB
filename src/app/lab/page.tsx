"use client";

import React, { useState } from "react";
import { Atom, Box, Orbit, Sparkles, Layers, Info, Zap } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { AtomLabCanvas } from "@/components/3d/AtomLabCanvas";
import { MoleculeLabCanvas } from "@/components/3d/MoleculeLabCanvas";
import { PhysicsLabCanvas } from "@/components/3d/PhysicsLabCanvas";
import { LatexRenderer } from "@/components/ui/LatexRenderer";
import { sounds } from "@/lib/sound-effects";

export default function LabPage() {
  const [activeLab, setActiveLab] = useState<"atom" | "molecule" | "physics">("atom");

  const LABS = [
    {
      id: "atom",
      title: "Bohr & Quantum Orbital Atom Lab",
      subtitle: "Interactive Electron Shells & Nucleus Simulation",
      icon: Atom,
      color: "cyan",
      formula: "E_n = -\\frac{13.6 \\text{ eV}}{n^2}, \\quad L = n\\hbar",
    },
    {
      id: "molecule",
      title: "3D VSEPR Molecular Geometry Lab",
      subtitle: "Ball-and-Stick Bonds & Electron Clouds",
      icon: Box,
      color: "purple",
      formula: "\\text{AX}_m\\text{E}_n \\implies \\theta = 104.5^\\circ \\; (\\text{Bent } \\text{H}_2\\text{O})",
    },
    {
      id: "physics",
      title: "Gravitational Orbit & Wave Physics Lab",
      subtitle: "Keplerian N-Body Orbits & Harmonic Waves",
      icon: Orbit,
      color: "emerald",
      formula: "T^2 = \\frac{4\\pi^2}{G M} a^3, \\quad \\nabla^2 \\psi = \\frac{1}{v^2} \\frac{\\partial^2 \\psi}{\\partial t^2}",
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>INTERACTIVE THREE.JS VIRTUAL EXPERIMENT STUDIO</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white">
            3D STEM Experiment Labs
          </h1>
          <p className="text-xs md:text-sm text-slate-400">
            Manipulate 3D physical parameters, observe real-time quantum states, and inspect molecular geometries.
          </p>
        </div>
      </div>

      {/* Lab Mode Selector Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {LABS.map((lab) => {
          const Icon = lab.icon;
          const isActive = activeLab === lab.id;
          return (
            <button
              key={lab.id}
              onClick={() => {
                sounds.playClick();
                setActiveLab(lab.id as any);
              }}
              className="text-left group"
            >
              <GlassCard
                variant={isActive ? "active" : "default"}
                className={`p-4 h-full transition-all border ${
                  isActive
                    ? "border-cyan-400 shadow-neon-cyan"
                    : "border-white/10 hover:border-cyan-500/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`p-2 rounded-xl transition-colors ${
                      isActive
                        ? "bg-cyan-500/20 text-cyan-300"
                        : "bg-slate-900 text-slate-400 group-hover:text-cyan-400"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {isActive && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                      Active Lab
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
                  {lab.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">{lab.subtitle}</p>
                <div className="mt-2 text-center pt-2 border-t border-white/5">
                  <LatexRenderer latex={lab.formula} displayMode={false} />
                </div>
              </GlassCard>
            </button>
          );
        })}
      </div>

      {/* Active Lab Canvas Studio */}
      <div className="space-y-4">
        {activeLab === "atom" && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <AtomLabCanvas />

            {/* Scientific Explanation Card */}
            <GlassCard className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Bohr Orbital Quantization
                </div>
                <p className="text-xs text-slate-300">
                  Electrons exist only in stationary circular orbits where angular momentum is quantized: <LatexRenderer latex="L = mvr = n\hbar" />.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Pauli Exclusion &amp; Aufbau
                </div>
                <p className="text-xs text-slate-300">
                  Each subshell fills from lowest energy state <LatexRenderer latex="1s \to 2s \to 2p \to 3s" /> with maximum capacity <LatexRenderer latex="2n^2" /> per principal shell.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  Quantum Photon Transitions
                </div>
                <p className="text-xs text-slate-300">
                  Transitions between energy levels release or absorb photons of exact frequency: <LatexRenderer latex="\Delta E = h\nu = \frac{hc}{\lambda}" />.
                </p>
              </div>
            </GlassCard>
          </div>
        )}

        {activeLab === "molecule" && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <MoleculeLabCanvas />

            <GlassCard className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-purple-300">VSEPR Theory</div>
                <p className="text-xs text-slate-300">
                  Electron pairs around a central atom repel each other, adopting geometry that minimizes repulsive forces.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-cyan-300">Lone Pair Repulsion</div>
                <p className="text-xs text-slate-300">
                  Lone pair - lone pair repulsions compress bond angles (e.g. Water drops from <LatexRenderer latex="109.5^\circ" /> to <LatexRenderer latex="104.5^\circ" />).
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-300">Dipole Polarity</div>
                <p className="text-xs text-slate-300">
                  Electronegativity differences create bond dipoles that sum vectorially to determine net molecular polarity.
                </p>
              </div>
            </GlassCard>
          </div>
        )}

        {activeLab === "physics" && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <PhysicsLabCanvas />

            <GlassCard className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-300">Kepler&apos;s Laws of Planetary Motion</div>
                <p className="text-xs text-slate-300">
                  1. Elliptical orbits with sun at focus. 2. Equal areas in equal times. 3. Harmonic law <LatexRenderer latex="T^2 \propto a^3" />.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-cyan-300">Wave Equation Propagation</div>
                <p className="text-xs text-slate-300">
                  2D oscillating surface displaying circular wave fronts, exponential attenuation, and phase velocity <LatexRenderer latex="v = \omega/k" />.
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold text-purple-300">Conservation of Angular Momentum</div>
                <p className="text-xs text-slate-300">
                  In central force fields, <LatexRenderer latex="\vec{L} = \vec{r} \times m\vec{v}" /> remains constant, keeping orbits planar.
                </p>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
}
