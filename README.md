# Water (AquaFlow) — Smart Hydration & Daily Routine Assistant

An offline-first hydration tracker and daily routine reminder app built with **React Native (0.89.0)**, **TypeScript**, **Kotlin** native Android alarms, and **Vite + React Native Web** for browser preview.

---

## Build Output Locations

| Target | Exact Path |
|---|---|
| Google Play Store App Bundle (`.aab`) | `C:\Users\Chowdary\Desktop\Project\Water\android\app\build\outputs\bundle\release\app-release.aab` |
| Android Release `.apk` | `C:\Users\Chowdary\Desktop\Project\Water\android\app\build\outputs\apk\release\app-release.apk` |
| Android Debug `.apk` | `C:\Users\Chowdary\Desktop\Project\Water\android\app\build\outputs\apk\debug\app-debug.apk` |
| Windows Desktop `.exe` | `C:\Users\Chowdary\Desktop\Project\Water\windows\build\AquaFlow.exe` |
| Web Production Bundle (`dist/`) | `C:\Users\Chowdary\Desktop\Project\Water\dist\index.html` |

---

## Key Features

- **Personalized Daily Hydration Setup:** Calculates daily water targets (in ml and glasses) from wake time, bedtime, age, and weight (`src/domain/hydration`), with a gentle river-flow ambiance (`startWaterFlowSound`).
- **Today Dashboard & Missed-Schedule Sync:** Animated `ProgressRing`, `GlassCounter`, quick-log & undo controls, plus automatic missed-slot rebalancing (`rebalanceHydrationSchedule`) with a dedicated Dashboard sync card (`src/screens/Dashboard`).
- **Monthly Water Calendar:** Full month calendar with goal-met / in-progress day indicators and a selected-day result block showing completion percentage, glasses, and intake logs (`src/screens/WaterTracker`, `useMonthlyWaterHistory`).
- **Cycle Completion Celebration:** Automatic celebratory modal (`CycleCelebrationModal`) with animated particle burst and daily stats when the daily water goal is reached.
- **Reliable Native Android Alarms:** Scheduled via Android `AlarmManager` (`AlarmScheduler.kt`, `AlarmReceiver.kt`), automatically restored after reboot/update/time-change (`BootReceiver.kt`), with notification channels (`ChannelSetup.kt`) and optional Android Text-to-Speech announcements (`SpeechBridge.kt`).
- **Alert-Only Wake & Bedtime Alarms:** Dedicated Wake-Up and Bedtime routine/sleep alerts (`WakeBedAlarmCard`, `AlarmOverlayModal`) alongside interval hydration reminders.
- **Ocean Wave River & Fish Footer:** Seamless sinusoidal ocean wave flow (`react-native-svg`) with 4 distinct animated fish species (`clownfish`, `tang`, `koi`, `angelfish`) rendered identically across Web, Windows `.exe`, and Android `.apk` on mid/large screens (`RiverWater.tsx`).
- **Offline-First & Private:** All profile, intake, and reminder data stays on-device with no required account, no ads, and no tracking.
- **Light & Dark Themes:** Full theme support (`src/ui/theme`) plus multi-screen navigation (`Splash`, `Onboarding`, `Dashboard`, `WaterTracker`, `Routine`, `Settings`, `SignIn`).

---

## App Icon & Branding

- **Master Icon (1024×1024):** `assets/icon-isometric-1024.png` — transparent-background 3D isometric glass of water with surface ripples and bubbles.
- **Play Store Icon (512×512):** `assets/play-store-icon-512.png`
- **Windows Desktop Icon:** `assets/icon-isometric.ico`
- **Android Launcher Icons:** `android/app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png` and `ic_launcher_round.png`
- **Web Favicon & Touch Icon:** `public/favicon.png`, `public/icon-192.png`

---

## Tech Stack

| Area | Technology |
|---|---|
| Mobile Framework | React Native `0.89.0` (New Architecture / Hermes), React `19.3.0` |
| Vector Graphics | `react-native-svg` `15.16.2` (shared across Android, iOS, Web, and `.exe`) |
| Language | TypeScript `6.0.3` |
| State Management | Zustand `5.1.0` (`src/store/useAppStore.ts`) |
| Navigation | `@react-navigation/native` `7.x`, `native-stack`, `bottom-tabs` |
| Native Android | Kotlin `2.3.21`, `minSdk 24`, `compileSdk 37`, `targetSdk 37` |
| Web & Windows Desktop | Vite `8.4.2`, `react-native-web` `0.21.4`, C# standalone launcher (`AquaFlow.exe`) |
| Testing & Quality | Jest `29.6.3`, `@testing-library/react-native`, ESLint, `tsc` |

---

## Project Structure

