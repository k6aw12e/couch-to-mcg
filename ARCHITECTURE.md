# Architecture — Couch to MCG 2.0

## Overview

Cross-platform training tracker for the **Melbourne Half Marathon (Oct 11, 2026)**. Generates a phased 8-month training plan and lets users track daily workouts, log run details, view statistics, and optionally sync to the cloud.

## Monorepo Structure

```
couch-to-mcg/
├── packages/core/      # Shared logic (types, schedule generator, stats calculator, storage interface)
├── packages/web/       # React 19 + Vite + TailwindCSS web app
└── packages/mobile/    # React Native Expo mobile app
```

## Tech Stack

| Layer          | Web                        | Mobile                     |
|----------------|----------------------------|----------------------------|
| Framework      | React 19 + Vite            | React Native Expo          |
| Styling        | TailwindCSS                | StyleSheet (Tailwind-like) |
| State          | Zustand                    | Zustand                    |
| Storage        | IndexedDB (Dexie.js)       | SQLite (expo-sqlite)       |
| Cloud Sync     | Firebase Firestore (opt)   | Firebase Firestore (opt)   |

## Data Model

- **Profile**: name, goalTime, shoeModel, createdAt
- **ScheduleDay**: date, weekNumber, dayOfWeek, phase, activityType, targetDistance, targetDuration, description, isCompleted, override
- **RunLog**: date, actualDistance, actualDuration, notes, effortRating, route
- **CustomActivity**: id, name, icon, color

## Training Phases

1. **Base Building** (Feb–Apr 2026): Gradual mileage increase, easy runs, building aerobic base
2. **Strength & Power** (May–Jul 2026): Intervals, tempo runs, hill repeats, building speed/endurance
3. **Taper & Peak** (Aug–Oct 2026): Reduced volume, race-pace practice, mental preparation

## Fader-Inspired Design Tokens

- **Corners**: `rounded-xl` (cards), `rounded-2xl` (modals)
- **Shadows**: `shadow-sm` (cards), `shadow` (modals)
- **Colours**: `emerald-500/600` (primary), `amber-500` (accent), `slate-600/700` (text)
- **Spacing**: `p-4`/`p-6`, `gap-3`/`gap-4`
- **Motion**: `transition-all duration-200`, `hover:scale-[1.02]`

## Storage Adapter Pattern

`packages/core` defines a `StorageAdapter` interface. Web implements `DexieStorage`, mobile implements `SQLiteStorage`. Both expose identical async methods, so the store layer is platform-agnostic.
