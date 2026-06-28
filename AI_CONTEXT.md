# ReviewMate AI — Project Brain (AI_CONTEXT.md)

Welcome to the AI Context document for **ReviewMate AI**! This acts as the central intelligence repository and source of truth for the codebase, architecture, dependencies, and state management.

---

## 📌 Project Overview
**ReviewMate AI** is a production-grade universal mobile study application designed for seamless test preparation and memory retention. It lets users paste study materials (raw text, slides, textbook chapters), which the AI then analyzes to generate comprehensive review packages:
1. **Interactive Summaries & Takeaways**: High-impact text blocks highlighting key terms and core concepts.
2. **Interactive Flashcard Decks**: Question-and-answer pairs with flipping functionality and progress tracking.
3. **Practice Quizzes**: Multiple-choice quizzes to measure recall, record performance, and track analytics.

---

## 🛠️ Technology Stack & Dependencies

The app is built using modern cross-platform mobile standards:

*   **Framework**: [Expo Go](https://expo.dev) / React Native (Expo SDK `~54.0.33`, React Native `0.81.5`)
*   **Navigation**: React Navigation & Expo Router (SDK `~54` native router layout)
*   **State Management**: [Zustand](https://github.com/pmndrs/zustand) (`^5.0.13`) for highly performant global and local feature stores.
*   **Database & Auth**: [Supabase](https://supabase.com) (`^2.106.0`) with Row Level Security (RLS) policies.
*   **Persistence**: SecureStore (`expo-secure-store`) for encrypted token storage, and AsyncStorage (`@react-native-async-storage/async-storage`) for non-sensitive caches.
*   **Animation**: `react-native-reanimated` (`~4.1.1`) and `react-native-gesture-handler`.
*   **Language**: Strict TypeScript (`~5.9.2`).

---

## 🗃️ Database Architecture (Supabase)

The cloud sync layer uses Supabase to persist user-saved reviewers under Row Level Security. 

### `public.reviewers` Table Schema
```sql
CREATE TABLE IF NOT EXISTS public.reviewers (
  id          uuid            PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid            NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       text            NOT NULL,
  subject     text,
  summary     text,
  content     jsonb           NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz     NOT NULL DEFAULT now(),
  updated_at  timestamptz     NOT NULL DEFAULT now()
);
```

### 🔒 Security & RLS Policies
Row-Level Security (RLS) is enabled to isolate user data so that authenticated accounts can only view or mutate their own reviewers:
*   **SELECT**: `auth.uid() = user_id`
*   **INSERT**: `auth.uid() = user_id`
*   **UPDATE**: `auth.uid() = user_id`
*   **DELETE**: `auth.uid() = user_id`
*   **Triggers**: Automatic `updated_at` timestamps managed via a PL/pgSQL function.
*   **Authentication Token Storage**: Fully integrated via custom `ExpoSecureStoreAdapter` passing tokens directly to the Supabase client.

---

## 🗂️ Core Folder Structure

The project strictly adheres to a **modular feature-based architecture**:

```bash
testProject101/
├── src/
│   ├── app/                 # Root Expo Router entry points and routes
│   ├── components/          # Reusable UI elements (Button, Card, Input, AppText)
│   ├── constants/           # Centralized layout values, color tokens, and theme settings
│   ├── features/            # Feature-Specific Modules
│   │   ├── auth/            # Auth logic, sign-up/login screens, stores
│   │   ├── flashcards/      # Decks, swipe actions, study sessions, state management
│   │   ├── home/            # Dashboard widgets, stats summary, recent actions
│   │   ├── profile/         # Avatar customization, account preferences, user settings
│   │   ├── quiz/            # Multiple choice screens, progress cards, score tracking
│   │   └── reviewer/        # AI Note input, text parser, markdown sheet editor
│   ├── hooks/               # App-wide utility hooks
│   ├── lib/                 # Core client configuration (supabase.ts, mockData.ts)
│   ├── services/            # Base API services
│   ├── store/               # Global stores (e.g. app.store.ts for statistics and core memory cache)
│   ├── theme/               # Global style utilities and fonts
│   ├── types/               # TypeScript declarations (database types and domain models)
│   └── utils/               # Formatting, helpers, and general utilities
```

### Modular Feature Blueprint
Each directory within `src/features/*` must self-contain its logic:
*   `components/`: UI widgets isolated to this feature.
*   `screens/`: Top-level screen components.
*   `hooks/`: Feature-specific lifecycle or custom React hooks.
*   `services/`: Communication layer for backend queries.
*   `types/`: Domain-specific types.
*   `store/`: Feature-specific Zustand stores (e.g. `useNoteDraftStore`).

---

## 🧠 State & Data Flows

### 1. Global App Store (`src/store/app.store.ts`)
Tracks global parameters, cached reviewer arrays, current user state, and aggregate statistics:
*   `stats`: Total cards studied, quiz sessions count, average accuracy, and study streak.
*   `reviewers`, `flashcards`, `quizzes`: Memory arrays holding seeded or fetched items.
*   `recordQuizResult()`: Performance-tracking action updating global statistics using running-average formulas.

### 2. Reviewer Generator Flow
1. **Draft Capture**: `useNoteDraftStore` manages active title, raw markdown contents, category tags, and validation states.
2. **AI Simulation**: `reviewerService` processes draft materials, splitting content dynamically, highlighting keywords, generating flashcard questions, and formatting multiple-choice options.
3. **Draft Clean**: Upon generation success, draft stores are cleared, and the items are committed to the global store cache and Supabase backend.
