import { AppUser, Reviewer, Flashcard, Quiz, QuizQuestion } from "../../types";

// ─── Stable IDs ──────────────────────────────────────────────────────────────

export const MOCK_USER_ID = "mock-user-001";
export const MOCK_REVIEWER_ID_1 = "mock-rev-1";
export const MOCK_REVIEWER_ID_2 = "mock-rev-2";
export const MOCK_REVIEWER_ID_3 = "mock-rev-3";

// ─── Mock User ────────────────────────────────────────────────────────────────

export const MOCK_USER: AppUser = {
  id: MOCK_USER_ID,
  name: "Alex Rivera",
  email: "alex.rivera@reviewmate.ai",
  createdAt: new Date("2025-01-15"),
};

// ─── Mock Study Stats ─────────────────────────────────────────────────────────

export const MOCK_INITIAL_STATS = {
  totalCardsStudied: 42,
  quizSessionsCount: 5,
  averageQuizAccuracy: 84,
  studyStreak: 3,
};

// ─── Mock Reviewers ───────────────────────────────────────────────────────────

export const MOCK_REVIEWERS: Reviewer[] = [
  {
    id: MOCK_REVIEWER_ID_1,
    title: "[Technology] React Native New Architecture",
    summary: `The React Native New Architecture is built on three core pillars: TurboModules, Fabric, and Codegen. TurboModules replaces the legacy NativeModules bridge, enabling synchronous and lazy-loaded native function invocation. This reduces startup time significantly. Fabric is the new rendering system implemented in C++ for cross-platform consistency. It enables synchronous layout execution and concurrent rendering modes compatible with React 18. Codegen is a build-time static type-checker that generates C++ interfaces from TypeScript or Flow types. This enforces a type-safe contract between JavaScript and native layers.`,
    keyConcepts: [
      "TurboModules eliminate the async bridge bottleneck",
      "Fabric enables concurrent rendering and predictable layouts",
      "Codegen enforces compile-time type safety",
      "New Architecture is backward compatible via interop layers",
      "Performance gains are most visible on lower-end Android devices"
    ],
    importantTerms: [
      { term: "TurboModules", definition: "A new native module system that enables synchronous JS-to-Native calls." },
      { term: "Fabric", definition: "A C++ based rendering system that replaces the legacy UI manager." },
      { term: "Codegen", definition: "A static type-checker that generates C++ interfaces." }
    ],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: MOCK_REVIEWER_ID_2,
    title: "[Technology] Zustand State Management",
    summary: `Zustand is a lightweight, hook-based state management library for React and React Native. Unlike Redux, Zustand requires zero boilerplate — no actions, reducers, or context providers. The store is created outside the component tree using a factory function. Components subscribe to specific state slices via selector functions. This prevents unnecessary re-renders by ensuring only components that consume changed slices are re-evaluated. Zustand exposes middleware for persistence (via zustand/middleware), time-travel debugging, and Immer integration for immutable state updates.`,
    keyConcepts: [
      "No Provider wrapper needed — store lives outside the component tree",
      "Selectors are the primary re-render optimization mechanism",
      "Middleware enables persistence, devtools, and Immer",
      "Smaller bundle footprint than Redux Toolkit",
      "Works seamlessly with React Native and Expo"
    ],
    importantTerms: [
      { term: "Providerless", definition: "Architecture that doesn't require wrapping components in a Context Provider." },
      { term: "Selectors", definition: "Functions used to subscribe to specific portions of the state." },
      { term: "Middleware", definition: "Plugins that intercept state changes to provide additional functionality like persistence." }
    ],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: MOCK_REVIEWER_ID_3,
    title: "[Science] DNA Replication & Transcription",
    summary: `DNA replication is the biological process of producing two identical copies of DNA from one original molecule. Each new DNA double helix contains one original strand and one newly synthesized strand. This mechanism was confirmed by the Meselson-Stahl experiment in 1958. Transcription converts DNA into messenger RNA (mRNA) through RNA Polymerase. The mRNA is then translated by ribosomes into functional proteins during the translation stage. The Central Dogma of Molecular Biology describes the flow of genetic information: DNA → RNA → Protein. Exceptions include retroviruses which use reverse transcriptase to convert RNA back to DNA.`,
    keyConcepts: [
      "Helicase unwinds the DNA double helix at the replication fork",
      "DNA Polymerase synthesizes new strands in 5' to 3' direction",
      "Primase adds RNA primers to initiate synthesis",
      "Ligase joins Okazaki fragments on the lagging strand",
      "Transcription occurs in the nucleus; translation in the cytoplasm"
    ],
    importantTerms: [
      { term: "Semi-Conservative Replication", definition: "Each new helix contains one original and one new strand." },
      { term: "Transcription", definition: "The process of copying a segment of DNA into RNA." },
      { term: "Central Dogma", definition: "The flow of genetic information from DNA to RNA to Protein." }
    ],
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
  },
];

// ─── Mock Flashcards ──────────────────────────────────────────────────────────

