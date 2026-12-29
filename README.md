# Alertia

> **Never Miss an important Notification**

**Alertia** is a clean, colourful, student-friendly Android application built with **React Native**, **Expo (SDK 52)**, **Expo Router**, **TypeScript**, and **SQLite (`expo-sqlite`)**. It explains notification organizing in plain, accessible English, helps users identify the exact information needed to proceed, stores organized notification records permanently on the device, and provides clear status summaries over time.

---

## Project Metadata

| Field | Value |
|---|---|
| **App Name** | Alertia |
| **Project ID (Android Package)** | `com.alertia.app` |
| **Expo Slug / URL Scheme** | `alertia` / `alertia://` |
| **Version** | `1.0.0` (`versionCode: 1`) |
| **Platform** | Android (with Expo Web support for quick preview) |
| **Source Code Directory** | `Source-Code/` |
| **Local Database** | SQLite (`alertia.db`) with `AsyncStorage` fallback |
| **Repository (`origin`)** | https://github.com/rithika26bscit-bot/mobile-new.git |

---

## Project Description

Unclear instructions can prevent people from using a notification organizer effectively. **Alertia** solves this by explaining how notification organization works in an accessible, step-by-step format and highlighting the exact information needed to complete each record.

Users can create, organize, search, filter, edit, delete, star as important, schedule reminders for, and review notification records by date on a monthly calendar. Every change is persisted permanently in a local SQLite database (`alertia.db`)—with automatic fallback to `AsyncStorage` on unsupported runtimes—so records remain intact after restarting the app without requiring any cloud account or login.

---

## Project Objectives

1. **Make Notification Organizing Accessible**: Explain concepts such as priority levels, delivery modes, quiet hours, and checklists in clear, beginner-friendly language.
2. **Identify Information Needed to Proceed**: Guide users with inline field hints, a preparation checklist, and per-record readiness checklists so incomplete entries are surfaced clearly.
3. **Maintain Organized Records Over Time**: Provide full CRUD management (Create, Read, Update, Delete) with categories, reminders, status transitions, and an automatic update history log.
4. **Provide Clear Status Visibility**: Deliver an instant dashboard and dedicated summary screen showing **Total**, **Pending**, **Completed**, and **Important** notifications, plus shareable plain-text status reports.
5. **Ensure Permanent Offline Persistence**: Store all records, settings, guide progress, and history locally on the Android device using SQLite (`expo-sqlite`) so data survives app restarts.
6. **Deliver a Student-Friendly Visual Experience**: Use a welcoming blue, purple, and white light theme (with optional Dark Mode and a Large Readable Text toggle).

---

## Application Features

- **Welcome Screen (`app/welcome.tsx`)**: Displays the Alertia brand icon, app name, tagline *"Never Miss an important Notification"*, three benefit highlights, and direct buttons to **Login to Alertia**, **Create Account**, or **Explore Quick Guide First**. Replayable anytime from Settings.
- **Offline Login & Registration Screens (`app/login.tsx`, `app/register.tsx`)**:
  - **Login**: Email and Password inputs with validation, show/hide toggle, **Login** button, link to Register, and **Continue as Guest**.
  - **Registration**: Full Name, Email, Password, and Confirm Password inputs with match check and inline validation.
  - Connected with clean shared route constants (`src/constants/routes.ts`) and stack-safe back navigation (`Welcome ↔ Login ↔ Register → Main Tabs`).
- **Home Screen & Notification Dashboard (`app/(tabs)/index.tsx`)**:
  - Personalized time-of-day greeting, profile shortcut, quick `+` add button, and instant **title search bar**.
  - Interactive **Notification Dashboard** showing **Total Notifications**, **Completed**, **Pending**, and **Important** cards plus a stacked completion progress bar.
  - **"Information Needed to Proceed"** attention list, tappable category breakdown, recent updates, and quick links to **Full Summary** and **Share Report**.
- **Saved Notifications Screen (`app/(tabs)/records.tsx`)**:
  - Attractive notification cards with category-coded accent stripes, category icons, description previews, Date & Time pills, Reminder alarm pill, checklist progress bars, **Star** toggle, **Pending / Completed** pill toggle, **Edit**, and **Delete** (with confirmation dialog).
  - Shared `SearchBar` (by title), interactive summary strip, live-count status filter chips (**All**, **Pending**, **Completed**, **Important**, `Needs Info`, `Paused`, `Archived`), category filter chips, and sorting (`Newest`, `Date`, `Priority`).
