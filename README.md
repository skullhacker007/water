Debug APK: c:\Users\Chowdary\Desktop\Project\Water\android\app\build\outputs\apk\debug\app-debug.apk
Release APK: c:\Users\Chowdary\Desktop\Project\Water\android\app\build\outputs\apk\release\app-release.apk

# Water: Software Architecture

**Scope:** Android-only, offline-first routine assistant (React Native CLI, bare workflow, TypeScript, with Kotlin for native alarms).
**Status:** Proposed. Decisions marked ADR are final unless revisited in a new ADR.

---

## 1. Architectural principles

1. **Device is the system of record.** SQLite on the phone owns profile, settings, intake, and reminders. Nothing requires a network.
2. **Alarms do not depend on JavaScript being alive.** Reminder delivery runs in native Android code (AlarmManager, BroadcastReceiver, NotificationManager). The JS layer schedules and displays; it does not fire.
3. **AI and Google services are optional adapters.** No core path imports them. Removing them must not change reminder or tracking behaviour.
4. **Dependencies point inward.** UI → application services → domain → repositories/adapters. Domain code has no React, no Android, and no SQLite imports.
5. **Idempotent scheduling.** Every reminder has a deterministic alarm ID so rescheduling replaces rather than duplicates.

---

## 2. Context view

```
┌──────────────────────────── Android device ─────────────────────────────┐
│                                                                         │
│  ┌──────────── Water app process (JS/Hermes) ────────────┐              │
│  │ Screens → Store (Zustand) → Application services       │              │
│  │                              │                         │              │
│  │                    Repositories → SQLite (op-sqlite*)  │              │
│  │                              │                         │              │
│  │             Native bridge (TurboModule)                 │              │
│  └──────────────────────────────┬─────────────────────────┘              │
│                                 │                                        │
│  ┌──────────── Native Android (Kotlin) ──────────────────┐              │
│  │ AlarmScheduler → AlarmManager                          │              │
│  │ AlarmReceiver  → NotificationManager / Notifee         │              │
│  │ BootReceiver   → re-registers alarms                   │              │
│  │ TTS engine     → Android Text-to-Speech                │              │
│  └────────────────────────────────────────────────────────┘              │
│                                                                         │
│  Optional (online only, user-enabled):                                  │
│    Google Sign-In  ·  AI provider API (user-chosen)                     │
└─────────────────────────────────────────────────────────────────────────┘
```

\* SQLite library choice is recorded in ADR-003. The README names SQLite; the driver is an implementation detail.

**External systems:** none required. Google Sign-In and AI providers are optional outbound integrations.

---

## 3. Layers and modules

| Layer | Location | Responsibility | May import |
|---|---|---|---|
| Presentation | `src/screens`, `src/components`, `src/navigation` | Render state, dispatch intents | Store, application services, types |
| State | `src/store` | Zustand slices for UI/session state; no persistence logic | Application services, types |
| Application | `src/services/*` | Use cases: log water, create reminder, reconcile alarms, export data | Domain, repository interfaces, native-alarm interface |
| Domain | `src/domain` | Pure logic: hydration math, unit conversion, schedule generation, DST-safe time arithmetic | Nothing (pure TypeScript) |
| Data | `src/database` | Migrations, schema, repository implementations | Domain types, SQLite driver |
| Platform adapters | `src/platform/{alarms,notifications,voice,ai,identity}` | Interfaces plus implementations (native, web-preview stub, AI provider, Google) | Native modules, vendor SDKs |
| Native | `android/app/src/main/java/.../` | `alarm/`, `boot/`, `voice/`, `notifications/` | Android SDK only |

**Rules enforced by lint (ESLint `no-restricted-imports`):**
- `screens/` and `components/` may not import `database/`, `platform/`, or vendor SDKs.
- `domain/` may not import anything outside `domain/`.
- Only `platform/ai/` may import an AI SDK. Only `platform/identity/` may import Google Sign-In.

### Suggested folder layout

