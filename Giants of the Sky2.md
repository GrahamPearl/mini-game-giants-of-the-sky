# GIANTS OF THE SKY

## Project Goal

Create a browser-based transportation, logistics, and industrial empire simulation inspired by:

- Zeppelin Empire
- Railroad Tycoon
- OpenTTD
- Capitalism Lab
- Transport Fever

The game must be data-driven, highly moddable, and maintainable.

The player begins as an airship operator and may ultimately control a global transportation conglomerate.

---

# Core Transportation Modes

Airships
Railways
Ships
Aircraft

Each mode must be economically viable.

No transport mode may dominate all situations.

---

# Game Loop

Each simulation day:

1. Advance Time
2. Update Weather
3. Update Economy
4. Update Resource Production
5. Update Passenger Demand
6. Update Cargo Demand
7. Move Vehicles
8. Process Routes
9. Apply Costs
10. Process Events
11. Update Reputation
12. Update Financials
13. Save State
14. Render UI

Simulation controls game state.

UI never controls simulation state.

---

# Core Systems

## Transportation

Manage:

- Airships
- Trains
- Ships
- Aircraft

Assets travel between hubs and generate revenue.

---

## Infrastructure

Infrastructure types:

- Airship Masts
- Railway Stations
- Ports
- Airports

Infrastructure upgrades increase:

- Capacity
- Throughput
- Demand
- Revenue

---

## Logistics

Passengers and cargo may use multiple transport modes.

Example:

Berlin
→ Train
→ Hamburg
→ Airship
→ New York

Revenue is earned from each leg.

---

## Economy

Revenue:

- Passenger Tickets
- Freight
- Mail
- Warehousing
- Port Fees
- Rail Fees
- Fuel Sales
- Investments

Expenses:

- Fuel
- Maintenance
- Salaries
- Infrastructure
- Insurance
- Debt

---

## Commodity Simulation

Every region produces commodities.

Examples:

Europe:
- Machinery
- Luxury Goods

North America:
- Manufactured Goods
- Mail

South America:
- Coffee
- Meat

Africa:
- Gold
- Diamonds
- Agriculture

Asia:
- Textiles
- Manufactured Goods

Australia:
- Wool
- Minerals

Demand generates freight opportunities.

---

## Resources

Fuel:

- Coal
- Diesel
- Petrol
- Heavy Fuel Oil

Lifting Gases:

- Hydrogen
- Helium

Industrial Materials:

- Steel
- Aluminium
- Rubber
- Timber

Shortages increase prices.

---

## Weather

Weather must be systemic.

Track:

- Pressure
- Temperature
- Wind
- Storm Intensity
- Rainfall

Weather affects:

- Fuel Use
- Speed
- Risk
- Profitability

---

## Seasons

Track independently:

Northern Hemisphere:
- Spring
- Summer
- Autumn
- Winter

Southern Hemisphere:
- Spring
- Summer
- Autumn
- Winter

---

## Routes

Support:

- Air Routes
- Rail Routes
- Sea Routes
- Intermodal Routes

Routes contain:

- Origin
- Destination
- Stopovers
- Distance
- Assigned Assets

---

## Competition

AI companies may:

- Build Infrastructure
- Purchase Assets
- Open Routes
- Acquire Rivals
- Expand Territories

Competition must be active.

---

## Reputation

Affected by:

- Reliability
- Safety
- Accidents
- Passenger Satisfaction
- Financial Stability

Reputation modifies demand globally.

---

## Research

Research Categories:

Airships
Railways
Shipping
Aircraft
Industry

Research unlocks:

- New Vehicles
- Infrastructure
- Efficiency Improvements
- Safety Improvements

---

## Historical Events

Events must come from data files.

Examples:

- 1929 Crash
- Helium Restrictions
- Resource Shortages
- Wartime Inflation

No hardcoded events.

---

# Entity Model

## TransportAsset

```typescript
{
 id
 ownerId
 type
 capacityPassengers
 capacityCargo
 speed
 fuelUsage
 maintenanceCost
 condition
 location
 routeId
}