- **Add / Edit Notification Screen (`app/record/form.tsx`)**:
  - Core fields: **Title**, **Description**, **Date** (with `Today`, `Tomorrow`, `+3 Days`, `Next Week` quick picks), **Time** (with quick time pills), and icon-bearing **Category** chips.
  - Built-in **Set Reminder** switch with reminder date/time inputs and quick picks.
  - Collapsible **Organizer Options** (`Source App`, `Priority`, `Delivery Mode`, `Quiet Hours`, `Extra Notes`), **Status** selector when editing, **Save Notification** button, green inline success confirmation banner, and confirmation alert.
- **Detailed Notification View (`app/record/[id].tsx`)**:
  - Colourful hero card with **Title**, **Description**, interactive **Star** toggle, and a 2×2 metadata grid (**Date & Time**, **Category**, **Status**, **Priority**).
  - Side-by-side **Pending / Completed** toggle, **All Status Options**, interactive **Information Needed Checklist**, dedicated **Reminder** card, **Add Progress Update Note**, **Edit**, **Share Record Summary**, **Delete Notification**, and per-record update timeline.
- **Monthly Calendar Screen (`app/(tabs)/calendar.tsx`)**:
  - Pure React Native monthly grid with Prev/Next month arrows, **Today** jump button, selected-day highlight, and colour-coded indicator dots (**Important** purple, **Completed** green, **Pending** amber) for both scheduled dates and reminders.
  - **Selected Day**, **Upcoming**, and **All Dates** view modes plus **Add on This Date** shortcut that pre-fills `?date=YYYY-MM-DD`.
- **Notification Categories (`src/constants/categories.ts`)**:
  - **Education**, **Government Services**, **College**, **Personal**, **Finance**, **Health**, and **Others** — each with a dedicated icon, description, and theme-aware colour palette.
- **Dedicated Summary Screen (`app/summary.tsx`)**:
  - Snapshot hero card and KPI grid for **Total**, **Pending**, **Completed**, and **Important** notifications, category breakdown, preview lists, and **Share Summary Report**.
- **Accessible Guide (`app/(tabs)/guide.tsx`)**:
  - Four plain-English step-by-step guide cards, an interactive **"Information Needed to Proceed"** prep checklist, a beginner glossary, and expandable FAQs.
- **Updates Timeline (`app/(tabs)/updates.tsx`)**:
  - Filterable chronological log (`All`, `Created`, `Edited`, `Status`, `Checklist`) tracking changes over time.
- **Profile Screen (`app/profile.tsx`)**:
  - Initials avatar, inline-editable **User Name**, **Email Address**, session badge (`SIGNED IN` / `GUEST SESSION`), notification snapshot, quick links, and **Logout** confirmation dialog.
- **Settings Screen (`app/(tabs)/settings.tsx`)**:
  - Account controls, **Light / Dark / System** theme selector, **Large Readable Text** toggle, default priority & quiet hours, **Local Database Storage** status card with **Verify Saved Records**, replay Welcome screen, share report, load student example records, and clear local data.

---

## Working Functionalities

1. **Onboarding & Local Authentication (`Welcome ↔ Login ↔ Register`)**  
   Users are greeted on the Welcome screen, can sign in with email and password or register with name, email, password, and confirm password (validated inline), or continue as a guest. Auth profile details persist locally across restarts.
2. **Add & Save Notifications with Success Feedback**  
   Users enter a title, description, date, time, category, and optional reminder/organizer options. Tapping **Save Notification** validates inputs, saves permanently to SQLite (`alertia.db`), displays a green inline success banner and confirmation alert, and logs a `created` entry in Updates.
3. **Edit & Update Existing Notifications**  
   Every notification card and detail view includes an **Edit** button that opens the pre-filled form with a **Status** selector. Saving detects and records the exact fields changed (e.g., `Updated date, time, status.`) in the Updates timeline.
4. **Delete Notifications with Confirmation**  
   Tapping **Delete** on a card or detail screen triggers a confirmation dialog (*"Delete Notification?"* with **Cancel** / **Delete**), removes the record from state and SQLite on confirmation, logs the removal, and displays a **"Deleted"** confirmation alert.
