"use client";

import React, { useState, useEffect, useRef, useId, useCallback } from "react";
import { Timer, Play, Pause, RotateCcw, SkipForward, CheckCircle2, Flame } from "lucide-react";
import { sounds } from "@/lib/sound-effects";

type TimerMode = "focus" | "short" | "long";

interface ModeConfig {
  label: string;
  shortLabel: string;
  subtitle: string;
  durationSeconds: number;
  ringColor: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

const MODE_CONFIGS: Record<TimerMode, ModeConfig> = {
  focus: {
    label: "Focus",
    shortLabel: "25m",
    subtitle: "Deep STEM Work",
    durationSeconds: 25 * 60,
    ringColor: "#22d3ee",
    accentText: "text-cyan-300",
    accentBg: "bg-cyan-500/15",
    accentBorder: "border-cyan-500/40",
  },
  short: {
    label: "Short Break",
    shortLabel: "5m",
    subtitle: "Quick Recharge",
    durationSeconds: 5 * 60,
    ringColor: "#c084fc",
    accentText: "text-purple-300",
    accentBg: "bg-purple-500/15",
    accentBorder: "border-purple-500/40",
  },
  long: {
    label: "Long Break",
    shortLabel: "15m",
    subtitle: "Full Reset",
    durationSeconds: 15 * 60,
    ringColor: "#34d399",
    accentText: "text-emerald-300",
    accentBg: "bg-emerald-500/15",
    accentBorder: "border-emerald-500/40",
  },
};

const STORAGE_KEY = "nimo_focus_sessions_v1";

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface StudyTimerProps {
  soundEnabled?: boolean;
}

export function StudyTimer({ soundEnabled = true }: StudyTimerProps) {
  const popoverId = useId();
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState<number>(MODE_CONFIGS.focus.durationSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionsToday, setSessionsToday] = useState<number>(0);
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);

