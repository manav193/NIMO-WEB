"use client";

import React, { useMemo, useState } from "react";
import { renderLatexToHtml, parseMathInText } from "@/lib/katex-utils";
import { Copy, Check } from "lucide-react";
import { sounds } from "@/lib/sound-effects";

interface LatexRendererProps {
  latex?: string;
  text?: string;
  displayMode?: boolean;
  className?: string;
  showCopy?: boolean;
}

export function LatexRenderer({
  latex,
  text,
  displayMode = false,
  className = "",
  showCopy = false,
}: LatexRendererProps) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => {
    if (latex) {
      return renderLatexToHtml(latex, displayMode);
    }
    if (text) {
      return parseMathInText(text);
    }
    return "";
  }, [latex, text, displayMode]);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playClick();
    const contentToCopy = latex || text || "";
    navigator.clipboard.writeText(contentToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`relative group inline-flex items-center ${displayMode ? "w-full justify-center my-3" : ""} ${className}`}>
      <div
        className="katex-wrapper overflow-x-auto max-w-full text-slate-100 selection:bg-cyan-500/30"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {showCopy && (latex || text) && (
        <button
          onClick={handleCopy}
          title="Copy LaTeX code"
          className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 p-1.5 rounded-lg bg-slate-800/80 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300 border border-white/10 hover:border-cyan-500/40 text-xs"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      )}
    </div>
  );
}
