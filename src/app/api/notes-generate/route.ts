import { NextRequest, NextResponse } from "next/server";
import { queryOpenRouter, DEFAULT_MODEL, ChatMessage } from "@/lib/openrouter";
import { SAMPLE_NOTE_RESULT } from "@/lib/demo-data";
import { NoteAnalysisResult } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, textContent, subject, apiKey } = body;

    if (!imageBase64 && !textContent) {
      return NextResponse.json(
        { error: "Please provide an image or text notes to analyze" },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an elite scientific multimodal AI notes engine for the NIMO study platform.
Your task is to analyze the provided study material (photo of textbook, handwritten notes, whiteboard, or typed notes) and generate a comprehensive, structured JSON revision bundle.

You MUST reply with ONLY a valid JSON object strictly adhering to this TypeScript structure:
{
  "title": "Clear concise title",
  "topic": "Academic subject / subtopic",
  "summary": "Executive summary paragraph explaining the core theme and context",
  "keyPoints": ["Point 1", "Point 2", "Point 3", "Point 4"],
  "formulas": [
    {
      "name": "Formula Name",
      "latex": "\\\\text{LaTeX formula string (escape backslashes properly)}",
      "description": "Brief physical meaning of variables"
    }
  ],
  "mindMap": {
    "centralTopic": "Central Concept",
    "branches": [
      {
        "title": "Subtopic Branch 1",
        "subtopics": ["Concept 1.1", "Concept 1.2"]
      }
    ]
  },
  "flashcards": [
    {
      "front": "Question or prompt",
      "back": "Concise answer or explanation",
      "difficulty": "Easy" | "Medium" | "Hard"
    }
  ],
  "practiceQuestions": [
    {
      "question": "Multiple choice question testing concept",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Why this answer is correct with mathematical/logical proof"
    }
  ]
}`;

    // Construct Multimodal message
    const userContent: any[] = [
      {
        type: "text",
        text: `Please analyze this study material for subject: ${subject || "General Science & Mathematics"}.\nAdditional context or notes: ${textContent || "Extract all diagrams, handwriting, text, and formulas accurately."}`,
      },
    ];

    if (imageBase64) {
      userContent.push({
        type: "image_url",
        image_url: {
          url: imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`,
        },
      });
    }

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ];

    try {
      const responseText = await queryOpenRouter(messages, {
        apiKey,
        model: DEFAULT_MODEL,
        temperature: 0.1,
      });

      // Parse JSON from LLM output (strip markdown code fences if present)
      let cleanedJson = responseText.trim();
      if (cleanedJson.startsWith("```json")) {
        cleanedJson = cleanedJson.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleanedJson.startsWith("```")) {
        cleanedJson = cleanedJson.replace(/^```/, "").replace(/```$/, "").trim();
      }

      const parsedResult: NoteAnalysisResult = JSON.parse(cleanedJson);
      return NextResponse.json({ result: parsedResult, provider: "OpenRouter Gemini Flash" });
    } catch (err: any) {
      // If error or no key, return sample realistic structured data with user's topic
      console.warn("OpenRouter note analysis fallback:", err.message);

      const fallbackResult: NoteAnalysisResult = {
        ...SAMPLE_NOTE_RESULT,
        title: subject ? `${subject} Notes Breakdown` : SAMPLE_NOTE_RESULT.title,
        topic: subject || SAMPLE_NOTE_RESULT.topic,
      };

      return NextResponse.json({
        result: fallbackResult,
        isFallback: true,
        notice: "Using local AI parsing demo. Configure OpenRouter API key for live custom scanning.",
      });
    }
  } catch (error: any) {
    console.error("Notes generate error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to analyze study notes" },
      { status: 500 }
    );
  }
}
