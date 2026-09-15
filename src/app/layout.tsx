import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "NIMO | Ultra-Premium AI Study Platform",
  description:
    "Next-generation STEM learning engine with OpenRouter Gemini 2.0 Flash multimodal notes analysis, KaTeX step-by-step solver, 3D interactive Three.js physics & atomic labs, and hands-free voice AI.",
  keywords: [
    "AI Study Platform",
    "STEM AI",
    "OpenRouter Gemini",
    "3D Physics Simulation",
    "KaTeX Math Solver",
    "Multimodal OCR Notes",
    "Voice AI Tutor",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-slate-100 min-h-screen flex antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {/* Background Ambient Glow Elements */}
        <div className="fixed inset-0 pointer-events-none z-0 cyber-bg overflow-hidden">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse-slow" />
        </div>

        {/* Global Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="relative z-10 flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
