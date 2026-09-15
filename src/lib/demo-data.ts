import { AtomElement, MoleculePreset, SolverResponse, NoteAnalysisResult } from "@/types";

export const DEMO_ELEMENTS: AtomElement[] = [
  {
    name: "Hydrogen",
    symbol: "H",
    atomicNumber: 1,
    massNumber: 1,
    electronConfiguration: [1],
    category: "Non-metal",
    color: "#00f0ff",
    description: "Most abundant element in the universe. Single proton and single 1s electron.",
    realWorldApplication: "Fuel cells, stars & fusion power, ammonia synthesis.",
  },
  {
    name: "Carbon",
    symbol: "C",
    atomicNumber: 6,
    massNumber: 12,
    electronConfiguration: [2, 4],
    category: "Non-metal",
    color: "#10b981",
    description: "Basis of all known organic life. Forms 4 covalent bonds with sp3, sp2, and sp hybridization.",
    realWorldApplication: "Graphene, diamond, carbon fiber, organic chemistry, polymers.",
  },
  {
    name: "Oxygen",
    symbol: "O",
    atomicNumber: 8,
    massNumber: 16,
    electronConfiguration: [2, 6],
    category: "Non-metal",
    color: "#ff007f",
    description: "Highly reactive non-metal and strong oxidizing agent that forms oxides with most elements.",
    realWorldApplication: "Cellular respiration, combustion, water molecule, rocket propellant oxidizer.",
  },
  {
    name: "Sodium",
    symbol: "Na",
    atomicNumber: 11,
    massNumber: 23,
    electronConfiguration: [2, 8, 1],
    category: "Alkali Metal",
    color: "#ffb703",
    description: "Soft, highly reactive alkali metal with a single valence electron in the 3s orbital.",
    realWorldApplication: "Table salt (NaCl), nerve signal transmission, sodium-ion batteries.",
  },
  {
    name: "Iron",
    symbol: "Fe",
    atomicNumber: 26,
    massNumber: 56,
    electronConfiguration: [2, 8, 14, 2],
    category: "Transition Metal",
    color: "#8b5cf6",
    description: "Transition metal with magnetic properties; core component of planetary cores and hemoglobin.",
    realWorldApplication: "Structural steel, electromagnetic cores, oxygen transport in blood.",
  },
];

export const DEMO_MOLECULES: MoleculePreset[] = [
  {
    id: "water",
    name: "Water (Dihydrogen Monoxide)",
    formula: "H2O",
    formulaLatex: "\\text{H}_2\\text{O}",
    geometry: "Bent (104.5°)",
    bondAngle: "104.5°",
    atoms: [
      { element: "O", position: [0, 0.2, 0], color: "#ff2a5f", radius: 0.5 },
      { element: "H", position: [-0.9, -0.4, 0], color: "#ffffff", radius: 0.3 },
      { element: "H", position: [0.9, -0.4, 0], color: "#ffffff", radius: 0.3 },
    ],
    bonds: [
      { start: 0, end: 1, order: 1 },
      { start: 0, end: 2, order: 1 },
    ],
    description: "Polar molecule featuring strong hydrogen bonding, high heat capacity, and universal solvent properties.",
    properties: [
      { label: "Dipole Moment", value: "1.85 D" },
      { label: "Molar Mass", value: "18.015 g/mol" },
      { label: "Hybridization", value: "sp³ (2 lone pairs)" },
    ],
  },
  {
    id: "methane",
    name: "Methane",
    formula: "CH4",
    formulaLatex: "\\text{CH}_4",
    geometry: "Tetrahedral (109.5°)",
    bondAngle: "109.5°",
    atoms: [
      { element: "C", position: [0, 0, 0], color: "#10b981", radius: 0.45 },
      { element: "H", position: [0, 1.0, 0], color: "#ffffff", radius: 0.25 },
      { element: "H", position: [0.94, -0.33, 0], color: "#ffffff", radius: 0.25 },
      { element: "H", position: [-0.47, -0.33, 0.81], color: "#ffffff", radius: 0.25 },
      { element: "H", position: [-0.47, -0.33, -0.81], color: "#ffffff", radius: 0.25 },
    ],
    bonds: [
      { start: 0, end: 1, order: 1 },
      { start: 0, end: 2, order: 1 },
      { start: 0, end: 3, order: 1 },
      { start: 0, end: 4, order: 1 },
    ],
    description: "Simplest alkane and primary component of natural gas with non-polar tetrahedral symmetry.",
    properties: [
      { label: "Dipole Moment", value: "0.00 D (Non-polar)" },
      { label: "Molar Mass", value: "16.04 g/mol" },
      { label: "Hybridization", value: "sp³" },
    ],
  },
  {
    id: "carbon_dioxide",
    name: "Carbon Dioxide",
    formula: "CO2",
    formulaLatex: "\\text{CO}_2",
    geometry: "Linear (180°)",
    bondAngle: "180°",
    atoms: [
      { element: "C", position: [0, 0, 0], color: "#10b981", radius: 0.45 },
      { element: "O", position: [-1.2, 0, 0], color: "#ff2a5f", radius: 0.48 },
      { element: "O", position: [1.2, 0, 0], color: "#ff2a5f", radius: 0.48 },
    ],
    bonds: [
      { start: 0, end: 1, order: 2 },
      { start: 0, end: 2, order: 2 },
    ],
    description: "Linear greenhouse gas with two double covalent bonds. Symmetrical polar bonds cancel net dipole.",
    properties: [
      { label: "Dipole Moment", value: "0.00 D" },
      { label: "Molar Mass", value: "44.01 g/mol" },
      { label: "Hybridization", value: "sp" },
    ],
  },
];

