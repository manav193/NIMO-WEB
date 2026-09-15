import { NextRequest, NextResponse } from "next/server";
import { queryOpenRouter, ChatMessage, DEFAULT_MODEL } from "@/lib/openrouter";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, message, apiKey, model, temperature } = body;

    let chatMessages: ChatMessage[] = [];

    if (Array.isArray(messages)) {
      chatMessages = messages;
    } else if (typeof message === "string") {
      chatMessages = [
        {
          role: "system",
          content:
            "You are NIMO, an elite AI scientific mentor and tutor. You provide clear, rigorous, and visually structured explanations. When including math or physics formulas, always use standard LaTeX syntax enclosed in single $ for inline math or double $$ for block math equations. Answer directly and precisely.",
        },
        {
          role: "user",
          content: message,
        },
      ];
    } else {
      return NextResponse.json({ error: "Invalid message payload" }, { status: 400 });
    }

    // Try calling OpenRouter
    try {
      const responseText = await queryOpenRouter(chatMessages, {
        apiKey,
        model: model || DEFAULT_MODEL,
        temperature: temperature !== undefined ? temperature : 0.1,
      });

      return NextResponse.json({
        content: responseText,
        model: model || DEFAULT_MODEL,
        provider: "OpenRouter",
      });
    } catch (err: any) {
      // If user hasn't supplied an API key or key is invalid, provide an intelligent simulated STEM response
      if (err.message === "NO_API_KEY" || err.message.includes("401") || err.message.includes("Key")) {
        const lastUserMessage =
          typeof chatMessages[chatMessages.length - 1]?.content === "string"
            ? (chatMessages[chatMessages.length - 1]?.content as string)
            : "scientific concept";

        const simulatedAnswer = generateSmartFallbackReply(lastUserMessage);
        return NextResponse.json({
          content: simulatedAnswer,
          model: "NIMO Autonomous STEM Engine (Offline / Demo Mode)",
          isFallback: true,
          notice: "OpenRouter API Key not set. Running in high-fidelity STEM fallback mode.",
        });
      }

      throw err;
    }
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process chat completion" },
      { status: 500 }
    );
  }
}

function generateSmartFallbackReply(query: string): string {
  const q = query.toLowerCase();

  if (q.includes("heisenberg") || q.includes("uncertainty")) {
    return `### Heisenberg Uncertainty Principle

The **Heisenberg Uncertainty Principle** is a fundamental limit in quantum mechanics stating that certain pairs of physical properties—such as position $x$ and momentum $p$—cannot be simultaneously measured with arbitrary precision.

#### 🔬 Mathematical Formulation
$$\\Delta x \\cdot \\Delta p_x \\geq \\frac{\\hbar}{2} = \\frac{h}{4\\pi}$$

Where:
- $\\Delta x$ is the standard deviation (uncertainty) in position
- $\\Delta p_x$ is the uncertainty in momentum ($p = m v$)
- $\\hbar = \\frac{h}{2\\pi} \\approx 1.05457 \\times 10^{-34} \\text{ J}\\cdot\\text{s}$ (Reduced Planck Constant)

#### ⚡ Energy-Time Conjugate
$$\\Delta E \\cdot \\Delta t \\geq \\frac{\\hbar}{2}$$
This explains the spontaneous creation of virtual particle-antiparticle pairs in quantum electrodynamics!

*Note: You can configure your OpenRouter API key in settings for real-time live LLM inference.*`;
  }

  if (q.includes("quadratic") || q.includes("solve") || q.includes("equation") || q.includes("x^2")) {
    return `### Quadratic Equation Solution

For any general second-degree polynomial equation in standard form:
$$a x^2 + b x + c = 0$$

#### 📐 The Quadratic Formula
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

#### 🔍 Discriminant Analysis ($\Delta = b^2 - 4ac$)
1. **$\\Delta > 0$:** Two distinct real roots: $x_1, x_2 \\in \\mathbb{R}$
2. **$\\Delta = 0$:** Exactly one degenerate real root: $x = -\\frac{b}{2a}$
3. **$\\Delta < 0$:** Complex conjugate pair: $x = -\\frac{b}{2a} \\pm i\\frac{\\sqrt{|\\Delta|}}{2a}$

*Tip: Check the **Answer Finder** tab for full step-by-step LaTeX derivations of any equation!*`;
  }

  return `### NIMO Scientific Insight

Thank you for your question: **"${query.slice(0, 100)}..."**

Here is a structured overview of the core physics & mathematical principles:

1. **Fundamental Definition**: In physical systems, conservation laws governing energy ($E$), momentum ($\\vec{p}$), and charge ($Q$) dictate all dynamic equilibria:
$$\\sum \\vec{F}_{\\text{net}} = m\\frac{d^2\\vec{r}}{dt^2} = \\frac{d\\vec{p}}{dt}$$

2. **Thermodynamic Constraints**:
$$dS \\geq \\frac{\\delta Q}{T}$$

3. **Key Recommendation**: You can test this concept in the **3D Experiment Labs** or convert textbook scans into flashcards in the **Notes Maker**.

*(To activate full unrestricted Gemini 2.0 Flash generation, add your OpenRouter API key in the top right menu).*`;
}