  const endTimeRef = useRef<number | null>(null);
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Load today's completed focus sessions from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { date?: string; count?: number };
      if (parsed.date === getTodayKey() && typeof parsed.count === "number" && parsed.count >= 0) {
        setSessionsToday(parsed.count);
      }
    } catch {
      // Ignore malformed storage entries
    }
  }, []);

  const persistSessions = useCallback((nextCount: number) => {
    setSessionsToday(nextCount);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ date: getTodayKey(), count: nextCount })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handlePhaseComplete = useCallback(
    (completedMode: TimerMode) => {
      setIsRunning(false);
      endTimeRef.current = null;

      if (soundEnabledRef.current) {
        sounds.playSuccess();
      }

      if (completedMode === "focus") {
        const nextSessions = sessionsToday + 1;
        persistSessions(nextSessions);
        const nextMode: TimerMode = nextSessions % 4 === 0 ? "long" : "short";
        setCompletedBanner("Focus session complete! Time for a break.");
        setMode(nextMode);
        setSecondsLeft(MODE_CONFIGS[nextMode].durationSeconds);
      } else {
        setCompletedBanner("Break finished! Ready for the next focus block.");
        setMode("focus");
        setSecondsLeft(MODE_CONFIGS.focus.durationSeconds);
      }
    },
    [persistSessions, sessionsToday]
  );

  // Drift-free countdown loop using wall-clock target time
  useEffect(() => {
    if (!isRunning) return;

    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + secondsLeftRef.current * 1000;
    }

    const tick = () => {
      if (endTimeRef.current === null) return;
      const remaining = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        setSecondsLeft(0);
        handlePhaseComplete(mode);
      } else {
        setSecondsLeft(remaining);
      }
    };

    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [isRunning, mode, handlePhaseComplete]);

  const playUiClick = () => {
    if (soundEnabled) {
      sounds.playClick();
    }
  };

  const handleToggleRun = () => {
    playUiClick();
    setCompletedBanner(null);
    if (isRunning) {
      endTimeRef.current = null;
      setIsRunning(false);
    } else {
      const startSeconds = secondsLeft > 0 ? secondsLeft : MODE_CONFIGS[mode].durationSeconds;
      setSecondsLeft(startSeconds);
      endTimeRef.current = Date.now() + startSeconds * 1000;
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    playUiClick();
    setIsRunning(false);
    endTimeRef.current = null;
    setCompletedBanner(null);
    setSecondsLeft(MODE_CONFIGS[mode].durationSeconds);
  };

  const handleSelectMode = (nextMode: TimerMode) => {
    playUiClick();
    setIsRunning(false);
    endTimeRef.current = null;
    setCompletedBanner(null);
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIGS[nextMode].durationSeconds);
  };

  const handleSkip = () => {
    playUiClick();
    setIsRunning(false);
    endTimeRef.current = null;
    setCompletedBanner(null);
    const nextMode: TimerMode =
      mode === "focus" ? ((sessionsToday + 1) % 4 === 0 ? "long" : "short") : "focus";
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIGS[nextMode].durationSeconds);
  };

  const config = MODE_CONFIGS[mode];
  const totalSeconds = config.durationSeconds;
  const progress = Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative">
      {/* Header Trigger Pill */}
      <button
        type="button"
        onClick={playUiClick}
        aria-label={`Study focus timer: ${formatTime(secondsLeft)} (${config.label}${isRunning ? ", running" : ""})`}
        title="Study Focus Timer (Pomodoro)"
        {...({ popoverTarget: popoverId } as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium transition-all ${
          isRunning
            ? `${config.accentBg} ${config.accentBorder} ${config.accentText} shadow-[0_0_15px_rgba(6,182,212,0.2)]`
            : "bg-slate-900/80 hover:bg-slate-800 border-white/10 text-slate-300 hover:text-white"
        }`}
      >
        <Timer
          className={`w-3.5 h-3.5 ${isRunning ? `${config.accentText} animate-pulse` : "text-emerald-400"}`}
        />
        <span className="tabular-nums">{formatTime(secondsLeft)}</span>
      </button>

      {/* Native Top-Layer Popover Panel with Progressive CSS Anchor Positioning */}
      <div
        id={popoverId}
        {...({ popover: "auto" } as React.HTMLAttributes<HTMLDivElement>)}
        className="study-timer-popover w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-slate-950/95 backdrop-blur-2xl p-4 text-slate-100 shadow-2xl"
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Timer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white tracking-wide">Study Focus Timer</h3>
              <p className="text-[10px] font-mono text-slate-400">{config.subtitle}</p>
            </div>
          </div>

          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/25 text-orange-300 text-[10px] font-mono"
            title="Completed focus sessions today"
          >
            <Flame className="w-3 h-3 text-orange-400" />
            <span>{sessionsToday} today</span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 mt-3 p-1 rounded-xl bg-slate-900/90 border border-white/10">
          {(["focus", "short", "long"] as const).map((key) => {
            const item = MODE_CONFIGS[key];
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectMode(key)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all ${
                  active
                    ? `${item.accentBg} ${item.accentText} border ${item.accentBorder}`
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                {item.label.split(" ")[0]} {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Circular Countdown Readout */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative flex items-center justify-center w-36 h-36">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="7"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={config.ringColor}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black font-mono tabular-nums tracking-tight text-white">
                {formatTime(secondsLeft)}
              </span>
              <span className={`text-[10px] font-mono uppercase tracking-widest mt-1 ${config.accentText}`}>
                {isRunning ? "In Progress" : "Paused"}
              </span>
            </div>
          </div>
        </div>

        {/* Completion Notice */}
        {completedBanner && (
          <div
            role="status"
            className="mb-3 px-3 py-2 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-center gap-2"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            <span>{completedBanner}</span>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleRun}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold shadow-neon-cyan transition-all flex items-center justify-center gap-1.5"
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>{secondsLeft < totalSeconds ? "Resume" : "Start Focus"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset timer"
            aria-label="Reset timer"
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSkip}
            title="Skip to next phase"
            aria-label="Skip to next phase"
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
