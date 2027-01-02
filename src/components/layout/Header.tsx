"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Volume2,
  VolumeX,
  Key,
  Flame,
  Search,
  BookOpen,
  Atom,
  Mic,
} from "lucide-react";
import { sounds } from "@/lib/sound-effects";
import { ApiKeyModal } from "./ApiKeyModal";
import { StudyTimer } from "./StudyTimer";

export function Header() {
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
    if (!soundEnabled) {
      sounds.playClick();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-3 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl">
        {/* Left: Quick Search / Command Pill */}
        <div className="flex items-center gap-3">
          <Link
            href="/solver"
            onClick={() => sounds.playClick()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-xs text-slate-400 hover:text-slate-200 transition-all group shadow-sm"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Search or solve any equation...</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400 border border-white/10">
              LaTeX
            </kbd>
          </Link>

          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
            <Flame className="w-3.5 h-3.5 animate-pulse" />
            <span>5-Day AI Study Streak</span>
          </div>
        </div>

        {/* Right: Quick Actions */}
        <div className="flex items-center gap-2.5">
          {/* Study Focus Timer (Pomodoro) */}
          <StudyTimer soundEnabled={soundEnabled} />

          {/* Quick Voice Mode Button */}
          <Link
            href="/voice"
            onClick={() => sounds.playVoiceActive()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-medium transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)]"
          >
            <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="hidden sm:inline">Voice Assistant</span>
          </Link>

          {/* Model Status Pill */}
          <button
            onClick={() => {
              sounds.playClick();
              setIsApiKeyModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-medium transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden md:inline">Gemini 2.0 Flash</span>
            <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-purple-500/20 text-purple-200">
              0.1°
            </span>
          </button>

          {/* Audio Feedback Toggle */}
          <button
            onClick={toggleSound}
            title={soundEnabled ? "Mute UI Sounds" : "Enable UI Sounds"}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
    </>
  );
}
