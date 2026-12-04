# Zeppelin: Giants of the Sky (Rebuild) — Master GDD & Technical Architecture Blueprint

**Status:** Design & Architecture Complete (Code Generation Pending)  
**Target Platform:** Web Browser App (Desktop-first responsive layout)  
**Simulation Model:** Real-Time with Pause & Speed Controls (`Paused`, `1x`, `2x`, `4x`)  
**Visual Style:** Clean 2D Map + Rich Management Panels/Charts, with Sepia Archival vs. High-Contrast Modern UI Theme Toggle  
**Historical Scope:** Grounded Historical Progression (1900–1945+) transitioning into an Extended Golden-Age Sandbox  

---

## 1. High-Concept & Core Pillars

A modern real-time business, logistics, and geopolitical simulation inspired by *Zeppelin: Giants of the Sky* (1994). Players build and manage a rigid airship empire across an evolving 20th-century world—balancing aerodynamics, dynamic weather, multimodal transport feeders, corporate stock ownership, supply contracts, and historical turning points.

### Core Gameplay Pillars
1. **Airship Operations & Physics-Lite Flight:** Manage lifting gas (hydrogen vs. helium), ballast/trim, cruising altitude, wind drift, weather hazards, crew/hull wear, cabin luxury, and cargo tiers.
2. **Intermodal Transport Network:** Keep rigid airships as the centerpiece while integrating ocean liners/steamers, express railways, and early fixed-wing mail/feeder planes (plus period-inspired experimental concepts in the sandbox).
3. **Living Stock Market & M&A:** Buy shares in rival airship lines, feeder operators, industrial/gas suppliers, and insurers; unlock board influence, supply discounts, route treaties, or full buyouts.
4. **Contracts & Charters:** Negotiate vertical gas/material supply contracts, rail-air-sea joint tickets, postal charters, and high-stakes expeditions.
5. **Historical Timeline & Sandbox:** Experience real-world eras (Pre-WWI, WWI, Interwar Golden Age, WWII/Pivot) with distinct advantages and disadvantages, then continue into an Extended Golden-Age Sandbox.

---

## 2. Core Gameplay Mechanics

### 2.1 Real-Time Simulation & Time Controls
- **Simulation Clock:** Advances in discrete deterministic simulation ticks scaled by speed (`0x` Paused, `1x` Normal, `2x` Fast, `4x` Ultra).
- **Decoupled Loop:** Simulation logic runs independently of frame rendering so UI/map stays smooth and pause/speed changes take effect immediately.
- **Event Interrupts:** Major historical milestones, severe storms, contract expirations, or major stock/fleet alerts can optionally auto-pause or surface prominent notifications.

### 2.2 Airship & Flight Mechanics
- **Airship Attributes:** `id`, `name`, `class`, `hullIntegrity`, `gasType` (`hydrogen` | `helium` | sandbox `hybrid`), `gasPurity`, `fuel`, `altitudeBand`, `speedKnots`, `passengerCapacity`, `cargoCapacityKg`, `luxuryRating`, `safetyRating`, `position`, `heading`, `assignedRouteId`, `status`.
- **Altitude, Ballast & Weather:**
  - Weather cells/fronts move across the 2D map with wind vectors, storm severity, and turbulence.
  - Adjusting altitude/trim lets players catch tailwinds or avoid storms at the cost of extra fuel/gas or travel time.
  - Hydrogen is cheaper and offers stronger lift than scarce/regulated helium, but carries higher fire/incident risk and public/regulatory sensitivity.
- **Passengers, Cargo & Reputation:**
  - Passengers span classes (standard, sleeper/first-class, VIP) with expectations around speed, comfort, and safety.
  - Cargo spans mail, perishables, industrial freight, and luxury goods.
  - Reputation governs ticket pricing power, charter eligibility, and stock sentiment.

