# Alertia — Implementation Plan

## 1. Goal (Restated from Statement & Outcome)

- **App Name / Project Title**: Alertia
- **Tagline**: *"Never Miss an important Notification"*
- **Problem Statement**: Unclear instructions can prevent people from using a notification organizer effectively. Alertia explains notification organizing in an accessible, plain-English format and clearly helps users identify the information needed to proceed.
- **Outcome**: Users can maintain organized notification organizer records, update entries over time with a tracked activity log, and retrieve a clear summary of their current status (including readiness, missing details, and shareable summaries).
- **Platform & Stack**: Android app built with **React Native**, **Expo (SDK 52)**, **Expo Router**, and **TypeScript** inside `Source-Code/`.
- **Persistence**: 100% offline-first local storage via `@react-native-async-storage/async-storage` (no login required).

---

## 2. Visual Theme (Prompt 2 — Colourful & Student-Friendly)

- **Default Appearance**: Light mode with clean **white cards**, soft **ice-blue / lavender tinted backgrounds**, and vibrant **blue & purple** accents (with optional Dark mode toggle in Settings).
- **Palette**:
  - Primary Blue: `#2563EB` (royal blue) · Soft tint: `#DBEAFE`
  - Secondary Purple: `#7C3AED` (vibrant violet) · Soft tint: `#EDE9FE`
  - Page Background: `#F4F6FF` (soft airy blue-lavender white)
  - Card Surface: `#FFFFFF` (crisp pure white) with subtle lavender border `#E4E8FB`
  - Status Colors: Active `#059669` / Needs Info `#D97706` / Paused `#64748B` / High Priority `#E11D48`
- **Accessibility**: Optional **Large Text** toggle, clear icons beside labels, plain-English hints inside every form field, and friendly student-focused starter examples.

---

## 3. Screens & Navigation

### Welcome Screen (Prompt 3)
- **Welcome (`app/welcome.tsx`)** — Friendly, colourful greeting featuring the **Alertia** logo badge, app name **Alertia**, exact tagline **"Never Miss an important Notification"**, 3 concise benefit cards, and buttons for **Get Started** and **Explore Guide First**. Shown on first launch and replayable anytime from Settings.

### Bottom Tab Bar (`app/(tabs)/`)
1. **Summary (`index.tsx`)** — Colourful blue-purple status hero, KPI cards (`Total`, `Active`, `Needs Info`, `Paused`), **"Information Needed to Proceed"** readiness alert, category breakdown bars, recent updates, and one-tap **Share Status Summary**.
2. **Records (`records.tsx`)** — Searchable, filterable notification organizer records by status and priority, checklist completion progress bar, and floating `+` add button.
3. **Guide (`guide.tsx`)** — Accessible plain-English step-by-step guide, interactive **"Information Needed to Proceed"** prep checklist, beginner glossary, and quick FAQs.
4. **Updates (`updates.tsx`)** — Tracked timeline of every creation, edit, status change, and checklist update over time with filter chips.
5. **Settings (`settings.tsx`)** — Theme (`Light` default / `Dark` / `System`), Large Text toggle, default priority & quiet hours, **View Welcome Screen**, load student sample data, share status summary, and reset data.

### Stack / Modal Screens (`app/`)
- **Record Detail (`record/[id].tsx`)** — Full view with interactive info-needed checklist, status switcher, quick progress note entry, per-record timeline, Edit, Share Summary, and Delete.
- **Guided Record Form (`record/form.tsx`)** — Add or edit a notification record with clear inline plain-English helper hints explaining exactly what information is needed.

---

## 4. Data Model & Offline-First Persistence

Stored locally via `AsyncStorage` (`@alertia/v2/records`, `@alertia/v2/updates`, `@alertia/v2/guide`, `@alertia/v2/settings`, `@alertia/v2/welcome`):