```text
Water/
├── App.tsx                         # Root React Native entrypoint
├── index.js / index.html           # Native & Web entrypoints
├── package.json                    # Scripts and dependencies
├── PRIVACY_POLICY.md               # App privacy policy for Play Store
├── assets/
│   ├── icon-isometric-1024.png     # Master transparent isometric water-in-glass icon
│   ├── icon-isometric.ico          # Multi-size Windows .exe icon
│   └── play-store-icon-512.png     # 512×512 Play Store listing icon
├── public/                         # Web favicon & icons
├── scripts/
│   └── build-exe.ps1               # Windows standalone .exe build script
├── windows/
│   ├── AquaFlowLauncher.cs         # Self-contained C# desktop launcher
│   └── build/AquaFlow.exe          # Built Windows desktop executable
├── src/
│   ├── app/                        # App root, DI container
│   ├── auth/                       # AuthProvider, session & authGuard
│   ├── components/
│   │   ├── common/                 # Button, Card, Badge, Modal, Switch, TextField, FadeInView, Icon
│   │   ├── feedback/               # Toast, LoadingState, ErrorView
│   │   ├── layout/                 # ScreenContainer, Header, Footer
│   │   ├── routine/                # IntervalAlarmCard, WakeBedAlarmCard, ReminderCard, TimePickerField, AlarmOverlayModal
│   │   └── water/                  # ProgressRing, GlassCounter, IntakeHistoryItem, RiverWater, CycleCelebrationModal
│   ├── database/                   # Client, migrations, repositories
│   ├── domain/                     # Pure TypeScript: hydration, schedule, units, model
│   ├── hooks/                      # Custom React hooks
│   ├── i18n/                       # Localization helpers
│   ├── navigation/                 # Root & MainTabs navigators
│   ├── platform/                   # Platform ports & adapters (alarms, notifications, voice, ai, identity)
│   ├── screens/                    # Splash, Onboarding, Dashboard, WaterTracker, Routine, Settings, SignIn, NotFound
│   ├── services/                   # Application use cases (hydration, profile, reminders, settings, export, ai)
│   ├── store/                      # Zustand store
│   ├── ui/                         # Design tokens, light/dark themes, useResponsive()
│   └── utils/                      # Time formatting & helpers
├── android/
│   ├── keystore.properties.example # Release signing template
│   └── app/
│       ├── build.gradle            # Release signing & ProGuard/R8 config
│       ├── proguard-rules.pro      # Keep rules for com.water.* and React Native
│       └── src/main/java/com/water/
│           ├── alarm/              # AlarmScheduler.kt, AlarmReceiver.kt, AlarmStore.kt
│           ├── boot/               # BootReceiver.kt
│           ├── bridge/             # WaterAlarmModule.kt, WaterAlarmPackage.kt
│           ├── notifications/      # ChannelSetup.kt
│           └── voice/              # SpeechBridge.kt
├── fastlane/metadata/android/en-US/ # Play Store title, descriptions, & changelog
├── docs/
│   ├── STRUCTURE.md                # Module layout notes
│   └── PLAY_STORE_RELEASE.md       # Step-by-step Play Store publishing guide
└── __tests__/                      # Unit & component tests
```

---

## Architecture & Layer Rules

Dependencies point inward:

`Screens / Components` → `Store (Zustand)` → `Services` → `Domain (pure TS)` ← `Database / Platform Adapters`

- `src/domain/` has zero React, Android, or database imports.
- `src/screens/` and `src/components/` do not import directly from `src/database/`, `src/platform/`, or `src/services/`.
- Native Android alarms (`AlarmManager` + `BootReceiver`) operate independently of the JS process.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 22.11.0` and **pnpm**
- **Android Studio / Android SDK** (for Android builds)
- **JDK 17+**

### Install Dependencies

```bash
pnpm install
```

### Run on Web (Vite)

```bash
pnpm web
```

### Run on Android

```bash
pnpm android
```

### Run on iOS

```bash
pnpm ios
```

---

## Scripts, Tests & Verification

| Command | Description |
|---|---|
| `pnpm test` | Run Jest unit & component tests (`__tests__/`) |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint across the codebase |
| `pnpm web:build` | Build production web bundle into `dist/` |
| `pnpm windows:build` | Build standalone Windows `windows/build/AquaFlow.exe` |
| `pnpm start` | Start Metro bundler |

---

## Google Play Store Publishing

All required release configuration, privacy documentation, store listing metadata, and icon assets for **Dot Phoenix Solutions** (`com.dotphoenixsolutions.aquaflow`, `v1.0.0`) are included in this repository. See [docs/PLAY_STORE_RELEASE.md](docs/PLAY_STORE_RELEASE.md) for the full step-by-step checklist, including:

1. Creating your upload keystore (`keytool`) and `android/keystore.properties` (from `android/keystore.properties.example`).
2. Building the signed Android App Bundle:
   ```bash
   cd android
   ./gradlew clean bundleRelease
   ```
   Output: `android/app/build/outputs/bundle/release/app-release.aab`
3. Using the official Privacy Policy (`https://www.dotphoenixsolutions.com/resources/privacy-policy`), Terms & Conditions (`https://www.dotphoenixsolutions.com/resources/terms-and-conditions`), and support email (`info@dotphoenixsolutions.com`) alongside `fastlane/metadata/android/en-US/` and `assets/play-store-icon-512.png`.
