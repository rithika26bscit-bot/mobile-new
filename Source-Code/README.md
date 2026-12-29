# Alertia — Notification Organizer & Accessible Guide

> **Never Miss an important Notification**

Alertia is a complete, clean, student-friendly Android application built with **React Native**, **Expo (SDK 52)**, **Expo Router**, **TypeScript**, and **SQLite (`expo-sqlite`)**. It explains notification organizing in plain English, highlights the information needed to proceed, stores notification records permanently on-device, and provides clear status summaries.

## Theme & Design

- **Student-friendly Blue, Purple & White theme** on soft light backgrounds (`#F4F6FF` canvas, `#FFFFFF` cards, `#2563EB` royal blue, `#7C3AED` vibrant purple).
- Optional **Dark Mode** and **Large Readable Text** accessibility toggle in Settings.
- Custom blue-to-purple **Alertia** bell icon assets (`icon.png`, `adaptive-icon.png`, `splash-icon.png`, `favicon.png`).

## Complete Feature Set

- **Welcome Screen (`app/welcome.tsx`)**: Displays the Alertia brand icon, name, tagline *"Never Miss an important Notification"*, feature cards, and direct **Login to Alertia**, **Create Account**, and **Explore Quick Guide First** buttons.
- **Authentication Flow (`app/login.tsx`, `app/register.tsx`)**:
  - **Login Screen**: Email, Password (show/hide toggle), validation, **Login** button, offline local session persistence, and **Continue as Guest**.
  - **Registration Screen**: Full Name, Email, Password, Confirm Password (with match validation), and clean `router.replace()` navigation between Welcome ↔ Login ↔ Register.
- **Home Screen & Dashboard (`app/(tabs)/index.tsx`)**:
  - Time-of-day personalized welcome message, profile icon shortcut, and quick **title search bar** with live results.
  - Interactive **Notification Dashboard** showing **Total Notifications**, **Completed**, **Pending**, and **Important** counts + stacked completion bar.
  - **"Information Needed to Proceed"** attention list, tappable category breakdown bars, recent updates, and quick links to **Full Summary** and **Share Report**.
- **Saved Notifications (`app/(tabs)/records.tsx`)**:
  - Attractive cards with colourful category accent stripes, icons, description preview, Date & Time pills, Reminder alarm pill, checklist progress bar, **Star** button (Important toggle), **Pending / Completed** pill toggle, **Edit**, and **Delete** (with confirmation dialog).
  - Shared `SearchBar` (by title), live-count filter pills (**All**, **Pending**, **Completed**, **Important**, `Needs Info`, `Paused`, `Archived`), category filters, and sorting (`Newest`, `Date`, `Priority`).
- **Add / Edit Notification (`app/record/form.tsx`)**:
  - Core fields: **Title**, **Description**, **Date** (with quick picks), **Time** (with quick picks), and icon-bearing **Category** chips (**Education**, **Government Services**, **College**, **Personal**, **Finance**, **Health**, **Others**).
  - Built-in **Set Reminder** toggle with reminder date & time, collapsible Organizer Options, **Status** selector when editing, **Save Notification** button, green inline success confirmation banner, and confirmation alert.
- **Detailed Notification View (`app/record/[id].tsx`)**:
  - Hero card with **Title**, **Description**, and 2×2 metadata grid (**Date & Time**, **Category**, **Status**, **Priority**), interactive **Star** toggle, **Pending / Completed** toggle, **Information Needed Checklist**, **Reminder** card, **Add Progress Update Note**, **Edit**, **Share Summary**, **Delete Notification**, and per-record update history.
- **Calendar Screen (`app/(tabs)/calendar.tsx`)**:
  - Interactive monthly calendar grid with Prev/Next arrows, **Today** button, colour-coded indicator dots (**Important**, **Completed**, **Pending**), **Selected Day / Upcoming / All Dates** modes, and **Add on This Date** shortcut.
- **Notification Summary Screen (`app/summary.tsx`)**:
  - Dedicated snapshot of **Total**, **Pending**, **Completed**, and **Important** notifications with percentages, category breakdown, preview lists, and **Share Summary Report**.
