# NEW ARCADIA: Shadows of New Haven

A crime-thriller RPG, territory control, laundering economy, and turn-based tactical operations browser game built in vanilla HTML5, CSS, ES6 Modules, HTML5 2D Canvas, and synthesized Web Audio — faithfully adapting the continent of **New Arcadia**, the five boroughs of **New Haven City**, **Crimson Veil Academy**, **Iron Bastion Institute**, and over 34 underground fixers and service providers.

---

## Playable Paths & Academies

- **Crimson Veil Academy** (*Obsidian Range*, Headmaster: *The Broker*): Heir cliques (`Bloodline Elites`, `Streetborn`, `Shadows`), six courses (*Underworld Economics*, *Psychology of Power*, *Logistics & Smuggling*, *Combat & Assassination*, *Negotiation & Betrayal*, *Legacy Crafting*), and the **10% Alumni Blood Oath Cut** on laundered cash (buy out for `$75,000 Clean`).
- **Iron Bastion Institute** (*Valoris*, Director: *General Alina Voss*): `Legacy Blues` & `Grindstones`, six law-enforcement courses, Task Force Requisition Budget, Protocol Demerits (`0–3`), wiretaps, and tactical live arrests for RICO indictments.
- **Streetborn Independent** (*New Haven Streets*): Five neighborhood roots (`Loft Runner`, `Ironworks Dockhand`, `Little Lagos Cyber-Hustler`, `Undercity Apprentice`, `Eastgate Courier`), zero institutional strings, `+15%` racket earnings, and `-15%` laundering front lease discount.

## Core Systems

- **Interactive 5-Borough Estuary Canvas Map**: All 16 districts across West, North, East, South, and Central New Haven with maglev/bridge links, Undercity tunnels, shipping lanes, pulsing WestWave Port Inspection Windows, and 8 continental New Arcadia hub corridors (*Steelport*, *Arcadia City*, *East Mirage*, *Vice Haven*, *Empire City*, *Valoris*, *Obsidian Range*).
- **Dirty vs. Clean Cash & Laundering Economy**: Build rackets, laundering fronts, or task-force wiretaps (max 3 per district). Queue Dirty Cash into nightly laundering pipelines; hoarding raw cash raises Federal RICO Heat, while high Local Heat triggers precinct shakedowns. Monthly contact caps reset every 7 nights.
- **Underground Network Directory (`49` Canonical Operators)**: Filter by category, district, or keyword across Intel & Badges, Legal/Finance/IDs, Arms/Vehicles/Cleaners, and Wholesale/Fences — including Angie Delgado, Sol Reed, Officer Marcus Teel (`3/mo`), Det. Sharon Okafor, Nadine Cole (locked behind Derek Lawson blackmail liberation), Jerome Whitfield (`2/mo`), Lorraine “Lo” Chukwu (`2/mo`), Victoria Ashford, Audra Voss, Vic Osei, Gus Ferrara, Dee Barlow, Dr. Raymond Chu, “The Mortician”, Carlito Mendez, Col. Harrison, Silas Blackwood, Raven Delacroix, and more.
- **10×6 Urban Tactical Operations**: Cover (`35%` low / `65%` high wall), Shadow tiles, hazards, `COVERT` vs. `LOUD` alert states (with reinforcement timers), flashbang stuns, Iron Bastion live arrests, anti-softlock `0-Focus` basic strikes, and weapon upgrades fed directly from equipped gear.
- **Sit-Down & Interrogation Engine**: Break composure before patience collapses against Commissioner Roland Hayes, Capt. Darius Wu, Isabella Salazar, Darius “King D” Monroe, Uncle Wei, Arben Kodra, Mayor Victor Chen, Derek Lawson, and Takeshi Yamamoto using verified **Kompromat** dossiers.
- **Classified Archives & Local Dossier Persistence**: Auto-saves to `localStorage` (`new_arcadia_dossier_v1`) with JSON export/import.

## Controls & Running Locally

Because the game uses ES6 modules, serve the `new-arcadia/` directory over HTTP:

```bash
cd new-arcadia
npm run serve
# or: python3 -m http.server 8090
```

Open `http://localhost:8090` in a modern browser.

### Tactical Keyboard Shortcuts
- `1`–`7`: Select tactical action (or execute self-action)
- `M` / `Esc`: Switch to Move mode
- `Space`: End Turn

## Running Tests

Zero build steps or external packages required (Node 22+):

```bash
cd new-arcadia
npm test
```

All tests in `tests/` (`loreData.test.js`, `economy.test.js`, `network.test.js`, `tactical.test.js`, `negotiation.test.js`) run directly against DOM-free ES engine modules.
