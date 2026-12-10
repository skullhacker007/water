# Project Structure

- `src/app/` — Application root providers (`App.root.tsx`) and dependency injection container (`container.ts`).
- `src/navigation/` — React Navigation stacks, bottom tabs, route constants, and `RootNavigator.tsx`.
- `src/screens/` — Layout-only screen modules (`Onboarding`, `Dashboard`, `WaterTracker`, `Routine`, `Settings`, `SignIn`, `NotFound`).
- `src/components/` — Reusable presentational UI library (`common`, `layout`, `water`, `routine`, `feedback`).
- `src/ui/` — Design tokens (`colors`, `spacing`, `radius`, `typography`) and light/dark themes.
- `src/hooks/` — React hooks bridging UI to application services and Zustand store selectors.
- `src/auth/` — Optional Google Sign-In context provider, non-blocking `AuthGuard`, and session helpers.
- `src/services/` — Application use cases (`profile`, `settings`, `hydration`, `reminders`, `export`, `ai`).
- `src/platform/` — Port interfaces and platform/stub adapters (`alarms`, `notifications`, `voice`, `ai`, `identity`).
- `src/store/` — Zustand store slices for UI and session state only (no persistence logic).
- `src/database/` — SQLite client interface, schema definitions, forward-only migrations, and repositories.
- `src/domain/` — Pure TypeScript business logic (`model`, `units`, `hydration`, `schedule`) with zero framework/DB imports.
- `src/types/` — Shared application-level error and result types.
- `src/utils/` — Small pure utility helpers.
- `src/i18n/` — Localization bundles (`en.json`, `te.json`) and lookup helper.
- `android/app/src/main/java/com/water/` — Native Kotlin alarm, boot, notification channel, TTS, and React Native bridge stubs.
- `__tests__/` — Jest unit, repository, service, and component smoke tests mirroring `src/`.