```
src/
  domain/
    hydration/          # totals, goal calculation, glass math
    schedule/           # reminder generation, sleep-window exclusion, DST handling
    units/              # cm/ft-in, kg conversions
    model/              # Profile, Settings, WaterEntry, Reminder, ReminderEvent
  database/
    client.ts           # open DB, enable foreign keys, WAL mode
    migrations/         # 0001_init.ts, 0002_..., ordered, each with up/down
    repositories/       # ProfileRepo, SettingsRepo, WaterRepo, ReminderRepo
  services/
    profile/            # onboarding and edit use cases
    hydration/          # logWater, undo, dailyTotal
    reminders/          # createReminder, reconcileAlarms, snooze, complete
    export/             # local JSON export (planned)
  platform/
    alarms/             # AlarmPort interface + NativeAlarmAdapter + WebStub
    notifications/      # NotificationPort + Notifee adapter
    voice/              # SpeechPort + Android TTS adapter
    ai/                 # AiProvider interface + GeminiAdapter (example) + NoopAdapter
    identity/           # IdentityPort + GoogleSignInAdapter + NoopAdapter
  store/                # Zustand slices
  screens/ components/ navigation/ types/ utils/
android/app/src/main/java/<pkg>/
  alarm/     AlarmScheduler.kt, AlarmReceiver.kt, AlarmStore.kt
  boot/      BootReceiver.kt
  voice/     SpeechBridge.kt (if native TTS wrapper is needed)
  notifications/  ChannelSetup.kt
  bridge/    WaterAlarmModule.kt (TurboModule / NativeModule)
```

---

## 4. Data architecture

### 4.1 Storage decisions

- **Engine:** SQLite only (no other database engine).
- **Driver:** a maintained SQLite library with synchronous or JSI access (ADR-003). Evaluate against the React Native version in use before adding it.
- **Journal mode:** WAL. **Foreign keys:** enabled on every connection.
- **Migrations:** numbered, forward-only in production, each with a test that runs from an empty DB and from every prior version.

### 4.2 Schema (refines README section 6)

```sql
CREATE TABLE user_profile (
  id              INTEGER PRIMARY KEY CHECK (id = 1),   -- single-user row
  age             INTEGER CHECK (age BETWEEN 5 AND 120),
  sex             TEXT CHECK (sex IN ('male','female','other','prefer_not_to_say')),
  height_cm       REAL,                                  -- store canonical metric
  weight_kg       REAL CHECK (weight_kg > 0),
  wake_time       TEXT NOT NULL,                         -- 'HH:MM' local
  bed_time        TEXT NOT NULL,
  preferred_language TEXT NOT NULL CHECK (preferred_language IN ('en','te','both')),
  created_at      INTEGER NOT NULL,                      -- epoch ms UTC
  updated_at      INTEGER NOT NULL
);

CREATE TABLE app_settings (
  id                   INTEGER PRIMARY KEY CHECK (id = 1),
  glass_size_ml        INTEGER NOT NULL DEFAULT 250 CHECK (glass_size_ml BETWEEN 50 AND 1000),
  daily_water_goal_ml  INTEGER CHECK (daily_water_goal_ml IS NULL OR daily_water_goal_ml > 0),
  goal_is_manual       INTEGER NOT NULL DEFAULT 0,       -- 1 = user-set, 0 = estimated
  voice_enabled        INTEGER NOT NULL DEFAULT 0,
  sound_enabled        INTEGER NOT NULL DEFAULT 1,
  vibration_enabled    INTEGER NOT NULL DEFAULT 1,
  reminders_enabled    INTEGER NOT NULL DEFAULT 1,
  ai_provider          TEXT,                              -- NULL = AI off
  updated_at           INTEGER NOT NULL
);

CREATE TABLE water_entries (
  id          INTEGER PRIMARY KEY,
  amount_ml   INTEGER NOT NULL CHECK (amount_ml > 0),
  recorded_at INTEGER NOT NULL,                           -- epoch ms UTC
  local_day   TEXT NOT NULL,                              -- 'YYYY-MM-DD' in device zone at write time
  deleted_at  INTEGER                                     -- soft delete supports undo
);
CREATE INDEX idx_water_local_day ON water_entries(local_day) WHERE deleted_at IS NULL;

CREATE TABLE reminders (
  id              TEXT PRIMARY KEY,                       -- UUID; also seeds alarm request code
  title           TEXT NOT NULL,
  reminder_type   TEXT NOT NULL CHECK (reminder_type IN ('wake','hydration','sleep_prep','bedtime','custom')),
  scheduled_time  TEXT NOT NULL,                          -- 'HH:MM' local
  repeat_rule     TEXT NOT NULL DEFAULT 'daily',
  enabled         INTEGER NOT NULL DEFAULT 1,
  voice_enabled   INTEGER NOT NULL DEFAULT 0,
  generated_from  TEXT NOT NULL DEFAULT 'auto' CHECK (generated_from IN ('auto','user')),
  created_at      INTEGER NOT NULL,
  updated_at      INTEGER NOT NULL
);

CREATE TABLE reminder_events (
  id            INTEGER PRIMARY KEY,
  reminder_id   TEXT NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
  scheduled_for INTEGER NOT NULL,                         -- epoch ms UTC of the fire time
  event_status  TEXT NOT NULL CHECK (event_status IN ('fired','completed','snoozed','dismissed','skipped','missed')),
  completed_at  INTEGER,
  UNIQUE (reminder_id, scheduled_for)                     -- idempotency guard
);

CREATE TABLE schema_meta (version INTEGER NOT NULL);
```