5. **Status Toggle (`Pending ↔ Completed`) & Star Toggle (`Important`)**  
   Users can flip any notification between **Pending** and **Completed** with one tap on its card pill or detail screen toggle, and mark/unmark **Important** notifications using the interactive **Star** icon.
6. **Title Search, Status Filters, Category Filters & Sorting**  
   Both the **Home** screen and **Saved Notifications** screen include a reusable `SearchBar` matching titles in real time. **Saved Notifications** combines title search with live-count filters (**All**, **Pending**, **Completed**, **Important**, etc.), 7 category chips, and sorting (`Newest`, `Date`, `Priority`), plus a one-tap **Reset Filters** action.
7. **Reminder Scheduling & Calendar View**  
   Users can enable a reminder with dedicated date and time inside the form or detail screen. The **Calendar** tab highlights dates with scheduled notifications or reminders using colour-coded dots and supports filtering by **Selected Day**, **Upcoming**, or **All Dates**.
8. **Permanent Local Database Persistence & Verification**  
   On startup, `src/services/database.ts` opens `alertia.db` via `expo-sqlite`, creates `notification_records`, `update_logs`, and `app_meta` tables (in WAL mode), performs a one-time migration from `AsyncStorage` if legacy data exists, and writes every change immediately. Users can verify stored row counts directly in **Settings → Verify Saved Records**.
9. **Accessible Status Summary & Shareable Reports**  
   Users can inspect **Total**, **Pending**, **Completed**, and **Important** counts from the **Home** dashboard or dedicated **Summary** screen and export a clean plain-text report via the Android Share Sheet.

---

## Target End Users

- **College & University Students**: Tracking exam timetables, assignment deadlines, lab notices, club events, and scholarship dates without losing track of alerts.
- **Everyday Smartphone Users**: People who feel overwhelmed by unorganized notifications or unclear setup instructions and want simple, guided, offline organization.
- **Beginners & Accessibility-Minded Users**: Users who benefit from plain-English explanations, inline hints, clear colour-coded badges, high-contrast light/dark themes, and an optional **Large Readable Text** mode.

---

## Technologies Used

Versions verified directly from `Source-Code/package.json` and `Source-Code/app.json`:

| Layer | Technology | Version |
|---|---|---|
| **Framework** | React Native | `0.76.7` |
| **Toolchain / Runtime** | Expo SDK | `~52.0.37` |
| **Language** | TypeScript (strict mode) | `~5.3.3` |
| **UI Library** | React | `18.3.1` |
| **Navigation** | Expo Router (typed routes enabled) | `~4.0.17` |
| **Icons** | `@expo/vector-icons` (`Ionicons`) | `^14.0.4` |
| **Local Database** | `expo-sqlite` (WAL mode) | `~15.1.2` |
| **Storage Fallback / Migration** | `@react-native-async-storage/async-storage` | `1.23.1` |
| **Safe Area & Screens** | `react-native-safe-area-context` / `react-native-screens` | `4.12.0` / `~4.4.0` |
| **Supporting Expo Packages** | `expo-constants`, `expo-font`, `expo-linking`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui` | SDK 52 compatible |
| **URL Query Utility** | `query-string` | `^7.1.3` |
| **Build Configuration** | EAS Build (`Source-Code/eas.json`) | APK (`preview`) / AAB (`production`) |

> **Architecture note**: Alertia uses Expo's `newArchEnabled: true` configuration with pure React Native `View` layouts for progress bars, dashboard charts, and the monthly calendar grid—avoiding fragile third-party native UI dependencies.

---

## Technical Flow

```mermaid
flowchart TD
    Launch["App Launch (app/_layout.tsx)"] --> Hydrate["Load Local DB Snapshot (alertia.db / AsyncStorage fallback)"]
    Hydrate --> Check{"hasSeenWelcome?"}
    Check -- "No" --> Welcome["Welcome Screen (app/welcome.tsx)"]
    Welcome --> Login["Login Screen (app/login.tsx)"]
    Welcome --> Register["Register Screen (app/register.tsx)"]
    Welcome --> Guide["Guide Tab (app/(tabs)/guide.tsx)"]
    Login <--> Register
    Login --> Tabs["Main Tabs (app/(tabs)/_layout.tsx)"]
    Register --> Tabs
    Check -- "Yes" --> Tabs

    Tabs --> Home["Home & Dashboard"]
    Tabs --> Saved["Saved Notifications"]
    Tabs --> Calendar["Calendar Grid"]
    Tabs --> Guide
    Tabs --> Updates["Updates Timeline"]
    Tabs --> Settings["Settings & DB Check"]

    Home --> Summary["Summary Screen (app/summary.tsx)"]
    Home --> Profile["Profile Screen (app/profile.tsx)"]
    Home --> Form["Add / Edit Form (app/record/form.tsx)"]
    Saved --> Form
    Calendar --> Form
    Saved --> Detail["Notification Details (app/record/[id].tsx)"]
    Calendar --> Detail
    Detail --> Form
    Profile --> Login

    Form --> Context["AlertiaContext State Update"]
    Detail --> Context
    Saved --> Context
    Context --> Persist["Immediate Persist -> SQLite (alertia.db) / AsyncStorage"]
    Persist --> Updates
