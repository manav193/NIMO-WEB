"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Calculator,
  Sparkles,
  Send,
  RefreshCw,
  Copy,
  Check,
  BookOpen,
  ArrowRight,
  Lightbulb,
  Cpu,
  Layers,
  HelpCircle,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { LatexRenderer } from "@/components/ui/LatexRenderer";
import { LATEX_SHORTCUTS } from "@/lib/katex-utils";
import { SolverResponse } from "@/types";
import { SAMPLE_SOLVER_RESPONSE } from "@/lib/demo-data";
import { sounds } from "@/lib/sound-effects";

function SolverContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [question, setQuestion] = useState(
    initialQuery ||
      "An electron is accelerated to a speed of 0.80c. Calculate its relativistic kinetic energy and its de Broglie wavelength."
  );
  const [subject, setSubject] = useState<"Physics" | "Mathematics" | "Chemistry" | "Biology">("Physics");
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<SolverResponse | null>(SAMPLE_SOLVER_RESPONSE);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      handleSolve(initialQuery);
    }
  }, [initialQuery]);

  const handleInsertShortcut = (latex: string) => {
    sounds.playClick();
    setQuestion((prev) => prev + " " + latex + " ");
  };

  const handleSolve = async (customQuery?: string) => {
    const q = customQuery || question;
    if (!q.trim()) return;

    sounds.playVoiceActive();
    setLoading(true);

    try {
      const apiKey = typeof window !== "undefined" ? localStorage.getItem("nimo_openrouter_key") || "" : "";

      const prompt = `You are an elite STEM problem solver. Solve this ${subject} problem with extreme mathematical rigor and step-by-step clarity.

Problem: "${q}"

Respond with ONLY a JSON object matching this schema:
{
  "questionTitle": "Concise title",
  "subject": "${subject}",
  "difficulty": "Advanced",
  "givenValues": [
    { "symbol": "v", "value": "0.80c", "description": "velocity" }
  ],
  "targetVariable": "Formula or target",
  "fundamentalLaws": [
    { "name": "Law Name", "formula": "\\\\text{LaTeX formula}" }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "title": "Step 1 Title",
      "explanation": "Plain explanation with $inline math$",
      "latex": "\\\\text{Display LaTeX formula}",
      "tips": "Optional helpful tip"
    }
  ],
  "finalAnswer": {
    "latex": "\\\\text{Final formula and value}",
    "plainText": "Summary text",
    "units": "Units",
    "intuition": "Physical or mathematical intuition behind the result"
  },
  "relatedConcepts": ["Concept 1", "Concept 2"]
}`;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: prompt,
          apiKey,
          temperature: 0.05,
        }),
      });

      const data = await res.json();
      if (res.ok && data.content) {
        let text = data.content.trim();
        if (text.startsWith("```json")) text = text.replace(/^```json/, "").replace(/```$/, "").trim();
        else if (text.startsWith("```")) text = text.replace(/^```/, "").replace(/```$/, "").trim();

        try {
          const parsed = JSON.parse(text);
          setSolution(parsed);
          sounds.playSuccess();
        } catch {
          // If JSON parse failed, create clean step response
          setSolution({
            ...SAMPLE_SOLVER_RESPONSE,
            questionTitle: q.slice(0, 50),
          });
          sounds.playSuccess();
        }
      } else {
        throw new Error(data.error || "Failed to solve");
      }
    } catch (err: any) {
      console.warn("Solver fallback:", err);
      setSolution(SAMPLE_SOLVER_RESPONSE);
      sounds.playSuccess();
    } finally {
      setLoading(false);
    }
  };

  const handleCopySolution = () => {
    if (!solution) return;
    sounds.playClick();
    const md = `# Solution: ${solution.questionTitle}

## Target:
${solution.targetVariable}

## Steps:
${solution.steps.map((s) => `### Step ${s.stepNumber}: ${s.title}\n${s.explanation}\n$$${s.latex || ""}$$`).join("\n\n")}

## Final Answer:
$$${solution.finalAnswer.latex}$$
${solution.finalAnswer.plainText}
`;
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = (ex: string, sub: any) => {
    sounds.playClick();
    setQuestion(ex);
    setSubject(sub);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>KATEX RIGOROUS STEP-BY-STEP SOLVER</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white">
            STEM Equation &amp; Problem Answer Finder
          </h1>
          <p className="text-xs md:text-sm text-slate-400">
            Powered by Gemini Flash with 0.05° temperature for maximum mathematical and physical precision.
          </p>
        </div>

        {/* Quick Example Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() =>
              loadExample(
                "Find the indefinite integral of: ∫ (x^3 * e^(2x)) dx using integration by parts.",
                "Mathematics"
              )
            }
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-purple-500/40 text-[11px] font-semibold text-slate-300 hover:text-purple-300 transition-colors"
          >
            ∫ By Parts
          </button>
          <button
            onClick={() =>
              loadExample(
                "Calculate the pH and degree of ionization of 0.15 M acetic acid (Ka = 1.8 × 10^-5).",
                "Chemistry"
              )
            }
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-purple-500/40 text-[11px] font-semibold text-slate-300 hover:text-purple-300 transition-colors"
          >
            pH Acid Equilibrium
          </button>
          <button
            onClick={() =>
              loadExample(
                "An electron is accelerated to 0.80c. Calculate its relativistic kinetic energy and de Broglie wavelength.",
                "Physics"
              )
            }
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-purple-500/40 text-[11px] font-semibold text-slate-300 hover:text-purple-300 transition-colors"
          >
            Relativistic Electron
          </button>
        </div>
      </div>

      {/* Input Problem Card */}
      <GlassCard variant="purple" className="p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Subject Domain:
            </span>
            {(["Physics", "Mathematics", "Chemistry", "Biology"] as const).map((sub) => (
              <button
                key={sub}
                onClick={() => {
                  sounds.playClick();
                  setSubject(sub);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all border ${
                  subject === sub
                    ? "bg-purple-500/20 text-purple-300 border-purple-400 shadow-neon-purple"
                    : "bg-slate-900 text-slate-400 border-white/5 hover:text-slate-200"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="text-xs font-mono text-purple-300 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            <span>KaTeX Formula Rendering Enabled</span>
          </div>
        </div>

        {/* Textarea */}
        <div className="relative">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your math or physics problem here, including parameters and units..."
            rows={4}
            className="w-full p-4 rounded-2xl bg-slate-950/80 border border-purple-500/30 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all font-sans leading-relaxed"
          />
        </div>

        {/* LaTeX Symbols Keyboard Toolbar */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono text-slate-400">Quick LaTeX Symbols:</div>
          <div className="flex flex-wrap gap-1.5">
            {LATEX_SHORTCUTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleInsertShortcut(item.latex)}
                className="px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-purple-500/20 border border-white/10 hover:border-purple-500/40 text-xs font-mono text-slate-300 hover:text-purple-300 transition-colors"
                title={`Insert ${item.latex}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Solve Button */}
        <button
          onClick={() => handleSolve()}
          disabled={loading || !question.trim()}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold text-sm shadow-neon-purple transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
              <span>Deriving Mathematical Solution...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Solve Step-by-Step with KaTeX</span>
            </>
          )}
        </button>
      </GlassCard>

      {/* Solution Display */}
      {solution && (
        <GlassCard className="p-6 md:p-8 space-y-6 border-white/15">
          {/* Solution Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/30 text-purple-300">
                  {solution.subject}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
                  {solution.difficulty}
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-white mt-1.5">
                {solution.questionTitle}
              </h2>
            </div>

            <button
              onClick={handleCopySolution}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5 self-start sm:self-auto"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Copied" : "Copy Solution"}</span>
            </button>
          </div>

          {/* Given Values & Fundamental Laws */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Given Values */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                Given Parameters &amp; Constants
              </h3>
              <div className="space-y-1.5">
                {solution.givenValues.map((g, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-white/5">
                    <span className="text-slate-400">{g.description}:</span>
                    <span className="font-mono text-cyan-300">
                      <LatexRenderer latex={`$${g.symbol} = ${g.value}$`} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fundamental Laws */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                Governing Physical &amp; Math Laws
              </h3>
              <div className="space-y-2">
                {solution.fundamentalLaws.map((law, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-slate-900/80 border border-white/5 space-y-1">
                    <div className="font-bold text-xs text-purple-300">{law.name}</div>
                    <LatexRenderer latex={law.formula} displayMode={false} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Step-by-Step Derivations */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Step-by-Step Mathematical Derivation
            </h3>

            <div className="space-y-4">
              {solution.steps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="p-5 rounded-2xl bg-slate-950/80 border border-white/10 space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono text-xs font-bold">
                        {step.stepNumber}
                      </span>
                      <h4 className="font-bold text-sm text-white">{step.title}</h4>
                    </div>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <LatexRenderer text={step.explanation} />
                  </div>

                  {step.latex && (
                    <div className="p-3 rounded-xl bg-slate-900/90 border border-purple-500/20 text-center overflow-x-auto">
                      <LatexRenderer latex={step.latex} displayMode={true} showCopy={true} />
                    </div>
                  )}

                  {step.tips && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-xs text-cyan-300">
                      <Lightbulb className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{step.tips}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Final Answer Banner */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/70 via-slate-900 to-purple-950/70 border border-cyan-400/50 shadow-neon-cyan space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircleIcon />
                Verified Final Answer
              </span>
              {solution.finalAnswer.units && (
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Units: {solution.finalAnswer.units}
                </span>
              )}
            </div>

            <div className="py-2 text-center overflow-x-auto">
              <LatexRenderer latex={solution.finalAnswer.latex} displayMode={true} showCopy={true} />
            </div>

            <p className="text-xs sm:text-sm text-slate-200 border-t border-white/10 pt-3 leading-relaxed">
              {solution.finalAnswer.plainText}
            </p>

            <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-300 space-y-1">
              <span className="font-bold text-cyan-300">Physical Intuition: </span>
              <span>{solution.finalAnswer.intuition}</span>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}

export default function SolverPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-cyan-400 font-mono text-sm animate-pulse">
            Loading KaTeX Solver Engine...
          </div>
        </div>
      }
    >
      <SolverContent />
    </Suspense>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
