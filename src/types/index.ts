export type NavItem = {
  name: string;
  href: string;
  icon: string;
  badge?: string;
  description: string;
};

export type NoteAnalysisResult = {
  title: string;
  topic: string;
  summary: string;
  keyPoints: string[];
  formulas: {
    name: string;
    latex: string;
    description: string;
  }[];
  mindMap: {
    centralTopic: string;
    branches: {
      title: string;
      subtopics: string[];
    }[];
  };
  flashcards: {
    front: string;
    back: string;
    difficulty: "Easy" | "Medium" | "Hard";
  }[];
  practiceQuestions: {
    question: string;
    options: string[];
    answer: number;
    explanation: string;
  }[];
};

export type SolverStep = {
  stepNumber: number;
  title: string;
  explanation: string;
  latex?: string;
  tips?: string;
};

export type SolverResponse = {
  questionTitle: string;
  subject: "Physics" | "Mathematics" | "Chemistry" | "Biology" | "Computer Science";
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Olympiad";
  givenValues: { symbol: string; value: string; description: string }[];
  targetVariable: string;
  fundamentalLaws: { name: string; formula: string }[];
  steps: SolverStep[];
  finalAnswer: {
    latex: string;
    plainText: string;
    units?: string;
    intuition: string;
  };
  relatedConcepts: string[];
  interactiveVerification?: string;
};

export type AtomElement = {
  name: string;
  symbol: string;
  atomicNumber: number;
  massNumber: number;
  electronConfiguration: number[]; // e.g. [2, 8, 1]
  category: "Non-metal" | "Noble Gas" | "Alkali Metal" | "Transition Metal" | "Halogen";
  color: string;
  description: string;
  realWorldApplication: string;
};

export type MoleculePreset = {
  id: string;
  name: string;
  formula: string;
  formulaLatex: string;
  geometry: string;
  bondAngle: string;
  atoms: { element: string; position: [number, number, number]; color: string; radius: number }[];
  bonds: { start: number; end: number; order: number }[];
  description: string;
  properties: { label: string; value: string }[];
};

export type VoiceMessage = {
  id: string;
  sender: "user" | "nimo";
  text: string;
  timestamp: string;
  latexSnippet?: string;
};

export type Flashcard = {
  id: string;
  topic: string;
  question: string;
  answer: string;
  latex?: string;
  category: string;
  mastery: "new" | "learning" | "mastered";
};
