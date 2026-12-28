# 🐾 Cat Cursor — Interactive Desktop Overlay & Web Playground

An interactive 4-legged animated cat companion that follows your mouse cursor, reacts to clicks, scrolling, and movement, and runs either as a **Windows multi-monitor desktop overlay (Electron)** or an **interactive web playground (React + TypeScript + HTML5 Canvas)**.

---
<img width="439" height="644" alt="image" src="https://github.com/user-attachments/assets/ced7c2b5-2c5e-485d-bdc9-01c5b54a9503" />

## ✨ Features

- **Fluid Quadruped Cat Animation (60 FPS HiDPI Canvas)**
  - Articulated 4-legged diagonal trot and elastic gallop gaits with 2.5D depth shading.
  - Smooth directional turning, spine flex, articulated S-wave tail, blinking eyes that track your cursor, and twitching ears.
  - **6 Cat Coats:** `Oyen Tabby`, `Tuxedo`, `Calico`, `Midnight`, `Siamese`, and `Snowball`.
- **Contextual Reactions**
  - **Left / Right Click:** Lifts the corresponding front paw with pink toe beans and click ripple effects.
  - **Mouse Wheel Scroll:** Rears up on hind legs and scratches upwards rapidly with alternating front paws.
  - **Fast Mouse Shake:** Enters a dizzy state with spiral eyes and orbiting stars.
  - **Double-Click / Petting:** Purrs happily with crescent eyes and floating hearts.
  - **Idle (4 seconds):** Curls into a sleeping loaf with soft breathing and `Zzz` bubbles.
- **Built-in Web Audio Synthesizer**
  - Procedural meow, paw tap, purr chirp, treat crunch, and yarn bounce sounds with mute and volume control (no external audio assets required).
- **Windows Desktop Overlay (`electron/`)**
  - **Always-On-Top & Click-Through:** Transparent overlay sits above all Windows apps without blocking clicks.
  - **Multi-Monitor Support:** Spawns synchronized per-display overlay windows across multiple monitors (including negative coordinate displays and mixed DPI setups).
  - **Global Input Hook (`uiohook-napi`):** Reacts to mouse clicks and scroll wheel anywhere on Windows.
  - **Cursor Lures / Toys:** Turn your cursor into a **Red Laser Dot** (with shimmer trail & faster pounce speed), **Feather Wand**, **Toy Mouse**, **Fluttering Butterfly**, or **Dangling Fish Lure** in both Web Playground and Desktop Overlay.
  - **System Tray & Hotkey:** Press `Ctrl + Shift + C` to toggle visibility, or manage breeds, cursor toys, size (`0.6×`–`1.8×`), `60/30 FPS` power mode, and treats from the Windows System Tray.
- **Web Playground (`src/components/`)**
  - Interactive desk canvas with a physics-driven yarn ball, draggable desktop file cards, pitch-reactive **Meow Volume** slider, treat dropper, and 3 desk themes (`Cream`, `Midnight`, `Mint`).

---

## 🛠️ Tech Stack

- **Frontend / Renderer:** React 19, TypeScript, Vite 6, Lucide Icons, HTML5 Canvas 2D, Web Audio API
- **Desktop Shell:** Electron 45, `uiohook-napi` (global mouse/wheel hook)
- **Windows Packaging:** `electron-builder` (NSIS Setup Wizard)

---

## 📁 Project Structure

```text
├── build/                  # Windows app icon (.ico/.png), NSIS sidebar/header BMPs, license & script
├── electron/
│   ├── main.cjs            # Multi-monitor overlay manager, tray, IPC & global input sync
│   └── preload.cjs         # Secure contextBridge API for renderer windows
├── scripts/
│   ├── build-win.mjs       # Builds Windows NSIS installer (.exe)
│   ├── dev-desktop.mjs     # Runs Vite + Electron concurrently for desktop development
│   ├── generate-assets.ps1 # Generates crisp .ico/.png/.bmp assets via .NET System.Drawing
│   └── launch-electron.mjs # Launches Electron desktop app cleanly
├── src/
│   ├── audio/catAudio.ts   # Procedural Web Audio synthesizer
│   ├── cat/
│   │   ├── breeds.ts       # Coat palettes and markings for all 6 breeds
│   │   └── renderer.ts     # Quadruped Canvas 2D cat, yarn ball, treats & particle renderer
│   ├── components/         # Web Playground stage and control dock
│   ├── desktop/            # Electron transparent overlay & settings window UI
│   ├── App.tsx             # Route switcher (Web Playground / Overlay / Settings)
│   └── types.ts            # Shared TypeScript interfaces
├── index.html
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `>= 20` (tested on Node `v24.20.0`)
- **Windows 10/11 (x64)** for the Desktop Overlay & NSIS `.exe` installer

### Install Dependencies

```bash
npm install
```

### Run Web Playground

```bash
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Run Windows Desktop Overlay (Development)

```bash
npm run desktop:dev
```

Or build and run the production desktop app directly:

```bash
npm run desktop
```

### Build Windows Installer (`.exe`)

```bash
npm run dist:win
```

The generated NSIS Setup Wizard (`Cat-Cursor-Setup-1.0.2.exe`) and unpacked executable (`win-unpacked/Cat Cursor Desktop.exe`) will be placed in `release/`.

> **Note:** To regenerate the Windows icon and installer wizard banners, run:
> ```powershell
> powershell -ExecutionPolicy Bypass -File scripts/generate-assets.ps1
> ```

---

## ⌨️ Controls & Shortcuts

| Action | Behavior |
| --- | --- |
| `Ctrl + Shift + C` | Show / hide the desktop cat overlay |
| Left / Right Click | Lift left or right front paw + ripple |
| Mouse Wheel | Rear up and scratch upwards |
| Shake Mouse Rapidly | Trigger dizzy stars & spiral eyes |
| Double-Click (Web) | Purr with floating hearts |
| Idle for 4 seconds | Curl up and take a nap (`Zzz`) |

---

## 📄 Release Notes & License

- See [CHANGELOG.md](CHANGELOG.md) for full release notes (`v1.0.2`, `v1.0.1`, `v1.0.0`).
- See [build/license.txt](build/license.txt) for license details.
