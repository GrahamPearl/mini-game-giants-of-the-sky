# Giants of the Sky - JSON Schemas & Configuration Guide

## Purpose

This document defines the minimum JSON schemas required by the simulation engine. All game balance, content, vehicles, technologies, routes, resources, and events should be loaded from external JSON files.

---

# vehicles.json

## Schema

```json
{
  "id": "string",
  "name": "string",
  "type": "airship|train|ship|aircraft",
  "passengerCapacity": 0,
  "cargoCapacity": 0,
  "speed": 0,
  "fuelUsage": 0,
  "maintenanceCost": 0
}
```

## Example

```json
{
  "id": "lz127",
  "name": "Graf Zeppelin",
  "type": "airship",
  "passengerCapacity": 20,
  "cargoCapacity": 15,
  "speed": 115,
  "fuelUsage": 12,
  "maintenanceCost": 150
}
```

---

# hubs.json

## Schema

```json
{
  "id": "string",
  "name": "string",
  "continent": "string",
  "population": 0,
  "passengerDemand": 0,
  "cargoDemand": 0,
  "hubType": "mast|port|station|airport"
}
```

## Example

```json
{
  "id": "durban",
  "name": "Durban",
  "continent": "Africa",
  "population": 650000,
  "passengerDemand": 65,
  "cargoDemand": 80,
  "hubType": "port"
}
```

---

# routes.json

## Schema

```json
{
  "id": "string",
  "type": "air|rail|sea|intermodal",
  "origin": "hubId",
  "destination": "hubId",
  "stopovers": [],
  "distance": 0
}
```

## Example

```json
{
  "id": "atlantic_01",
  "type": "air",
  "origin": "hamburg",
  "destination": "new_york",
  "stopovers": ["azores"],
  "distance": 6200
}
```

---

# commodities.json

## Schema

```json
{
  "id": "string",
  "name": "string",
  "basePrice": 0,
  "category": "string"
}
```

## Example

```json
{
  "id": "coffee",
  "name": "Coffee",
  "basePrice": 120,
  "category": "Agriculture"
}
```

---

# resources.json

## Example

```json
[
  {"id":"coal","basePrice":20},
  {"id":"diesel","basePrice":40},
  {"id":"hydrogen","basePrice":30},
  {"id":"helium","basePrice":120}
]
```

---

# regions.json

## Example

```json
{
  "id": "africa",
  "exports": ["gold","diamonds"],
  "imports": ["machinery"]
}
```

---

# events.json

## Schema

```json
{
  "id": "string",
  "year": 0,
  "effects": []
}
```

## Example

```json
{
  "id": "helium_restrictions",
  "year": 1931,
  "effects": [
    "heliumPrice:+50",
    "airshipSafety:+20"
  ]
}
```

---

# research.json

## Example

```json
{
  "id": "diesel_airship",
  "cost": 250000,
  "unlocks": [
    "airshipEfficiency:+10"
  ]
}
```

---

# companies.json

## Example

```json
{
  "id": "player_company",
  "name": "Pearl Transport Group",
  "cash": 1000000,
  "reputation": 50
}
```

---

# savegame.json

## Schema

```json
{
  "world": {},
  "companies": [],
  "hubs": [],
  "routes": [],
  "assets": [],
  "research": [],
  "events": []
}
```

## Engineering Rules

1. All data must be loaded from JSON.
2. No vehicle statistics may be hardcoded.
3. No route definitions may be hardcoded.
4. Events must be discoverable from event files.
5. New transport modes must be extensible through configuration.
6. Simulation systems must be independent of UI components.
7. Future patches should primarily modify JSON data rather than source code.
