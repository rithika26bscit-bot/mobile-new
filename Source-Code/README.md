# Alertia — Personal Safety & Emergency Alert App

Alertia is an offline-first Android application built with **React Native**, **Expo**, **Expo Router**, and **TypeScript**.

## Features

- **SOS Emergency Button**: Pulsing centerpiece trigger with configurable cancelable countdown (`Instant`, `3s`, `5s`, `10s`) and full-screen emergency control screen.
- **Safety Check-In Timer**: Countdown timer with preset durations (`5`, `15`, `30`, `60` min or custom), activity labels, pause/resume, `+5 min` extension, safe check-in, and automatic SOS escalation on expiry.
- **Emergency Contacts**: Add, edit, search, delete, set primary contact, one-tap call (`tel:`), SMS a single contact, or broadcast SMS to all saved contacts with your composed message and GPS link.
- **Live GPS Location**: Fetch and reverse-geocode device coordinates using `expo-location` with graceful fallbacks when offline or permissions are denied.
- **Regional Emergency Hotlines**: Built-in quick-dial presets for India (`112/100/108/101`), Global/EU (`112`), US/Canada (`911`), UK (`999`), and Australia (`000`).
- **Alert History & Details**: Filterable activity timeline (`SOS`, `Check-Ins`, `Timers`, `Shared`) with full detail view, map link launch, re-share, resolution, and delete actions.
- **Personalization & Privacy**: System / Light / Dark themes, custom SOS message template, optional medical/safety card (name, blood group, notes), demo data loader, and 100% local persistence via `AsyncStorage`.

## Project Structure

```text
Source-Code/
├── app/                         # Expo Router screens & navigation
│   ├── _layout.tsx              # Root layout (SafeArea, Alertia & Theme providers)
│   ├── sos-active.tsx           # Full-screen SOS countdown & active controls
│   ├── alert/[id].tsx           # Alert history detail view
│   └── (tabs)/
│       ├── _layout.tsx          # Bottom tab navigation
│       ├── index.tsx            # Alertia SOS dashboard
│       ├── timer.tsx            # Safety check-in timer
│       ├── contacts.tsx         # Emergency contacts manager
│       ├── history.tsx          # Alert history log
│       └── settings.tsx         # Settings, region, theme & profile
├── assets/images/               # App icon, adaptive icon, splash & favicon
├── src/
│   ├── components/              # Reusable & feature-scoped UI components
│   │   ├── common/              # AppCard, Badge, Button, EmptyState, ScreenContainer, SectionHeader
│   │   ├── contacts/            # ContactCard, ContactFormModal
│   │   ├── history/             # AlertHistoryItem
│   │   ├── home/                # LocationBanner, QuickActionsGrid, SosButton
│   │   └── timer/               # TimerDisplay
│   ├── constants/               # Theme tokens, defaults, region presets
│   ├── context/                 # AlertiaContext & ThemeContext
│   ├── services/                # Storage, GPS location, SMS/call/share helpers
│   ├── types/                   # Shared TypeScript interfaces
│   └── utils/                   # Formatters and ID generator
├── app.json                     # Expo app & Android config (com.alertia.app)
├── babel.config.js
├── eas.json                     # EAS Build profiles (APK preview / AAB production)
├── package.json
└── tsconfig.json
```

## Getting Started

Run commands from this directory (`Common-Template/Source-Code`):

```powershell
# 1. Install dependencies (use npm.cmd if PowerShell execution policy blocks npm.ps1)
npm.cmd install

# 2. Type-check the project
npm.cmd run typecheck

# 3. Start Expo development server
npx.cmd expo start

# 4. Run directly on an Android device / emulator
npm.cmd run android
```

## Building an Android APK / AAB with EAS

```powershell
npx.cmd eas-cli build --platform android --profile preview      # Installable APK
npx.cmd eas-cli build --platform android --profile production   # Play Store AAB
```
