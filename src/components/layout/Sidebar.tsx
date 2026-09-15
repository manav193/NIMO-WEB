"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileImage,
  Calculator,
  Box,
  Mic,
  BrainCircuit,
  Atom,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Settings,
} from "lucide-react";
import { sounds } from "@/lib/sound-effects";
import { ApiKeyModal } from "./ApiKeyModal";

const NAV_ITEMS = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    badge: "",
    description: "Hub & Overview",
  },
  {
    name: "Photo Notes Maker",
    href: "/notes",
    icon: FileImage,
    badge: "Vision",
    description: "Multimodal OCR & Mind Maps",
  },
  {
    name: "Answer Finder (LaTeX)",
    href: "/solver",
    icon: Calculator,
    badge: "KaTeX",
    description: "Step-by-Step STEM Solver",
  },
  {
    name: "3D Experiment Labs",
    href: "/lab",
    icon: Box,
    badge: "3D",
    description: "Atoms, Molecules & Physics",
  },
  {
    name: "Voice Assistant",
    href: "/voice",
    icon: Mic,
    badge: "Live",
    description: "Hands-Free Voice AI",
  },
  {
    name: "Quiz & Flashcards",
    href: "/quiz",
    icon: BrainCircuit,
    badge: "AI",
    description: "Spaced Repetition",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  return (
    <>
      <aside
        className={`relative flex flex-col shrink-0 h-screen border-r border-white/10 bg-slate-950/70 backdrop-blur-2xl transition-all duration-300 z-30 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <Link
            href="/"
            onClick={() => sounds.playClick()}
            className="flex items-center gap-3 group overflow-hidden"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 p-0.5 shadow-neon-cyan group-hover:scale-105 transition-transform shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Atom className="w-5 h-5 text-cyan-400 animate-spin-slow" />
              </div>
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-cyan-400 via-teal-200 to-purple-400 bg-clip-text text-transparent">
                  NIMO<span className="text-cyan-400 text-xs font-mono ml-1">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                  Quantum STEM Hub
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={() => {
              sounds.playClick();
              setCollapsed(!collapsed);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors hidden md:flex items-center justify-center"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => sounds.playClick()}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500/20 via-cyan-500/10 to-transparent text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                }`}
              >
                {/* Active left indicator glow */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full shadow-[0_0_10px_#00f0ff]" />
                )}

                <div
                  className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                    isActive
                      ? "bg-cyan-500/20 text-cyan-300"
                      : "bg-slate-900/60 text-slate-400 group-hover:text-cyan-400 group-hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {!collapsed && (
                  <div className="flex items-center justify-between flex-1 overflow-hidden">
                    <span className="truncate">{item.name}</span>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? "bg-cyan-400/20 text-cyan-300 border border-cyan-400/30"
                            : "bg-slate-800 text-slate-400 border border-white/5"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer / API Settings */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {!collapsed ? (
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-950/40 to-slate-900/80 border border-purple-500/20">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  Gemini 2.0 Flash
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                  FREE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                High precision scientific reasoning with low temperature.
              </p>
              <button
                onClick={() => {
                  sounds.playClick();
                  setIsApiKeyModalOpen(true);
                }}
                className="w-full mt-2 py-1.5 px-2.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-200 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
                API & Model Settings
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                sounds.playClick();
                setIsApiKeyModalOpen(true);
              }}
              title="API & Model Settings"
              className="w-full p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 flex items-center justify-center transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
    </>
  );
}
