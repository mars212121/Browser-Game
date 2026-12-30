# BRIDGEBREAKER 3D

A zero-runtime-dependency WebGL 3D canyon bridge shooter inspired by mobile-ad math-gate runners: shoot red gates to flip them blue, crack comic weapon boards, scale your armored squad, defeat stage bosses, and invest scrap into persistent Armory upgrades.

Part of the [Browser Games](../README.md) umbrella repository.

---

## Core Features

- **Custom WebGL1 3D Canyon Renderer (`src/engine/renderer3d.ts`)**: High-angle canyon chase camera, seamless dusty sandstone road, rocky parapets and craggy cliff peaks, glossy blue/gold/red black-outlined math gates, comic-art white weapon boards (`SHOTGUN`, `MINIGUN`, `RAILGUN`, `RIFLE`), chunky armored blue troopers vs. crimson enemy hordes, fiery tapered flame-dart tracers, overhead boss HP labels, and an automatic 2D Canvas fallback.
- **Shoot-to-Flip Math Gates & Effective Volley Scaling**: Pure fixed-timestep (`1/60s`) simulation decoupled from the DOM/Canvas (`src/engine/simulation.ts`, `math.ts`, `spawner.ts`).
- **Procedural Web Audio SFX (`src/engine/audio.ts`)**: Synthesized weapon shots, gate flips, crate breaks, enemy kills, boss slams, and victory/defeat cues with persistent mute toggle.
- **Persistent Armory Upgrades (`src/engine/storage.ts`)**: Spend banked scrap on **Reinforcements**, **Hollow-Point**, **Rapid Receiver**, and **Salvage Rig** (strictly validated `localStorage` persistence with safe in-memory fallback).

---

## Controls

- **Mouse / Touch Drag**: Drag horizontally anywhere inside the viewport (or tap a lane) to strafe smoothly.
- **On-Screen Pads**: Hold `◀` / `▶` at the bottom corners.
- **Keyboard**: `A` / `D` or `←` / `→` to strafe; `Space` / `Enter` on overlays to deploy.

---

## Static Play vs. Development

- **`index.html`**: Pre-built self-contained static bundle served directly by GitHub Pages at `/Browser-Game/bridgebreaker/`.
- **`dev.html`**: Vite source entry point pointing to `/src/main.ts`.

Run locally inside `bridgebreaker/` with `pnpm`:

```bash
pnpm install
pnpm dev        # Vite dev server (opens /dev.html)
pnpm typecheck  # Strict TypeScript check
pnpm test       # Vitest unit test suite (15 tests)
pnpm build      # Typecheck + Vite build + regenerate standalone index.html
```