**Design notes**
- **Single-row tables** (`user_profile`, `app_settings`) are enforced with `CHECK (id = 1)`. This matches a single-user, on-device model.
- **Time storage:** timestamps for events are epoch-ms UTC. Schedule times are local `HH:MM` strings, because "9:00 AM" must stay 9:00 AM across DST and time-zone changes. Conversion happens in `domain/schedule`.
- **`local_day`** is written at insert time. Daily totals never recompute from timestamps with a different zone, so history stays stable if the user travels.
- **Soft delete** on water entries makes undo a state change, not data loss, and supports the "preserve historical totals" requirement.
- **`UNIQUE (reminder_id, scheduled_for)`** is the database-level guard for "avoid duplicate notifications."
- **`ai_provider`** stores only the provider identifier. The API key is never stored in SQLite (see section 7).

---

## 5. Key runtime flows

### 5.1 Logging water
1. Dashboard dispatches `logWater(amount)`.
2. `services/hydration` writes a `water_entries` row with `local_day` computed from the device zone.
3. Store updates the day total from the repository (single source of truth), not from a local counter.
4. Undo sets `deleted_at`. The same service path recomputes totals.

### 5.2 Creating or editing a reminder
1. `services/reminders` validates the input (time format, sleep-window overlap unless the user confirms).
2. `ReminderRepo` writes the row.
3. `reconcileAlarms()` computes the desired set of alarms for the next N days from `domain/schedule`, diffs it against the current set, then calls `AlarmPort.cancel(id)` and `AlarmPort.schedule(id, epochMs, payload)` as needed.
4. Each alarm's request code is derived from `reminders.id` and the fire time, so repeated calls are idempotent.

### 5.3 Alarm firing (fully native, app may be closed)
1. `AlarmManager` fires a broadcast PendingIntent to `AlarmReceiver`.
2. `AlarmReceiver` reads the payload, posts the notification via the channel created in `ChannelSetup`, and speaks the text if voice is enabled and sound/silent rules allow.
3. The receiver writes a `fired` row to `reminder_events` through a small native SQLite write or a queued event file that the JS side drains on next launch. (ADR-005 decides which.)
4. Notification actions (complete, snooze, dismiss) are handled natively and update `reminder_events`. Snooze calls `AlarmScheduler` directly, so it works without JS.

