# Browser Games

An umbrella repository hosting independent, standalone browser games. Each game lives in its own self-contained directory with its own entry page, source code, tests, README, and tooling — sharing zero runtime code.

**Play online (GitHub Pages hub):** https://mars212121.github.io/Browser-Game/

---

## Games

| Game | Directory | Live Link | Stack |
| --- | --- | --- | --- |
| **ÆRITH: AFFINITY** | [`aerith-affinity/`](./aerith-affinity/) | [Play](https://mars212121.github.io/Browser-Game/aerith-affinity/) | Vanilla ES6 modules, Canvas, Web Audio |
| **NEW ARCADIA: Shadows of New Haven** | [`new-arcadia/`](./new-arcadia/) | [Play](https://mars212121.github.io/Browser-Game/new-arcadia/) | Vanilla ES6 modules, Canvas, Web Audio |
| **Tower of Power** | [`tower-of-power/`](./tower-of-power/) | [Play](https://mars212121.github.io/Browser-Game/tower-of-power/) | Canvas, Blender artwork, Web Audio |
| **BRIDGEBREAKER 3D** | [`bridgebreaker/`](./bridgebreaker/) | [Play](https://mars212121.github.io/Browser-Game/bridgebreaker/) | Strict TypeScript, Vite, custom WebGL1 3D, Web Audio (pre-built static `index.html`) |

---

## Repository Structure

```text
Browser-Game/
├── index.html          # Umbrella Browser Games launcher hub
├── package.json        # Root serve & test-runner scripts
├── README.md
├── aerith-affinity/    # Standalone ÆRITH: AFFINITY RPG
├── new-arcadia/        # Standalone NEW ARCADIA tactical RPG
├── tower-of-power/     # Standalone Tower of Power puzzle game
└── bridgebreaker/      # Standalone BRIDGEBREAKER 3D lane shooter (source + GitHub Pages index.html)
```

---

## Running Locally

Serve the umbrella root over HTTP so ES modules resolve cleanly:

```bash
npm run serve
# or: python3 -m http.server 8080
```

Then open `http://localhost:8080` to pick any game.

---

## Running Tests

Run every game's isolated test suite from the repo root:

```bash
npm test
```

Or run them individually:

```bash
npm run test:aerith
npm run test:new-arcadia
npm run test:bridgebreaker
npm run test:tower
```

To rebuild `bridgebreaker/index.html` after editing TypeScript source files:

```bash
pnpm --dir bridgebreaker build
```