export const MOCK_FLASHCARDS: Flashcard[] = [
  // Reviewer 1 — React Native
  {
    id: "card-1",
    reviewerId: MOCK_REVIEWER_ID_1,
    question: "What are the three core pillars of the React Native New Architecture?",
    answer: "TurboModules, Fabric, and Codegen.",
  },
  {
    id: "card-2",
    reviewerId: MOCK_REVIEWER_ID_1,
    question: "What replaces NativeModules in the New Architecture?",
    answer: "TurboModules — enabling synchronous, lazy-loaded native calls without the async bridge.",
  },
  {
    id: "card-3",
    reviewerId: MOCK_REVIEWER_ID_1,
    question: "What is the Fabric renderer?",
    answer: "A C++ rendering system that enables concurrent layout execution and synchronous view tree updates.",
  },
  {
    id: "card-4",
    reviewerId: MOCK_REVIEWER_ID_1,
    question: "What does Codegen do at build time?",
    answer: "Generates typed C++ interfaces from TypeScript/Flow definitions to enforce type safety across the JS/native boundary.",
  },

  // Reviewer 2 — Zustand
  {
    id: "card-5",
    reviewerId: MOCK_REVIEWER_ID_2,
    question: "Does Zustand require a Provider component?",
    answer: "No. Zustand is providerless — the store lives outside the React component tree.",
  },
  {
    id: "card-6",
    reviewerId: MOCK_REVIEWER_ID_2,
    question: "How do selectors reduce re-renders in Zustand?",
    answer: "Selectors subscribe components only to specific state slices, so only components consuming changed data re-render.",
  },
  {
    id: "card-7",
    reviewerId: MOCK_REVIEWER_ID_2,
    question: "Name three middleware options available in Zustand.",
    answer: "persist (storage), devtools (Redux DevTools integration), and immer (immutable updates).",
  },

  // Reviewer 3 — DNA
  {
    id: "card-8",
    reviewerId: MOCK_REVIEWER_ID_3,
    question: "What is semi-conservative replication?",
    answer: "Each new DNA helix retains one original strand and gains one newly synthesized strand.",
  },
  {
    id: "card-9",
    reviewerId: MOCK_REVIEWER_ID_3,
    question: "What enzyme unwinds the DNA double helix?",
    answer: "Helicase breaks hydrogen bonds between base pairs at the replication fork.",
  },
  {
    id: "card-10",
    reviewerId: MOCK_REVIEWER_ID_3,
    question: "What is the Central Dogma of Molecular Biology?",
    answer: "The flow of genetic information: DNA → RNA → Protein.",
  },
];

// ─── Mock Quizzes ─────────────────────────────────────────────────────────────

export const MOCK_QUIZZES: Quiz[] = [
  {
    id: "quiz-1",
    title: "React Native New Architecture — Assessment",
    reviewerId: MOCK_REVIEWER_ID_1,
    questions: [
      {
        id: "q-1-1",
        question: "Which component replaces the legacy NativeModules bridge?",
        options: ["Fabric", "TurboModules", "Codegen", "Hermes Engine"],
        correctAnswer: 1,
      },
      {
        id: "q-1-2",
        question: "Fabric is implemented in which language for cross-platform concurrency?",
        options: ["Java", "Swift", "C++", "Kotlin"],
        correctAnswer: 2,
      },
      {
        id: "q-1-3",
        question: "What primary benefit does Codegen provide during the build process?",
        options: [
          "Automatic CSS generation",
          "Type-safe C++ interfaces from TypeScript/Flow",
          "Faster image asset compression",
          "Automatic test scaffolding",
        ],
        correctAnswer: 1,
      },
      {
        id: "q-1-4",
        question: "Which rendering mode does Fabric unlock in React Native?",
        options: [
          "Server-side rendering",
          "Static rendering",
          "Concurrent rendering",
          "Canvas-based rendering",
        ],
        correctAnswer: 2,
      },
    ],
  },
  {
    id: "quiz-2",
    title: "Zustand State Management — Mastery Quiz",
    reviewerId: MOCK_REVIEWER_ID_2,
    questions: [
      {
        id: "q-2-1",
        question: "Does Zustand require wrapping your app in a Provider context?",
        options: [
          "Yes, always required",
          "No — it is providerless by default",
          "Only in React Native projects",
          "Only when using TypeScript",
        ],
        correctAnswer: 1,
      },
      {
        id: "q-2-2",
        question: "How do you prevent unnecessary re-renders in Zustand?",
        options: [
          "Wrap every component with React.memo",
          "Import the entire store object on every use",
          "Use selector functions to subscribe to specific state slices",
          "Avoid using hooks inside components",
        ],
        correctAnswer: 2,
      },
      {
        id: "q-2-3",
        question: "Which Zustand middleware enables persistent state across app restarts?",
        options: ["immer", "devtools", "persist", "subscribeWithSelector"],
        correctAnswer: 2,
      },
    ],
  },
  {
    id: "quiz-3",
    title: "DNA Replication & Transcription — Biology Quiz",
    reviewerId: MOCK_REVIEWER_ID_3,
    questions: [
      {
        id: "q-3-1",
        question: "Which experiment confirmed semi-conservative DNA replication?",
        options: [
          "Watson & Crick, 1953",
          "Meselson & Stahl, 1958",
          "Hershey & Chase, 1952",
          "Griffith, 1928",
        ],
        correctAnswer: 1,
      },
      {
        id: "q-3-2",
        question: "What enzyme synthesizes new DNA strands during replication?",
        options: ["RNA Polymerase", "Ligase", "Helicase", "DNA Polymerase"],
        correctAnswer: 3,
      },
      {
        id: "q-3-3",
        question: "In which direction does DNA Polymerase synthesize new strands?",
        options: ["3' to 5'", "5' to 3'", "Bidirectionally", "Only on the leading strand"],
        correctAnswer: 1,
      },
    ],
  },
];