### 5.4 Reboot, app update, time or time-zone change
- `BootReceiver` (on `BOOT_COMPLETED` and `LOCKED_BOOT_COMPLETED` if direct-boot support is needed) re-runs the native reschedule from the alarm store.
- `ACTION_TIME_CHANGED`, `ACTION_TIMEZONE_CHANGED`, and `MY_PACKAGE_REPLACED` trigger `reconcileAlarms()`.
- On app start, `reconcileAlarms()` runs once as a safety net.

### 5.5 Alarm store on the native side
AlarmManager has no query API, so the native layer keeps its own small record of registered alarms (request code, fire time, reminder ID) in a private file or table. The source of truth for *what should exist* is still SQLite; the native store records *what was registered* so cancellation and reboot restore are exact.

---

## 6. Platform interfaces (TypeScript)

```ts
// platform/alarms/AlarmPort.ts
export interface AlarmPort {
  schedule(req: { id: number; fireAtEpochMs: number; payload: ReminderPayload }): Promise<void>;
  cancel(id: number): Promise<void>;
  cancelAll(): Promise<void>;
  listRegistered(): Promise<Array<{ id: number; fireAtEpochMs: number }>>;
  canScheduleExact(): Promise<boolean>;
  openExactAlarmSettings(): Promise<void>;
}

// platform/voice/SpeechPort.ts
export interface SpeechPort {
  speak(text: string, lang: 'en' | 'te'): Promise<void>;
  stop(): void;
  isAvailable(lang: 'en' | 'te'): Promise<boolean>;
}

// platform/ai/AiProvider.ts
export interface AiProvider {
  readonly id: string;
  complete(input: { prompt: string; context: AiContext }, signal?: AbortSignal): Promise<string>;
}
// AiContext is built by services/ai from an explicit, user-approved allowlist.
// Raw profile or health fields are never included by default.

// platform/identity/IdentityPort.ts
export interface IdentityPort {
  signIn(): Promise<{ userId: string; displayName?: string } | null>;
  signOut(): Promise<void>;
  current(): Promise<{ userId: string } | null>;
}
```

The web preview registers `WebAlarmStub` and `WebSpeechStub` that return `false` for availability and show a clear "not available in preview" message. They never pretend to schedule.

Dependency injection: a single `createContainer()` in `src/app/container.ts` wires adapters by platform and by feature flag. Tests inject fakes.

---

## 7. Security and privacy

| Concern | Decision |
|---|---|
| Sign-in | Google Sign-In only, optional. No username/password. Identity is never required for local features. |
| AI credentials | User-supplied key, stored via Android Keystore-backed storage. Documented as a personal-prototype model; a shared key needs a backend proxy, which is out of scope. |
| AI data egress | Explicit consent screen before first AI use. Only fields in the `AiContext` allowlist are sent. Health-related data is excluded unless the user opts in per request. |
| Local data | Stays in app-private storage. Android backup disabled for the DB (`android:allowBackup="false"` or explicit backup rules) so user data is not silently uploaded. |
| Export | Manual, user-initiated, to a file chosen via the system file picker. Never automatic. |
| Deletion | "Delete all local data" clears SQLite, the native alarm store, and cancels all alarms. |
| Logging | No profile, health, or prompt content in logs. Release builds strip debug logs. |
| Secrets | Nothing in source control. `.env` is git-ignored. |

---

## 8. Error handling and resilience

- **Repository errors** surface as typed errors (`StorageError`, `MigrationError`). The UI shows a recoverable message and offers retry; it never silently drops a log entry.
- **Alarm registration failure** (e.g., exact-alarm permission denied) falls back to inexact alarms with a visible banner and a link to settings. The app does not claim exact timing when it cannot deliver it.
- **Doze and OEM battery restrictions** are detected where possible (`PowerManager.isIgnoringBatteryOptimizations`). The app shows a guidance screen; it does not promise delivery.
- **AI errors** (missing key, offline, quota, 4xx/5xx) map to a single `AiUnavailable` result. Reminders and tracking never await AI.
- **Migration failure** aborts startup into a safe-mode screen with an export option. The DB file is backed up before any migration runs.

---

## 9. Testing strategy

