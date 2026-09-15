"use client";

import React, { useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  RotateCw,
  CheckCircle,
  XCircle,
  Trophy,
  Flame,
  Layers,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Award,
} from "lucide-react";
import confetti from "canvas-confetti";
import { GlassCard } from "@/components/ui/GlassCard";
import { LatexRenderer } from "@/components/ui/LatexRenderer";
import { sounds } from "@/lib/sound-effects";

interface FlashcardItem {
  id: number;
  subject: string;
  question: string;
  answer: string;
  latex?: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

const DEFAULT_FLASHCARDS: FlashcardItem[] = [
  {
    id: 1,
    subject: "Quantum Physics",
    question: "What is the de Broglie wavelength relationship?",
    answer: "Every moving particle or quantum entity has an associated wave nature with wavelength inversely proportional to its momentum.",
    latex: "\\lambda = \\frac{h}{p} = \\frac{h}{mv}",
    difficulty: "Medium",
  },
  {
    id: 2,
    subject: "Thermodynamics",
    question: "State the Clausius statement of the Second Law of Thermodynamics.",
    answer: "It is impossible to construct a device operating in a cycle whose sole effect is the transfer of heat from a cooler body to a warmer body.",
    latex: "\\oint \\frac{\\delta Q}{T} \\leq 0",
    difficulty: "Hard",
  },
  {
    id: 3,
    subject: "Electromagnetism",
    question: "What does Ampère's Maxwell-corrected circuital law describe?",
    answer: "Magnetic fields are produced by electric currents and by time-varying electric displacement fields.",
    latex: "\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\mu_0 \\epsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}",
    difficulty: "Hard",
  },
  {
    id: 4,
    subject: "Mathematics",
    question: "What is Euler's Formula relating complex exponentials and trigonometric functions?",
    answer: "Establishes the fundamental relationship between trigonometric functions and complex exponential functions.",
    latex: "e^{i\\theta} = \\cos\\theta + i\\sin\\theta \\implies e^{i\\pi} + 1 = 0",
    difficulty: "Easy",
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "What is the physical meaning of the wavefunction squared |Ψ(r, t)|² in quantum mechanics?",
    options: [
      "The exact trajectory of the electron",
      "The probability density of finding the particle at position r and time t",
      "The kinetic energy density of the quantum system",
      "The electric charge stored in the nucleus",
    ],
    answer: 1,
    explanation: "Born's statistical interpretation states that |Ψ|² represents the probability density function in configuration space.",
  },
  {
    question: "For a reaction at constant temperature and pressure, spontaneity is guaranteed when:",
    options: [
      "ΔH > 0 and ΔS < 0",
      "ΔG = ΔH - TΔS < 0",
      "ΔS_system = 0",
      "ΔU = Q + W",
    ],
    answer: 1,
    explanation: "The Gibbs Free Energy change ΔG must be negative (ΔG < 0) for an exergonic spontaneous process.",
  },
  {
    question: "Which invariant quantity remains constant under Lorentz transformations in Special Relativity?",
    options: [
      "Simultaneity of distant events",
      "Spacetime Interval: s² = c²Δt² - Δx² - Δy² - Δz²",
      "Spatial length of a moving rod",
      "Coordinate clock tick rate",
    ],
    answer: 1,
    explanation: "The spacetime interval is a relativistic invariant preserved across all inertial reference frames.",
  },
];

export default function QuizPage() {
  const [mode, setMode] = useState<"flashcards" | "quiz">("flashcards");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<number[]>([]);

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const currentCard = DEFAULT_FLASHCARDS[currentCardIndex];

  const handleFlip = () => {
    sounds.playClick();
    setIsFlipped(!isFlipped);
  };

  const nextCard = () => {
    sounds.playClick();
    setIsFlipped(false);
    setCurrentCardIndex((prev) => (prev + 1) % DEFAULT_FLASHCARDS.length);
  };

  const prevCard = () => {
    sounds.playClick();
    setIsFlipped(false);
    setCurrentCardIndex((prev) => (prev - 1 + DEFAULT_FLASHCARDS.length) % DEFAULT_FLASHCARDS.length);
  };

  const markMastered = (id: number) => {
    sounds.playSuccess();
    if (!masteredCards.includes(id)) {
      setMasteredCards([...masteredCards, id]);
    }
    nextCard();
  };

  const handleSelectQuizOption = (optionIndex: number) => {
    sounds.playClick();
    setSelectedAnswers({ ...selectedAnswers, [currentQuizIndex]: optionIndex });
  };

  const handleNextQuiz = () => {
    sounds.playClick();
    if (currentQuizIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
    } else {
      // Finish
      setQuizFinished(true);
      sounds.playSuccess();
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const calculateScore = () => {
    let score = 0;
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) score++;
    });
    return score;
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono mb-2">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>AI SPACED REPETITION & QUIZ ARENA</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white">
            Knowledge Arena & Smart Flashcards
          </h1>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => {
              sounds.playClick();
              setMode("flashcards");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === "flashcards"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400 shadow-neon-cyan"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Flashcards ({masteredCards.length}/{DEFAULT_FLASHCARDS.length} Mastered)
          </button>
          <button
            onClick={() => {
              sounds.playClick();
              setMode("quiz");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === "quiz"
                ? "bg-purple-500/20 text-purple-300 border border-purple-400 shadow-neon-purple"
                : "text-slate-400 hover:text-white"
            }`}
          >
            AI STEM Quiz
          </button>
        </div>
      </div>

      {/* FLASHCARDS VIEW */}
      {mode === "flashcards" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Card Container with Flip */}
          <div className="max-w-2xl mx-auto">
            <div
              onClick={handleFlip}
              className="min-h-[340px] cursor-pointer rounded-3xl p-8 bg-slate-900/80 border border-cyan-500/30 hover:border-cyan-400/60 backdrop-blur-2xl shadow-glass flex flex-col justify-between transition-all duration-300 relative group overflow-hidden"
            >
              {/* Top Card Info */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded-full border border-cyan-500/30">
                  {currentCard.subject}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Card {currentCardIndex + 1} of {DEFAULT_FLASHCARDS.length}
                </span>
              </div>

              {/* Center Content */}
              <div className="py-6 text-center space-y-4">
                <div className="text-xs uppercase tracking-widest font-mono text-slate-500">
                  {isFlipped ? "Answer & Formula" : "Question Prompt (Tap to flip)"}
                </div>

                <h3 className="text-lg md:text-xl font-bold text-white leading-relaxed">
                  {isFlipped ? currentCard.answer : currentCard.question}
                </h3>

                {isFlipped && currentCard.latex && (
                  <div className="py-3">
                    <LatexRenderer latex={currentCard.latex} displayMode={true} />
                  </div>
                )}
              </div>

              {/* Bottom Card Footer */}
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                  Click anywhere to flip
                </span>
                <span
                  className={`font-mono px-2 py-0.5 rounded ${
                    currentCard.difficulty === "Hard"
                      ? "text-rose-400 bg-rose-950/40"
                      : currentCard.difficulty === "Medium"
                      ? "text-amber-400 bg-amber-950/40"
                      : "text-emerald-400 bg-emerald-950/40"
                  }`}
                >
                  {currentCard.difficulty}
                </span>
              </div>
            </div>

            {/* Navigation & Mastery Controls */}
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={prevCard}
                className="p-3 rounded-2xl bg-slate-900 border border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => nextCard()}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Review Again
                </button>
                <button
                  onClick={() => markMastered(currentCard.id)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-neon-emerald transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Mastered</span>
                </button>
              </div>

              <button
                onClick={nextCard}
                className="p-3 rounded-2xl bg-slate-900 border border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUIZ ARENA VIEW */}
      {mode === "quiz" && (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
          {!quizFinished ? (
            <GlassCard variant="purple" className="p-6 md:p-8 space-y-6">
              {/* Progress */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs font-mono text-purple-300">
                  Question {currentQuizIndex + 1} of {QUIZ_QUESTIONS.length}
                </span>
                <div className="w-32 h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    style={{
                      width: `${((currentQuizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                    }}
                    className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-300"
                  />
                </div>
              </div>

              {/* Question */}
              <h2 className="text-lg font-bold text-white leading-relaxed">
                {QUIZ_QUESTIONS[currentQuizIndex].question}
              </h2>

              {/* Options */}
              <div className="space-y-3">
                {QUIZ_QUESTIONS[currentQuizIndex].options.map((opt, idx) => {
                  const isSelected = selectedAnswers[currentQuizIndex] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectQuizOption(idx)}
                      className={`w-full p-4 rounded-2xl border text-xs sm:text-sm text-left transition-all flex items-center justify-between ${
                        isSelected
                          ? "bg-purple-500/20 text-purple-200 border-purple-400 shadow-neon-purple"
                          : "bg-slate-950/60 text-slate-300 border-white/10 hover:border-purple-500/30 hover:bg-slate-900"
                      }`}
                    >
                      <span>
                        <strong className="font-mono mr-2">{String.fromCharCode(65 + idx)}.</strong>
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Next Button */}
              <button
                onClick={handleNextQuiz}
                disabled={selectedAnswers[currentQuizIndex] === undefined}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold text-xs shadow-neon-purple transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>
                  {currentQuizIndex === QUIZ_QUESTIONS.length - 1 ? "Finish Quiz" : "Next Question"}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </GlassCard>
          ) : (
            /* Results Screen */
            <GlassCard variant="active" className="p-8 text-center space-y-6">
              <div className="flex justify-center">
                <div className="p-4 rounded-3xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-neon-cyan">
                  <Trophy className="w-12 h-12 animate-bounce" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-black text-white">Quiz Challenge Complete!</h2>
                <p className="text-xs text-slate-400">Great mastery over quantum and physical concepts.</p>
              </div>

              <div className="text-4xl font-extrabold text-white">
                {calculateScore()} / {QUIZ_QUESTIONS.length}
                <span className="text-sm font-mono text-cyan-400 block mt-1">
                  ({Math.round((calculateScore() / QUIZ_QUESTIONS.length) * 100)}% Accuracy)
                </span>
              </div>

              <button
                onClick={() => {
                  sounds.playClick();
                  setCurrentQuizIndex(0);
                  setSelectedAnswers({});
                  setQuizFinished(false);
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-bold shadow-neon-cyan transition-all inline-flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Quiz</span>
              </button>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}