```

1. **Startup Hydration**: `AlertiaProvider` calls `loadAlertiaSnapshot()` → `loadDatabaseSnapshot()` to open `alertia.db`, create tables if missing, migrate any legacy `AsyncStorage` data once, and hydrate `records`, `updates`, `guideProgress`, and `settings`.
2. **Onboarding & Auth Routing**: `_layout.tsx` checks `settings.hasSeenWelcome` and routes first-time users to `/welcome`, keeping `/login` and `/register` reachable before onboarding finishes.
3. **State & CRUD Mutations**: Every user action (Add, Edit, Delete, Toggle Pending/Completed, Toggle Star, Set Reminder, Checklist Toggle, Add Note) updates React state via `AlertiaContext`, appends an `UpdateLogEntry`, and persists immediately to `alertia.db`.
4. **Derived Summaries**: `computeSummaryStats()` calculates real-time `total`, `active` (Completed), `needsInfo`, `paused`, `highPriority` (Important), readiness percentage, and category counts shared across **Home**, **Saved**, **Summary**, **Profile**, and exported text reports.

---

## Application Architecture

Alertia uses a clean, modular, layered architecture inside `Source-Code/` separating routing/screens, reusable UI components, global state contexts, local persistence services, constants, types, and pure utility functions.

```mermaid
flowchart LR
    Screens["app/ Screens & Routes (Expo Router)"] --> Components["src/components/ Reusable UI"]
    Screens --> Context["src/context/ AlertiaContext & ThemeContext"]
    Components --> Context
    Context --> Services["src/services/ database.ts, storage.ts, summaryExport.ts"]
    Context --> Utils["src/utils/ format.ts, summary.ts, id.ts"]
    Context --> Constants["src/constants/ theme.ts, categories.ts, guideContent.ts, defaults.ts, routes.ts"]
    Services --> SQLite[("SQLite: alertia.db")]
    Services -. "fallback" .-> Async[("AsyncStorage")]
```

### Repository Structure

```text
Common-Template/
├── README.md                        # Complete project documentation (this file)
├── IMPLEMENTATION_PLAN.md           # Implementation plan, theme & milestones
├── CHANGELOG.md                     # Commit-by-commit progression changelog
├── output/                          # Target folder for built Android APK output
├── apk/                             # Release artifacts placeholder (apk/README.md)
├── assets/screenshots/              # Screenshot directory
├── setup/                           # Repository commit skill & instructions
└── Source-Code/                     # Alertia React Native + Expo application
    ├── app/
    │   ├── _layout.tsx              # Root Stack, providers & onboarding guard
    │   ├── welcome.tsx              # Welcome screen ("Never Miss an important Notification")
    │   ├── login.tsx                # Login screen (email & password)
    │   ├── register.tsx             # Registration screen (name, email, password, confirm)
    │   ├── summary.tsx              # Dedicated Notification Summary screen
    │   ├── profile.tsx              # Profile screen (name, email & logout)
    │   ├── record/
    │   │   ├── [id].tsx             # Detailed view, metadata grid, checklist, reminder & history
    │   │   └── form.tsx             # Add / Edit notification form with save confirmation
    │   └── (tabs)/
    │       ├── _layout.tsx          # 6-tab bottom navigator
    │       ├── index.tsx            # Home screen, search & dashboard
    │       ├── records.tsx          # Saved Notifications cards, search, filters & sort
    │       ├── calendar.tsx         # Monthly calendar view by date
    │       ├── guide.tsx            # Accessible guide, prep checklist, glossary & FAQs
    │       ├── updates.tsx          # Change history timeline
    │       └── settings.tsx         # Theme, Large Text, database check & data tools
    ├── assets/images/               # icon.png, adaptive-icon.png, splash-icon.png, favicon.png
    ├── src/
    │   ├── components/
    │   │   ├── common/              # AppCard, Badge, Button, EmptyState, ProgressBar, ScreenContainer, SearchBar, SectionHeader
    │   │   ├── guide/               # GuideTopicCard
    │   │   ├── records/             # ChecklistRow, RecordCard
    │   │   ├── summary/             # CategoryBreakdownCard, DashboardOverviewBar, StatusKpiGrid
    │   │   └── updates/             # UpdateLogItem
    │   ├── constants/               # categories.ts, defaults.ts, guideContent.ts, routes.ts, theme.ts
    │   ├── context/                 # AlertiaContext.tsx, ThemeContext.tsx
    │   ├── services/                # database.ts, storage.ts, summaryExport.ts
    │   ├── types/                   # index.ts
    │   └── utils/                   # format.ts, id.ts, summary.ts
    ├── app.json                     # Expo & Android configuration (com.alertia.app)
    ├── babel.config.js
    ├── eas.json                     # EAS Build profiles (preview APK / production AAB)
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json                # Strict TypeScript config
    └── README.md                    # Source-Code quickstart reference