| Level | Tooling | What it covers |
|---|---|---|
| Domain unit | Jest | Hydration math, unit conversion, schedule generation, sleep-window exclusion, DST transitions, local-midnight rollover |
| Repository / migration | Jest + SQLite in-memory | Each migration from empty and from every prior version; constraint checks; soft-delete undo |
| Service | Jest with fake ports | `reconcileAlarms` idempotency; logWater totals; AI fallback path |
| Component | React Native Testing Library | Dashboard states (empty, partial, goal reached, offline) |
| Native | JUnit + Robolectric | AlarmScheduler request-code stability, BootReceiver logic |
| Device | Manual + scripted on real hardware | Reboot, Doze, force-stop, permission denial, time-zone change, app update, exact-alarm revocation |
| Release | Signed AAB on internal track | Install, upgrade, data migration from previous build |

**CI gates (GitHub Actions or equivalent):** `pnpm typecheck`, `pnpm lint`, `pnpm test`, Android debug build, and the import-boundary lint rule.

---

## 10. Build, configuration, and release

- **Package manager:** pnpm, one lockfile. Node LTS pinned in `.nvmrc`/`engines`.
- **Build variants:** `debug`, `release`. Feature flags (`AI_ENABLED`, `GOOGLE_SIGNIN_ENABLED`) come from `build.gradle` / a typed config module, not runtime secrets.
- **Versioning:** `versionCode` increments every build; `versionName` follows SemVer. DB schema version is independent.
- **Signing:** upload key managed outside the repo. Play App Signing enabled.
- **Permissions declared:** `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM` (or `USE_EXACT_ALARM`, per ADR-006), `RECEIVE_BOOT_COMPLETED`, `VIBRATE`, `INTERNET` (only needed for optional features; verify whether it can be scoped by variant).

---

## 11. Architecture decision records

| ID | Decision | Status |
|---|---|---|
| ADR-001 | React Native CLI bare workflow, not Expo managed | Accepted (README) |
| ADR-002 | SQLite is the only database; no cloud DB, no sync | Accepted |
| ADR-003 | SQLite driver: choose a maintained, JSI-capable library compatible with the chosen RN version | Open: evaluate in Phase 1 |
| ADR-004 | Native AlarmManager + BroadcastReceiver for all firing and rescheduling | Accepted |
| ADR-005 | How native alarm receivers persist `reminder_events`: direct native SQLite write vs. queued file drained by JS | Open: prototype both in Phase 3 |
| ADR-006 | `SCHEDULE_EXACT_ALARM` vs `USE_EXACT_ALARM` based on Play policy for a reminder app | Open: confirm current policy before Phase 3 |
| ADR-007 | Google Sign-In is the only identity method and is optional | Accepted |
| ADR-008 | AI is provider-agnostic behind `AiProvider`; no core dependency | Accepted |
| ADR-009 | Voice (TTS) via Android engine only; no cloud speech | Accepted (README: offline core) |

---

## 12. Open questions

1. Should height and sex stay required at onboarding, or become optional with the goal set manually? (Affects `user_profile` constraints.)
2. Which AI provider(s) ship first, and does the user bring their own key for all of them?
3. Telugu TTS: confirm the target device has a Telugu voice; otherwise fall back to English text with a notice.
4. Direct-boot support needed (alarms before first unlock), or is post-unlock restore acceptable?

---

## 13. Phase mapping

| Phase (README) | Architecture deliverables |
|---|---|
| 0 Foundation | Folder layout, lint boundary rules, CI, container skeleton |
| 1 Profile and DB | Migrations 0001, repositories, domain units and conversions |
| 2 Tracking | `services/hydration`, dashboard store slice, local-day logic |
| 3 Native reminders | Kotlin alarm module, AlarmPort adapter, boot/time receivers, reconcile service, ADR-005/006 resolved |
| 4 Voice | SpeechPort, TTS adapter, silent-mode and overlap handling |
| 5 Identity and AI | IdentityPort, AiProvider, consent screen, AiContext allowlist |
| 6 Quality | Migration tests, device test matrix, privacy and deletion flows, release signing |