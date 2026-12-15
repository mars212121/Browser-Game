# ÆRITH: AFFINITY

A tactical dungeon-crawler RPG built in vanilla HTML5, ES6 Modules, CSS, HTML5 Canvas, and synthesized Web Audio — faithfully adapting the cosmology, power ladder, and combat mechanics of Ærith.

---

## Core Systems Implemented

- **7 Realms & Polarity Matrix**: White Hot Room (Psionic), Chaotic Door (Chaos), Golden Plains (Order), Silver Core (Good), Abyss (Evil), Source (Oceanus), and OverVoid (Negative) with canonical **Oppositions** (`0.85×` clash / `1.40×` cross-tier surge / `0.75×` resist), **Synergies** (`1.25×`), **Frictions** (`1.10× / 0.95×`), and **8 Hybrid Affinities** (`0.90×` minimum floor).
- **29 Awakened Affinities & 87 Skills**: 21 pure Realm Affinities and 8 canonical Hybrids, each with an innate Passive, 2 Projection skills, a Sovereign Title & Release Command with an Authored skill, and a named Domain Expansion.
- **Full Power & Domain Ladder (Tiers 0–8)**:
  - **Passive (Lit)** → **Low/Peak Projection** (Aura Sense telegraphs) → **Low/Peak Sovereign** (Sovereign Form + Inherent Flight) → **Low / Middle / High / Peak Domain** (`150m–500m`, Perception gates `250m / 400m / 500m`).
- **Mana Debt & Conduit Integrity**: Spending past empty Mana burns vitality HP (`1.2×` shortfall) and Conduit Integrity (`0.4×`), capable of killing outright in combat. Integrity below `60%` adds a `+35%` mana cost surcharge; below `30%` locks your highest unlocked Power Tier.
- **Center-Anchored & Contested Domains**: Opening a Domain locks onto the caster's tile and cannot be opened on turns immediately following unblocked Projection-tier+ HP damage. Overlapping player and hostile Domains create **Contested Space** that drains both casters each turn. Peak Sovereigns (Tier 4) may also force a shrinking, scarring **False Domain**.
- **Multi-Affinity Burns & Personal Technique Forge**: Forge up to 6 techniques combining owned Affinities with 14 Universal Principles (`U003`–`U107`) that gain Familiarity discounts up to `-40%`. Risk Second and Third Threshold Burns under the canonical Ceiling Distribution Law.
- **6 Registered Dungeon Grades & 33 Monsters**: Descend from Stone-grade *Sunken Cistern* to Obsidian-grade *The Maw Below Ærith*, with hidden Void Spaces, Safe Rooms, Puzzle Chambers, Confluence mutations, Core Extraction Rigs, Storage Rings (volume + slot tracking, nesting prohibited), Field Alchemy, Mender Clinics, Soul-Binding, and 6 Core-buying Factions.
- **Featured Protagonist — Gideon Bane**: Play directly as **Rank S · Peak Sovereign Gideon Bane** (Age 107, High Human, Elite Warmonger, SS Willpower, *Scales of the Taken Wyrm*, 2,500 m³ Storage Ring, `"Conquer"` — *The Apex*) or start his F-Rank Young Burn climb. Features his Mythic Rare **Battle Zenith** affinity, **Escalation Response** (`+4%/stack`), **Battle Scarring**, **Iron Acclimation**, **Pressure Shell**, **Rising Tide**, **Vitalis Burn**, **1st/2nd Mastered vs. 3rd Unmastered Ascendant States**, involuntary **Berserker State**, and automatic **Twin-Moon Confluence** resonance.
- **Sovereign Trial Skirmishes**: Direct upper-tier scenarios selectable from the Title screen (`The Apex: "Conquer"`, `Silver Core Domain Trial`, `False Domain Threshold`, and `Hybrid Domain Clash`).

---

## Running Locally

Because the game uses ES6 modules, serve the repository root over HTTP:

```bash
npm run serve
# or: python3 -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser.

---

## Controls & Combat Shortcuts

- **Click Tiles / Room Nodes**: Move, target skills, or enter dungeon chambers.
- **Hover Enemy Tokens**: Inspect Aura Sense enemy intent, signature mechanics, and live Realm Polarity multipliers.
- **Keyboard in Combat**:
  - `1`–`8`: Select deck skill
  - `M`: Move mode
  - `S`: Toggle Sovereign Form (Tier 3+)
  - `F`: Toggle Inherent Flight (Tier 3+)
  - `A`: Cycle Ascendant State (Battle Zenith Tier 1+)
  - `D`: Open / Force False / Collapse Domain (Tier 4+)
  - `Space`: End Turn
  - `Esc`: Cancel skill targeting back to Move mode

---

## Running Tests

Zero build steps or external packages required (Node 22+):

```bash
npm test
```

All tests in `tests/` (`polarity.test.js`, `progression.test.js`, `dungeonGen.test.js`, `combat.test.js`) run against DOM-free ES engine modules.
