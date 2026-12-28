# Alertia — Notification Organizer & Accessible Guide

> **Never Miss an important Notification**

Alertia is a clean, colourful, student-friendly Android app built with **React Native**, **Expo**, **Expo Router**, and **TypeScript**. It explains notification organizing in plain English, highlights the information needed to proceed, lets users maintain and update organized notification records over time, and generates a clear status summary.

## Theme & Design

- **Student-friendly Blue, Purple & White palette** on soft airy light backgrounds (`#F4F6FF` canvas, `#FFFFFF` cards, `#2563EB` royal blue, `#7C3AED` vibrant purple).
- Optional **Dark Mode** and **Large Readable Text** toggle in Settings.
- Custom blue-to-purple notification bell app icon assets inside `assets/images/`.

## Features

- **Welcome Screen (`app/welcome.tsx`)**: Greets users with the **Alertia** brand emblem, tagline *"Never Miss an important Notification"*, quick feature highlights, and direct buttons to **Login to Alertia**, **Create Account**, or **Explore Quick Guide First**. Replayable anytime from Settings.
- **Navigation Flow**: Clean shared route constants (`src/constants/routes.ts`) connecting `Welcome ↔ Login ↔ Register → Summary Tabs` with stack-safe back buttons (`canGoBack()` fallback) and `replace` when switching between Login and Register to prevent duplicate stack history.
- **Login Screen (`app/login.tsx`)**: Student-friendly blue/purple/white login screen with **Email** and **Password** inputs (with show/hide password toggle and inline validation), **Login** button, link to Registration, offline local session persistence, and **Continue as Guest** option.
- **Registration Screen (`app/register.tsx`)**: Account creation form with **Full Name**, **Email**, **Password**, and **Confirm Password** fields (show/hide toggles, match check, and inline validation) linking cleanly back to Login.
- **Status Summary Dashboard (`app/(tabs)/index.tsx`)**: Blue-to-purple readiness hero card, KPI metrics (`Total`, `Active`, `Needs Info`, `High Priority`), **"Information Needed to Proceed"** attention list, category breakdown bars, recent update preview, and one-tap **Share Summary**.
- **Notification Records (`app/(tabs)/records.tsx`)**: Searchable, filterable list (`All`, `Active`, `Needs Info`, `Paused`, `Archived`) with priority/delivery badges and checklist completion progress.
- **Guided Add / Edit Form (`app/record/form.tsx`)**: Clear plain-English helper hints inside every field explaining what information is needed.
- **Record Detail & Checklist (`app/record/[id].tsx`)**: Interactive checklist, quick status switcher, progress note logger, per-record timeline, share report, edit, and delete.
- **Accessible Guide (`app/(tabs)/guide.tsx`)**: Step-by-step plain-English guide, interactive **"Information Needed to Proceed"** prep checklist, beginner glossary, and quick FAQs.
- **Update Timeline (`app/(tabs)/updates.tsx`)**: Filterable chronological log of creations, edits, status changes, and checklist completions.
- **Settings (`app/(tabs)/settings.tsx`)**: Profile name, Light/Dark/System theme, Large Readable Text toggle, default priority & quiet hours, replay Welcome screen, load student demo data, share status summary, and clear local data.

## Project Structure

```text
Source-Code/
├── app/
│   ├── _layout.tsx                  # Root Stack + Providers + Welcome redirect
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
│       └── settings.tsx             # Theme, readability & data controls
├── assets/images/                   # Blue-purple Alertia icon, adaptive icon, splash, favicon
├── src/
│   ├── components/
│   │   ├── common/                  # AppCard, Badge, Button, EmptyState, ProgressBar, ScreenContainer, SectionHeader
│   │   ├── guide/                   # GuideTopicCard
│   │   ├── records/                 # ChecklistRow, RecordCard
│   │   ├── summary/                 # CategoryBreakdownCard, StatusKpiGrid
│   │   └── updates/                 # UpdateLogItem
│   ├── constants/                   # theme.ts, guideContent.ts, defaults.ts
│   ├── context/                     # AlertiaContext.tsx, ThemeContext.tsx
│   ├── services/                    # storage.ts, summaryExport.ts
│   ├── types/                       # index.ts
│   └── utils/                       # format.ts, id.ts, summary.ts
├── app.json                         # Expo config (com.alertia.app)
├── babel.config.js
├── eas.json                         # EAS Build profiles (APK / AAB)
├── package.json
└── tsconfig.json
```

## Getting Started

Run from `Common-Template/Source-Code`:

```powershell
# 1. Install dependencies (use npm.cmd if PowerShell blocks npm.ps1)
npm.cmd install

# 2. Type-check
npm.cmd run typecheck

# 3. Start Expo
npx.cmd expo start

# 4. Run on Android device or emulator
npm.cmd run android
```