export const SAMPLE_SOLVER_RESPONSE: SolverResponse = {
  questionTitle: "Relativistic Kinetic Energy & de Broglie Wavelength",
  subject: "Physics",
  difficulty: "Advanced",
  givenValues: [
    { symbol: "m_0", value: "9.109 \\times 10^{-31} \\text{ kg}", description: "Electron rest mass" },
    { symbol: "v", value: "0.80c", description: "Particle velocity (fraction of speed of light)" },
    { symbol: "c", value: "3.00 \\times 10^8 \\text{ m/s}", description: "Speed of light in vacuum" },
    { symbol: "h", value: "6.626 \\times 10^{-34} \\text{ J}\\cdot\\text{s}", description: "Planck constant" },
  ],
  targetVariable: "\\lambda \\text{ (de Broglie Wavelength)} \\text{ and } E_k \\text{ (Kinetic Energy)}",
  fundamentalLaws: [
    { name: "Lorentz Factor", formula: "\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}" },
    { name: "Relativistic Kinetic Energy", formula: "E_k = (\\gamma - 1) m_0 c^2" },
    { name: "de Broglie Hypothesis", formula: "\\lambda = \\frac{h}{p} = \\frac{h}{\\gamma m_0 v}" },
  ],
  steps: [
    {
      stepNumber: 1,
      title: "Calculate the Lorentz Factor (γ)",
      explanation: "Substitute the velocity ratio $\\beta = v/c = 0.80$ into the Lorentz transformation equation:",
      latex: "\\gamma = \\frac{1}{\\sqrt{1 - (0.80)^2}} = \\frac{1}{\\sqrt{1 - 0.64}} = \\frac{1}{\\sqrt{0.36}} = \\frac{1}{0.60} = 1.667",
      tips: "Notice γ > 1, demonstrating relativistic mass dilation and energy enhancement.",
    },
    {
      stepNumber: 2,
      title: "Compute Relativistic Kinetic Energy",
      explanation: "Kinetic energy is given by the difference between total relativistic energy and rest mass energy:",
      latex: "E_k = (\\gamma - 1) m_0 c^2 = (1.6667 - 1) \\times (9.109 \\times 10^{-31} \\text{ kg}) \\times (3.00 \\times 10^8 \\text{ m/s})^2",
    },
    {
      stepNumber: 3,
      title: "Numerical Evaluation of Kinetic Energy",
      explanation: "Evaluate the power terms and convert to electron-volts ($1 \\text{ eV} = 1.602 \\times 10^{-19} \\text{ J}$):",
      latex: "E_k = 0.6667 \\times (8.198 \\times 10^{-14} \\text{ J}) = 5.465 \\times 10^{-14} \\text{ J} \\approx 341.15 \\text{ keV}",
    },
    {
      stepNumber: 4,
      title: "Determine Relativistic Momentum and de Broglie Wavelength",
      explanation: "Using relativistic momentum $p = \\gamma m_0 v$ in the de Broglie equation:",
      latex: "\\lambda = \\frac{6.626 \\times 10^{-34} \\text{ J}\\cdot\\text{s}}{1.6667 \\times (9.109 \\times 10^{-31} \\text{ kg}) \\times (0.80 \\times 3.00 \\times 10^8 \\text{ m/s})} = 1.819 \\times 10^{-12} \\text{ m}",
    },
  ],
  finalAnswer: {
    latex: "\\lambda = 1.82 \\text{ pm}, \\quad E_k = 341.2 \\text{ keV} \\; (5.47 \\times 10^{-14} \\text{ J})",
    plainText: "The relativistic kinetic energy is 341.2 keV and the de Broglie wavelength is 1.82 picometers.",
    units: "pm / keV",
    intuition: "Because the electron is moving at 80% light speed, classical mechanics underestimates the kinetic energy by over 66% and overestimates wavelength.",
  },
  relatedConcepts: [
    "Special Relativity",
    "Wave-Particle Duality",
    "Lorentz Contraction",
    "Photoelectric Effect",
  ],
};

