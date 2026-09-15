"use client";

import React, { useEffect, useState } from "react";

interface VoiceVisualizerProps {
  isListening: boolean;
  isSpeaking: boolean;
  level?: number;
}

export function VoiceVisualizer({
  isListening,
  isSpeaking,
  level = 0.5,
}: VoiceVisualizerProps) {
  const [bars, setBars] = useState<number[]>([40, 60, 80, 50, 90, 70, 45, 85, 65, 55, 75, 40]);

  useEffect(() => {
    if (!isListening && !isSpeaking) return;

    const interval = setInterval(() => {
      setBars((prev) =>
        prev.map(() => {
          const base = isListening ? 40 : 25;
          const variance = isListening ? 60 : 45;
          return Math.floor(base + Math.random() * variance * (level || 1));
        })
      );
    }, 90);

    return () => clearInterval(interval);
  }, [isListening, isSpeaking, level]);

  const activeColor = isListening
    ? "from-cyan-400 to-neon-cyan shadow-neon-cyan"
    : isSpeaking
    ? "from-purple-400 to-neon-purple shadow-neon-purple"
    : "from-slate-600 to-slate-700";

  return (
    <div className="flex flex-col items-center justify-center p-6 relative">
      {/* Background Pulse Rings */}
      <div className="relative flex items-center justify-center w-36 h-36">
        <div
          className={`absolute inset-0 rounded-full transition-all duration-700 ${
            isListening
              ? "bg-cyan-500/20 animate-ping"
              : isSpeaking
              ? "bg-purple-500/20 animate-pulse"
              : "bg-slate-800/30"
          }`}
        />
        <div
          className={`absolute -inset-4 rounded-full border border-dashed transition-all duration-1000 ${
            isListening
              ? "border-cyan-400/40 animate-spin-slow"
              : isSpeaking
              ? "border-purple-400/40 animate-spin-slow"
              : "border-white/5"
          }`}
        />

        {/* Center Orb */}
        <div
          className={`w-24 h-24 rounded-full flex items-center justify-center backdrop-blur-2xl border transition-all duration-500 ${
            isListening
              ? "bg-cyan-950/70 border-cyan-400/60 shadow-[0_0_35px_rgba(6,182,212,0.6)]"
              : isSpeaking
              ? "bg-purple-950/70 border-purple-400/60 shadow-[0_0_35px_rgba(168,85,247,0.6)]"
              : "bg-slate-900/80 border-white/10"
          }`}
        >
          {/* Animated Frequency Bars in Center */}
          <div className="flex items-center gap-1.5 h-12">
            {bars.slice(0, 7).map((height, idx) => (
              <span
                key={idx}
                style={{
                  height: isListening || isSpeaking ? `${height}%` : "15%",
                }}
                className={`w-1 rounded-full bg-gradient-to-t transition-all duration-100 ${
                  isListening
                    ? "from-cyan-500 to-emerald-400"
                    : isSpeaking
                    ? "from-purple-500 to-pink-400"
                    : "from-slate-600 to-slate-500"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* State Label */}
      <div className="mt-4 text-center">
        <span
          className={`text-xs font-mono tracking-wider uppercase px-3 py-1 rounded-full border ${
            isListening
              ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/30"
              : isSpeaking
              ? "bg-purple-500/10 text-purple-300 border-purple-500/30"
              : "bg-slate-800 text-slate-400 border-white/5"
          }`}
        >
          {isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Voice Ready"}
        </span>
      </div>
    </div>
  );
}