- **`NotificationRecord`**: `id`, `title`, `sourceApp`, `category` (`Classes` | `Exams` | `Assignments` | `Finance` | `Health` | `Personal` | `System`), `priority` (`high` | `normal` | `low`), `deliveryMode` (`instant` | `digest` | `silent` | `scheduled`), `status` (`needs_info` | `active` | `paused` | `archived`), `quietHours`, `actionRequired`, `notes`, `checklist: ChecklistItem[]`, `createdAt`, `updatedAt`.
- **`ChecklistItem`**: `id`, `label`, `hint`, `completed`.
- **`UpdateLogEntry`**: `id`, `recordId`, `recordTitle`, `type` (`created` | `updated` | `status` | `checklist`), `summary`, `timestamp`.
- **`GuideProgress`**: `completedTopicIds: string[]`, `completedPrepItemIds: string[]`.
- **`AppSettings`**: `theme` (`light` | `dark` | `system`), `largeText`, `defaultPriority`, `defaultQuietHoursStart`, `defaultQuietHoursEnd`, `hasSeenWelcome`.

---

## 5. Folder Structure (`Source-Code/`)

```text
Source-Code/
├── app/
│   ├── _layout.tsx                  # Root Stack + Providers + StatusBar
│   ├── welcome.tsx                  # Welcome screen ("Never Miss an important Notification")
│   ├── record/
│   │   ├── [id].tsx                 # Record detail, checklist & update log
│   │   └── form.tsx                 # Guided Add / Edit record form
│   └── (tabs)/
│       ├── _layout.tsx              # 5-tab bottom navigator
│       ├── index.tsx                # Status Summary dashboard
│       ├── records.tsx              # Notification records list
│       ├── guide.tsx                # Accessible guide & prep checklist
│       ├── updates.tsx              # Update history timeline
│       └── settings.tsx             # Theme, accessibility & data controls
├── assets/images/                   # Blue-purple Alertia icon, adaptive icon, splash, favicon
├── src/
│   ├── components/
│   │   ├── common/                  # AppCard, Badge, Button, EmptyState, ProgressBar, ScreenContainer, SectionHeader
│   │   ├── guide/                   # GuideTopicCard, PrepChecklistCard, GlossaryItem
│   │   ├── records/                 # RecordCard, ChecklistRow
│   │   ├── summary/                 # StatusKpiGrid, CategoryBreakdownCard, ReadinessCard
│   │   └── updates/                 # UpdateLogItem
│   ├── constants/                   # theme.ts, guideContent.ts, defaults.ts
│   ├── context/                     # AlertiaContext.tsx, ThemeContext.tsx
│   ├── services/                    # storage.ts, summaryExport.ts
│   ├── types/                       # index.ts
│   └── utils/                       # format.ts, id.ts, summary.ts
├── app.json
├── babel.config.js
├── eas.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## 6. Milestones & Commit Phases

| Phase | Delivers | Git Checkpoint |
|---|---|---|
| **Plan** | Updated `IMPLEMENTATION_PLAN.md` reflecting Prompt 1, Prompt 2 & Prompt 3 | Commit + changelog + push to `origin` |
| **Prompt 1 & 2** | Clean Notification Organizer refactor + student-friendly blue/purple/white light theme + all 5 tabs, detail, form, guide, summary, updates & settings | Commit + changelog + push to `origin` |
| **Prompt 3** | Dedicated **Welcome Screen** (`app/welcome.tsx`) with **"Alertia"** & **"Never Miss an important Notification"**, blue-purple icon assets, `README.md` update & final config audit | Commit + changelog + push to `origin` |

---

## 7. Verification & Risks

- **Verification**: Validate JSON configs (`package.json`, `app.json`, `tsconfig.json`, `eas.json`), audit imports/typed routes, remove obsolete files, and run `npm.cmd run typecheck` once local `node_modules` finishes installing.
- **Risks**: `python`, `adb`, and `flutter` are absent on this machine; `npm install` previously timed out inside OneDrive. Screenshots and keylogger entries are never fabricated.