### 2.3 Multimodal Transport Elements (1900s–1930s+ & Sandbox)
Zeppelins remain the primary micromanaged vessels; supporting modes operate through hubs, feeder lines, and contracts:
- **Ocean Liners & Steamships:**
  - *Rivalry:* Compete for prestigious transatlantic passengers and fast mail.
  - *Support & Logistics:* Charter steamers for coastal gas/fuel supply, sea-mooring tenders, or emergency rescues; coordinate mail transfers.
- **Express Railways:**
  - *Hub Spurs:* Rail links connecting outlying airship fields to city centers reduce boarding/turnaround friction.
  - *Continental Feeders:* Partner with or acquire rail lines to funnel inland passengers and freight into airship hubs.
- **Early Fixed-Wing Planes & Flying Boats:**
  - *Regional Feeders:* Biplanes/floatplanes distribute mail and short-hop cargo from major airship hubs to secondary cities.
  - *Late-Era Threat:* Long-range flying boats challenge oceanic routes in the 1930s, pressuring airship speed, safety, and specialization.
- **Industrial & Gas Logistics:**
  - Pressurized rail tank cars and coastal gas tankers move hydrogen/helium/fuel to hubs—creating supply chain risk during strikes, blockades, or severe winter weather.
- **Extended Golden-Age Sandbox Prototypes (Post-1937 / Unlockable):**
  - Hook-on/parasite scout or mail planes, mobile floating mooring tenders, and diesel-electric/hybrid propulsion upgrades.

### 2.4 Stock Market, M&A & Contracts
- **Tradable Companies:** Rival airship companies, railway/steamship operators, gas/duralumin/engine manufacturers, and insurers.
- **Ownership Tiers & Effects:**
  - *10–24% (Minority):* Dividends + financial/fleet visibility.
  - *25–50% (Board Influence):* Preferred supplier/feeder discounts + takeover defense.
  - *51–99% (Controlling):* Route non-compete terms, hangar/asset leverage, dividend control.
  - *100% (Full Acquisition):* Absorb assets, hubs, and R&D into the player's enterprise.
- **Contract Types:**
  - *Vertical Supply Contracts:* Fixed-rate multi-year supply of gas, fuel, or duralumin to hedge against price spikes.
  - *Intermodal Joint Ventures:* Shared-revenue rail/ship/air ticketing boosting hub demand.
  - *Postal & Government Charters:* Strict on-time SLA contracts paying steady fees or subsidies.
  - *Expeditions & Record Runs:* High-risk, high-reputation charters (polar, endurance, press).

### 2.5 Historical Timeline & Extended Sandbox
- **Pre-WWI Pioneer Era (1900–1913):** Early infrastructure, innovation prizes, low initial scale, high prototype/incident sensitivity.
- **World War I (1914–1918):** Civilian cross-border closures and blockades vs. military/requisition contracts, wartime R&D acceleration, and discounted distressed shares.
- **Interwar Golden Age (1919–1936):** Luxury transatlantic travel and stock booms, offset by the 1929 crash/Depression downturn, rising aeroplane competition, and helium scarcity/embargoes.
- **World War II & Pivot (1937–1945+):** Convoy escort/patrol opportunities and strategic material value vs. civilian route restrictions and heavy fixed-wing competition.
- **Extended Golden-Age Sandbox:** Unlocks post-war/alternate continuation with hybrid/heavy-lift airships, new trade cycles, and ongoing corporate competition.

---

## 3. Technical Architecture Blueprint

### 3.1 Recommended Tech Stack
- **Language:** TypeScript (strict mode) for clean domain modeling and fewer runtime bugs.
- **UI & State Shell:** React + lightweight state store (e.g., Zustand) for panels, tables, charts, modals, and speed controls.
- **2D Map Renderer:** HTML5 Canvas (or PixiJS/Konva if needed for smooth pan/zoom, animated airships, wind trails, route lines, and weather layers).
- **Charts & Economy Views:** Lightweight charting library (e.g., Chart.js or Recharts) for stock prices, cash flow, and hub throughput.
- **Persistence:** `localStorage` + JSON export/import for save slots.

