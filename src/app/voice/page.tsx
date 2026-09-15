"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Send,
  Trash2,
  Bot,
  User,
  RotateCcw,
  Zap,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { VoiceVisualizer } from "@/components/voice/VoiceVisualizer";
import { LatexRenderer } from "@/components/ui/LatexRenderer";
import { VoiceMessage } from "@/types";
import { sounds } from "@/lib/sound-effects";

export default function VoiceAssistantPage() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [manualInput, setManualInput] = useState("");
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(true);

  const [messages, setMessages] = useState<VoiceMessage[]>([
    {
      id: "1",
      sender: "nimo",
      text: "Greetings! I am NIMO, your conversational STEM study partner. Press the microphone or type any scientific concept to begin our dialogue.",
      timestamp: "12:00 PM",
    },
  ]);

  const recognitionRef = useRef<any>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Initialize Web Speech API
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setSpeechSupported(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
        sounds.playVoiceActive();
      };

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const text = event.results[current][0].transcript;
        setTranscript(text);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        if (transcript.trim()) {
          handleSendMessage(transcript);
          setTranscript("");
        }
      };

      recognitionRef.current = recognition;
    }
  }, [transcript]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const toggleListening = () => {
    if (!speechSupported) {
      alert("Speech recognition is not supported in this browser. You can type queries below.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      sounds.playClick();
    } else {
      setTranscript("");
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const speakText = (text: string) => {
    if (!ttsEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    // Clean markdown/latex symbols for natural speech
    const cleanSpeech = text
      .replace(/[\$#\*`]/g, "")
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1 over $2")
      .replace(/\\sqrt\{([^}]+)\}/g, "square root of $1")
      .replace(/\\[a-zA-Z]+/g, "")
      .slice(0, 300); // Speak first concise sentences

    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMsg: VoiceMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setManualInput("");
    setTranscript("");

    try {
      const apiKey = typeof window !== "undefined" ? localStorage.getItem("nimo_openrouter_key") || "" : "";
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          apiKey,
        }),
      });

      const data = await res.json();
      const aiReply = data.content || "I have received your query.";

      const nimoMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        sender: "nimo",
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, nimoMsg]);
      sounds.playSuccess();
      speakText(aiReply);
    } catch (err: any) {
      const fallbackReply = "The Heisenberg Uncertainty Principle states that $\\Delta x \\cdot \\Delta p \\geq \\frac{\\hbar}{2}$.";
      const nimoMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        sender: "nimo",
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, nimoMsg]);
      speakText(fallbackReply);
    }
  };

  const clearChat = () => {
    sounds.playClick();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsListening(false);
    setMessages([
      {
        id: "1",
        sender: "nimo",
        text: "Dialogue cleared. Ready for your next scientific question.",
        timestamp: "Now",
      },
    ]);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-2">
            <Mic className="w-3.5 h-3.5" />
            <span>WEB SPEECH API FULL-DUPLEX VOICE ENGINE</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white">
            Conversational STEM Voice Assistant
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTtsEnabled(!ttsEnabled)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              ttsEnabled
                ? "bg-cyan-500/20 text-cyan-300 border-cyan-400"
                : "bg-slate-900 text-slate-400 border-white/10"
            }`}
          >
            {ttsEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
            <span>{ttsEnabled ? "Voice Output ON" : "Voice Output Muted"}</span>
          </button>

          <button
            onClick={clearChat}
            className="p-2 rounded-xl bg-slate-900 border border-white/10 text-slate-400 hover:text-rose-400 transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Visualizer & Chat Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Orb & Controls */}
        <div className="lg:col-span-5 space-y-4">
          <GlassCard variant="cyan" className="flex flex-col items-center justify-center p-6 space-y-4">
            <VoiceVisualizer isListening={isListening} isSpeaking={isSpeaking} />

            {/* Mic Toggle Button */}
            <button
              onClick={toggleListening}
              className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-lg ${
                isListening
                  ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-rose-500/30 scale-105 animate-pulse"
                  : "bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-neon-cyan"
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-5 h-5" />
                  <span>Tap to Finish Speaking</span>
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" />
                  <span>Push to Speak (Voice Command)</span>
                </>
              )}
            </button>

            {transcript && (
              <div className="w-full p-3 rounded-xl bg-slate-950/80 border border-cyan-500/40 text-xs text-cyan-300 text-center font-mono">
                &ldquo;{transcript}&rdquo;
              </div>
            )}

            {/* Quick Prompt Suggestions */}
            <div className="w-full space-y-2 pt-2 border-t border-white/10">
              <span className="text-[11px] font-mono text-slate-400 block">Try Asking:</span>
              <div className="space-y-1.5">
                {[
                  "Explain Heisenberg Uncertainty Principle",
                  "What is the physical meaning of entropy?",
                  "Derive the kinetic energy equation in special relativity",
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      sounds.playClick();
                      handleSendMessage(prompt);
                    }}
                    className="w-full text-left p-2 rounded-xl bg-slate-900/80 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 text-xs text-slate-300 transition-colors truncate"
                  >
                    ✦ {prompt}
                  </button>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right: Dialogue Transcript Box */}
        <div className="lg:col-span-7 flex flex-col h-[560px]">
          <GlassCard className="flex-1 flex flex-col p-5 overflow-hidden">
            <div
              ref={chatScrollRef}
              className="flex-1 overflow-y-auto space-y-4 pr-2 select-text"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      msg.sender === "user"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-neon-cyan"
                    }`}
                  >
                    {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div
                    className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-purple-950/40 border border-purple-500/30 text-slate-100 rounded-tr-none"
                        : "bg-slate-950/80 border border-white/10 text-slate-200 rounded-tl-none space-y-2"
                    }`}
                  >
                    <LatexRenderer text={msg.text} />
                    <div className="text-[10px] font-mono text-slate-500 text-right">
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Manual Query Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualInput.trim()) {
                  sounds.playClick();
                  handleSendMessage(manualInput);
                }
              }}
              className="mt-4 flex items-center gap-2 pt-3 border-t border-white/10"
            >
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Or type a STEM question here..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={!manualInput.trim()}
                className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
