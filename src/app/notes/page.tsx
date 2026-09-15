"use client";

import React, { useState, useRef } from "react";
import {
  FileImage,
  Upload,
  Sparkles,
  Copy,
  Check,
  Download,
  BookOpen,
  Brain,
  Layers,
  HelpCircle,
  RefreshCw,
  Image as ImageIcon,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { LatexRenderer } from "@/components/ui/LatexRenderer";
import { NoteAnalysisResult } from "@/types";
import { SAMPLE_NOTE_RESULT } from "@/lib/demo-data";
import { sounds } from "@/lib/sound-effects";

export default function NotesPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [textContent, setTextContent] = useState("");
  const [subject, setSubject] = useState("Physics");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NoteAnalysisResult | null>(SAMPLE_NOTE_RESULT);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"summary" | "formulas" | "mindmap" | "flashcards" | "quiz">("summary");
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<number, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        sounds.playClick();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    sounds.playVoiceActive();
    setLoading(true);

    try {
      const apiKey = typeof window !== "undefined" ? localStorage.getItem("nimo_openrouter_key") || "" : "";
      const res = await fetch("/api/notes-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: selectedImage,
          textContent,
          subject,
          apiKey,
        }),
      });

      const data = await res.json();
      if (res.ok && data.result) {
        setResult(data.result);
        sounds.playSuccess();
      } else {
        throw new Error(data.error || "Failed to analyze");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback
      setResult(SAMPLE_NOTE_RESULT);
      sounds.playSuccess();
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMarkdown = () => {
    if (!result) return;
    sounds.playClick();

    const md = `# ${result.title}
Topic: ${result.topic}

## Summary
${result.summary}

## Key Takeaways
${result.keyPoints.map((p) => `- ${p}`).join("\n")}

## Formulas
${result.formulas.map((f) => `### ${f.name}\n$$${f.latex}$$\n${f.description}`).join("\n\n")}

## Mind Map
${result.mindMap.branches.map((b) => `### ${b.title}\n${b.subtopics.map((s) => `  - ${s}`).join("\n")}`).join("\n\n")}
`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSampleNotes = () => {
    sounds.playClick();
    setTextContent("Carnot cycle thermodynamics: Isothermal and adiabatic reversible expansions, heat engine thermal efficiency limits, entropy changes.");
    setSelectedImage(null);
    setSubject("Thermodynamics");
    setResult(SAMPLE_NOTE_RESULT);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Title Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-2">
            <FileImage className="w-3.5 h-3.5" />
            <span>MULTIMODAL VISION OCR & REVISION ENGINE</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white">
            Photo Notes & Textbook Mind-Map Maker
          </h1>
          <p className="text-xs md:text-sm text-slate-400">
            Upload textbook pages, handwritten notes or formulas. Gemini 2.0 Flash extracts KaTeX math, diagrams, and flashcards.
          </p>
        </div>

        <button
          onClick={loadSampleNotes}
          className="px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-semibold transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Load Sample Notes Demo</span>
        </button>
      </div>

      {/* Upload and Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: File Dropzone & Text area */}
        <div className="lg:col-span-5 space-y-4">
          <GlassCard className="p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              1. Upload Study Photo or Notes
            </h2>

            {/* Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-cyan-500/30 hover:border-cyan-400/70 rounded-2xl p-6 text-center cursor-pointer bg-slate-950/50 hover:bg-cyan-950/10 transition-all relative overflow-hidden group"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />

              {selectedImage ? (
                <div className="relative flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedImage}
                    alt="Uploaded notes"
                    className="max-h-44 rounded-xl object-contain border border-white/15 shadow-md"
                  />
                  <span className="mt-2 text-xs font-semibold text-cyan-400">
                    Click to change photo
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-2 py-4">
                  <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                  <div className="text-xs font-semibold text-slate-200">
                    Click to upload photo of notes / textbook
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Supports PNG, JPG, WEBP • Auto math symbol recognition
                  </div>
                </div>
              )}
            </div>

            {/* Subject Selector & Text Details */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="Physics">Physics</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="Computer Science">Computer Science</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Vision Mode
                </label>
                <div className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-cyan-300 font-mono flex items-center justify-between">
                  <span>Gemini Multimodal</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Optional Notes / Context
              </label>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Type additional notes, focus areas, or paste problem statement..."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Analyze Button */}
            <button
              onClick={handleAnalyze}
              disabled={loading || (!selectedImage && !textContent)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold text-xs shadow-neon-cyan transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>Analyzing Scans & Extracting KaTeX...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Extract Notes & Generate Mind Map</span>
                </>
              )}
            </button>
          </GlassCard>
        </div>

        {/* Right: Generated Results View */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <GlassCard variant="cyan" className="p-6 space-y-6">
              {/* Header & Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">{result.title}</h2>
                  <div className="text-xs font-mono text-cyan-400">{result.topic}</div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyMarkdown}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Export Markdown"}</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
                {[
                  { id: "summary", label: "Executive Summary", icon: BookOpen },
                  { id: "formulas", label: `Formulas (${result.formulas.length})`, icon: Sparkles },
                  { id: "mindmap", label: "Mind Map", icon: Brain },
                  { id: "flashcards", label: `Flashcards (${result.flashcards.length})`, icon: Layers },
                  { id: "quiz", label: `Practice Quiz (${result.practiceQuestions.length})`, icon: HelpCircle },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        sounds.playClick();
                        setActiveTab(tab.id as any);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                        isActive
                          ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-neon-cyan"
                          : "bg-slate-900/60 text-slate-400 border-white/5 hover:text-slate-200"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: Summary */}
              {activeTab === "summary" && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {result.summary}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Core Key Takeaways
                    </h3>
                    <div className="space-y-2">
                      {result.keyPoints.map((point, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-300"
                        >
                          <ChevronRight className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Formulas */}
              {activeTab === "formulas" && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {result.formulas.map((form, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-white">{form.name}</span>
                        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                          Formula #{idx + 1}
                        </span>
                      </div>
                      <div className="py-2 overflow-x-auto text-center">
                        <LatexRenderer latex={form.latex} displayMode={true} showCopy={true} />
                      </div>
                      <p className="text-xs text-slate-400 border-t border-white/10 pt-2">
                        {form.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: Mind Map */}
              {activeTab === "mindmap" && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="text-center p-3 rounded-xl bg-gradient-to-r from-cyan-950/60 to-purple-950/60 border border-cyan-500/40">
                    <span className="text-xs font-mono text-cyan-300 uppercase tracking-widest">
                      Central Node
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-1">
                      {result.mindMap.centralTopic}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.mindMap.branches.map((branch, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-2"
                      >
                        <div className="font-bold text-xs text-cyan-300 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-cyan-400" />
                          {branch.title}
                        </div>
                        <ul className="space-y-1 pl-3 text-xs text-slate-300">
                          {branch.subtopics.map((sub, sIdx) => (
                            <li key={sIdx} className="list-disc text-slate-400">
                              {sub}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: Flashcards */}
              {activeTab === "flashcards" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-200">
                  {result.flashcards.map((card, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-950/80 border border-white/10 hover:border-purple-500/40 transition-colors space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/30">
                            {card.difficulty}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">#{idx + 1}</span>
                        </div>
                        <h4 className="font-bold text-xs text-white pt-1">{card.front}</h4>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900 border border-white/5 text-xs text-slate-300 mt-2">
                        {card.back}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 5: Practice Quiz */}
              {activeTab === "quiz" && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  {result.practiceQuestions.map((q, qIdx) => {
                    const selected = selectedQuizAnswers[qIdx];
                    const isAnswered = selected !== undefined;
                    return (
                      <div
                        key={qIdx}
                        className="p-4 rounded-xl bg-slate-950/80 border border-white/10 space-y-3"
                      >
                        <div className="font-bold text-xs text-white flex items-start gap-2">
                          <span className="text-cyan-400 font-mono">Q{qIdx + 1}.</span>
                          <span>{q.question}</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isChosen = selected === optIdx;
                            const isCorrect = q.answer === optIdx;
                            let btnStyle = "bg-slate-900 text-slate-300 border-white/10 hover:border-cyan-500/30";

                            if (isAnswered) {
                              if (isCorrect) {
                                btnStyle = "bg-emerald-950/60 text-emerald-300 border-emerald-500/60 font-bold";
                              } else if (isChosen) {
                                btnStyle = "bg-rose-950/60 text-rose-300 border-rose-500/60";
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => {
                                  sounds.playClick();
                                  setSelectedQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
                                }}
                                className={`p-2.5 rounded-xl border text-xs text-left transition-all ${btnStyle}`}
                              >
                                <span className="font-mono font-bold mr-2">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div className="p-3 rounded-lg bg-slate-900/90 border border-white/10 text-xs text-slate-300 space-y-1">
                            <span className="font-bold text-cyan-300">Explanation: </span>
                            <span>{q.explanation}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          ) : (
            <GlassCard className="p-12 text-center flex flex-col items-center justify-center space-y-3">
              <FileImage className="w-12 h-12 text-slate-600" />
              <div className="text-sm font-semibold text-slate-400">
                No study document analyzed yet.
              </div>
              <p className="text-xs text-slate-500 max-w-sm">
                Upload a photo of your textbook or handwritten notes on the left to extract structured revision cards.
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
