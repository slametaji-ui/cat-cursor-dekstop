# Release Notes

All notable changes to **Cat Cursor — Interactive Desktop Overlay & Web Playground** are documented in this file.

---

## [1.0.2] — 2026-12-28

### Added
- **Realistic Cursor Toys / Lures (`src/cat/cursorToys.ts`):** Added 6 selectable cursor modes across both the Web Playground and Windows Desktop Overlay (plus System Tray submenu):
  - `Pointer` (standard cursor)
  - `Red Laser Dot` (pulsing radial glow, motion trail, and 1.35× chase boost)
  - `Feather Wand` (swaying colorful feathers on a dangling string)
  - `Toy Mouse` (plush wind-up mouse that faces movement direction with wagging tail)
  - `Butterfly` (animated flapping wings that hover around the pointer)
  - `Fish Lure` (dangling orange fish toy)

### Packaging
- Built Windows NSIS installer `Cat-Cursor-Setup-1.0.2.exe` (`release/Cat-Cursor-Setup-1.0.2.exe`).

---

## [1.0.1] — 2026-12-28

### Changed
- **Scroll Wheel Animation (`Scratch Up`):** Replaced the spinning ball roll animation with a playful **upward scratching** pose — the cat rears up on its planted hind legs, tilts its head upward, and rapidly alternates both front paws with pink toe beans and curved claw-swipe lines.
- **Playground UI Labels:** Updated the mood indicator to `Scratching!` and the stage hint pill to `Scroll: Scratch Up`.

### Packaging
- Built Windows NSIS installer `Cat-Cursor-Setup-1.0.1.exe` (`release/Cat-Cursor-Setup-1.0.1.exe`).

---

## [1.0.0] — 2026-12-28

### Added
- **Interactive Web Playground (`React 19 + TypeScript + Canvas 2D`):**
  - 60 FPS HiDPI canvas stage with `Replace Cursor` and `Chase Mode`.
  - 6 selectable cat coats: `Oyen Tabby`, `Tuxedo`, `Calico`, `Midnight`, `Siamese`, and `Snowball`.
  - Interactive desk toys: draggable yarn ball with wall-bounce physics and trailing thread, draggable desktop file cards, fish treat dropper, and pitch-reactive `Meow Volume` slider.
  - 3 stage themes (`Cream`, `Midnight`, `Mint`) and adjustable cat scale (`0.7×`–`1.7×` in web, `0.6×`–`1.8×` on desktop).
- **Fluid Quadruped Cat Renderer & Audio Synth:**
  - Articulated 4-legged diagonal trot and elastic gallop gaits with 2.5D limb shading, smooth directional turning, spine flex, S-wave tail, and cursor-tracking eyes.
  - Contextual behaviors: left/right click paw taps with ripples, fast mouse shake dizzy stars, double-click purring with hearts, and 4-second idle loaf nap with `Zzz` bubbles.
  - Procedural Web Audio API synthesizer (`meow`, `paw tap`, `purr chirp`, `treat crunch`, `yarn boing`).
- **Windows Multi-Monitor Desktop Overlay (`Electron + uiohook-napi`):**
  - Transparent always-on-top click-through overlay rendered per display (`screen.getAllDisplays()`) with synchronized global coordinates across multiple monitors.
  - Global mouse click and scroll wheel detection across all Windows applications.
  - System Tray controls, `Ctrl + Shift + C` show/hide shortcut, persistent user preferences, `60 / 30 FPS` power modes, and single-instance lock.
- **Windows Installer Wizard (`electron-builder` NSIS):**
  - Assisted Setup Wizard (`Cat-Cursor-Setup-1.0.0.exe`) with custom multi-resolution `.ico`, custom sidebar/header BMP graphics, selectable install directory, Desktop & Start Menu shortcuts, launch-on-finish option, and Windows uninstaller.
