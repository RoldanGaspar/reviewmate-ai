# ReviewMate AI — Coding Rules (AI_RULES.md)

This document establishes standard engineering protocols, directory rules, and architecture constraints for developers and AI agents working on the **ReviewMate AI** codebase.

---

## 📐 1. Architecture & Design Philosophy
1.  **Modular Feature First**: Every feature belongs in `src/features/<feature_name>`. Do not mix code between distinct features. Keep dependencies isolated.
2.  **Separate Concerns**:
    *   **UI/Presentational Layer**: Screens and components (pure layout, visuals, and UI event triggers).
    *   **State & Logic Layer**: Zustand stores or React Hooks handling application state, memoization, and data mutations.
    *   **Service Layer**: Independent utility scripts or client wrappers handles database or API calls (e.g. `reviewerService.ts`).
3.  **Strict TypeScript**:
    *   No `any`. Use strict, descriptive types and interfaces.
    *   Ensure type definitions in `src/types/index.ts` align exactly with backend types in `src/types/database.types.ts`.
4.  **No Hardcoded Values**:
    *   Centralize layout metrics, color tokens, and font-families. Reference `COLORS`, `SPACING`, and helper constants from `src/constants/` or `src/theme/`.

---

## 📦 2. Directory Rules
*   **Creating a New Feature**: Initialize it with a standardized layout:
    ```bash
    features/new-feature/
    ├── components/    # Reusable UI controls exclusive to this feature
    ├── screens/       # Top-level screen layouts
    ├── hooks/         # Custom React hooks managing states or side-effects
    ├── services/      # REST API or DB query layers
    ├── store/         # Exclusive Zustand stores
    └── types/         # Domain models specific to this feature
    ```
*   **Shared Assets**: Global components (e.g., specialized inputs, container wrappers) belong in `src/components/`, not in specific features.

---

## 🎨 3. Styling & UI Conventions
*   **Aesthetic Priority**: Ensure layouts feel modern, sleek, and highly interactive.
    *   Use smooth, curated colors instead of generic RGB combinations.
    *   Enforce a clean glassmorphism aesthetic, sleek shadows, rounded borders (`borderRadius: 12` or `16`), and clear typography hierarchies.
*   **Style Props Typing**: When defining a custom component that accepts a `style` or `contentContainerStyle` prop, always type it with React Native's `StyleProp<ViewStyle>` or `StyleProp<TextStyle>` instead of a plain `ViewStyle` or `TextStyle` object to fully support array composition of styles.
*   **Layout Safety**: Always use `ScreenContainer` or wrap views in `SafeAreaView` from `react-native-safe-area-context` to prevent visual overlaps on modern physical screens.
*   **Keyboard Handling**: Use `KeyboardAvoidingView` appropriately on forms to ensure inputs remain fully interactive during focus.
*   **Feedback & States**: Every transaction (loading, network delay, empty query, error states) must present a corresponding loading indicator, user-friendly error message, or empty illustration state.

---

## ⚡ 4. State Management Guidelines
*   **Global States**: Store core application parameters, authenticated accounts, shared lists, and persistent metrics in the root store (`src/store/app.store.ts`).
*   **Local UI / Form States**:
    *   Use React's standard `useState` for simple component inputs and toggles.
    *   Use feature-specific stores (e.g., `useNoteDraftStore`) when forms consist of multi-step processes or draft caches that must survive screen switching.
*   **Encrypted Storage**: Sensitive authentication tokens, user passwords, and critical private configurations MUST use `SecureStore` (`expo-secure-store`). Never put confidential identifiers in unencrypted `AsyncStorage`.

---

## 🔒 5. Database & Supabase Interaction
1.  **Row Level Security (RLS)**: Always verify that RLS is active on any new database tables. No data mutation should be allowed without confirming permissions.
2.  **Explicit User Filtering**: In addition to RLS mechanisms, client-side queries must explicitly apply `.eq('user_id', user.id)` filters to prevent query leakage.
3.  **Automatic Timestamps**: Let triggers manage the calculation and updating of `updated_at` properties automatically in Postgres rather than depending on client clocks.

---

## 🚀 6. Performance & Optimizations
*   **List Rendering**: Use React Native's `<FlatList>` or Shopify's `<FlashList>` with a properly defined `keyExtractor`. Never map long arrays inside simple `<ScrollView>` wrappers due to layout memory leakage.
*   **Minimize Re-renders**: Wrap intensive computations in `useMemo` and heavy callback functions in `useCallback` when passing them down to memoized child components.
*   **Resource Management**: Optimize image loadings by using `expo-image` for progressive loading support, native caching, and performance optimization on low-end hardware.