### 3.2 Core Architectural Principles
1. **Strict Separation of Simulation & UI:** All game state, physics-lite movement, market pricing, contract timers, and historical events live in headless TypeScript simulation modules (`src/sim/`). React components (`src/ui/`) only read snapshots and dispatch commands/intents.
2. **Deterministic Tick Updates:** `stepSimulation(state, dtSeconds)` advances state cleanly given elapsed simulation time, making speed multipliers (`1x`, `2x`, `4x`) trivial and predictable.
3. **Data-Driven Configuration:** Historical eras, starting companies, airship classes, weather patterns, and research nodes live in structured JSON/TS data definitions rather than hardcoded branches.
4. **Command / Event Bus:** UI actions emit typed commands (e.g., `BUY_SHARES`, `ASSIGN_ROUTE`, `SET_ALTITUDE`, `SIGN_CONTRACT`, `SET_SPEED`), while the simulation emits typed events (e.g., `HISTORICAL_EVENT`, `WEATHER_ALERT`, `CONTRACT_DUE`, `INCIDENT`) for logs, toasts, and audio cues.

### 3.3 Recommended File & Folder Structure

```text
src/
├── main.tsx                        # App entry point
├── App.tsx                         # Top-level layout (Map + HUD + Drawers + Theme)
├── styles/
│   ├── themes.css                  # Sepia Archival vs. High-Contrast Modern CSS vars
│   └── global.css
├── data/
│   ├── eras.ts                     # Historical eras, modifiers, triggers, sandbox rules
│   ├── companies.ts                # Initial rival lines, feeders, suppliers, insurers
│   ├── airships.ts                 # Airship blueprints, gas types, upgrade options
│   ├── hubs.ts                     # Starting cities, mooring masts, rail/port links
│   └── contracts.ts                # Contract templates and charter rules
├── sim/
│   ├── types.ts                    # Core TypeScript interfaces & simulation state
│   ├── clock.ts                    # Pause / 1x / 2x / 4x accumulator & date progression
│   ├── engine.ts                   # Master tick orchestrator & command processor
│   ├── airshipSim.ts               # Flight pathing, wind/weather effects, fuel/gas, wear
│   ├── weatherSim.ts               # Dynamic weather cells, fronts, wind fields
│   ├── logisticsSim.ts             # Rail/ship/plane feeders, gas supply, hub queues
│   ├── marketSim.ts                # Stock pricing, dividends, M&A stakes & buyouts
│   ├── contractSim.ts              # Supply contracts, SLAs, penalties, payouts
│   ├── historySim.ts               # Timeline progression, era shifts, sandbox unlock
│   └── saveLoad.ts                 # Serialize / deserialize save state & validation
├── map/
│   ├── MapCanvas.tsx               # Interactive 2D map (pan, zoom, hit-testing)
│   ├── layers/
│   │   ├── terrainLayer.ts         # Map projection, landmasses, sea lanes, rail spurs
│   │   ├── weatherLayer.ts         # Wind vectors, storm zones, altitude indicators
│   │   ├── routeLayer.ts           # Airship routes, feeder lines, status colors
│   │   └── entityLayer.ts          # Hubs, zeppelins, ships, trails, selection rings
├── ui/
│   ├── TopHud.tsx                  # Date, era badge, cash, speed controls, theme toggle
│   ├── EventTicker.tsx             # News, historical alerts, contract & market log
│   ├── panels/
│   │   ├── FleetPanel.tsx          # Airship list, inspector, altitude/route/gas controls
│   │   ├── HubsNetworkPanel.tsx    # Hubs, mooring/gas facilities, rail/ship feeders
│   │   ├── MarketPanel.tsx         # Stock list, price charts, stake/M&A actions
│   │   ├── ContractsPanel.tsx      # Active & available supply/charter contracts
│   │   └── TimelineResearchPanel.tsx # Era status, historical impacts, R&D & sandbox
│   └── components/
│       └── PriceChart.tsx          # Reusable historical/stock/cash chart wrapper
└── audio/
    └── soundManager.ts             # Mute/volume controls, ambient & UI SFX triggers