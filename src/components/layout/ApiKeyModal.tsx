"use client";

import React, { useState, useEffect } from "react";
import { X, Key, ShieldCheck, ExternalLink, Sparkles, Check, AlertCircle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { sounds } from "@/lib/sound-effects";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiKeyModal({ isOpen, onClose }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("google/gemini-2.0-flash-exp:free");
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedKey = localStorage.getItem("nimo_openrouter_key") || "";
      const storedModel = localStorage.getItem("nimo_openrouter_model") || "google/gemini-2.0-flash-exp:free";
      setApiKey(storedKey);
      setModel(storedModel);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    sounds.playSuccess();
    if (typeof window !== "undefined") {
      localStorage.setItem("nimo_openrouter_key", apiKey.trim());
      localStorage.setItem("nimo_openrouter_model", model);
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    sounds.playClick();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Say 'Connection successful!' in 3 words.",
          apiKey: apiKey.trim(),
          model,
        }),
      });

      const data = await res.json();
      if (res.ok && !data.isFallback) {
        setTestResult({ success: true, message: `Connected! Active model: ${model}` });
        sounds.playSuccess();
      } else if (data.isFallback) {
        setTestResult({
          success: false,
          message: "OpenRouter key returned demo mode. Please verify your OpenRouter key.",
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || "Failed to authenticate with OpenRouter.",
        });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || "Network request failed." });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg">
        <GlassCard className="border-cyan-500/40 shadow-2xl relative" variant="cyan">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  OpenRouter AI Configuration
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
                    Free / BYOK
                  </span>
                </h3>
                <p className="text-xs text-slate-400">Power multimodal vision, math solving & voice intelligence</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                OpenRouter API Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-or-v1-..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-white/15 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                />
              </div>
              <div className="flex items-center justify-between mt-1.5 text-xs text-slate-400">
                <span>Stored securely in local browser session</span>
                <a
                  href="https://openrouter.ai/keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:underline flex items-center gap-1"
                >
                  Get free key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Target Model
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-white/15 text-slate-100 text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              >
                <option value="google/gemini-2.0-flash-exp:free">
                  google/gemini-2.0-flash-exp:free (Recommended • Fast & Free Multimodal)
                </option>
                <option value="google/gemini-flash-1.5-exp:free">
                  google/gemini-flash-1.5-exp:free (Free • 1M Context)
                </option>
                <option value="meta-llama/llama-3.2-11b-vision-instruct:free">
                  meta-llama/llama-3.2-11b-vision-instruct:free (Open Vision)
                </option>
                <option value="deepseek/deepseek-r1:free">
                  deepseek/deepseek-r1:free (Deep Reasoning)
                </option>
                <option value="anthropic/claude-3.5-sonnet">anthropic/claude-3.5-sonnet (Paid)</option>
              </select>
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                  testResult.success
                    ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
                    : "bg-rose-950/40 border-rose-500/30 text-rose-300"
                }`}
              >
                {testResult.success ? (
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing || !apiKey}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 transition-colors disabled:opacity-50"
            >
              {testing ? "Testing..." : "Test Connection"}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-neon-cyan transition-all flex items-center gap-1.5"
              >
                {saved ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                {saved ? "Saved!" : "Save Configuration"}
              </button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