- **Profile Screen (`app/profile.tsx`)**:
  - Displays initials avatar, editable **User Name**, **Email Address**, session badge, quick stats, shortcuts, and **Logout** confirmation dialog.
- **Accessible Guide (`app/(tabs)/guide.tsx`)**, **Updates Timeline (`app/(tabs)/updates.tsx`)**, and **Settings (`app/(tabs)/settings.tsx`)** with **Local Database Storage** verification card.
- **Permanent Local Database (`src/services/database.ts`)**:
  - WAL-mode SQLite database (`alertia.db`) storing `notification_records`, `update_logs`, and `app_meta` permanently across app restarts, with one-time migration and automatic `AsyncStorage` fallback on unsupported runtimes.

## Project Structure

```text
Source-Code/
├── app/
│   ├── _layout.tsx                  # Root Stack + Providers + onboarding check
│   ├── welcome.tsx                  # Welcome screen ("Never Miss an important Notification")
│   ├── login.tsx                    # Login screen (email & password)
│   ├── register.tsx                 # Registration screen (name, email, password, confirm)
│   ├── summary.tsx                  # Dedicated Notification Summary screen
│   ├── profile.tsx                  # Profile screen (name, email & logout)
│   ├── record/
│   │   ├── [id].tsx                 # Detailed view, checklist, reminder & update log
│   │   └── form.tsx                 # Add / Edit notification with reminder & save banner
│   └── (tabs)/
│       ├── _layout.tsx              # 6-tab bottom navigator
│       ├── index.tsx                # Home screen & Notification Dashboard
│       ├── records.tsx              # Saved Notifications cards, search & filters
│       ├── calendar.tsx             # Monthly Calendar view by date
│       ├── guide.tsx                # Accessible guide & prep checklist
│       ├── updates.tsx              # Change history timeline
│       └── settings.tsx             # Theme, readability, database check & data controls
├── assets/images/                   # Blue-purple Alertia icon, adaptive icon, splash, favicon
├── src/
│   ├── components/
│   │   ├── common/                  # AppCard, Badge, Button, EmptyState, ProgressBar, ScreenContainer, SearchBar, SectionHeader
│   │   ├── guide/                   # GuideTopicCard
│   │   ├── records/                 # ChecklistRow, RecordCard
│   │   ├── summary/                 # CategoryBreakdownCard, DashboardOverviewBar, StatusKpiGrid
│   │   └── updates/                 # UpdateLogItem
│   ├── constants/                   # categories.ts, defaults.ts, guideContent.ts, routes.ts, theme.ts
│   ├── context/                     # AlertiaContext.tsx, ThemeContext.tsx
│   ├── services/                    # database.ts (SQLite), storage.ts, summaryExport.ts
│   ├── types/                       # index.ts
│   └── utils/                       # format.ts, id.ts, summary.ts
├── app.json                         # Expo config (com.alertia.app)
├── babel.config.js
├── eas.json                         # EAS Build profiles (APK preview / AAB production)
├── package.json
└── tsconfig.json
```

## Running & Building the Android APK

Run commands from `Common-Template/Source-Code` (use `npm.cmd` / `npx.cmd` if PowerShell blocks `.ps1` scripts):

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Type-check
npm.cmd run typecheck

# 3. Run in Expo Go / Android emulator
npx.cmd expo start

# 4. Build an installable Android APK using EAS Build (recommended, no local JDK needed)
npx.cmd eas-cli login
npx.cmd eas-cli build --platform android --profile preview
```

After EAS finishes, download the generated `.apk` and save it inside `Common-Template/output/Alertia-1.0.0.apk`.

For a **local Gradle APK build**, install **JDK 17** (`JAVA_HOME`), configure `ANDROID_HOME` pointing to your Android SDK, and run:

```powershell
npx.cmd expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
Copy-Item app\build\outputs\apk\release\app-release.apk ..\..\output\Alertia-1.0.0.apk
```