export const SAMPLE_NOTE_RESULT: NoteAnalysisResult = {
  title: "Thermodynamics & Carnot Heat Engine Analysis",
  topic: "Physics / Thermal Systems",
  summary:
    "Comprehensive breakdown of the First and Second Laws of Thermodynamics, reversible isothermal and adiabatic expansions, Carnot cycle efficiency limits, and Clausius entropy formulation.",
  keyPoints: [
    "First Law: Energy conservation in closed systems where dU = dQ - dW.",
    "Isothermal Process: Temperature remains constant (ΔT = 0, ΔU = 0), work done W = nRT ln(Vf/Vi).",
    "Adiabatic Process: No heat exchange (dQ = 0), governing relation PV^γ = constant.",
    "Carnot Cycle operates with maximal possible thermal efficiency between two heat reservoirs.",
    "Entropy increase in irreversible natural processes: dS ≥ dQ/T.",
  ],
  formulas: [
    {
      name: "Carnot Efficiency",
      latex: "\\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H} = \\frac{W_{\\text{net}}}{Q_H}",
      description: "Maximum theoretical efficiency of any heat engine operating between hot (TH) and cold (TC) reservoirs.",
    },
    {
      name: "First Law of Thermodynamics",
      latex: "\\Delta U = Q - W = n C_v \\Delta T",
      description: "Conservation of internal energy where Q is heat added and W is work done by the system.",
    },
    {
      name: "Entropy Change (Reversible)",
      latex: "\\Delta S = \\int \\frac{dQ_{\\text{rev}}}{T} = n C_v \\ln\\left(\\frac{T_2}{T_1}\\right) + n R \\ln\\left(\\frac{V_2}{V_1}\\right)",
      description: "Microscopic disorder metric across state transitions.",
    },
  ],
  mindMap: {
    centralTopic: "Thermodynamics Engine",
    branches: [
      {
        title: "Carnot Cycle Stages",
        subtopics: ["1. Isothermal Expansion (TH)", "2. Adiabatic Expansion", "3. Isothermal Compression (TC)", "4. Adiabatic Compression"],
      },
      {
        title: "Governing Laws",
        subtopics: ["Zeroth Law: Thermal Equilibrium", "First Law: Energy Conservation", "Second Law: Entropy & Heat Direction", "Third Law: Absolute Zero Limit"],
      },
      {
        title: "Practical Applications",
        subtopics: ["Steam turbines & Rankine cycle", "Internal combustion (Otto & Diesel)", "Refrigeration heat pumps", "Cryogenics"],
      },
    ],
  },
  flashcards: [
    {
      front: "What is the Carnot theorem regarding engine efficiency?",
      back: "No heat engine operating between two heat reservoirs can be more efficient than a reversible Carnot engine operating between the same reservoirs.",
      difficulty: "Medium",
    },
    {
      front: "Why is internal energy change ΔU = 0 for an isothermal ideal gas process?",
      back: "For an ideal gas, internal energy depends solely on temperature: U = (f/2)nRT. If ΔT = 0, then ΔU = 0.",
      difficulty: "Easy",
    },
    {
      front: "State the mathematical definition of Clausius inequality for any cyclic process.",
      back: "∮ (dQ / T) ≤ 0, where equality holds strictly for reversible cycles.",
      difficulty: "Hard",
    },
  ],
  practiceQuestions: [
    {
      question: "A Carnot engine absorbs 1000 J of heat from a reservoir at 500 K and rejects heat to a reservoir at 300 K. What is the work output?",
      options: ["200 J", "400 J", "600 J", "800 J"],
      answer: 1,
      explanation: "Efficiency η = 1 - (300/500) = 0.40. Work output W = η * QH = 0.40 * 1000 J = 400 J.",
    },
    {
      question: "In an adiabatic expansion of an ideal gas, which of the following is true?",
      options: ["ΔU = 0", "Q = 0 and Temperature decreases", "Work done is zero", "Pressure remains constant"],
      answer: 1,
      explanation: "In adiabatic processes, Q = 0. Since W > 0 (expansion), ΔU = Q - W = -W < 0, which reduces internal energy and lowers temperature.",
    },
  ],
};
