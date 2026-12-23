# Expo Sudoku App - Technical Documentation

## Project Overview

A feature-rich Sudoku mobile application built with React Native and Expo SDK 58. The app provides a complete Sudoku gaming experience with multiple difficulty levels, score tracking, statistics, sound effects, haptic feedback, and theme support.

**Version:** 1.2.0
**Platform:** iOS (minimum 16.4), Android, Web
**Bundle ID (iOS):** com.juancastro.sudokuapp
**Package (Android):** com.juancastro.sudokuapp
**Documentation Updated:** 2026-12-23

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Core Features](#core-features)
4. [Architecture](#architecture)
5. [State Management](#state-management)
6. [Routing](#routing)
7. [Database](#database)
8. [Theming](#theming)
9. [Game Logic](#game-logic)
10. [Custom Hooks](#custom-hooks)
11. [Components](#components)
12. [Constants](#constants)
13. [Utils](#utils)
14. [Scripts](#scripts)
15. [Assets](#assets)
16. [Development](#development)

---

## Tech Stack

### Core Framework

- **React:** 19.3.0
- **React Native:** 0.88.1 (strict TypeScript API — only root `react-native` exports; no deep imports)
- **Expo SDK:** 58.1.1
- **Expo Router:** 58.0.34 (File-based routing; no longer built on React Navigation)
- **TypeScript:** 6.0.3
- **Node:** ≥ 22.13 or ≥ 24.3 (SDK 58 requirement)

### State Management

- **Zustand:** 5.1.0

### Database

- **Expo SQLite:** 58.0.18
- **Drizzle ORM:** 0.45.4
- **Drizzle Kit:** 0.31.11

### Navigation

- **Expo Router:** File-based routing (Stack only). No `@react-navigation/*` packages are installed directly — removed during the SDK 56 upgrade (unused)

### UI & Styling

- **React Native SVG:** 15.16.0

### Native Features

- **Expo Haptics:** 58.0.8
- **Expo Audio:** 58.0.12
- **Expo Font:** 58.0.12
- **React Native Reanimated:** 4.7.1
- **React Native Worklets:** 0.13.0 (must match Reanimated — never exclude it from `expo install`)
- **React Native Gesture Handler:** 3.3.0 (not imported directly)
- **babel-preset-expo:** 58.0.28 (direct dependency — `babel.config.js` needs it at the root of `node_modules`)

### Storage & Export

- **Expo SQLite:** Primary persistence layer for all data
- **AsyncStorage:** 2.2.0 — used only during one-time migration
- **Expo Sharing:** For database backup export

### Localization

- **Expo Localization:** 58.0.5 (native module — device languages via `getLocales()`; config plugin `supportedLocales` en/es)
- **i18next:** 27.2 + **react-i18next:** 18.0 (pure JS)

### Monitoring

- **Sentry React Native:** 8.28.1 (managed by `expo install` like any SDK package — no `expo.install.exclude` anymore)

### Analytics

- **mixpanel-react-native:** 4.1.1 in **native mode** (real iOS/Android SDKs, `new Mixpanel(token, false)`). A legacy bridge module — runs through the New Architecture interop layer. Opt-in only, EU data residency (see [Analytics](#analytics-phase-2-2026-12))

### Testing

- **Jest:** 30.5 with `jest-expo` 58 preset + `@react-native/jest-preset` 0.88.1
- **React Native Testing Library:** 14.1.1 with `test-renderer` 1.3.2 (replaces `react-test-renderer`)
- **Maestro:** E2E flows in `.maestro/` (CLI installed separately, not an npm dep)

### Dependency rules (learned in the SDK 55 → 58 upgrade, 2026-12)

- Upgrade one SDK at a time: `npx expo install expo@~N.x.y`, then `npx expo install --fix`, then `npx expo-doctor` (target: 20/20)
- `@react-native/jest-preset` must equal the `react-native` version exactly — change it in `package.json` **before** `--fix`, or npm fails with ERESOLVE
- `test-renderer` minor line follows React's minor (React 19.3 → `test-renderer` 1.3)
- If `--fix` stops half-way with ERESOLVE against old versions, finish `package.json` by hand and regenerate the lockfile (`rm -rf node_modules package-lock.json && npm install`)
- Never run `npm audit fix --force`: it "fixes" by downgrading Expo to an old SDK
- `expo-modules-core` is no longer a direct dependency (Jest works without it since SDK 58)

---

## Project Structure

```
expo_sudoku_app/
├── app/                          # Screens (Expo Router)
│   ├── _layout.tsx              # Root layout, DB init, providers
│   ├── index.tsx                # Home/Welcome screen
│   ├── Game.tsx                 # Game route: guard + LevelGame / DailyGame (?level=N | ?daily=YYYY-MM-DD)
│   ├── Daily.tsx                # Daily challenge screen (streaks, play/continue/result, countdown)
│   ├── Stats.tsx                # Statistics screen
│   ├── Settings.tsx             # Settings screen
│   ├── Instructions.tsx         # Game instructions screen
│   └── DesignPreview.tsx        # Dev-only design token showcase (__DEV__ only)
│
├── components/                   # Reusable UI components
│   ├── grid/
│   │   ├── GameBoard.tsx        # Main game controller component
│   │   ├── FlyingNumber.tsx     # Overlay tile flying from pad to cell
│   │   ├── NumberCell.tsx       # Individual grid cell
│   │   └── NumberPad.tsx        # Number input pad (1–9)
│   ├── settings/
│   │   ├── SettingsBlock.tsx    # Settings container with all toggles
│   │   └── SettingsCard.tsx     # Individual setting row/card
│   ├── shared/
│   │   ├── AppText.tsx          # Text wrapper with allowFontScaling={false}
│   │   ├── ButtonBack.tsx       # Back navigation button
│   │   ├── ButtonNav.tsx        # Menu/navigation button
│   │   ├── ConfirmationModal.tsx # Multi-purpose modal (confirm + game-complete)
│   │   ├── ErrorBoundary.tsx    # Class component error boundary
│   │   ├── GradientBackground.tsx # View with theme background + gradient
│   │   └── NotificationModal.tsx # Toast-style notifications
│   ├── stats/
│   │   ├── GlobalScores.tsx     # Global stats grid
│   │   ├── GlobalStatsCard.tsx  # Individual global stat card
│   │   ├── ScoresByLevel.tsx    # Per-level stats list
│   │   └── LevelStatCard.tsx    # Expandable per-level stat card
│   ├── levels/
│   │   └── LevelBox.tsx         # Level selector on Home screen
│   └── daily/
│       └── DailyCard.tsx        # "Daily challenge" card on Home (above the levels)
│
├── modules/                     # Local native modules (Expo autolinking scans this folder)
│   └── daily-widget/            # Home-screen widget (Phase 3) — see "Home-screen widget"
│       ├── index.ts             # requireOptionalNativeModule("DailyWidget") → setData(json)
│       ├── expo-module.config.json
│       ├── ios/                 # DailyWidgetModule.swift + DailyWidget.podspec (App Group writer)
│       ├── ios-widget/          # SwiftUI widget sources, copied into ios/ by the plugin
│       ├── plugin/              # withDailyWidgetIos.js — adds the widget target on prebuild
│       └── android/             # Module + Glance widget + receiver, manifest and res (merged, no plugin)
│
├── store/                       # State management & database
│   ├── store_zustand.ts         # Zustand stores (4 stores)
│   ├── schema.ts                # Drizzle ORM table schema (6 tables)
│   ├── dbServices.ts            # Database service layer
│   └── types.ts                 # Store type definitions
│
├── hooks/                       # Custom React hooks
│   ├── useGameBoard.tsx         # All game logic extracted from GameBoard component
│   ├── useHaptic.tsx            # Haptic feedback + persistence
│   ├── useLoadSound.tsx         # Audio playback
│   ├── useStyles.tsx            # Theme-aware style factory hook
│   ├── useTimer.tsx             # Game timer with score multiplier
│   └── useLevel.tsx             # Level config lookup
│
├── context/
│   └── ColorModeContext.tsx     # Dark/light theme provider
│
├── constants/
│   ├── colors.ts                # Color palettes (light/dark/shared/accent/schemes)
│   ├── dimensions.ts            # Screen dimensions and layout constants
│   ├── levels.ts                # Level config, getLevels(), TEST_LEVEL
│   ├── scoring.ts               # Scoring multiplier constants
│   ├── shadows.ts               # Box shadow presets
│   ├── textVar.ts               # Font size presets
│   ├── types.ts                 # Shared TypeScript types
│   └── initialGrid.ts           # EMPTY_GRID_STATE, numbersPad
│
├── i18n/
│   ├── index.ts                 # i18next init (device language, sync), SUPPORTED_LANGUAGES, getDeviceLanguage()
│   ├── language.ts              # loadStoredLanguage() / setAppLanguage() — SQLite-persisted choice
│   ├── i18next.d.ts             # Typed keys (CustomTypeOptions → typeof en)
│   └── locales/                 # en.ts (source of truth), es.ts (typed `typeof en`)
│
├── utils/
│   ├── gameLogic.ts             # Sudoku board gen & validation algorithms
│   ├── analytics.ts             # Mixpanel wrapper: typed events, consent, initAnalytics(), track()
│   ├── random.ts                # Seeded PRNG (FNV-1a hashSeed + mulberry32)
│   ├── daily.ts                 # Daily challenge: date keys, weekday level, seed, streaks, summary
│   ├── notes.ts                 # Notes (pencil marks): toggleNote(), clearNotesAfterPlacement()
│   ├── widget.ts                # getWidgetData() / getBoardProgress(): the JSON the home-screen widget reads
│   ├── widgetSync.ts            # startWidgetSync(): writes the widget data on start, daily-store and language changes
│   ├── formatters.ts            # formatSeconds(), formatNumber(), formatDateKey(), formatCountdown() — follow the app language
│   ├── migrateSettings.ts       # One-time AsyncStorage → SQLite migration
│   ├── databaseBackup.ts        # Export/share DB as JSON backup
│   └── declarations.d.ts        # Module type declarations
│
├── assets/
│   ├── fonts/                   # SpaceMono-Bold.ttf, SpaceMono-Regular.ttf (unused)
│   ├── images/
│   │   ├── splash/              # sudoku_icon_v2.png
│   │   └── icon/                # adaptive-iconv2.png
│   ├── screenshots/             # App Store / README screenshots (12 images)
│   ├── sounds/                  # select-3124.wav
│   └── svgs/                    # colorMode, sound, vibration SVG icons (+ index.ts)
│
├── docs/                        # GitHub Pages site (landing, support, privacy, terms)
│   ├── index.html               # Landing page
│   ├── support.html             # Support / FAQ page
│   ├── app-privacy-policy.html  # Privacy policy
│   └── app-terms-&-conditions.html # Terms & conditions
│
├── __test__/                    # Jest unit tests (see Testing section)
│   ├── components/              # ConfirmationModal, DailyCard, FlyingNumber, GameBoard, LevelBox, LevelStatCard, NumberCell, NumberPad, ScoresByLevel, SettingsBlock
│   ├── hooks/                   # useGameBoard, useHaptic, useLevel, useLoadSound, useTimer
│   ├── i18n/                    # i18n
│   ├── store/                   # dbServices, dailyStore, gameScoresStore
│   └── utils/                   # analytics, daily, formatters, gameLogic, notes, random, widget, widgetSync
│
├── __mocks__/                   # Jest module mocks: useStyles, ColorModeContext, expo_audio, expo_localization, mixpanel_react_native, reanimated
│
├── .maestro/                    # Maestro E2E flows: smoke, gameplay, settings, stats, daily
│
├── .claude/                     # Claude Code project tooling (gitignored): guard-writes hook, skills, commands
├── .claude-context/             # Living session docs (gitignored): TERMINAL_COMMANDS.md, SESSION_NOTES.md, archive/
│
├── .eas/workflows/               # EAS Workflows CI/CD pipeline (see Development section)
│   ├── ci-fast.yaml             # Lint + typecheck + Jest
│   ├── e2e-tests.yaml           # iOS + Android e2e-profile builds
│   └── release.yaml             # Production build + store submit
│
└── Configuration files
    ├── app.json                 # Expo config (plugins, splash, typed routes)
    ├── eas.json                 # EAS Build profiles (development, preview, production)
    ├── package.json             # Dependencies
    ├── tsconfig.json            # TypeScript config (strict, jsx, @/* alias)
    ├── babel.config.js          # babel-preset-expo + inline-import (.sql)
    ├── metro.config.js          # getSentryExpoConfig + SVG transformer + .sql source extension
    ├── jest.config.js           # jest-expo preset, __test__ match, module mocks
    ├── drizzle.config.ts        # Drizzle ORM config
    └── eslint.config.js         # Expo ESLint config
```

---

## Core Features

### Sudoku Gameplay

- **4 Difficulty Levels:** Easy, Medium, Hard, Expert
- **Level Lock:** Easy and Medium are always open; Hard and Expert unlock after completing `LEVEL_UNLOCK_GAMES` (3) games on the previous level. A locked card shows "🔒 Complete 3 games to unlock"; tapping it opens a modal with progress (`N/3`). Logic in `isLevelLocked()` (`constants/levels.ts`), used by `LevelBox` and `app/index.tsx`
- **First launch = consent, then onboarding:** Home's `firstLaunchStep` state (`"consent" | "onboarding" | null`, starts `null`). If no analytics consent is stored (`getStoredConsent() === null`) → the consent modal; its answer is saved (`saveAnalyticsConsent`) and then the onboarding check runs. Both modals share **one** `ConfirmationModal` slot chosen by a ternary (same component type in the same position → React keeps the `<Modal>` mounted and only swaps props): iOS can't present a Modal while another one is dismissing, so two separate modals would lose the second one. Don't split them back into two
- **Onboarding Modal:** "Welcome to SUDOKU" modal on Home, shown after reading `hasSeenOnboarding` from SQLite (module-level `shouldShowOnboarding()`) — only while the player has no finished games (`globalScores.totalGames === 0`, read once with `useGameScoresStore.getState()`; stats are loaded before Home renders). "Show me how!" sets `hasSeenOnboarding="true"` and opens Instructions → never shown again. "Let's play!" sets it to `"false"` and only closes it → shown again on the next launch. The check is `!== "true"` on purpose: the stored `"false"` is a non-empty (truthy) string, so `!value` would hide it too. Maestro flows wait for `"SUDOKU|Let's play!|No thanks"` and tap "No thanks" and "Let's play!" as `optional` (on a fresh install the modals cover Home, and iOS hides "SUDOKU" behind them)
- **Board Generation:** Backtracking algorithm with configurable cell removal, unique solution guaranteed
- **Solution-based Validation:** Player input compared against pre-generated solution (not board rules)
- **Clue System:** Spend points to reveal a cell (cost: 3 × factor); highlighted number on pad auto-clears after 5 seconds
- **Scoring:** Base points × factor, bonus for completing rows/cols/grids
- **Error Tracking:** Streak breaks if errors exceed 3; wrong number deselects the current cell
- **Timer:** Tracks duration; every 30s increases the time penalty multiplier
- **Home-screen widget (Phase 3, iOS + Android, small size):** today's daily status (not played / in progress N% / done) + 🔥 current streak; tap opens `/Daily`. Follows the app language and the phone's dark mode. Details in [Home-screen widget](#home-screen-widget-phase-3)
- **Notes (pencil marks):** the "✏️ Notes" toggle (clue row) switches the pad to notes: a number adds/removes a small note in the selected empty cell. Free (no points, no errors, never validated). Stays on until turned off; starts off in every game; using a clue turns it off. Placing a correct number auto-removes it from the notes of its row, column and box. Saved with the game (level and daily)
- **Pause:** tapping the timer ("⏸ MM:SS") stops it and opens a "Paused" modal with **Resume**; the board's numbers are hidden while paused (no free thinking time). Auto-pauses when the app leaves the foreground (`background` / `inactive`) — only while the timer is running (not before the first move, not after the game is complete)
- **Resume Game:** Save in-progress game and continue later via `savedGamesService`
- **Cell Selection:** Any cell (filled or empty) can be selected; filled cells cannot be changed; selecting a filled cell highlights all other cells on the board with the same number; empty cells highlight row/col/3×3 grid on levels 1–2 only; pressing a number pad button while a non-editable cell is selected deselects the cell, highlights all cells with that number, and shows "Select an empty cell first"
- **Accessibility:** `accessibilityLabel`, `accessibilityHint`, `accessibilityRole` on all interactive elements

### Daily Challenge (Phase 1, 2026-12)

- **Same board for everyone each day:** seed `"daily-v1-" + dateKey` → `createSeededRandom` → `generatesBoard(difficulty, random)`. `dateKey` = `"YYYY-MM-DD"` from the device's **local** date (`getDateKey`); calendar math (`addDays`, weekday) in UTC so DST never shifts a day
- **`DAILY_GENERATOR_VERSION`** (`utils/daily.ts`): any change to `generatesBoard` / `solvedBoard` / `shuffle` / `random.ts` changes every daily board → bump it (players on different app versions would get different boards for the same day). Golden-value tests in `random.test` / `gameLogic.test` fail on purpose when the algorithm changes
- **Difficulty by weekday** (`getDailyLevel`): Mon–Tue Easy, Wed–Thu Medium, Fri–Sat Hard, Sun Expert. The daily ignores level locks
- **Own save slot:** one `daily_challenges` row per played day (resume the same day); never touches the normal "Continue" game (`savedGames`)
- **Separate stats:** completing the daily does **not** call `saveCompletedGame` (no global/level stats, no level records, no level-streak modal). Daily stats = current / best streak (from completed dates — `getStreaks`; current is alive while the last completion is today or yesterday), days completed, best time (`getDailySummary`; 0 never counts as a time)
- **After finishing:** result + countdown to local midnight, no replay
- **Flow:** Home `DailyCard` → `/Daily` → Play/Continue → `/Game?daily=<today>` → back / finish → `/Daily` (re-reads on focus). Only **today's** key is accepted; any other date or a completed day redirects to `/Daily`
- **Daily look on the board:** the header pill is solid accent "📅 Daily · <date>" (level games: tinted level pill); the dot keeps the level color
- Accepted edge cases: device clock decides the day (offline app); a game open at midnight finishes for the day it started; an unfinished daily from a past day can't be resumed (its row stays `in_progress` and doesn't count)

### Statistics & Scoring

- **Global Stats:** Total games, max points, perfect games, good games, completed games, total play time
- **Per-Level Stats:** Best time, average time, max points, total games, win streak. The average is **computed, not stored**: `gameScoresService.getAverageTimeByLevel()` (SQL `AVG(time_seconds) … GROUP BY level` over `gameScores`, rounded) → covers all past games, needs no migration, and "reset stats" clears it with `gameScores`. Drizzle's `avg()` returns a string (or `null`) → `Number()` + `Math.round`
- **Empty State:** Stats screen shows "No games yet" (🎯) until the first game is completed
- **Persistence:** All stats stored in SQLite via Drizzle ORM

### User Experience

- **Dark/Light Theme:** System-aware with manual override, persisted to SQLite
- **Haptic Feedback:** Two intensities (heavy, medium), user toggle, persisted
- **Sound Effects:** WAV file on cell interactions
- **Animations:** React Native Reanimated — correct number flies from the pad to its cell, completed row/col/box/number grows + spins after the landing, wrong number shakes its pad button, accordion cards in Stats, modal transitions. All respect the system Reduce Motion setting
- **Database Backup:** Export all scores as JSON via device share sheet

### Settings

- Color mode (light/dark)
- Language (English/Español) — 🌐 card toggles, persisted
- Vibration on/off
- Sound on/off
- Anonymous usage data on/off (analytics consent, `settings.analyticsOn` / `analyticsOff`)
- Reset statistics (confirmation modal; see SettingsBlock). The screen's `ScrollView` scrolls only when needed (`alwaysBounceVertical={false}`)

### Analytics (Phase 2, 2026-12)

- **Module:** `utils/analytics.ts` — the only file that imports `mixpanel-react-native`
- **Typed events:** `AnalyticsEvents` maps each event to its properties → `track("wrong_name", …)` or a missing property is a compile error. `track()` adds `language` (`i18n.language`) to every event; `initAnalytics` registers the super property `app_version`
- **Events (7):**

  | Event             | Where                                                                                        | Properties                                                          |
  | ----------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
  | `app_open`        | `initializeDB` after `initAnalytics`                                                         | `total_games`, `daily_status`                                       |
  | `game_started`    | `LevelGame` load paths in `Game.tsx` (new / resume / resume without save)                    | `level`, `resumed`                                                  |
  | `daily_started`   | `DailyGame` `load()`                                                                         | `level`, `resumed`                                                  |
  | `game_completed`  | `completeGame` (level mode), before `saveCompletedGame`                                      | `level`, `score`, `time_seconds`, `errors`, `clues_used`, `perfect` |
  | `daily_completed` | `completeGame` (daily), chained **after** `loadDaily()` (streak includes today)              | `level`, `score`, `time_seconds`, `errors`, `streak`                |
  | `game_abandoned`  | first line of `handleGoBackAndSaveCurrent` (back button only; killing the app isn't counted) | `mode`, `level`, `time_seconds`, `filled_pct`                       |
  | `hint_used`       | `handleClueCount`                                                                            | `mode`, `level`, `clues_left`                                       |

  Never call `track` from an effect that can re-run (double counting) — only from load functions and handlers

- **Consent (opt-in):** `init(optOutTrackingDefault = true, …)` → nothing is sent until the player allows it. Stored in `settingsService` key `analyticsConsent` (`"granted"` / `"denied"`; anything else → `null` = not asked yet). `saveAnalyticsConsent()` saves, then `syncConsent()` calls `optInTracking()` / `optOutTracking()` **only when the state changes** (`optInTracking` sends a `$opt_in` event every time). Asked once on first launch (consent modal), changeable in Settings
- **Privacy settings:** EU server `https://api-eu.mixpanel.com`, `setUseIpAddressForGeolocation(false)`, no IDFA, anonymous distinct id `$device:<UUID>`, `setLoggingEnabled(__DEV__)`. A `__DEV__` log `[analytics] ready, distinct id: …` confirms the native bridge (kept on purpose)
- **No token → no-op:** `initAnalytics(token = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN)` returns early without a token, and `track` uses `mixpanel?.` → the app and tests run without Mixpanel. Init errors go to `Sentry.captureException`
- **Tokens:** two Mixpanel projects — "Sudoku.Jc" (production) and "Sudoku.Jc (dev)". Locally in `.env.local` (never committed); on EAS as an environment variable per environment (`eas.json` profiles set `"environment"`: development / preview / production)
- **Privacy disclosure:** `app.json` `ios.privacyManifests` (`NSPrivacyTracking: false`; ProductInteraction + DeviceID → Analytics, CrashData + OtherDiagnosticData → AppFunctionality, none linked or tracking) → `PrivacyInfo.xcprivacy` on prebuild. `docs/app-privacy-policy.html` describes Sentry (US, always on, crash reports) and Mixpanel (EU, opt-in). A new event or property that collects a new kind of data must update the manifest, the policy and the store privacy answers

---

## Architecture

### Application Flow

```
App Start
    ↓
RootLayout (_layout.tsx)
    ├── initializeDB()  →  run migrations, seed level rows
    ├── loadFromDatabase() → populate Zustand from SQLite
    ├── initAnalytics() → track("app_open")
    ├── SQLiteProvider
    └── ColorModeProvider
         ↓
    Home Screen (index.tsx)
         ├── DailyCard → Daily → Game (?daily=today)
         ├── Level selection (LevelBox)
         ├── → Stats, Settings, Instructions
         └── → Game (with ?level=N param)
              ↓
         Game Screen (Game.tsx)
              ├── generatesBoard(difficulty)
              ├── GameBoard component manages game loop
              └── On complete → saveCompletedGame() → Stats
```

### Style Pattern

Every component follows this pattern:

```typescript
const { colors, styles } = useStyles(createStyles);

const createStyles = (colors: TColors) =>
  StyleSheet.create({
    container: { backgroundColor: colors.bg },
  });
```

---

## State Management

Four Zustand stores in `store/store_zustand.ts`:

### useBoardStore

Current game state.

```typescript
{
  boardState: { boardStored: Board, solutionBoardStored: Board },
  level: number,     // 1–4
  factor: number,    // score multiplier
  errors: number,
  score: number,

  // Actions
  setBoardState(), setLevel(), setFactor(), setErrors(), setScore(), resetBoard()
}
```

**Location:** `store/store_zustand.ts`

### useDailyStore

Today's daily challenge (Phase 1).

```typescript
{
  todayKey: string,                 // "YYYY-MM-DD", local date
  today: DailyChallenges | null,    // today's row (null = not played yet)
  summary: DailySummary,            // { currentStreak, bestStreak, totalCompleted, bestTime }

  loadDaily()  // re-reads getDateKey() → today's row + completed rows → getDailySummary
}
```

`loadDaily()` runs in `initializeDB` (after `loadFromDatabase`), on focus of `/Daily` and of Home's `DailyCard` (`useFocusEffect`), after a daily is completed and when leaving a daily game. It re-reads the date every time, so a new day is picked up without restarting the app.

### useNotificationMessageStore

In-app toast notifications.

```typescript
{
  notification: { message: string | null, type: 'warning'|'error'|'success'|null },
  setNotification(), resetNotification()
}
```

### useGameScoresStore

Player statistics and historical scores.

```typescript
{
  gameScore: { errorCount, points, level, time },
  globalScores: { maxPoints, totalGames, perfectGames, goodGames, completedGames, totalTimePlay },
  scoresByLevels: [{ level, name, maxPoints, totalGames, bestTime, avgTime, streak }],

  // Actions
  setGameScore(), setGlobalScores(), setScoresByLevels(),
  resetGameScores(),       // clearAllData(), resets gameScore, then get().loadFromDatabase() (zeroed rows, avgTime included — no hard-coded defaults)
  loadFromDatabase()       // reads SQLite → populates store (avgTime from getAverageTimeByLevel(), 0 for levels without games)
}
```

---

## Routing

| Route            | File                    | Description                                                                     |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `/`              | `app/index.tsx`         | Home/Welcome screen                                                             |
| `/Game`          | `app/Game.tsx`          | Game screen (`?level=N`, `?level=N&resume=true`, `?daily=YYYY-MM-DD`)           |
| `/Daily`         | `app/Daily.tsx`         | Daily challenge screen                                                          |
| `/Stats`         | `app/Stats.tsx`         | Statistics screen                                                               |
| `/Settings`      | `app/Settings.tsx`      | Settings screen + version display (+ `__DEV__`-only "Test Sentry error" button) |
| `/Instructions`  | `app/Instructions.tsx`  | Game instructions                                                               |
| `/DesignPreview` | `app/DesignPreview.tsx` | Dev-only design preview (`__DEV__`)                                             |

**Navigation pattern:**

```typescript
import { useRouter, useLocalSearchParams } from "expo-router";

router.push(`/Game?level=${level}`);
const { level } = useLocalSearchParams();
```

**`app/Game.tsx` structure:** the default export `Game` is a **route guard** (`useLocalSearchParams<{ level?; resume?; daily? }>`):

- `?daily=` → `<DailyGame date>` only if it equals `getDateKey()`, else `<Redirect href="/Daily">`
- `?level=N` locked (`isLevelLocked`) and not `resume` → `<Redirect href="/">` — deep links can't bypass the level lock
- otherwise `<LevelGame>` (new or resumed level game)

`DailyGame` loads `dailyService.get(date)` in an effect (with a `cancelled` flag): completed → `/Daily`; in progress → resume score / errors / board / timer / clues; none → generate the seeded board. Both render `GameBoard` inside `GameShell` (shared container + styles); `DailyGame` passes `dailyDate`. `CellProps` / `Board` types stay exported from `Game.tsx`.

**Deep links** (scheme `exposudokuapp`, from `app.json`): every route is reachable, e.g. `exposudokuapp://Daily`, `exposudokuapp://Game?daily=2026-12-11`. Test on the simulator with `xcrun simctl openurl booted "<url>"`. Typed routes: `<Redirect href="/X">` only compiles once `app/X.tsx` exists and the dev server has regenerated the route types.

---

## Database

### Technology

- **Expo SQLite** + **Drizzle ORM** — all persistent data stored locally
- **drizzle.config.ts:** schema `./store/schema.ts`, output `./drizzle`, dialect `sqlite`, driver `expo`

### Schema (`store/schema.ts`) — 6 Tables

| Table             | Purpose                                                      |
| ----------------- | ------------------------------------------------------------ |
| `settings`        | Key-value settings (colorMode, vibEnabled)                   |
| `gameScores`      | One row per completed game                                   |
| `globalStats`     | Single aggregate row (id=1)                                  |
| `levelStats`      | 4 rows, one per difficulty                                   |
| `savedGames`      | Optional in-progress game save/resume                        |
| `dailyChallenges` | One row per played daily (migration `0002_daily_challenges`) |

**dailyChallenges columns:** date (text PK, `"YYYY-MM-DD"`), level, status (`in_progress` / `completed`, default `in_progress` — the `enum` option is a TypeScript-only union, not a DB check), boardState, solutionState (both nullable — cleared on completion), score, errorCount, timeSeconds, remainingClues (default 0), completedAt (nullable), updatedAt

**gameScores columns:** id, level, points, timeSeconds, errorCount, isPerfect, isGood, lostStreak, completedAt

**globalStats columns:** maxPoints, totalGames, perfectGames, goodGames, completedGames, totalTimePlay, updatedAt

**levelStats columns:** id, level (unique), name, maxPoints, totalGames, bestTime, currentStreak, updatedAt

### Service Layer (`store/dbServices.ts`)

| Service              | Key methods                                                                      |
| -------------------- | -------------------------------------------------------------------------------- |
| `settingsService`    | get(key), set(key, value), remove(key)                                           |
| `gameScoresService`  | create(), getAll(), getByLevel(limit), getRecent(limit), getAverageTimeByLevel() |
| `globalStatsService` | get(), update(), incrementAfterGame()                                            |
| `levelStatsService`  | getAll(), getByLevel(), update(), incrementAfterGame()                           |
| `savedGamesService`  | save(), load(), delete(), exists()                                               |
| `dailyService`       | get(date), saveProgress(progress), complete(result), getCompleted()              |

`dailyService.saveProgress` upserts (`onConflictDoUpdate` on `date`) and does nothing for a completed day; `complete` upserts `status: "completed"` with the final score / errors / time, sets `completedAt` and nulls the board/solution. `clearAllData()` also deletes `dailyChallenges`.

**`saveCompletedGame()`** — atomic helper: creates game record, updates global + level stats, calculates isPerfect (errors=0), isGood (errors≤3), lostStreak (errors>3).

**`clearAllData()`** — wipes all scores and resets stats to zero.

### DB Initialization (`app/_layout.tsx`)

```typescript
async function initializeDB(db) {
  await migrate(db, migrations); // run Drizzle migrations
  await seedInitialData(db); // insert 4 levelStats rows + 1 globalStats row
  await loadFromDatabase(); // populate Zustand from DB
  await useDailyStore.getState().loadDaily(); // today's daily row + daily summary
  await loadStoredLanguage();
  await startWidgetSync(); // home-screen widget data (after the language: labels are translated)
  await initAnalytics(); // Mixpanel (no-op without a token)
  track("app_open", { total_games, daily_status });
}
```

The very first launch sends no `app_open`: consent isn't given yet at that point (Mixpanel's `$opt_in` marks the first visit instead).

---

## Localization (i18n)

English + Spanish with i18next. All user-facing text is translated (Stage 3, 2026-12).

Spanish style: neutral Latin American — informal `tú` imperatives ("Completa", "Toca"), simple past ("Perdiste", "usaste"), level names after "nivel" to avoid gender agreement ("el nivel Difícil"), gender-neutral phrasing ("Te damos la bienvenida"). Exception: Settings is "Ajustes" (owner's choice).

Translation sections in `en.ts` / `es.ts`: `common`, `settings`, `errorBoundary`, `levels`, `levelBox`, `instructions`, `home`, `game`, `finished` (game-complete modal), `daily` (Daily screen, Home card, board pill), `cell` / `pad` (accessibility), `stats`, `units`.

- **Init:** `import "@/i18n"` at the top of `app/_layout.tsx` initializes i18next synchronously (`initAsync: false`, bundled resources) in `getDeviceLanguage()` — the first device language (in the user's preference order, by `languageCode`, not `languageRegionCode`) that is in `SUPPORTED_LANGUAGES`, else `"en"`
- **Persisted choice:** `initializeDB` calls `loadStoredLanguage()` after `loadFromDatabase()` (`settingsService` key `language`; unknown values ignored). `SQLiteProvider` renders children only after `onInit`, so there's no English flash. `setAppLanguage(lang)` = `changeLanguage` + save
- **Per-app language:** `expo-localization` plugin `supportedLocales` writes `CFBundleLocalizations` (iOS) and `locales_config.xml` (Android) → the OS language picker for the app; `ios.infoPlist.CFBundleAllowMixedLocalizations: true` (JS translations without `.lproj` folders)
- **Typed keys:** `i18n/i18next.d.ts` maps resources to `typeof en` → `t("wrong.key")` is a compile error; `es.ts` is typed `typeof en` → a missing Spanish key is a compile error
- **Usage:** `const { t } = useTranslation(); t("settings.title")`. For on/off states use one full-sentence key per state (`t(on ? "settings.soundOn" : "settings.soundOff")`) — never concatenate fragments (Spanish word order and gender differ)
- **Interpolation & plurals:** `t("levelBox.continueSub", { level })` fills `{{level}}`; plural keys are written `key_one` / `key_other` and called **without** the suffix with a `count` (`t("levelBox.lockedSub", { count: LEVEL_UNLOCK_GAMES })`)
- **Level names:** `LevelConfig.name` is an internal English name (also stored in the DB as `levelStats.name`) and is never displayed. Display `t(`levels.${slug}.name`)` / `.sub`, using `LevelConfig.slug` or `getLevelSlug(levelId)` (unknown ids → `"test"`). `useLevel().levelString` is already translated (`t` is in its `useMemo` deps, so it updates on language change)
- **Notifications:** `useGameBoard` calls `t()` when it creates the message, so `useNotificationMessageStore` holds already-translated text (the 2 s message can't outlive a language change). Don't name local variables `t` in components/hooks that use `useTranslation` (the notification timeout in `useGameBoard` is `timeoutId` for that reason)
- **`ConfirmationModal`** translates only its own fixed labels (`finished.*`: stat labels and record badges, emoji included in the text); `title` / `content` / button texts arrive as props already translated by the caller
- **Accessibility labels** are full-sentence keys too: `cell.value` / `cell.given` / `cell.empty` / `cell.notes`, `pad.number` — tests assert the exact English labels, so a changed English string breaks them on purpose
- **Class components** (`ErrorBoundary`) can't use hooks → `import i18n from "@/i18n"` and `i18n.t(...)`
- Dev-only strings (Sentry test button, DesignPreview) stay in English

## Theming

### Color System (`context/ColorModeContext.tsx`)

- Detects OS scheme on mount via `useColorScheme()`
- Checks `settingsService` for stored override
- `toggleColorMode()` swaps and persists to DB
- Provides merged color object: `COLORS[mode]` + `SHARED` + `BNW` + `ACCENT` + `SCHEMES`

### Color Palettes (`constants/colors.ts`)

| Palette        | Contents                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `COLORS.light` | bg `#ECEEFA`, surface `#FFF`, surface2 `#E4E6F7`, textMuted `#66688A`, border `#D3D6EE`, `backgroundGradient`, …    |
| `COLORS.dark`  | bg `#14142A`, surface `#1E1E36`, surface2 `#2A2A48`, textMuted `#9A9BB0`, border `#36365C`, `backgroundGradient`, … |
| `SHARED`       | button, primary, accept, danger, warning colors                                                                     |
| `BNW`          | 11 grayscale shades                                                                                                 |
| `ACCENT`       | accentBase `#5B6AF0`, accentSoft `#818CF8`, accentLight `#EEEFFE`                                                   |
| `SCHEMES`      | Teal scheme: easy `#99F6E4`, medium `#2DD4BF`, hard `#0D9488`, expert `#134E4A`                                     |

"Softer" palette (2026-12): muted text meets WCAG AA (light `textMuted` 4.65:1). `backgroundGradient` is a CSS `linear-gradient(...)` string used with RN's native `backgroundImage` style (no gradient dependency). Old palette kept commented out in `colors.ts`.

### Usage

```typescript
import { useColorMode } from "@/context/ColorModeContext";
const { colorMode, colors, toggleColorMode } = useColorMode();
```

---

## Game Logic

**File:** `utils/gameLogic.ts`

### Core Functions

| Function             | Signature                                                        | Description                                                                                                                                                      |
| -------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generatesBoard`     | `(difficulty: number, random = Math.random) → {board, solution}` | Creates puzzle + solution; removes `difficulty × 81` cells; marks remaining filled cells `given: true`. Pass a seeded `random` for a deterministic board (daily) |
| `shuffle`            | `<T>(array, random = Math.random) → T[]`                         | Fisher–Yates with injectable RNG                                                                                                                                 |
| `pickStartingNumber` | `(board, random = Math.random) → number \| null`                 | Random number to pre-select on a new board (`random` injectable for tests)                                                                                       |
| `solvedBoard`        | `(board, row=0, col=0, random = Math.random) → boolean`          | Recursive backtracking solver with shuffled number order; every recursive call must pass `random` on (or the seeded board stops being deterministic)             |
| `isValid`            | `(board, row, col, num) → boolean`                               | Validates row + col + 3×3 grid                                                                                                                                   |
| `checkGame`          | `(board) → boolean`                                              | Returns true when all cells are non-null                                                                                                                         |
| `checkRow`           | `(board, row, num?) → boolean`                                   | False if num found in row                                                                                                                                        |
| `checkCol`           | `(board, col, num?) → boolean`                                   | False if num found in col                                                                                                                                        |
| `checkGrid`          | `(board, row, col, num?) → boolean`                              | False if num found in 3×3 grid                                                                                                                                   |
| `checkCell`          | `(board, row, col, num?) → value`                                | Gets cell value                                                                                                                                                  |

### Data Types

```typescript
type CellProps = {
  row: number; // 0–8
  col: number; // 0–8
  value: number | null; // 1–9 or null (empty)
  editable: boolean; // user-modifiable (false for givens AND correctly placed numbers)
  given?: boolean; // true for numbers generated with the puzzle; missing on games saved before 2026-12 → fallback `!editable`
  notes?: number[]; // pencil marks, sorted; missing on boards saved before 1.3.0 → treat as []
};

type Board = CellProps[][]; // 9×9
```

**Location:** `app/Game.tsx`

### Difficulty Levels (`constants/levels.ts`)

| Level | Name   | Difficulty | Clues | Score Multiplier |
| ----- | ------ | ---------- | ----- | ---------------- |
| 1     | Easy   | 0.54       | 3     | 24               |
| 2     | Medium | 0.60       | 2     | 40               |
| 3     | Hard   | 0.65       | 1     | 80               |
| 4     | Expert | 0.70       | 1     | 150              |
| TEST  | Test   | 0.05       | 5     | 10               |

**`getLevels(style)`** enriches config with color schemes. Display names and subtitles come from the translations (`levels.<slug>.name` / `.sub`), never from `name`.

---

## Custom Hooks

### useGameBoard (`hooks/useGameBoard.tsx`)

All game logic extracted from `GameBoard` component.

```typescript
const { board, selectedCell, highlightedCells, clueCell,
        activeNumber, errorCell, remainingClues, score, errors, factor,
        timer, formatTimer, notification, completedNumbers,
        padShake, flight, clearFlight, spin,
        handleCellPress, handleClickNumberPad, handleClueCount,
        handleGoBackAndSaveCurrent, ... } = useGameBoard(props);
```

- Manages full game loop: cell selection, number placement, error tracking, bonuses
- Validates placement against `solutionBoard` (not board rules)
- Saves game state on app background via `AppState` listener
- **Pause:** `paused` state + `pauseGame` (`useCallback`; no-op on a full board → `checkGame`; stops the timer) / `resumeGame` (restarts the timer, even if it hadn't started). The same `AppState` listener calls `pauseGame()` on any non-`active` state **only when `timerRunning`** (keep that guard — without it a game that hasn't started opens "Paused" on return; a test covers it)
- Detects completed rows/cols/grids/numbers → bonus points + spin animation. All of it runs **in the correct-number branch of `handleClickNumberPad`** (an event, not an effect): module-level pure helpers `getCompletedNumbers(board)` and `getPlacementBonus(board, row, col, newNumbers)` (bonus before × factor), newly completed numbers = old board vs new board; if `checkGame(newBoard)` → `completeGame(score)` (haptic, time bonus, stop timer, spin `ALL_CELLS`, records, `saveCompletedGame`, modal after 950 ms). It can only run once: a full board has no editable cell left. Don't move this logic back into an effect (it ran every second via `timer` and needed refs to avoid repeating itself)
- Animation triggers all follow the same `{ ..., key: Date.now() }` pattern — a new `key` restarts the animation even when the payload repeats (same number, same cells):
  - `padShake { number, key }` — set on a wrong number → `NumberPad` shakes that button
  - `flight { number, row, col, key }` — set on a correct number → `GameBoard` renders `FlyingNumber`; `clearFlight` is a stable `useCallback` (it's an effect dependency in `FlyingNumber` — a new function per render would restart the flight)
  - `spin { cells, key }` — set **only** when something was completed (never cleared by a plain placement, so a running spin is never cut off); game complete sets all 81 cells
- Calls `saveCompletedGame()` on game completion
- `calculateSameNumberCells(cell, board)` — highlights all board cells matching a selected filled cell's value
- `cluetimeoutRef` — auto-clears clue number pad highlight after 5 seconds; cancelled immediately if user places the correct number
- A new board starts with a random number pre-selected (`activeNumber` lazy initializer → `pickStartingNumber`)
- Correct number placement keeps the placed cell selected, sets `activeNumber` and highlights all same-number cells
- Wrong number placement deselects the cell and clears highlights, shakes the pad button and fires `onErrorHaptic` (a correct one uses `onClickHapticHeavy`, so they feel different)
- Non-editable cells can be selected for reference; pressing a number pad button while one is selected deselects it, sets `activeNumber` to the pressed number (highlighting matching cells), and shows "Select an empty cell first"
- Streak-broke modal fires exactly once at `errors === 4`, opened directly in the wrong-number branch of `handleClickNumberPad` (not from an effect — `react-hooks/set-state-in-effect`); subsequent errors only trigger the "Invalid number" notification. A resumed game never re-opens it (nothing runs on mount)
- **Notes:** `notesMode` state + `toggleNotesMode`. In `handleClickNumberPad` the notes branch runs after the non-editable check and **returns before** the solution check (`toggleNote` + refresh `selectedCell` from the new board, medium haptic). The correct-number branch builds `newBoard` with `clearNotesAfterPlacement`; a wrong number keeps the notes; `handleClueCount` sets `notesMode` to false. Notes live inside the board (`CellProps.notes`) → saved in `boardState` JSON with no migration, and `generatesBoard` is untouched (no `DAILY_GENERATOR_VERSION` bump)
- **Streak on the board:** `streak` = the level's `currentStreak` from `useGameScoresStore` (selector on `scoresByLevels`), **0 in daily mode** (errors can't break the daily streak); `streakBroken = errors > 3` (same rule as `saveCompletedGame`'s `lostStreak`). After completion `loadFromDatabase()` updates it behind the modal
- Android hardware/gesture back is blocked on the board (`BackHandler` returning `true`); iOS swipe-back is off via `gestureEnabled: false` on the `Game` screen in `_layout.tsx`. The only way out is the in-app back button (`handleGoBackAndSaveCurrent` → save + `router.back()`)
- **Daily mode** = the optional `dailyDate` prop is set (no `mode` union). Then: `saveCurrentGame` writes `dailyService.saveProgress` instead of `savedGamesService.save`; `completeGame` calls `dailyService.complete` + `useDailyStore.getState().loadDaily()` instead of `saveCompletedGame` (no level records); no level-streak modal at 4 errors; leaving reloads the daily store instead of setting `hasSavedGame`
- `saveCurrentGame` returns early on a full board (`checkGame`) — backgrounding the app during the completion modal used to save a finished game as resumable
- In daily mode `saveCurrentGame` also calls `loadDaily()` after `saveProgress` (leaving **and** backgrounding mid-daily refresh the store → the widget's % stays right); `handleGoBackAndSaveCurrent` therefore doesn't call it again
- The board store (`score`, `errors`, `factor`) is **not** reset on exit (it caused a visible flash to 0 before navigating). Instead every entry sets it: `Game.tsx` calls `resetBoard()` for a new game, resume loads score/errors from the saved game, and `factor` is recalculated on mount

### useHaptic (`hooks/useHaptic.tsx`)

```typescript
const {
  onClickHapticHeavy,
  onClickHapticMedium,
  onGameCompleteHaptic,
  onErrorHaptic,
  vibEnabled,
  setVibEnabled,
} = useHaptic();
```

- Loads `vibEnabled` from `settingsService` on mount
- `onClickHapticHeavy` / `onClickHapticMedium` — `Haptics.impactAsync()` for cell interactions
- `onGameCompleteHaptic` — `Haptics.notificationAsync(Success)` — distinct triple-pulse pattern for game complete
- `onErrorHaptic` — `Haptics.notificationAsync(Error)` — wrong number (plays with the pad shake)
- `setVibEnabled` persists to DB

### useStyles (`hooks/useStyles.tsx`)

```typescript
const { colors, styles } = useStyles(createStyles);
// createStyles: (colors: TColors) => StyleSheet object
```

- Generic `useStyles<T>(factory)` hook
- Memoized on color mode changes

### useTimer (`hooks/useTimer.tsx`)

```typescript
const { timer, setTimer, timerRunning, setTimerRunning, formatTimer, timerMultiply } = useTimer(); // no setTimerMultiply
```

- Counts seconds while `timerRunning = true`
- `formatTimer()` → `"MM:SS"` under 1 hour, `"HH:MM:SS"` from 1 hour up. `GameBoard`'s `timeLabel` uses `minWidth` (the level pill, `flex: 1`, shrinks to make room) and `fontVariant: ["tabular-nums"]` (no jiggle each second). Accepted (2026-12-19): the label widens once at 1:00:00 and the pill shrinks — rare, and reserving the hour width would shorten the pill for everyone. Revisit only with data (ROADMAP backlog)
- `timerMultiply` is derived, not state: `Math.floor(timer / 30)` (time penalty for scoring, +1 every 30 s). A resumed game only needs `setTimer(initialTimer)`. Don't turn it back into state updated by an effect (`react-hooks/set-state-in-effect` lint error)

### useLevel (`hooks/useLevel.tsx`)

```typescript
const { levelString, clueCount, scoreMultiply, difficulty } = useLevel(levelId);
```

- Memoized lookup in `LEVEL_CONFIG`
- Falls back to `TEST_LEVEL` for unknown ids

### useLoadSound (`hooks/useLoadSound.tsx`)

```typescript
const { playSound, soundEnabled, setSoundEnabled } = useLoadSound();
```

- Loads `assets/sounds/select-3124.wav`
- Resets to start on each call
- `setSoundEnabled(value)` updates local state and persists to SQLite in one call

---

## Components

### Grid

#### GameBoard (`components/grid/GameBoard.tsx`)

Presentational component — all logic delegated to `useGameBoard` hook.

**Props:** `{ generatedBoard, solution, level, initialTimer?, initialClues?, initialTimerMultiplier?, dailyDate? }`

- Header pill: level games → tinted pill with the level name; daily (`dailyDate`) → solid `accentBase` pill "📅 Daily · <date>" (`daily.pill` + `formatDateKey`), `numberOfLines={1} adjustsFontSizeToFit`. The dot is the level color in both

- Renders board grid, score card, number pad, clue row, modals
- The timer is the pause button: `Pressable` with `game.pauseA11y` ("Pause game. Time {{time}}"), text "⏸ MM:SS" → `pauseGame`. Paused modal = `ConfirmationModal` (`game.pausedTitle` / `pausedContent`, accept `game.resume` → `resumeGame`); every `NumberCell` gets `hideValue` while `paused`
- Clue row (`bottomRow`, fixed height 32 so a 2-line message never moves the pad): clues | notification (`flex: 1`, 2 lines) | notes toggle (`accessibilityRole="switch"`, `game.notesA11y`, solid accent when on). Passes `activeNumber` to `NumberCell` and `notesMode` to `NumberPad`
- Streak under the error dots (ERRORS block): fixed-height `streakRow` (the score card never changes height) with "🔥 N", or faded "💔 N" once `streakBroken`; hidden when `streak` is 0. A11y: `game.streakA11y` (plural `_one` / `_other`, `count`) / `game.streakLostA11y`
- Consumes everything from `useGameBoard(props)`
- No business logic. Its only local state is layout: `boardLayout` / `padLayout` from `onLayout` on the board (`boardWrap`) and on a `View` wrapping `NumberPad`. Both are direct children of the same `container`, so their positions and the absolute `FlyingNumber` overlay share one coordinate system
- Flight path by formula: cell center = board x/y + border (1.5) + `col`/`row × CELL_SIZE` + half a cell; pad button center = pad center + `(number − 5) × (PAD_SIZE + PAD_GAP)` (the pad row is centered, 5 is the middle button — `NumberPad` must keep using `PAD_GAP`)
- `useReducedMotion()` → no flight (number appears directly); `NumberCell` gets `hideValue` for the target cell while flying and `spinKey` for cells in `spin.cells`

#### FlyingNumber (`components/grid/FlyingNumber.tsx`)

Overlay tile that carries a correct number from its pad button to its cell.

**Props:** `{ number, from, to, onDone }` — `from` / `to` are centers in `GameBoard` container coordinates.

- Looks exactly like the selected cell it lands on (`accentBase` background, `accentLight` text, radius 6, `SHADOW.medium`), scales from `PAD_SIZE / CELL_SIZE` to 1.06 → seamless landing
- `FLIGHT_MS` (380, exported) with `Easing.inOut(quad)`; `onDone` via a JS `setTimeout` cleared on unmount
- Rendered with `key={flight.key}` → fresh component per placement; absolute, `pointerEvents: "none"`

#### NumberCell (`components/grid/NumberCell.tsx`)

Individual 9×9 grid cell with Reanimated animations (rotation + scale).

**Props:** `{ cell, selected, highlighted, sameNumber, editable, isError, onPress, hideValue, spinKey, activeNumber }`

- Notes: empty cells with `notes` render `notesGrid` (absolute fill, wrapping row of 9 `NOTE_SIZE` boxes = 3×3; missing digits render empty so each digit keeps its spot). The note equal to `activeNumber` is accent-colored; hidden with `hideValue` (pause). Label: `cell.notes`

- Spin: a new `spinKey` waits `FLIGHT_MS` (`withDelay`), then grows to 1.25, spins 360° once (800 ms) and shrinks back. Rotation restarts from 0 inside the animation (`withSequence(withTiming(0, { duration: 0 }), …)`), so it never depends on where the last spin ended. No timers, no global flag — each cell animates itself. The animated style is always applied (identity when idle)
- Accessibility hint: `cell.hint` on editable cells, `cell.hintFilled` ("Double tap to highlight this number on the board") on filled ones (they're selectable too)
- `hideValue`: text `opacity: 0` while the flying number is on its way (layout and accessibility label unchanged)

- Grid lines: right/bottom borders in `colors.border` (both modes); 2.8 at 3×3 boundaries (`col`/`row` 2 and 5), 1 elsewhere
- `highlighted` (row/col/box): faint accent tint; `sameNumber` (cells matching `activeNumber`): stronger tint; `selected`: solid accent, rounded, scaled 1.06 with `SHADOW.medium` (raised look — `GameBoard` also raises the selected row's `zIndex`)
- Text: givens in `colors.text`, player-placed numbers in accent (light `accentBase`, dark `accentSoft`), selected in `accentLight`. `isGiven = cell.given ?? !cell.editable` (fallback for old saves); the accessibility label says ", given" only when `isGiven`

#### NumberPad (`components/grid/NumberPad.tsx`)

Row of 9 number buttons, each a `PadButton` subcomponent (hooks can't live inside `.map`), keyed by number.

**Props:** `{ onPress(number), clueCell, completedNumbers, shake, notesMode }` — `clueCell` highlights the active clue number; completed numbers are faded and disabled; `shake { number, key }` shakes that button (4px, ~240 ms, own `translateX` shared value).

- `notesMode`: buttons lose the card (transparent background and border — border width and size stay, so layout and flight path don't change), smaller accent-colored numbers, hint `pad.note`. A clue number keeps its solid background
- Row gap is `PAD_GAP` (the same constant `PAD_SIZE` is computed with) → the pad lines up with the board edges, and `GameBoard`'s flight formula depends on it

### Settings

#### SettingsBlock (`components/settings/SettingsBlock.tsx`)

Container for all settings toggles: color mode, language, vibration, sound, analytics, plus the **Reset statistics** card. Uses SVG icons from `assets/svgs`. The analytics card reads `getStoredConsent()` on mount and saves with `saveAnalyticsConsent()`.

- **Reset statistics** (🗑 `TrashBinIcon`): `resetStep` state (`"confirm" | "done" | null`) drives **one** `ConfirmationModal` slot (warning + Cancel/Reset → ✅ done + Got it) — iOS can't present a Modal while another is dismissing. `handleConfirmReset`: `resetGameScores()` → `setHasSavedGame(false)` + `setSavedGameLevel(null)` → `loadDaily()` (otherwise Home keeps "Continue" and the old streak until restart); errors → `Sentry.captureException`. Wipes everything `clearAllData()` wipes (history, level/global stats, daily rows, saved game → Hard/Expert re-lock); settings (theme, language, consent, onboarding flag) stay. With `totalGames === 0` the onboarding modal can show again (accepted: fresh start)

#### SettingsCard (`components/settings/SettingsCard.tsx`)

**Props:** `{ title, value, icon: ReactElement, onPress }`

### Shared

#### ErrorBoundary (`components/shared/ErrorBoundary.tsx`)

Class component error boundary. Catches render errors in the component tree, reports them via `Sentry.captureException`, and shows a "Try again" fallback screen.

**Props:** `{ children: ReactNode }`

#### ConfirmationModal (`components/shared/ConfirmationModal.tsx`)

Multi-purpose modal.

**Props:** `{ visible, title, icon, content, content2, cancelText, acceptText, isFinishedModal, finishedData }`

- `finishedData: { score, timer, errors, isNewScoreRecord, isNewTimeRecord }` — when `isFinishedModal=true`, renders 3 stat boxes plus "🏆 Best score!" / "🏆 Best time!" pills in a wrapping row; the badge row is only rendered when `hasNewRecord` (no empty gap without records)
- 70% dark overlay

#### NotificationModal (`components/shared/NotificationModal.tsx`)

Toast-style in-app notification, driven by `useNotificationMessageStore`.

#### GradientBackground (`components/shared/GradientBackground.tsx`)

`View` wrapper painting `colors.background` + `colors.backgroundGradient` (`backgroundImage`). Accepts all `ViewProps` plus optional `gradient` override; the `style` prop is applied last. Used by Game, Settings and Stats screens (pass `style={{ flex: 1 }}` for full-screen use). Home and Instructions intentionally keep a flat `colors.background` (owner's choice, 2026-12-09).

#### AppText (`components/shared/AppText.tsx`)

Drop-in replacement for React Native's `<Text>` with `allowFontScaling={false}` always set. Used throughout the app instead of the bare `<Text>` component. Required because React 19 dropped `defaultProps` support for function components, making the global `Text.defaultProps` hack ineffective. `<AnimatedText>` in `NumberCell.tsx` has `allowFontScaling={false}` applied directly since it wraps RN's `Text` via `Animated.createAnimatedComponent`. Prefer animating a wrapping `Animated.View` with a plain `AppText` inside (as `FlyingNumber` does) over adding new `AnimatedText`s.

#### ButtonNav / ButtonBack (`components/shared/`)

`ButtonNav` — full-width bordered navigation button with haptic feedback.
`ButtonBack` — minimal left-aligned back button with `‹` arrow.

### Stats

#### GlobalScores (`components/stats/GlobalScores.tsx`)

Renders 6 `GlobalStatsCard` components in a 2-column grid from `useGameScoresStore().globalScores`.

#### GlobalStatsCard (`components/stats/GlobalStatsCard.tsx`)

**Props:** `{ title, value }` — simple 2-col grid item.

#### ScoresByLevel (`components/stats/ScoresByLevel.tsx`)

Maps over `scoresByLevels`, renders `LevelStatCard` for each. Owns the accordion state (`openLevel: number | null`): only one card is expanded at a time; pressing the open card collapses it.

#### LevelStatCard (`components/stats/LevelStatCard.tsx`)

Controlled expandable card with colored left bar.

**Props:** `{ levelStats, levelColor, expanded, onPress }`

- Collapsed: level name + max points + games
- Expanded: 5 tiles in two rows (`expandGrid` column → two `expandRow`s): times on top (best time | average time, "--" when 0), numbers below (max points | games | streak) — 5 in one row were too narrow for the Spanish labels. Values are `numberOfLines={1} adjustsFontSizeToFit` (shrink instead of wrapping); labels are centered and may wrap to 2 lines (longer Spanish texts: "Puntos máximos")
- Animated with Reanimated layout animations: root is an `AnimatedPressable` with `layout={LinearTransition}` (siblings slide), summary/details use `entering={FadeIn}` / `exiting={FadeOut}`, arrow rotates via a Reanimated 4 CSS transition (`transitionProperty: "transform"`). Respects the system Reduce Motion setting

### Root

#### LevelBox (`components/levels/LevelBox.tsx`)

Pressable level cards on home screen. Maps over `getLevels(SCHEMES)`.
Navigates to `/Game?level=N` with haptic feedback.

#### DailyCard (`components/daily/DailyCard.tsx`)

Home card above "Choose your level" → `/Daily`. Same size/padding as the level cards, but an `accentBase` border (1.5) and a 📅 icon. Shows `formatDateKey(todayKey) · <level>`, the state line (`daily.statePlay` / `stateInProgress` / `stateDone`) and "🔥 N" only when the current streak ≥ 1. Calls `loadDaily()` in `useFocusEffect` (Home stays mounted under other screens).

### Daily screen (`app/Daily.tsx`)

Date + weekday level card, 🔥 current / best streak tiles, then: not played → **Play**, in progress → **Continue** (both `/Game?daily=<todayKey>`), completed → today's result (score / time / errors, reusing `finished.*`) + `Countdown`. Bottom tiles: days completed, best time ("—" when none). `loadDaily()` on focus. `Countdown` is its own component (a 1 s interval re-renders only that text; `setState` inside the interval callback, not the effect body) and calls `loadDaily` when the date key changes at midnight. Back button: `router.canGoBack() ? router.back() : router.replace("/")` — opened from the widget with the app closed, Daily is the only screen

---

## Constants

| File             | Purpose                                                                                                                                                                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colors.ts`      | COLORS, SHARED, BNW, ACCENT, SCHEMES                                                                                                                                                                                                          |
| `dimensions.ts`  | SW, SH, scale helpers, H_PAD=scale(16), GAME_H_PAD=scale(10) (game screen + board width), BOARD_WIDTH, CELL_SIZE, PAD_GAP=scale(4), PAD_SIZE                                                                                                  |
| `levels.ts`      | LEVEL_CONFIG (1–4 + TEST, each with a `slug`), getLevels(style) (adds color only — subtitles live in the translations), LevelConfig / LevelSlug types, getLevelSlug(levelId), LEVEL_UNLOCK_GAMES (=3), isLevelLocked(levelId, scoresByLevels) |
| `scoring.ts`     | ROW/COL/GRID/CLUE/ERROR multiplier constants                                                                                                                                                                                                  |
| `shadows.ts`     | SHADOW — 5 boxShadow CSS string presets (standard→extralarge)                                                                                                                                                                                 |
| `textVar.ts`     | textVar — ~22 font size presets (smallLight → titleBold)                                                                                                                                                                                      |
| `types.ts`       | ColorModeProps, StylesModeProps, LevelSchemeProps, TColors                                                                                                                                                                                    |
| `initialGrid.ts` | EMPTY_GRID_STATE (9×9 null grid), numbersPad ([1–9])                                                                                                                                                                                          |

---

## Utils

### gameLogic.ts

Core Sudoku algorithms. See [Game Logic](#game-logic) section for details.

Exports: `isValid`, `generatesBoard`, `checkGame`, `checkRow`, `checkCol`, `checkGrid`, `checkCell`

### widget.ts / widgetSync.ts

- `getWidgetData({ todayKey, today, currentStreak })` → `WidgetData` (`version: 1`, `date`, `status`, `progress`, `streak`, `streakValidUntil`, `labels`). Labels reuse `daily.title` / `statePlay` / `stateInProgress` / `stateDone` → no widget-only translations. `getBoardProgress(board)` counts only the cells the player must fill (`given ?? !editable` excluded), rounded down (never 100 before the end) — unlike Mixpanel's `filled_pct`, which counts all 81
- `startWidgetSync()`: subscribes to `useDailyStore` + i18next `languageChanged`, writes now; skips identical JSON (`lastJson`), errors → Sentry (never breaks the app). Calling it again replaces the old subscription

### notes.ts

Pure functions returning a new board: `toggleNote(board, row, col, number)` (adds/removes, sorted; ignores filled cells) and `clearNotesAfterPlacement(board, row, col, number)` (empties the placed cell's notes, removes the number from its row/column/box).

### formatters.ts

- `formatSeconds(seconds)` — `"MM:SS m"` under 1 hour, `"HH:MM h"` under 1 day, `"DD d\nHH:MM h"` from 1 day up (used for total play time). Unit letters come from `units.*` (`m` / `h` / `d` in both languages — Spanish `m` is the owner's choice, it fits the Stats tiles). Build multi-line results from parts joined with `\n` — never break a line inside a template literal (the break and indentation become part of the text)
- `formatNumber(value)` — `Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 })`: `12,345` (en) / `12.345` (es). Spanish CLDR doesn't group 4-digit numbers (`1200`), which is correct
- `formatDateKey(key)` — `"2026-12-10"` → `"Thu, Dec 10"` / `"jue, 10 dic"` (`Intl.DateTimeFormat`, built and formatted in UTC so the time zone can't shift the day; callers capitalize with `textTransform`)
- `formatCountdown(ms)` — `"HH:MM:SS"`, rounded up, never below `00:00:00`

### random.ts

- `hashSeed(text)` — FNV-1a 32-bit string hash; `mulberry32(seed)` — PRNG returning `[0, 1)`; `createSeededRandom(text)` = both. Pure 32-bit integer math (`Math.imul`, `>>> 0`) → identical sequence on every JS engine

### daily.ts

- `getDateKey(date = new Date())` (local parts), `addDays(key, n)` (UTC), `getDailySeed(key)` / `getDailyRandom(key)`, `getDailyLevel(key)` (`LEVEL_BY_WEEKDAY`), `getStreaks(completedKeys, todayKey)` → `{ current, best }` (duplicates/order ignored), `getMsUntilTomorrow(now)`, `getDailySummary(completed, todayKey)` → `DailySummary`. All pure → fully unit-tested in `daily.test.ts`
- Both read `i18n` directly (plain functions, no hooks); their callers use `useTranslation`, so they re-render and re-format on a language change

### migrateSettings.ts

One-time migration from AsyncStorage to SQLite on first launch after upgrade.

- Reads `colorMode` and `vibEnabled` from AsyncStorage
- Writes to `settingsService`
- Sets a `MIGRATION_KEY` flag to prevent re-running

### databaseBackup.ts

```typescript
exportDatabaseToJSON(); // exports gameScores + globalStats + levelStats
shareBackup(); // triggers Expo Sharing share sheet with JSON file
```

---

## Scripts

```bash
npm start           # Start Expo dev server
npm run android     # Run on Android emulator
npm run ios         # Run on iOS Simulator
npm run web         # Run in browser
npm run lint        # Run ESLint (expo lint — hides warnings; use `npx eslint .` to see them, target: 0)
npm run typecheck   # tsc --noEmit
npm test            # Jest unit tests (__test__/)
npm run test:e2e    # Maestro flows (maestro test .maestro/) — needs a running device/simulator with the app installed
npm run reset-project  # Reset to starter template
```

---

## Assets

| Path                    | Contents                                                                     |
| ----------------------- | ---------------------------------------------------------------------------- |
| `assets/fonts/`         | SpaceMono-Bold.ttf (loaded); SpaceMono-Regular.ttf (present but unused)      |
| `assets/images/splash/` | sudoku_icon_v2.png                                                           |
| `assets/images/icon/`   | adaptive-iconv2.png                                                          |
| `assets/screenshots/`   | 12 screenshots for README and App Store listing                              |
| `assets/sounds/`        | select-3124.wav (UI interaction sound)                                       |
| `assets/svgs/`          | analytics.svg, colorMode.svg, language.svg, soundDisabled/Enabled.svg, trashBin.svg, vibDisabled/Enabled.svg + index.ts |

SVG exports from `assets/svgs/index.ts`: `AnalyticsIcon`, `ColorModeIcon`, `LanguageIcon`, `SoundDisabledIcon`, `SoundEnabledIcon`, `TrashBinIcon`, `VibDisabledIcon`, `VibEnabledIcon`. Jest has no SVG transform → tests rendering a component with icons mock `@/assets/svgs` (every export → `() => null`; add new icons there too)

---

## Development

### Prerequisites

- Node.js (Latest LTS)
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Setup

```bash
npm install
npx expo start
```

### CNG — Native folders

`android/` and `ios/` are gitignored. Regenerate them with:

```bash
npx expo prebuild --clean
```

EAS Build runs this automatically. Never commit the native folders. `.gitignore` anchors them (`/android/`, `/ios/`) — unanchored patterns also hid `modules/*/android` and `modules/*/ios`, and EAS builds only what git has. Gradle output of local modules is ignored too (`modules/*/android/build/`).

### Home-screen widget (Phase 3)

The app writes a JSON (`utils/widget.ts`) through the local module `modules/daily-widget`; the native widget reads it and draws itself — React Native never runs inside a widget.

- **Midnight with the app closed:** the JSON holds raw facts (`date`, `streakValidUntil` = last day the streak is alive), and the widget compares them with today's date itself. `YYYY-MM-DD` strings compare correctly as text → no calendar math in Swift/Kotlin. Keep `DailyState` identical in Swift and Kotlin
- **iOS:** `DailyWidgetModule.swift` writes `UserDefaults(suiteName: "group.com.juancastro.sudokuapp")` key `dailyWidgetData` + `WidgetCenter.reloadAllTimelines()`. App Group entitlement in `app.json` `ios.entitlements` (app) and in the plugin (widget). Widget = `modules/daily-widget/ios-widget/*.swift` (`DailyWidgetData` = decoding + `DailyState`, `DailyWidgetView`, `DailyWidget` = `@main`, timeline = now + next two midnights, `.atEnd`). `iOS 17+` uses `containerBackground`, 16.x pads itself
- **Config plugin** `plugin/withDailyWidgetIos.js` (in `app.json` plugins): copies the Swift files + writes `Info.plist` / entitlements into `ios/DailyWidgetExtension`, adds the `app_extension` target (bundle id `com.juancastro.sudokuapp.DailyWidget`, deployment 16.4) with the `xcode` library. Edit the Swift in `ios-widget/`, never in `ios/` (prebuild overwrites it); requires `expo/config-plugins` (not `@expo/config-plugins`, not a direct dependency)
- **Android:** `DailyWidgetModule.kt` writes `SharedPreferences` `daily_widget` / `dailyWidgetData`, then `requestWidgetUpdate()` (an `APPWIDGET_UPDATE` broadcast). Widget = Jetpack Glance `androidx.glance:glance-appwidget:1.2.0` (Compose compiler plugin applied like `expo-dev-menu`, `${kotlinVersion}`); receiver, `res/xml/daily_widget_info.xml`, strings (`values` / `values-es`) and vector icons live in the module → merged into the app manifest, no config plugin. Glance has no timeline → an inexact `AlarmManager` alarm (`RTC`, no exact-alarm permission) redraws just after midnight
- Kotlin: compare strings with `==` (`===` is identity → the widget always showed "not played"). The VS Code Kotlin extension marks most lines as errors (it can't resolve Android/Glance) → trust Gradle: `(cd android && ./gradlew :daily-widget:compileDebugKotlin)`
- **Tests:** `widget.test` (data), `widgetSync.test` (mocks `@/modules/daily-widget`, `@/store/dbServices`, `@sentry/react-native`). Native code has no unit tests — verified on the iOS simulator and a physical Android phone (the emulator stays `offline`)
- **Not done yet (3.6):** `widget_tap` event, EAS signing for the widget target (bundle id + App Group), widget version = app version with EAS remote build numbers, Release builds (iOS) / R8 (Android)

### EAS Build

```bash
eas build --profile development --platform ios    # development build
eas build --profile production --platform ios     # production build
eas submit --platform ios --profile production    # submit to App Store
```

### CI/CD Pipeline (EAS Workflows)

Three workflows in `.eas/workflows/`, run on Expo's infrastructure (not GitHub Actions):

| Workflow         | Trigger                                  | What it does                                                    |
| ---------------- | ---------------------------------------- | --------------------------------------------------------------- |
| `ci-fast.yaml`   | Push to `main`, any pull request         | Lint + typecheck + Jest                                         |
| `e2e-tests.yaml` | PR labeled `run-e2e`, or manual dispatch | Builds iOS + Android on the `e2e-test` profile                  |
| `release.yaml`   | Tag push (`v*`), or manual dispatch      | `type: build` on `production` profile chained to `type: submit` |

- Releases are **never** triggered automatically by a merge to `main` — only an explicit version tag (e.g. `v0.1.3`) or manual dispatch ships a build.
- `release.yaml` runs `EXPO_DEBUG: "1"` permanently on both submit jobs to surface credential errors.
- iOS submissions land in TestFlight; App Review submission and public release are manual via App Store Connect.
- Android submissions land on the **Internal testing** track by default (`eas.json`'s `submit.production` has no `android` block); the real testers are on a separate **Closed testing** track and require manually promoting the build in Play Console.
- Release flow: bump `app.json` version → commit → tag `vX.Y.Z` → push tag → `release.yaml` builds + submits automatically.

### Error Monitoring (Sentry)

- `Sentry.init()` runs at module level in `app/_layout.tsx`; `environment` is `"development"` under `__DEV__`, else `"production"`; `sendDefaultPii: false`; `enableLogs: true`
- The root layout is exported wrapped in `Sentry.wrap(...)`; DB init errors in `_layout.tsx` and `ErrorBoundary` both call `Sentry.captureException`
- Source maps: `@sentry/react-native/expo` config plugin in `app.json` (org `juancastro`, project `expo-sudoku-app`) + `getSentryExpoConfig` in `metro.config.js`
- Settings screen has a `__DEV__`-only "Test Sentry error" button to verify event delivery

### Testing

**Unit (Jest):** `npm test`

- `jest.config.js`: `jest-expo` preset; matches `**/__test__/**/*.test.ts(x)`; `testTimeout: 20000` (with an empty cache the first test of a file also compiles its imports — `SettingsBlock` took > 5 s in a full run)
- `moduleNameMapper` swaps `@/hooks/useStyles`, `@/context/ColorModeContext`, `expo-audio` and `react-native-reanimated` for files in `__mocks__/`, then maps `@/*` to the root
- RNTL 14 API is async: always `await render(...)`, `await renderHook(...)`, `await fireEvent.press(...)`, `await act(...)` inside `async` tests (migrated with the official `rntl-v14-async-functions` codemod)
- Every module mock in `__mocks__/` written as `module.exports = {...}` needs `__esModule: true` — otherwise Babel's `import * as X` / default-import interop hands the test a **copy** of the exports, and `jest.spyOn(X, "fn")` replaces the function on the copy while the app code keeps calling the original. `expo_localization.js` (mapped from `expo-localization`) returns an English device; override per test with `jest.spyOn(Localization, "getLocales")`
- `jest.config.js` `setupFiles` loads `i18n/index.ts`, so components using `t()` render real English text in tests. If a test shows raw keys (`levels.easy.name`) instead of text, i18n wasn't initialized — usually the VS Code Jest extension's watch process was started before a `jest.config.js` change: run "Jest: Stop All Runners" → "Jest: Start All Runners" (or "Developer: Reload Window")
- The Reanimated mock (`__mocks__/react-native-reanimated.js`) sets `__esModule: true` (otherwise `import Animated from …` gets the whole module and `Animated.View` is undefined); `useSharedValue` supports `.value`, `.get()` and `.set()`; `FadeIn` / `FadeOut` / `LinearTransition` are no-op chainable builders — add new layout animations there when a component uses them. `withTiming` / `withSequence` / `withDelay` are `jest.fn`s returning a plain value, so tests can assert an animation started (`jest.mocked(withDelay)` + `mockClear()`); `useReducedMotion` returns `false`
- `useGameBoard.test.ts` builds a valid solved board by formula (`((r*3 + ⌊r/3⌋ + c) % 9) + 1`) and chooses the empty cells per test; mocks `dbServices`, `expo-haptics`, `expo-router`; fake timers; one handler call per `act` (handlers read `selectedCell` from the last render); texts asserted via `i18n.t(...)`. Run it after any change to the game loop. Daily mode: pass `{ dailyDate }` in the helper's `extraProps`; `dailyService` is mocked and `useDailyStore.setState({ loadDaily: jest.fn()... })` stubs the store action. Pause/auto-pause: `jest.spyOn(AppState, "addEventListener")` **only to read `spy.mock.calls`** (helper `latestAppStateHandler`: last `"change"` handler — the effect re-subscribes when its deps change), then call it with `"background"` / `"inactive"`. Never `mockImplementation` / `mockRestore` there: jest-expo's `AppState.addEventListener` is already a `jest.fn`, `spyOn` returns that same mock and `mockRestore()` wipes its implementation → every later test crashes on `sub.remove()` (`undefined`). Streak: set `useGameScoresStore.setState({ scoresByLevels })` and `useBoardStore.setState({ errors: 4 })` inside `act`
- Daily: `random.test` / `gameLogic.test` pin **golden values** of the seeded generator (an intended algorithm change must update them **and** bump `DAILY_GENERATOR_VERSION`); `daily.test` uses fixed date keys (no fake clock needed); `dailyStore.test` mocks `dailyService`; `DailyCard.test` mocks the store object and `useFocusEffect` (no DB)
- Analytics: `mixpanel-react-native` is mapped to `__mocks__/mixpanel_react_native.js` (`Mixpanel` constructor returning `jest.fn`s; `hasOptedOutTracking` → `true`). `analytics.test` reloads the module per test (`jest.resetModules()` + `require`) because `utils/analytics.ts` keeps the instance in module state. **Any test that imports code using `track` must `jest.mock("@/utils/analytics")`** — otherwise the real module pulls in `@sentry/react-native` (ESM) and Jest fails with "Must use import to load ES Module". `useGameBoard.test` asserts the `track` calls
- `GameBoard.test` mocks `useGameBoard` and `expo-router` (clue button label in English/Spanish); `gameScoresStore.test` mocks `dbServices` and checks `loadFromDatabase` merges `avgTime` and that `resetGameScores` clears before reloading (`invocationCallOrder`). `SettingsBlock.test` mocks `@/assets/svgs`, `useHaptic`, `useLoadSound`, `@/utils/analytics`, `@/i18n/language`, `dbServices`, `@sentry/react-native`, stubs the store actions with `setState` and covers Cancel / Reset (stores refreshed, done message). The SQL of `getAverageTimeByLevel` isn't unit-tested (DB mocked) — check it in the app
- ESLint: `no-require-imports` is off for `__test__` / `__mocks__` (the `resetModules` + `require` pattern). Run `npx jest --clearCache` if Jest behaves oddly after a config change
- Runs in CI via `ci-fast.yaml` together with lint and typecheck

**E2E (Maestro):** `npm run test:e2e`

- Flows: `smoke.yaml` (launch → Easy game loads), `gameplay.yaml` (cell + clue), `settings.yaml` (sound toggle), `stats.yaml` (`clearState` → empty state), `daily.yaml` (`clearState` → Daily card → Play → daily pill → save & back → Continue → Home card "In progress"; the level changes by weekday, so labels are matched with `.*`)
- Every flow waits for `"SUDOKU|Let's play!|No thanks"`, then taps "No thanks" (consent) and "Let's play!" (onboarding) with `optional: true` (the modals hide "SUDOKU" from Maestro; `stats.yaml` and `daily.yaml` use `clearState: true`, so both always show there — those two wait for "No thanks" directly). Denying consent keeps E2E runs out of Mixpanel
- Run them on a **Release** build (`npx expo run:ios --configuration Release`): with a dev build, `clearState` can open the dev-client launcher instead of the app
- Flows assert English text → run them on a simulator/device set to English
- Run locally against a simulator/emulator; not part of `ci-fast.yaml`. Per-level stats states can't be covered with Maestro (they'd need full completed games)

### Dev-Only Screens

- **DesignPreview** (`/DesignPreview`) — design token showcase with tabs: home, game, stats, tokens, modals. Shows full color palette including 7 schemes (Violet, Sky, Teal, Rose, Amber, Emerald, Coral). Route is gated behind `__DEV__` in `_layout.tsx` and not accessible in production builds.

### Drizzle Migrations

```bash
npx drizzle-kit generate --name <what_changed>   # writes drizzle/NNNN_<name>.sql + meta snapshot, updates _journal.json and migrations.js
```

Migrations auto-run at app startup via `initializeDB()` (no `drizzle-kit migrate`, no new dev build). Always pass `--name` (otherwise drizzle-kit picks a random name like `0000_cute_excalibur`). Never edit, rename or delete a shipped migration — schema changes always go in a new one. Before committing, check the generated SQL (`git status drizzle/` — `git diff` doesn't show new files) touches only what you meant.

### Type Safety

- TypeScript strict mode
- `"jsx": "react-native"` declared explicitly in `tsconfig.json` (not only inherited from base)
- `@/*` path alias maps to project root
- Type definitions in `constants/types.ts` and `store/types.ts`

---

## Technical Notes

### Known Items

1. **SCHEMES constant:** Only Teal is implemented; Violet and Sky are commented out in `constants/colors.ts`
2. **Database backup:** `utils/databaseBackup.ts` (stats-only JSON export + share sheet) has no UI on purpose (2026-12-19): an export without import isn't useful to players. A real backup = Export + Import (all tables incl. daily, file picker) — only if players ask, or with cloud sync. Reset statistics has a UI in Settings

### Code Conventions

1. All styled components use `useStyles(createStyles)` pattern with `TColors`-typed factory
2. All persistent settings use `settingsService` (SQLite), not AsyncStorage
3. Game stats always go through `saveCompletedGame()` for atomic DB writes
4. Zustand stores are thin (no business logic); logic lives in hooks and utils
5. Haptics and sounds always check user preferences before firing
6. Never use RN's `<Text>` directly — always use `<AppText>` from `components/shared/AppText.tsx` to prevent device font size accessibility settings from scaling app text (React 19 broke the `Text.defaultProps` global approach)
7. Reanimated shared values: use `.get()` / `.set()` outside worklets, not `.value =` — `eslint-plugin-react-hooks` 7 (React Compiler rules, via `eslint-config-expo`) flags `.value` assignments as `react-hooks/immutability`
8. Only import types from the root `react-native` package (RN 0.88 strict TypeScript API). `StyleSheet.NamedStyles` no longer exists — the project defines its own `NamedStyles<T>` in `constants/types.ts` (used by `useStyles`). Use `StyleSheet.absoluteFill`, not the removed `absoluteFillObject`
9. No hardcoded user-facing text (including accessibility labels/hints, modal texts, notifications): add the key to `i18n/locales/en.ts` + `es.ts` and use `t()`

### Native platform notes

- **iOS:** minimum iOS 16.4 (since SDK 56). SDK 58's prebuild generates `SceneDelegate.swift` + `UIApplicationSceneManifest` (scene-based lifecycle required by the iOS 27 SDK) — nothing to configure; don't set `ios.enableSceneSupport`
- **iOS privacy manifest:** declared in `app.json` `ios.privacyManifests` (never edit `ios/*/PrivacyInfo.xcprivacy` — it's regenerated by prebuild)
- **Android:** R8 minification is on by default for release builds since SDK 58 — always smoke-test a release build (`npx expo run:android --variant release`) after native dependency changes (pending for `mixpanel-react-native`)
- `app.json` plugins no longer list `expo-image` (it was only a transitive dependency of expo-router ≤ 55); `expo-status-bar` plugin was added by `expo install --fix` on SDK 57

---

## Support

- [Expo Docs](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction)
- [Zustand](https://github.com/pmndrs/zustand)
- [Drizzle ORM](https://orm.drizzle.team/)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
