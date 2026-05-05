# Couch to MCG 2.0

> A cross-platform marathon training tracker — built with the Fader Engine.

Cross-platform training app for runners preparing for the **Melbourne Half Marathon (October 11, 2026)**. Available as a web app and mobile app (iOS/Android), with local-first data storage and optional cloud sync.

## Features

- **Phased Training Plan** — Auto-generated 3-phase schedule (Base Building → Strength & Power → Taper & Peak)
- **Activity Tracking** — Mark workouts complete, log distance/notes/effort
- **Custom Workouts** — Add your own activity types
- **Statistics Dashboard** — Weekly and all-time performance metrics
- **Training Tips** — Rotating advice on shoes, nutrition, and pacing
- **Local-First Storage** — Works fully offline (IndexedDB on web, SQLite on mobile)
- **Optional Cloud Sync** — Firebase integration ready for multi-device sync
- **Cross-Platform** — Web (React + Vite) and Mobile (React Native / Expo)

## Quick Start

### Prerequisites

| Requirement | Minimum Version | Check |
|-------------|----------------|-------|
| **Node.js** | >= 18.0.0 | `node --version` |
| **pnpm** | >= 8.0.0 | `pnpm --version` |
| **Git** | Any recent | `git --version` |

> **Note:** npm and yarn are NOT supported — this project uses pnpm workspaces.

### 1. Install pnpm (if you don't have it)

```bash
npm install -g pnpm
```

### 2. Clone and Install

```bash
git clone https://github.com/nzicecool/couch-to-mcg.git
cd couch-to-mcg
pnpm install
```

### 3. Build the Core Package

```bash
pnpm build:core
```

### 4. Start the Web App

```bash
pnpm dev:web
```

The app will be available at **http://localhost:5173**

---

## Web App — Production Build

```bash
pnpm build:web
cd packages/web && pnpm preview
```

Serves the production build at `http://localhost:4173`.

### Static Deployment

The built files are in `packages/web/dist/`. Deploy to any static host:

```bash
# Vercel
npx vercel --prod packages/web/dist

# Netlify
npx netlify deploy --dir=packages/web/dist --prod

# GitHub Pages
# Copy packages/web/dist/ to your gh-pages branch
```

### Docker

```bash
docker build -t couch-to-mcg .
docker run -p 3000:3000 couch-to-mcg
```

---

## Mobile App

### Prerequisites (Mobile Only)

- **Expo Go** installed on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- For native builds: Expo EAS CLI (`npm install -g eas-cli`)

### Development

```bash
pnpm dev:mobile
```

Scan the QR code with the Expo Go app on your phone.

### Platform-Specific

```bash
cd packages/mobile

# Android
pnpm android

# iOS (macOS only)
pnpm ios

# Web preview (for testing)
npx expo start --web
```

### Production Builds

```bash
cd packages/mobile

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

See [Expo EAS docs](https://docs.expo.dev/build/introduction/) for full build instructions.

---

## Raspberry Pi Installation

Couch to MCG runs great on a Raspberry Pi as a self-hosted web app. Works on **Pi 3B+** (1GB RAM) and above, though **Pi 4** (4GB) is recommended for faster builds.

### Tested Hardware

| Model | RAM | Status | Notes |
|-------|-----|--------|-------|
| Pi 3B+ | 1GB | ✅ Works | Builds are slow (~5 min), runs fine |
| Pi 4 | 4GB | ✅ Recommended | Fast builds (~1 min), smooth serving |
| Pi 5 | 4–8GB | ✅ Great | Fastest option |

### 1. Install Node.js on Raspberry Pi

```bash
# Using NodeSource (recommended)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version   # Should be v22.x or higher
npm --version
```

### 2. Install pnpm

```bash
npm install -g pnpm
```

### 3. Clone and Build

```bash
git clone https://github.com/nzicecool/couch-to-mcg.git
cd couch-to-mcg
pnpm install
pnpm build:core
```

> **Pi tip:** The first `pnpm install` may take 2–5 minutes on a Pi 3. Be patient.

### 4. Build for Production

```bash
pnpm build:web
```

This generates static files in `packages/web/dist/`.

### 5. Serve the App

**Option A: Serve with Vite preview**

```bash
cd packages/web && pnpm preview --host 0.0.0.0 --port 5173
```

**Option B: Serve with a lightweight HTTP server (recommended)**

```bash
npm install -g serve
serve -s packages/web/dist -l 5000
```

**Option C: Run as a systemd service (auto-start on boot)**

Create `/etc/systemd/system/couch-to-mcg.service`:

```ini
[Unit]
Description=Couch to MCG Web App
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/couch-to-mcg
ExecStart=/usr/bin/serve -s packages/web/dist -l 5000
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable couch-to-mcg
sudo systemctl start couch-to-mcg
```

### 6. Access the App

Open in your browser:

- **Local:** `http://localhost:5000`
- **On your network:** `http://<PI_IP_ADDRESS>:5000`

Find your Pi's IP with `hostname -I`.

### Optional: Make It Internet-Accessible