```

---

## Installation Instructions

### Prerequisites

- **Node.js** (LTS recommended; tested with Node `v26.15.1` and npm `11.21.3`)
- **Git**
- **Expo Go** on an Android phone (for quick development preview), **or** an Android emulator
- *(Optional, for local APK builds)* **JDK 17** (`JAVA_HOME`) and **Android SDK** (`ANDROID_HOME`)

### Setup Steps

```powershell
# 1. Clone the repository
git clone https://github.com/rithika26bscit-bot/mobile-new.git
cd mobile-new\Source-Code

# 2. Install all dependencies
#    (Use npm.cmd / npx.cmd on Windows if PowerShell execution policy blocks .ps1 scripts)
npm.cmd install
```

---

## Execution Steps

Run all commands inside `Source-Code/`:

```powershell
# 1. Type-check the TypeScript codebase
npm.cmd run typecheck

# 2. Start the Expo development server
npx.cmd expo start

# 3. Launch directly on a connected Android device or emulator
npm.cmd run android

# 4. Preview in a web browser (uses AsyncStorage fallback for SQLite)
npm.cmd run web

# 5. Build and verify the Android Hermes JS bundle locally
npm.cmd run export:android
```

### Building an Installable Android APK

**Option A — EAS Cloud Build (Recommended, no local JDK required):**

```powershell
cd Source-Code
npx.cmd eas-cli login
npx.cmd eas-cli build --platform android --profile preview
```

After EAS finishes, download the generated `.apk` and save it to `output/Alertia-1.0.0.apk`.

**Option B — Local Gradle Release Build (Requires JDK 17 + `JAVA_HOME` + `ANDROID_HOME`):**

```powershell
cd Source-Code
npx.cmd expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
Copy-Item app\build\outputs\apk\release\app-release.apk ..\..\output\Alertia-1.0.0.apk
```

---

## Verification Summary

| Check | Status | Details |
|---|---|---|
| Dependency installation | **PASS** | `npm.cmd install` completed cleanly (including `expo-sqlite` and `query-string@7.1.3`) |
| TypeScript type-checking | **PASS** | `npm.cmd run typecheck` (`tsc --noEmit`) — **0 errors** |
| Android bundle export | **PASS** | `expo export --platform android` — **1030 modules** bundled into `dist/_expo/static/js/android/entry-d4133bbdea7c82d084fb3fc7d76034c6.hbc` (`3.19 MB`) |
| Static import & JSON audit | **PASS** | All relative imports, asset `require()` paths, `package.json`, `app.json`, `tsconfig.json`, and `eas.json` valid |
| Compiled Android `.apk` | **Pending** | Not built on the local machine because JDK (`java.exe`) is not installed and `eas-cli` is not logged in; use Option A or Option B above to produce `output/Alertia-1.0.0.apk` |
| Emulator / device UI testing | **Pending** | No Android device or emulator was connected during verification |

---

## Change History

See [CHANGELOG.md](CHANGELOG.md) for the commit-by-commit progression across all phases of the Alertia project.
