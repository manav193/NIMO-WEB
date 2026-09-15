import katex from "katex";

/**
 * Safely render a LaTeX string into HTML
 */
export function renderLatexToHtml(latex: string, displayMode: boolean = false): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      output: "htmlAndMathml",
    });
  } catch (err) {
    console.error("KaTeX rendering error:", err);
    return `<span class="text-rose-400 font-mono">${latex}</span>`;
  }
}

/**
 * Parse a markdown-like text block and replace $...$ and $$...$$ with rendered KaTeX spans
 */
export function parseMathInText(text: string): string {
  if (!text) return "";

  // Replace $$ display math $$
  let processed = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => {
    return `<div class="my-3 overflow-x-auto py-2 text-center">${renderLatexToHtml(math.trim(), true)}</div>`;
  });

  // Replace $ inline math $
  processed = processed.replace(/\$([^\$\n]+?)\$/g, (_, math) => {
    return `<span class="inline-block px-1">${renderLatexToHtml(math.trim(), false)}</span>`;
  });

  return processed;
}

/**
 * Quick LaTeX templates for student math bar
 */
export const LATEX_SHORTCUTS = [
  { label: "x²", latex: "x^{2}", preview: "x²" },
  { label: "√x", latex: "\\sqrt{x}", preview: "√" },
  { label: "Fraction", latex: "\\frac{a}{b}", preview: "a/b" },
  { label: "Integral", latex: "\\int_{a}^{b} f(x)\\,dx", preview: "∫" },
  { label: "Sum", latex: "\\sum_{i=1}^{n} x_i", preview: "∑" },
  { label: "Limit", latex: "\\lim_{x \\to \\infty}", preview: "lim" },
  { label: "Derivative", latex: "\\frac{df}{dx}", preview: "df/dx" },
  { label: "Vector", latex: "\\vec{F} = m\\vec{a}", preview: "F=ma" },
  { label: "Matrix", latex: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}", preview: "[matrix]" },
  { label: "Theta", latex: "\\theta", preview: "θ" },
  { label: "Delta", latex: "\\Delta", preview: "Δ" },
  { label: "Pi", latex: "\\pi", preview: "π" },
  { label: "Lambda", latex: "\\lambda", preview: "λ" },
  { label: "Infinity", latex: "\\infty", preview: "∞" },
];
