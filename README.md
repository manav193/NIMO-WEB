# NIMO | Next.js Ultra-Premium AI Study Platform

![NIMO AI Platform](https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80)

**NIMO** is an autonomous STEM AI study platform built with **Next.js 14 (App Router)**, **Tailwind CSS**, **KaTeX**, **Three.js**, and **OpenRouter AI (Gemini 2.0 Flash)**.

---

## ⚡ Core Capabilities

1. **Cybernetic Glassmorphism UI**:
   - Futuristic dark mode, glowing neon accents (`#00f0ff` Cyan, `#bf00ff` Purple, `#00ff9d` Emerald), frosted glass cards (`backdrop-blur-xl`), and tactile Web Audio procedural sound effects.

2. **OpenRouter API Integration**:
   - Centralized LLM client in `src/lib/openrouter.ts` connecting to `https://openrouter.ai/api/v1/chat/completions`.
   - Default model: `google/gemini-2.0-flash-exp:free` with temperature `0.1` for maximum scientific and mathematical precision.
   - Built-in graceful fallbacks and offline STEM reasoning engine.

3. **Multimodal Photos Analysis & Mind Map Maker (`/notes`)**:
   - Drag-and-drop file upload for handwritten notes, textbook pages, and diagrams.
   - Converts visual scans into structured revision summaries, LaTeX formula sheets, hierarchical mind maps, flashcards, and practice MCQs.

4. **Answer Finder with KaTeX LaTeX Solver (`/solver`)**:
   - Input scientific and mathematical questions via text or interactive LaTeX symbol keyboard ($\int, \sum, \sqrt{x}, \frac{d}{dx}, \vec{F}, \lambda$).
   - Full step-by-step rigorous derivations with given parameters, fundamental laws, numerical evaluation, copyable LaTeX, and physical intuition breakdown.

5. **3D Interactive Experiment Labs (`/lab`)**:
   - **Bohr-Rutherford & Quantum Orbital Atom Lab**: Interactive 3D nucleus cluster, concentric electron orbital shells, speed sliders, and element presets (Hydrogen, Carbon, Oxygen, Sodium, Iron).
   - **3D VSEPR Molecular Geometry Lab**: Ball-and-stick covalent bonds, atom radius scaling, electron density clouds, and bond angle metrics (Water $H_2O$, Methane $CH_4$, $CO_2$).
   - **Keplerian Gravitational & Wave Physics Lab**: N-body planetary orbits, harmonic 2D wave grid oscillation, and live physics constant sliders ($G$, $\omega$).

6. **Full-Duplex Voice Assistant (`/voice`)**:
   - Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) for Speech-to-Text.
   - Speech Synthesis (`window.speechSynthesis`) for audio spoken answers.
   - Animated glowing `VoiceVisualizer` audio waveform pulsing ring.

7. **Knowledge Arena & Smart Flashcards (`/quiz`)**:
   - 3D interactive flip flashcards with spaced repetition mastery tagging.
   - AI STEM Quiz challenge with celebratory `canvas-confetti` high-score animations.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.17+ (Node 20/22 recommended) and npm

### 1. Installation
```bash
git clone https://github.com/manav193/NIMO-WEB.git
cd NIMO-WEB
npm install
cp .env.example .env.local   # then add your OpenRouter key
```

### 2. Configure OpenRouter API Key (Optional)
Edit `.env.local` (git-ignored, never commit it):
```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
NEXT_PUBLIC_OPENROUTER_MODEL=google/gemini-2.0-flash-exp:free
```
*(You can also configure or test your API key directly inside the app UI via the top-right Settings modal).*

### 3. Run Locally in Development Mode
```bash
npm run dev
```
Open your browser at [http://localhost:3000](http://localhost:3000).

### 4. Build for Production
```bash
npm run build
npm run start
```

### 5. Checks
```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build (also type-checks)
```
There is no automated test suite yet.

---

## 🛠 Tech Stack
Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, KaTeX, Three.js, canvas-confetti, lucide-react, OpenRouter API (Gemini 2.0 Flash).

## 🌐 Live Demo
No live deployment link is configured yet.

---

## 📁 Project Architecture

```
NIMO-WEB/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts            # OpenRouter LLM & STEM chat endpoint
│   │   │   └── notes-generate/route.ts  # Multimodal vision OCR notes endpoint
│   │   ├── lab/page.tsx                 # 3D Three.js Experiment Labs Studio
│   │   ├── notes/page.tsx               # Photo Analysis & Notes Maker
│   │   ├── quiz/page.tsx                # Spaced Repetition Flashcards & Quiz
│   │   ├── solver/page.tsx              # KaTeX LaTeX Step-by-Step Solver
│   │   ├── voice/page.tsx               # Conversational Web Speech Voice AI
│   │   ├── globals.css                  # KaTeX CSS & Cyber glass styles
│   │   ├── layout.tsx                   # Root Layout with Sidebar & Ambient Glow
│   │   └── page.tsx                     # Main Dashboard
│   ├── components/
│   │   ├── 3d/
│   │   │   ├── AtomLabCanvas.tsx        # Three.js 3D Bohr Atom Simulation
│   │   │   ├── MoleculeLabCanvas.tsx    # Three.js 3D Ball-and-Stick Molecules
│   │   │   └── PhysicsLabCanvas.tsx     # Three.js 3D Gravity & Wave Simulation
│   │   ├── layout/
│   │   │   ├── ApiKeyModal.tsx          # OpenRouter API key settings modal
│   │   │   ├── Header.tsx               # Top header bar with quick search & mic
│   │   │   └── Sidebar.tsx              # Glowing glassmorphic sidebar navigation
│   │   ├── ui/
│   │   │   ├── GlassCard.tsx            # Reusable glass card component
│   │   │   └── LatexRenderer.tsx        # Safe KaTeX formula rendering component
│   │   └── voice/
│   │       └── VoiceVisualizer.tsx      # Animated audio waveform visualizer
│   ├── lib/
│   │   ├── demo-data.ts                 # STEM datasets, elements & molecules
│   │   ├── katex-utils.ts               # KaTeX parser & LaTeX shortcuts
│   │   ├── openrouter.ts                # OpenRouter API client & multimodal logic
│   │   └── sound-effects.ts             # Web Audio synthesized UI audio
│   └── types/
│       └── index.ts                     # TypeScript definitions
├── tailwind.config.js                   # Cyberpunk glass theme colors & glows
├── package.json
└── tsconfig.json
```