If you want to access from outside your network:

```bash
# Using Cloudflare Tunnel (free, no port forwarding)
npx cloudflared tunnel --url http://localhost:5000

# Or using ngrok
npx ngrok http 5000
```

### Optional: Auto-Update Script

Create `~/couch-to-mcg/update.sh`:

```bash
#!/bin/bash
cd /home/pi/couch-to-mcg
git pull origin main
pnpm install
pnpm build:core
pnpm build:web
sudo systemctl restart couch-to-mcg
echo "Updated at $(date)" >> /tmp/couch-to-mcg-updates.log
```

```bash
chmod +x ~/couch-to-mcg/update.sh
```

Add a daily cron job:

```bash
crontab -e
# Add: 0 4 * * * /home/pi/couch-to-mcg/update.sh
```

---

## Project Structure

```
couch-to-mcg/
├── FADER_PARAMS.md              # Fader Engine parameters & rationale
├── ARCHITECTURE.md              # Architecture documentation
├── package.json                 # Root workspace config
├── pnpm-workspace.yaml          # Workspace definition
├── tsconfig.base.json           # Shared TypeScript config
│
├── packages/
│   ├── core/                    # Shared business logic
│   │   └── src/
│   │       ├── types/           # TypeScript interfaces
│   │       ├── constants/       # Phases, activities, tips
│   │       ├── services/        # Schedule generator, stats calculator
│   │       └── storage/         # Storage adapter interface
│   │
│   ├── web/                     # Web app (React + Vite)
│   │   └── src/
│   │       ├── components/      # UI components
│   │       ├── storage/         # IndexedDB via Dexie.js
│   │       ├── store/           # Zustand state management
│   │       └── services/        # Firebase sync (optional)
│   │
│   └── mobile/                  # Mobile app (React Native + Expo)
│       └── src/
│           ├── screens/         # App screens
│           ├── components/      # Reusable components
│           ├── storage/         # SQLite via expo-sqlite
│           └── store/           # Zustand state management
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all dependencies |
| `pnpm build:core` | Build shared core package |
| `pnpm dev:web` | Start web dev server (localhost:5173) |
| `pnpm build:web` | Build web app for production |
| `pnpm dev:mobile` | Start mobile dev server (Expo) |

## Data Storage

All data is stored **locally first** — the app works fully offline.

### Web
- **IndexedDB** via Dexie.js — 50MB+ capacity
- Persists across browser sessions
- No account required

### Mobile
- **SQLite** via expo-sqlite — unlimited capacity
- Persists across app updates
- Fast and reliable

### Storage Keys

| Key | Data |
|-----|------|
| `couchToMcgProfile` | User profile (name, goal time, shoe model) |
| `couchToMcgCompleted` | Array of completed workout dates |
| `couchToMcgLogs` | Run logs with notes and effort ratings |
| `couchToMcgOverrides` | Custom workout overrides |
| `couchToMcgCustomActivities` | User-defined activity types |

### Cloud Sync (Optional)

Firebase sync is ready to configure:

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable Firestore Database
3. Configure `packages/web/src/services/FirebaseSyncService.ts`
4. Add environment variables

## Training Plan Phases

| Phase | Period | Focus |
|-------|--------|-------|
| **Base Building** | Feb – Apr 2026 | Aerobic base, easy runs, progressive long runs (2–3/week) |
| **Strength & Power** | May – Jul 2026 | Hill repeats, gym workouts, increased mileage (3–4/week) |
| **Taper & Peak** | Aug – Oct 2026 | Peak mileage then taper, race-specific sessions |

**Race Day:** October 11, 2026 — Melbourne Half Marathon 🏃

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Web Framework** | React 19 + Vite |
| **Mobile Framework** | React Native (Expo 52) |
| **Language** | TypeScript (strict mode) |
| **State Management** | Zustand |
| **Web Storage** | IndexedDB (Dexie.js) |
| **Mobile Storage** | SQLite (expo-sqlite) |
| **Styling** | TailwindCSS |
| **Monorepo** | pnpm workspaces |
| **Cloud Sync** | Firebase Firestore (optional) |

## Fader Engine Parameters

This app was generated using the [Fader Engine](https://github.com/nzicecool/couch-to-mcg) with these parameters:

| Slider | Value | Rationale |
|--------|-------|-----------|
| Density | 55 | Enough data to be useful without feeling dense |
| Pop | 40 | Soft emerald/amber accents, calm coaching vibe |
| Warmth | 65 | Rounded corners, soft shadows, friendly feel |
| Strictness | 60 | Consistent cards with organic hero elements |
| Motion | 45 | Smooth transitions, nothing jarring |
| Persistence | 75 | Local-first with cloud sync ready |
| Reactivity | 30 | Load-on-open, refresh on action |
| Privacy | 50 | No auth for local, optional OAuth for cloud |
| Complexity | 35 | Flat data model, minimal relations |

See `FADER_PARAMS.md` for full rationale.

## License

MIT

---

Made with ❤️ for runners everywhere. Good luck with your training! 🏃‍♀️🏃‍♂️
