/* =========================================================================
   CORE SIMULATION, ECONOMY, MULTIMODAL ASSETS & UI CONTROLLER
   ========================================================================= */
(function () {
  "use strict";

  /* =====================================================================
     1. DATA DEFINITIONS (ERAS, HUBS, AIRSHIPS, COMPANIES, CONTRACTS)
     ===================================================================== */
  const ERAS = [
    {
      id: "pre_wwi",
      name: "Pre-WWI Pioneer",
      startYear: 1900,
      endYear: 1913,
      subtitle: "1900–1913 • Early rigid airships, innovation prizes & fragile public trust",
      demandMult: 0.85,
      luxuryMult: 0.9,
      gasCostMult: 0.9,
      incidentRiskMult: 1.25,
      warActive: false,
      heliumRestricted: false,
      sandboxActive: false,
      perkText: "Advantage: Cheap hub leases & pioneer charters. Disadvantage: Higher incident risk & shorter range."
    },
    {
      id: "wwi",
      name: "World War I",
      startYear: 1914,
      endYear: 1918,
      subtitle: "1914–1918 • Wartime requisitions, blockades & discounted industrial stocks",
      demandMult: 1.15,
      luxuryMult: 0.55,
      gasCostMult: 1.35,
      incidentRiskMult: 1.45,
      warActive: true,
      heliumRestricted: false,
      sandboxActive: false,
      perkText: "Advantage: Lucrative military/recon charters & cheap M&A targets. Disadvantage: Civilian luxury slumps & gas costs rise."
    },
    {
      id: "interwar",
      name: "Interwar Golden Age",
      startYear: 1919,
      endYear: 1936,
      subtitle: "1919–1936 • Transoceanic luxury boom, 1929 crash shock & helium scarcity",
      demandMult: 1.3,
      luxuryMult: 1.45,
      gasCostMult: 1.15,
      incidentRiskMult: 0.9,
      warActive: false,
      heliumRestricted: true,
      sandboxActive: false,
      perkText: "Advantage: Peak prestige passenger fares & stock rallies. Disadvantage: 1929 crash risk, helium scarcity & plane rivals."
    },
    {
      id: "wwii",
      name: "World War II & Pivot",
      startYear: 1937,
      endYear: 1945,
      subtitle: "1937–1945 • Convoy patrol demand, aviation competition & sandbox threshold",
      demandMult: 1.1,
      luxuryMult: 0.65,
      gasCostMult: 1.45,
      incidentRiskMult: 1.1,
      warActive: true,
      heliumRestricted: true,
      sandboxActive: false,
      perkText: "Advantage: High-value maritime patrol charters. Disadvantage: Fierce aeroplane rivalry & tight strategic gas."
    },
    {
      id: "sandbox",
      name: "Extended Golden Age (Sandbox)",
      startYear: 1946,
      endYear: 9999,
      subtitle: "1946+ Sandbox • Diesel-electric & hybrid giants, global trade & endless cycles",
      demandMult: 1.45,
      luxuryMult: 1.55,
      gasCostMult: 1.0,
      incidentRiskMult: 0.65,
      warActive: false,
      heliumRestricted: false,
      sandboxActive: true,
      perkText: "Sandbox Active: Hybrid/Diesel-Electric airships unlocked, lower incident risk & continuous economic cycles."
    }
  ];

  const AIRSHIP_BLUEPRINTS = [
    {
      id: "lz1_scout",
      name: "LZ-1 Pioneer",
      className: "Scout / Sightseer",
      cost: 65000,
      speedKnots: 44,
      paxCap: 16,
      cargoCapKg: 2500,
      fuelCap: 100,
      gasCap: 100,
      baseSafety: 62,
      baseLuxury: 45,
      unlockYear: 1900,
      sandboxOnly: false
    },
    {
      id: "lz127_graf",
      name: "LZ-127 Graf Zeppelin",
      className: "Intercontinental Liner",
      cost: 145000,
      speedKnots: 62,
      paxCap: 40,
      cargoCapKg: 7500,
      fuelCap: 130,
      gasCap: 130,
      baseSafety: 76,
      baseLuxury: 80,
      unlockYear: 1911,
      sandboxOnly: false
    },
    {
      id: "r100_empire",
      name: "R100 Imperial",
      className: "Commonwealth Express",
      cost: 195000,
      speedKnots: 68,
      paxCap: 54,
      cargoCapKg: 9500,
      fuelCap: 145,
      gasCap: 145,
      baseSafety: 79,
      baseLuxury: 86,
      unlockYear: 1918,
      sandboxOnly: false
    },
    {
      id: "lz129_hindenburg",
      name: "LZ-129 Hindenburg",
      className: "Transoceanic Luxury Flagship",
      cost: 255000,
      speedKnots: 74,
      paxCap: 72,
      cargoCapKg: 13000,
      fuelCap: 165,
      gasCap: 165,
      baseSafety: 82,
      baseLuxury: 97,
      unlockYear: 1924,
      sandboxOnly: false
    },
    {
      id: "uss_macon_hybrid",
      name: "USS Macon / Stratoliner",
      className: "Diesel-Electric Hybrid Giant",
      cost: 345000,
      speedKnots: 88,
      paxCap: 104,
      cargoCapKg: 24000,
      fuelCap: 200,
      gasCap: 200,
      baseSafety: 95,
      baseLuxury: 100,
      unlockYear: 1938,
      sandboxOnly: true
    }
  ];

  /* =====================================================================
     MULTIMODAL BLUEPRINTS: TRAINS & CARTS, SHIPS, AND AIRCRAFT
     ===================================================================== */
  const TRAIN_BLUEPRINTS = [
    {
      id: "train_steam_express",
      name: "4-6-2 Pacific Steam Express",
      className: "Express Passenger & Mail Locomotive",
      cost: 38000,
      speedKnots: 52,
      basePaxCap: 48,
      baseCargoCapKg: 6000,
      fuelType: "Coal",
      fuelCap: 100,
      maintenanceCost: 340,
      unlockYear: 1900,
      sandboxOnly: false
    },
    {
      id: "train_heavy_freight",
      name: "2-8-2 Mikado Heavy Freight",
      className: "Industrial & Tanker Locomotive",
      cost: 52000,
      speedKnots: 40,
      basePaxCap: 12,
      baseCargoCapKg: 18000,
      fuelType: "Coal",
      fuelCap: 120,
      maintenanceCost: 420,
      unlockYear: 1908,
      sandboxOnly: false
    },
    {
      id: "train_streamliner",
      name: "Diesel-Electric Streamliner",
      className: "High-Speed Transcontinental Consist",
      cost: 88000,
      speedKnots: 76,
      basePaxCap: 84,
      baseCargoCapKg: 14000,
      fuelType: "Diesel",
      fuelCap: 140,
      maintenanceCost: 580,
      unlockYear: 1930,
      sandboxOnly: false
    }
  ];

  const RAIL_CART_TYPES = [
    { id: "pullman_coach", name: "Pullman Sleeper Coach", cost: 9000, paxBonus: 24, cargoBonusKg: 0, revMult: 1.08, desc: "+24 Pax capacity & +8% ticket yield" },
    { id: "freight_boxcar", name: "Commodity Boxcar", cost: 7500, paxBonus: 0, cargoBonusKg: 6500, revMult: 1.04, desc: "+6,500 kg regional commodity freight" },
    { id: "gas_tanker_car", name: "Pressurized Gas & Fuel Tanker Car", cost: 11000, paxBonus: 0, cargoBonusKg: 4000, gasDeliver: 35, revMult: 1.02, desc: "+4,000 kg cargo & delivers +35 lifting gas to destination hub" }
  ];

  const SHIP_BLUEPRINTS = [
    {
      id: "ship_coastal_steamer",
      name: "SS Coastal Packet & Tanker",
      className: "Feeder Steamer & Gas Carrier",
      cost: 48000,
      speedKnots: 24,
      paxCap: 45,
      cargoCapKg: 22000,
      fuelType: "Coal",
      fuelCap: 130,
      maintenanceCost: 460,
      unlockYear: 1900,
      sandboxOnly: false
    },
    {
      id: "ship_ocean_liner",
      name: "RMS Oceanic Greyhound",
      className: "Transoceanic Luxury & Mail Liner",
      cost: 135000,
      speedKnots: 32,
      paxCap: 160,
      cargoCapKg: 35000,
      fuelType: "Heavy Fuel Oil",
      fuelCap: 170,
      maintenanceCost: 980,
      unlockYear: 1910,
      sandboxOnly: false
    },
    {
      id: "ship_bulk_freighter",
      name: "MV Sovereign Bulk & Mooring Carrier",
      className: "Heavy Commodity & Tender Vessel",
      cost: 175000,
      speedKnots: 28,
      paxCap: 40,
      cargoCapKg: 68000,
      fuelType: "Diesel",
      fuelCap: 210,
      maintenanceCost: 1120,
      unlockYear: 1926,
      sandboxOnly: false
    }
  ];

  const AIRCRAFT_BLUEPRINTS = [
    {
      id: "plane_mail_biplane",
      name: "Regional Mail & Courier Biplane",
      className: "Short-Haul Feeder Aircraft",
      cost: 29000,
      speedKnots: 92,
      paxCap: 6,
      cargoCapKg: 1400,
      fuelType: "Petrol",
      fuelCap: 80,
      maintenanceCost: 290,
      unlockYear: 1914,
      sandboxOnly: false
    },
    {
      id: "plane_trimotor",
      name: "All-Metal Trimotor Airliner",
      className: "Continental Express Plane",
      cost: 68000,
      speedKnots: 122,
      paxCap: 18,
      cargoCapKg: 3200,
      fuelType: "Petrol",
      fuelCap: 100,
      maintenanceCost: 520,
      unlockYear: 1926,
      sandboxOnly: false
    },
    {
      id: "plane_flying_boat",
      name: "Transoceanic Clipper Flying Boat",
      className: "Long-Range Maritime Airliner",
      cost: 142000,
      speedKnots: 148,
      paxCap: 36,
      cargoCapKg: 5800,
      fuelType: "Petrol",
      fuelCap: 130,
      maintenanceCost: 890,
      unlockYear: 1935,
      sandboxOnly: false
    }
  ];

  /* Regional Commodities aligned with Giants of the Sky2.md */
  const REGION_COMMODITIES = {
    "Europe": { exportName: "Machinery & Luxury Goods", valueMult: 1.22 },
    "North America (USA)": { exportName: "Manufactured Goods & Mail", valueMult: 1.2 },
    "North America (Canada)": { exportName: "Timber & Manufactured Goods", valueMult: 1.12 },
    "Western Asia": { exportName: "Heavy Fuel Oil & Carpets", valueMult: 1.16 },
    "Eastern Asia": { exportName: "Textiles & Manufactured Goods", valueMult: 1.18 },
    "South America (South)": { exportName: "Coffee & Chilled Meat", valueMult: 1.15 },
    "Africa (South)": { exportName: "Gold, Diamonds & Agriculture", valueMult: 1.32 },
    "Australia / NZ (South)": { exportName: "Wool & Minerals", valueMult: 1.17 }
  };

  /* 36 Navigable Mooring Hubs globally */
  const INITIAL_HUBS = [
    // EUROPE (7 hubs)
    { id: "friedrichshafen", name: "Friedrichshafen", region: "Europe", lat: 47.65, lon: 9.48, owned: true, mastLevel: 2, gasStorage: 850, gasMax: 1100, fuelStorage: 800, fuelMax: 1100, railSpur: true, seaLink: false, feederPlane: true, paxDemand: 36, cargoDemand: 5200 },
    { id: "london", name: "London (Cardington)", region: "Europe", lat: 51.51, lon: -0.13, owned: true, mastLevel: 1, gasStorage: 650, gasMax: 950, fuelStorage: 650, fuelMax: 950, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 40, cargoDemand: 5500 },
    { id: "paris", name: "Paris (Orly)", region: "Europe", lat: 48.86, lon: 2.35, owned: false, mastLevel: 1, gasStorage: 500, gasMax: 900, fuelStorage: 550, fuelMax: 900, railSpur: true, seaLink: false, feederPlane: true, paxDemand: 38, cargoDemand: 4800 },
    { id: "berlin", name: "Berlin (Staaken)", region: "Europe", lat: 52.52, lon: 13.4, owned: false, mastLevel: 1, gasStorage: 600, gasMax: 950, fuelStorage: 600, fuelMax: 950, railSpur: true, seaLink: false, feederPlane: true, paxDemand: 35, cargoDemand: 5100 },
    { id: "rome", name: "Rome (Ciampino)", region: "Europe", lat: 41.9, lon: 12.5, owned: false, mastLevel: 1, gasStorage: 480, gasMax: 850, fuelStorage: 520, fuelMax: 850, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 32, cargoDemand: 4300 },
    { id: "oslo", name: "Oslo", region: "Europe", lat: 59.91, lon: 10.75, owned: false, mastLevel: 1, gasStorage: 450, gasMax: 800, fuelStorage: 480, fuelMax: 800, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 24, cargoDemand: 3600 },
    { id: "moscow", name: "Moscow", region: "Europe", lat: 55.75, lon: 37.62, owned: false, mastLevel: 1, gasStorage: 550, gasMax: 950, fuelStorage: 580, fuelMax: 950, railSpur: true, seaLink: false, feederPlane: true, paxDemand: 34, cargoDemand: 5400 },

    // NORTH AMERICA — USA & CANADA (7 hubs)
    { id: "lakehurst", name: "Lakehurst (NJ)", region: "North America (USA)", lat: 40.01, lon: -74.33, owned: false, mastLevel: 2, gasStorage: 750, gasMax: 1100, fuelStorage: 750, fuelMax: 1100, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 46, cargoDemand: 6800 },
    { id: "newyork", name: "New York", region: "North America (USA)", lat: 40.71, lon: -74.01, owned: false, mastLevel: 1, gasStorage: 650, gasMax: 1000, fuelStorage: 700, fuelMax: 1000, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 52, cargoDemand: 7600 },
    { id: "chicago", name: "Chicago", region: "North America (USA)", lat: 41.88, lon: -87.63, owned: false, mastLevel: 1, gasStorage: 580, gasMax: 950, fuelStorage: 620, fuelMax: 950, railSpur: true, seaLink: false, feederPlane: true, paxDemand: 42, cargoDemand: 6400 },
    { id: "sanfrancisco", name: "San Francisco", region: "North America (USA)", lat: 37.77, lon: -122.42, owned: false, mastLevel: 1, gasStorage: 600, gasMax: 950, fuelStorage: 640, fuelMax: 950, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 44, cargoDemand: 6500 },
    { id: "montreal", name: "Montreal", region: "North America (Canada)", lat: 45.5, lon: -73.57, owned: false, mastLevel: 1, gasStorage: 560, gasMax: 900, fuelStorage: 580, fuelMax: 900, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 34, cargoDemand: 4900 },
    { id: "halifax", name: "Halifax", region: "North America (Canada)", lat: 44.65, lon: -63.57, owned: false, mastLevel: 1, gasStorage: 520, gasMax: 850, fuelStorage: 560, fuelMax: 850, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 28, cargoDemand: 4400 },
    { id: "vancouver", name: "Vancouver", region: "North America (Canada)", lat: 49.28, lon: -123.12, owned: false, mastLevel: 1, gasStorage: 500, gasMax: 850, fuelStorage: 520, fuelMax: 850, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 32, cargoDemand: 4700 },

    // WESTERN ASIA (5 hubs)
    { id: "istanbul", name: "Istanbul", region: "Western Asia", lat: 41.01, lon: 28.98, owned: false, mastLevel: 1, gasStorage: 540, gasMax: 900, fuelStorage: 560, fuelMax: 900, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 36, cargoDemand: 5100 },
    { id: "beirut_suez", name: "Beirut / Suez Gateway", region: "Western Asia", lat: 31.26, lon: 32.3, owned: false, mastLevel: 1, gasStorage: 520, gasMax: 880, fuelStorage: 560, fuelMax: 880, railSpur: false, seaLink: true, feederPlane: true, paxDemand: 32, cargoDemand: 4700 },
    { id: "baghdad", name: "Baghdad", region: "Western Asia", lat: 33.31, lon: 44.37, owned: false, mastLevel: 1, gasStorage: 480, gasMax: 850, fuelStorage: 620, fuelMax: 950, railSpur: true, seaLink: false, feederPlane: true, paxDemand: 26, cargoDemand: 4200 },
    { id: "tehran", name: "Tehran", region: "Western Asia", lat: 35.69, lon: 51.39, owned: false, mastLevel: 1, gasStorage: 470, gasMax: 850, fuelStorage: 600, fuelMax: 900, railSpur: true, seaLink: false, feederPlane: false, paxDemand: 25, cargoDemand: 4000 },
    { id: "karachi", name: "Karachi", region: "Western Asia", lat: 24.86, lon: 67.01, owned: false, mastLevel: 1, gasStorage: 540, gasMax: 900, fuelStorage: 580, fuelMax: 900, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 34, cargoDemand: 5300 },

    // EASTERN ASIA (5 hubs)
    { id: "tokyo", name: "Tokyo (Kasumigaura)", region: "Eastern Asia", lat: 36.05, lon: 140.2, owned: false, mastLevel: 2, gasStorage: 720, gasMax: 1050, fuelStorage: 740, fuelMax: 1050, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 46, cargoDemand: 6900 },
    { id: "shanghai", name: "Shanghai", region: "Eastern Asia", lat: 31.23, lon: 121.47, owned: false, mastLevel: 1, gasStorage: 640, gasMax: 980, fuelStorage: 660, fuelMax: 980, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 44, cargoDemand: 6700 },
    { id: "hongkong", name: "Hong Kong", region: "Eastern Asia", lat: 22.32, lon: 114.17, owned: false, mastLevel: 1, gasStorage: 580, gasMax: 920, fuelStorage: 600, fuelMax: 920, railSpur: false, seaLink: true, feederPlane: true, paxDemand: 40, cargoDemand: 6200 },
    { id: "vladivostok", name: "Vladivostok", region: "Eastern Asia", lat: 43.12, lon: 131.88, owned: false, mastLevel: 1, gasStorage: 500, gasMax: 850, fuelStorage: 540, fuelMax: 850, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 26, cargoDemand: 4500 },
    { id: "manila", name: "Manila", region: "Eastern Asia", lat: 14.6, lon: 120.98, owned: false, mastLevel: 1, gasStorage: 490, gasMax: 840, fuelStorage: 520, fuelMax: 840, railSpur: false, seaLink: true, feederPlane: true, paxDemand: 30, cargoDemand: 4600 },

    // SOUTHERN REGION: SOUTH AMERICA (4 hubs)
    { id: "rio", name: "Rio de Janeiro", region: "South America (South)", lat: -22.91, lon: -43.17, owned: false, mastLevel: 1, gasStorage: 560, gasMax: 920, fuelStorage: 580, fuelMax: 920, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 41, cargoDemand: 5800 },
    { id: "buenosaires", name: "Buenos Aires", region: "South America (South)", lat: -34.6, lon: -58.38, owned: false, mastLevel: 1, gasStorage: 540, gasMax: 900, fuelStorage: 560, fuelMax: 900, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 39, cargoDemand: 6100 },
    { id: "santiago", name: "Santiago", region: "South America (South)", lat: -33.45, lon: -70.67, owned: false, mastLevel: 1, gasStorage: 460, gasMax: 820, fuelStorage: 490, fuelMax: 820, railSpur: true, seaLink: false, feederPlane: false, paxDemand: 29, cargoDemand: 4400 },
    { id: "lima", name: "Lima / Callao", region: "South America (South)", lat: -12.05, lon: -77.04, owned: false, mastLevel: 1, gasStorage: 480, gasMax: 850, fuelStorage: 500, fuelMax: 850, railSpur: false, seaLink: true, feederPlane: true, paxDemand: 31, cargoDemand: 4800 },

    // SOUTHERN REGION: AFRICA (4 hubs)
    { id: "capetown", name: "Cape Town", region: "Africa (South)", lat: -33.92, lon: 18.42, owned: false, mastLevel: 1, gasStorage: 540, gasMax: 900, fuelStorage: 580, fuelMax: 900, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 37, cargoDemand: 5500 },
    { id: "durban", name: "Durban", region: "Africa (South)", lat: -29.86, lon: 31.02, owned: false, mastLevel: 1, gasStorage: 500, gasMax: 860, fuelStorage: 550, fuelMax: 860, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 33, cargoDemand: 5200 },
    { id: "luanda", name: "Luanda", region: "Africa (South)", lat: -8.84, lon: 13.23, owned: false, mastLevel: 1, gasStorage: 450, gasMax: 820, fuelStorage: 490, fuelMax: 820, railSpur: false, seaLink: true, feederPlane: false, paxDemand: 25, cargoDemand: 4100 },
    { id: "dar_es_salaam", name: "Dar es Salaam / Zanzibar", region: "Africa (South)", lat: -6.79, lon: 39.21, owned: false, mastLevel: 1, gasStorage: 460, gasMax: 820, fuelStorage: 480, fuelMax: 820, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 27, cargoDemand: 4300 },

    // SOUTHERN REGION: AUSTRALIA / NEW ZEALAND (4 hubs)
    { id: "sydney", name: "Sydney", region: "Australia / NZ (South)", lat: -33.87, lon: 151.21, owned: false, mastLevel: 1, gasStorage: 560, gasMax: 920, fuelStorage: 600, fuelMax: 920, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 40, cargoDemand: 5900 },
    { id: "melbourne", name: "Melbourne", region: "Australia / NZ (South)", lat: -37.81, lon: 144.96, owned: false, mastLevel: 1, gasStorage: 520, gasMax: 880, fuelStorage: 560, fuelMax: 880, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 36, cargoDemand: 5300 },
    { id: "perth", name: "Perth (Fremantle)", region: "Australia / NZ (South)", lat: -31.95, lon: 115.86, owned: false, mastLevel: 1, gasStorage: 470, gasMax: 840, fuelStorage: 500, fuelMax: 840, railSpur: true, seaLink: true, feederPlane: false, paxDemand: 28, cargoDemand: 4500 },
    { id: "auckland", name: "Auckland", region: "Australia / NZ (South)", lat: -36.85, lon: 174.76, owned: false, mastLevel: 1, gasStorage: 480, gasMax: 850, fuelStorage: 510, fuelMax: 850, railSpur: true, seaLink: true, feederPlane: true, paxDemand: 31, cargoDemand: 4700 }
  ];

  /* Multimodal Feeders: Express Rail, Ocean Liner / Tanker Sea Lanes, and Regional Mail Planes */
  const FEEDER_LINKS = [
    { id: "f_na_transcon", from: "newyork", to: "chicago", kind: "rail", mode: "20th Century Express Rail", bonusPax: 11, bonusCargo: 1600 },
    { id: "f_na_west", from: "chicago", to: "sanfrancisco", kind: "rail", mode: "Overland Pacific Rail", bonusPax: 10, bonusCargo: 1800 },
    { id: "f_ca_transcon", from: "montreal", to: "vancouver", kind: "rail", mode: "Canadian Pacific Express", bonusPax: 9, bonusCargo: 1700 },
    { id: "f_ca_east", from: "montreal", to: "halifax", kind: "rail", mode: "Maritime Rail Spur", bonusPax: 7, bonusCargo: 1200 },
    { id: "f_ny_lake", from: "newyork", to: "lakehurst", kind: "rail", mode: "Jersey Airship Rail Link", bonusPax: 8, bonusCargo: 1100 },

    { id: "f_atl_ny_lon", from: "newyork", to: "london", kind: "sea", mode: "Blue Riband Ocean Liner", bonusPax: 14, bonusCargo: 2200 },
    { id: "f_atl_hal_lon", from: "halifax", to: "london", kind: "sea", mode: "North Atlantic Mail Steamer", bonusPax: 9, bonusCargo: 1500 },

    { id: "f_eu_orient", from: "paris", to: "friedrichshafen", kind: "rail", mode: "Orient Express Rail", bonusPax: 10, bonusCargo: 1400 },
    { id: "f_eu_central", from: "friedrichshafen", to: "berlin", kind: "rail", mode: "Reichsbahn Airship Express", bonusPax: 9, bonusCargo: 1500 },
    { id: "f_eu_south", from: "friedrichshafen", to: "rome", kind: "rail", mode: "Alpine Gotthard Rail", bonusPax: 8, bonusCargo: 1300 },
    { id: "f_eu_east", from: "berlin", to: "moscow", kind: "rail", mode: "Nord-Express Rail", bonusPax: 9, bonusCargo: 1600 },
    { id: "f_eu_north", from: "berlin", to: "oslo", kind: "sea", mode: "Baltic Ferry & Rail", bonusPax: 7, bonusCargo: 1100 },
    { id: "f_eu_ist", from: "rome", to: "istanbul", kind: "rail", mode: "Balkan Orient Rail", bonusPax: 9, bonusCargo: 1400 },

    { id: "f_wa_baghdad", from: "istanbul", to: "baghdad", kind: "rail", mode: "Berlin–Baghdad Railway", bonusPax: 9, bonusCargo: 1600 },
    { id: "f_wa_suez", from: "istanbul", to: "beirut_suez", kind: "sea", mode: "Levant & Suez Steamer", bonusPax: 8, bonusCargo: 1400 },
    { id: "f_wa_tehran", from: "baghdad", to: "tehran", kind: "plane", mode: "Persian Mail Biplane", bonusPax: 6, bonusCargo: 1100 },
    { id: "f_wa_karachi", from: "beirut_suez", to: "karachi", kind: "sea", mode: "Arabian Sea Tanker & Liner", bonusPax: 10, bonusCargo: 1900 },

    { id: "f_ea_siberia", from: "moscow", to: "vladivostok", kind: "rail", mode: "Trans-Siberian Rail Artery", bonusPax: 11, bonusCargo: 2400 },
    { id: "f_ea_india_hk", from: "karachi", to: "hongkong", kind: "sea", mode: "East Indies Mail Steamer", bonusPax: 10, bonusCargo: 1800 },
    { id: "f_ea_china", from: "hongkong", to: "shanghai", kind: "sea", mode: "China Coast Liner", bonusPax: 10, bonusCargo: 1700 },
    { id: "f_ea_japan", from: "shanghai", to: "tokyo", kind: "sea", mode: "Yellow Sea Express Liner", bonusPax: 11, bonusCargo: 1800 },
    { id: "f_ea_vlad_tok", from: "vladivostok", to: "tokyo", kind: "sea", mode: "Sea of Japan Ferry", bonusPax: 7, bonusCargo: 1200 },
    { id: "f_ea_manila", from: "hongkong", to: "manila", kind: "plane", mode: "Clipper Mail Flying Boat", bonusPax: 8, bonusCargo: 1400 },

    { id: "f_pac_sf_tok", from: "sanfrancisco", to: "tokyo", kind: "sea", mode: "Transpacific Steamship Line", bonusPax: 13, bonusCargo: 2300 },

    { id: "f_sa_atl_rio", from: "beirut_suez", to: "rio", kind: "sea", mode: "South Atlantic Mail Liner", bonusPax: 11, bonusCargo: 1900 },
    { id: "f_sa_east", from: "rio", to: "buenosaires", kind: "sea", mode: "Plate & Brazil Coastal Liner", bonusPax: 10, bonusCargo: 1700 },
    { id: "f_sa_transand", from: "buenosaires", to: "santiago", kind: "rail", mode: "Transandine Express Railway", bonusPax: 8, bonusCargo: 1400 },
    { id: "f_sa_pacific", from: "santiago", to: "lima", kind: "sea", mode: "Humboldt Current Steamship", bonusPax: 7, bonusCargo: 1300 },

    { id: "f_af_west", from: "beirut_suez", to: "luanda", kind: "sea", mode: "West Africa Tanker & Liner", bonusPax: 8, bonusCargo: 1500 },
    { id: "f_af_cape", from: "luanda", to: "capetown", kind: "sea", mode: "Cape of Storms Mail Liner", bonusPax: 10, bonusCargo: 1800 },
    { id: "f_af_sa_rail", from: "capetown", to: "durban", kind: "rail", mode: "Cape-Natal Express Rail", bonusPax: 9, bonusCargo: 1600 },
    { id: "f_af_east", from: "durban", to: "dar_es_salaam", kind: "sea", mode: "Mozambique Channel Steamer", bonusPax: 8, bonusCargo: 1400 },
    { id: "f_af_ind_wa", from: "dar_es_salaam", to: "karachi", kind: "sea", mode: "Indian Ocean Monsoon Liner", bonusPax: 10, bonusCargo: 1800 },

    { id: "f_au_ind", from: "karachi", to: "perth", kind: "sea", mode: "Indian Ocean Commonwealth Liner", bonusPax: 10, bonusCargo: 1800 },
    { id: "f_au_trans", from: "perth", to: "melbourne", kind: "rail", mode: "Trans-Australian Express Rail", bonusPax: 8, bonusCargo: 1500 },
    { id: "f_au_east", from: "melbourne", to: "sydney", kind: "rail", mode: "Southern Mainline Express", bonusPax: 9, bonusCargo: 1400 },
    { id: "f_au_hk_syd", from: "hongkong", to: "sydney", kind: "sea", mode: "Coral Sea Mail Steamer", bonusPax: 11, bonusCargo: 1900 },
    { id: "f_nz_tasman", from: "sydney", to: "auckland", kind: "sea", mode: "Tasman Sea Express Liner", bonusPax: 9, bonusCargo: 1500 }
  ];

  const INITIAL_COMPANIES = [
    {
      id: "delag_rival",
      name: "Rhein-Main Luftfahrt AG",
      sector: "Rival Airship Line",
      price: 42,
      prevPrice: 42,
      totalShares: 10000,
      playerShares: 0,
      dividendPerShare: 0.65,
      acquired: false,
      history: [40, 41, 42]
    },
    {
      id: "atlantic_liners",
      name: "Blue Riband Ocean Lines",
      sector: "Steamship & Liner",
      price: 58,
      prevPrice: 58,
      totalShares: 10000,
      playerShares: 500,
      dividendPerShare: 1.1,
      acquired: false,
      history: [55, 57, 58]
    },
    {
      id: "continental_rail",
      name: "Grand Continental Railways",
      sector: "Express Railway",
      price: 36,
      prevPrice: 36,
      totalShares: 10000,
      playerShares: 0,
      dividendPerShare: 0.55,
      acquired: false,
      history: [35, 35.5, 36]
    },
    {
      id: "rhenish_gas",
      name: "Rhenish Gas & Duralumin Works",
      sector: "Gas & Alloy Supplier",
      price: 48,
      prevPrice: 48,
      totalShares: 10000,
      playerShares: 0,
      dividendPerShare: 0.85,
      acquired: false,
      history: [45, 47, 48]
    },
    {
      id: "lloyd_aeronaut",
      name: "Albion Maritime & Sky Insurers",
      sector: "Insurance House",
      price: 31,
      prevPrice: 31,
      totalShares: 10000,
      playerShares: 0,
      dividendPerShare: 0.5,
      acquired: false,
      history: [30, 30.5, 31]
    }
  ];

  const CONTRACT_TEMPLATES = [
    {
      id: "c_gas_supply",
      title: "Fixed-Rate Lifting Gas & Fuel Supply",
      type: "Vertical Supply",
      durationDays: 180,
      upfrontCost: 24000,
      payoutPerWeek: 0,
      gasBonusPerWeek: 140,
      fuelBonusPerWeek: 120,
      repDelta: 1,
      desc: "Delivers +140 gas & +120 fuel weekly to your owned hubs, shielding against wartime & scarcity spikes."
    },
    {
      id: "c_rail_sea_jv",
      title: "Rail-Air-Sea Joint Ticketing Pact",
      type: "Intermodal JV",
      durationDays: 150,
      upfrontCost: 15000,
      payoutPerWeek: 5800,
      gasBonusPerWeek: 0,
      fuelBonusPerWeek: 0,
      repDelta: 2,
      desc: "Adds +$5,800/wk in combined feeder ticket revenue and boosts passenger demand."
    },
    {
      id: "c_postal_charter",
      title: "Imperial & Transoceanic Mail Charter",
      type: "Postal / Gov Charter",
      durationDays: 120,
      upfrontCost: 0,
      payoutPerWeek: 7200,
      gasBonusPerWeek: 0,
      fuelBonusPerWeek: 0,
      repDelta: 3,
      desc: "Steady weekly sovereign mail stipend (+$7,200/wk) and +3 reputation upon completion."
    },
    {
      id: "c_polar_expedition",
      title: "Grand Polar & Endurance Expedition",
      type: "Expedition Charter",
      durationDays: 90,
      upfrontCost: 10000,
      payoutPerWeek: 12500,
      gasBonusPerWeek: 0,
      fuelBonusPerWeek: 0,
      repDelta: 7,
      desc: "High-reward press & exploration charter (+$12,500/wk & +7 rep); slightly increases hull wear."
    }
  ];

  /* =====================================================================
     2. WEB AUDIO API SOUND ENGINE (NO EXTERNAL AUDIO FILES)
     ===================================================================== */
  const SoundFX = (() => {
    let audioCtx = null;
    let enabled = true;

    function ensureContext() {
      if (!enabled) return null;
      if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioCtx();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone(freq, duration = 0.12, type = "triangle", gainPeak = 0.06) {
      const ac = ensureContext();
      if (!ac) return;
      try {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    }

    function playThunder() {
      const ac = ensureContext();
      if (!ac) return;
      try {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(92, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.38);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.45);
      } catch (_) {}
    }

    return {
      setEnabled(v) {
        enabled = Boolean(v);
      },
      isEnabled() {
        return enabled;
      },
      click() {
        playTone(520, 0.06, "sine", 0.04);
      },
      cash() {
        playTone(660, 0.09, "triangle", 0.06);
        setTimeout(() => playTone(880, 0.12, "triangle", 0.06), 75);
      },
      alert() {
        playThunder();
      },
      era() {
        playTone(392, 0.14, "triangle", 0.06);
        setTimeout(() => playTone(523.25, 0.16, "triangle", 0.06), 110);
        setTimeout(() => playTone(659.25, 0.22, "triangle", 0.06), 220);
      }
    };
  })();

  /* =====================================================================
     3. SIMULATION STATE & INITIALIZER
     ===================================================================== */
  const SAVE_KEY = "zeppelin_rebuild_milestones_1_4_save_v3";

  function geoToNorm(lat, lon) {
    const clampedLon = Math.max(-180, Math.min(180, lon));
    const clampedLat = Math.max(-68, Math.min(82, lat));
    const nx = (clampedLon + 180) / 360;
    const latRad = (clampedLat * Math.PI) / 180;
    const mercY = Math.log(Math.tan(Math.PI / 4 + latRad * 0.42));
    const minMerc = Math.log(Math.tan(Math.PI / 4 + ((-68 * Math.PI) / 180) * 0.42));
    const maxMerc = Math.log(Math.tan(Math.PI / 4 + ((82 * Math.PI) / 180) * 0.42));
    const ny = 0.07 + (1 - (mercY - minMerc) / (maxMerc - minMerc)) * 0.84;
    return { x: nx, y: ny };
  }

  function getSimDate(simDays) {
    const baseUtcMs = Date.UTC(1900, 0, 1);
    return new Date(baseUtcMs + Math.floor(simDays) * 86400000);
  }

  function formatDate(simDays) {
    const d = getSimDate(simDays);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${months[d.getUTCMonth()]} ${day}, ${d.getUTCFullYear()}`;
  }

  function getSeasonalContext(simDays) {
    const month = getSimDate(simDays).getUTCMonth();
    let northSeason = "Winter";
    let southSeason = "Summer";
    if (month >= 2 && month <= 4) {
      northSeason = "Spring";
      southSeason = "Autumn";
    } else if (month >= 5 && month <= 7) {
      northSeason = "Summer";
      southSeason = "Winter";
    } else if (month >= 8 && month <= 10) {
      northSeason = "Autumn";
      southSeason = "Spring";
    }
    return { month, northSeason, southSeason };
  }

  function createInitialState() {
    const hubs = JSON.parse(JSON.stringify(INITIAL_HUBS)).map((h) => {
      const pt = geoToNorm(h.lat, h.lon);
      return Object.assign({}, h, { x: pt.x, y: pt.y });
    });
    const companies = JSON.parse(JSON.stringify(INITIAL_COMPANIES));

    const startHub = hubs.find((h) => h.id === "friedrichshafen") || hubs[0];
    const startDest = hubs.find((h) => h.id === "london") || hubs[1];
    const berlinHub = hubs.find((h) => h.id === "berlin") || hubs[3];
    const newYorkHub = hubs.find((h) => h.id === "newyork") || hubs[8];

    return {
      simDays: 0,
      speed: 1.0,
      visualTime: 0,
      weekAccumulator: 0,
      theme: "sepia",
      activeTab: "fleet",
      vehicleSubTab: "all",
      showWeather: true,
      showFeeders: true,

      cash: 250000,
      reputation: 58,
      currentEraId: "pre_wwi",
      sandboxUnlocked: false,
      crash1929Triggered: false,
      heliumCrisisTriggered: false,

      selectedZeppelinId: "zep_1",
      selectedVehicleId: "zep_1",
      selectedHubId: startHub.id,

      hubs,
      companies,
      activeContracts: [],

      weatherCells: [
        { id: "w_clear_eu", name: "Continental High Ridge", kind: "clear", hemisphere: "north", baseX: 0.52, baseY: 0.31, x: 0.52, y: 0.31, vx: 0.004, vy: 0.0015, radius: 0.08, windVx: 8, windVy: 2, severity: 0.1, pressureHpa: 1026 },
        { id: "w_trade_atl", name: "North Atlantic Trade / Jet Band", kind: "trade_wind", hemisphere: "north", baseX: 0.36, baseY: 0.31, x: 0.36, y: 0.31, vx: 0.007, vy: 0.001, radius: 0.095, windVx: 25, windVy: -3, severity: 0.25, pressureHpa: 1014 },
        { id: "w_seastorm_atl", name: "North Atlantic Gale", kind: "sea_storm", hemisphere: "north", baseX: 0.35, baseY: 0.23, x: 0.35, y: 0.23, vx: 0.006, vy: 0.003, radius: 0.08, windVx: -24, windVy: 18, severity: 0.85, pressureHpa: 976 },
        { id: "w_fog_halifax", name: "North Atlantic Coastal Fog", kind: "fog", hemisphere: "north", baseX: 0.32, baseY: 0.29, x: 0.32, y: 0.29, vx: 0.003, vy: -0.002, radius: 0.06, windVx: 5, windVy: 2, severity: 0.4, pressureHpa: 1010 },
        { id: "w_thunder_na", name: "Continental Squall Front", kind: "thunderstorm", hemisphere: "north", baseX: 0.24, baseY: 0.31, x: 0.24, y: 0.31, vx: 0.008, vy: 0.002, radius: 0.075, windVx: 18, windVy: -14, severity: 0.72, pressureHpa: 991 },
        { id: "w_thunder_asia", name: "Eurasian Monsoon / Squall", kind: "thunderstorm", hemisphere: "north", baseX: 0.82, baseY: 0.42, x: 0.82, y: 0.42, vx: -0.006, vy: 0.003, radius: 0.085, windVx: -18, windVy: 12, severity: 0.76, pressureHpa: 988 },
        { id: "w_typhoon_pac", name: "Western Pacific Typhoon", kind: "sea_storm", hemisphere: "north", baseX: 0.88, baseY: 0.45, x: 0.88, y: 0.45, vx: -0.006, vy: -0.003, radius: 0.08, windVx: -26, windVy: -20, severity: 0.88, pressureHpa: 970 },

        { id: "w_south_atl_high", name: "South Atlantic High & Trades", kind: "clear", hemisphere: "south", baseX: 0.41, baseY: 0.61, x: 0.41, y: 0.61, vx: 0.004, vy: -0.001, radius: 0.085, windVx: -14, windVy: -6, severity: 0.12, pressureHpa: 1024 },
        { id: "w_roaring_forties_sa", name: "Southern Ocean Gale (South America)", kind: "sea_storm", hemisphere: "south", baseX: 0.32, baseY: 0.72, x: 0.32, y: 0.72, vx: 0.008, vy: 0.002, radius: 0.085, windVx: 28, windVy: 12, severity: 0.88, pressureHpa: 972 },
        { id: "w_cape_fog", name: "Benguela / Cape Coastal Mist", kind: "fog", hemisphere: "south", baseX: 0.54, baseY: 0.65, x: 0.54, y: 0.65, vx: 0.003, vy: 0.002, radius: 0.065, windVx: 7, windVy: -4, severity: 0.42, pressureHpa: 1012 },
        { id: "w_indian_storm_af", name: "Indian Ocean Cyclone / Squall", kind: "sea_storm", hemisphere: "south", baseX: 0.66, baseY: 0.62, x: 0.66, y: 0.62, vx: -0.006, vy: -0.003, radius: 0.085, windVx: -22, windVy: 16, severity: 0.82, pressureHpa: 979 },
        { id: "w_tasman_winds", name: "Tasman & Southern Westerlies", kind: "trade_wind", hemisphere: "south", baseX: 0.92, baseY: 0.69, x: 0.92, y: 0.69, vx: 0.007, vy: -0.002, radius: 0.085, windVx: 24, windVy: -8, severity: 0.35, pressureHpa: 1006 }
      ],

      zeppelins: [
        {
          id: "zep_1",
          name: "Graf Adler I",
          blueprintId: "lz1_scout",
          x: startHub.x,
          y: startHub.y,
          heading: 0,
          altitudeBand: "Medium (1,500m)",
          gasType: "hydrogen",
          fuel: 95,
          fuelCap: 100,
          gas: 95,
          gasCap: 100,
          hull: 100,
          speedKnots: 44,
          paxCap: 16,
          cargoCapKg: 2500,
          baseSafety: 62,
          baseLuxury: 45,
          originHubId: startHub.id,
          destHubId: startDest.id,
          waypointHubId: "",
          legStage: 0,
          progress: 0.12,
          trail: [{ x: startHub.x, y: startHub.y }],
          tripsCompleted: 0,
          lastIncome: 0,
          activeWeatherLabel: "Clear Skies",
          activeWindEffect: "Calm"
        }
      ],

      surfaceVehicles: [
        {
          id: "veh_train_1",
          mode: "train",
          name: "Reichsbahn Airship Express #1",
          blueprintId: "train_steam_express",
          fuelType: "Coal",
          x: startHub.x,
          y: startHub.y,
          heading: 0,
          fuel: 92,
          fuelCap: 100,
          condition: 100,
          speedKnots: 52,
          basePaxCap: 48,
          baseCargoCapKg: 6000,
          carts: ["pullman_coach", "freight_boxcar"],
          maintenanceCost: 340,
          originHubId: startHub.id,
          destHubId: berlinHub.id,
          progress: 0.25,
          tripsCompleted: 0,
          lastIncome: 0,
          activeWeatherLabel: "Clear Skies"
        },
        {
          id: "veh_ship_1",
          mode: "ship",
          name: "SS Atlantic Feeder #1",
          blueprintId: "ship_coastal_steamer",
          fuelType: "Coal",
          x: startDest.x,
          y: startDest.y,
          heading: Math.PI,
          fuel: 118,
          fuelCap: 130,
          condition: 100,
          speedKnots: 24,
          paxCap: 45,
          cargoCapKg: 22000,
          maintenanceCost: 460,
          originHubId: startDest.id,
          destHubId: newYorkHub.id,
          progress: 0.18,
          tripsCompleted: 0,
          lastIncome: 0,
          activeWeatherLabel: "Clear Skies"
        }
      ],

      logs: [
        {
          id: "log_init",
          dateStr: "Jan 01, 1900",
          category: "ERA",
          text: "Welcome to 1900. Command Airships, Trains & Rail Carts, Ocean Ships, and Aircraft across 36 global hubs & regional commodity markets."
        }
      ]
    };
  }

  let state = createInitialState();

  function getCurrentEra(st) {
    if (st.sandboxUnlocked) {
      return ERAS.find((e) => e.id === "sandbox");
    }
    const year = getSimDate(st.simDays).getUTCFullYear();
    return ERAS.find((e) => year >= e.startYear && year <= e.endYear) || ERAS[0];
  }

  function getHubById(id) {
    return state.hubs.find((h) => h.id === id) || state.hubs[0];
  }

  function getStakeTier(company) {
    const pct = (company.playerShares / company.totalShares) * 100;
    if (company.acquired || pct >= 99.9) return { pct: 100, label: "100% Acquired", perk: "Full asset & hub synergy" };
    if (pct >= 51) return { pct, label: "Controlling (51%+)", perk: "Route leverage & +20% dividends" };
    if (pct >= 25) return { pct, label: "Board Seat (25%+)", perk: "18% supplier/feeder discount" };
    if (pct >= 10) return { pct, label: "Minority (10%+)", perk: "Dividends + live intel" };
    return { pct, label: "No Stake", perk: "Public market trading" };
  }

  function hasBoardOrBetter(sectorKeyword) {
    return state.companies.some((c) => {
      const tier = getStakeTier(c);
      return tier.pct >= 25 && c.sector.toLowerCase().includes(sectorKeyword.toLowerCase());
    });
  }

  function pushLog(category, text) {
    state.logs.unshift({
      id: "log_" + Math.random().toString(36).slice(2, 9),
      dateStr: formatDate(state.simDays),
      category,
      text
    });
    if (state.logs.length > 80) state.logs.length = 80;
  }

  function showToast(msg) {
    const banner = document.getElementById("toast-banner");
    const textEl = document.getElementById("toast-text");
    if (!banner || !textEl) return;
    textEl.textContent = msg;
    banner.classList.remove("hidden");
  }

  function sampleWeatherAt(nx, ny) {
    let dominant = null;
    let minRatio = 999;
    let windVx = 4;
    let windVy = 1;

    for (const w of state.weatherCells) {
      const dist = Math.hypot(nx - w.x, ny - w.y);
      if (dist < w.radius) {
        const ratio = dist / w.radius;
        const falloff = 1 - ratio * 0.5;
        windVx += w.windVx * falloff;
        windVy += w.windVy * falloff;
        if (ratio < minRatio) {
          minRatio = ratio;
          dominant = w;
        }
      }
    }

    const speedKt = Math.round(Math.hypot(windVx, windVy));
    const deg = Math.round(((Math.atan2(windVy, windVx) * 180) / Math.PI + 360) % 360);
    const dirs = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
    const compass = dirs[Math.round(deg / 45) % 8];

    if (!dominant) {
      return {
        kind: "clear",
        name: "Standard Clear Sky",
        pressureHpa: 1016,
        severity: 0,
        windVx,
        windVy,
        speedKt,
        compass
      };
    }

    return {
      kind: dominant.kind,
      name: dominant.name,
      pressureHpa: dominant.pressureHpa,
      severity: dominant.severity,
      windVx,
      windVy,
      speedKt,
      compass
    };
  }

  function stepSimulation(simDeltaDays) {
    if (simDeltaDays <= 0) return;

    const prevEra = getCurrentEra(state);
    state.simDays += simDeltaDays;
    const year = getSimDate(state.simDays).getUTCFullYear();

    const nextEra = ERAS.find((e) => year >= e.startYear && year <= e.endYear) || ERAS[0];
    if (!state.sandboxUnlocked && nextEra.id !== prevEra.id) {
      state.currentEraId = nextEra.id;
      SoundFX.era();
      pushLog("ERA", `Historical Shift: Entered ${nextEra.name}. ${nextEra.perkText}`);
      showToast(`New Era: ${nextEra.name} — ${nextEra.perkText}`);
    }

    if (year >= 1929 && !state.crash1929Triggered) {
      state.crash1929Triggered = true;
      state.companies.forEach((c) => {
        c.prevPrice = c.price;
        c.price = Math.max(8, Number((c.price * 0.68).toFixed(2)));
        c.history.push(c.price);
      });
      SoundFX.alert();
      pushLog("HISTORY", "1929 Wall Street Crash! Equity prices drop sharply; luxury passenger demand cools temporarily.");
      showToast("1929 Market Shock: Stock prices fell ~32%. Bargain M&A opportunities available!");
    }

    if (year >= 1931 && !state.heliumCrisisTriggered) {
      state.heliumCrisisTriggered = true;
      pushLog("HISTORY", "Helium Export Restrictions tighten non-flammable gas supply; manage reserves & safety carefully.");
    }

    const era = getCurrentEra(state);
    const season = getSeasonalContext(state.simDays);
    const nSummer = season.month >= 5 && season.month <= 7 ? 1 : 0;
    const sSummer = season.month === 11 || season.month <= 1 ? 1 : 0;

    state.weatherCells.forEach((w) => {
      const seasonBoost =
        w.hemisphere === "north"
          ? w.kind === "thunderstorm"
            ? 0.75 + nSummer * 0.55
            : w.kind === "sea_storm"
            ? 1.15 - nSummer * 0.35
            : 1.0
          : w.kind === "sea_storm" || w.kind === "thunderstorm"
          ? 0.8 + sSummer * 0.55
          : 1.05;

      const speedMult = (0.75 + seasonBoost * 0.35) * simDeltaDays * 0.32;
      w.x += w.vx * speedMult;
      w.y += w.vy * speedMult;

      if (w.hemisphere === "north" && w.y > 0.49) w.vy = -Math.abs(w.vy);
      if (w.hemisphere === "south" && w.y < 0.52) w.vy = Math.abs(w.vy);
      if (w.x < 0.06 || w.x > 0.95) w.vx *= -1;
      if (w.y < 0.12 || w.y > 0.86) w.vy *= -1;
    });

    const gasDiscount = hasBoardOrBetter("Gas") ? 0.82 : 1.0;
    const feederDiscount = hasBoardOrBetter("Railway") || hasBoardOrBetter("Steamship") ? 0.82 : 1.0;

    state.zeppelins.forEach((zep) => {
      const hasWaypoint = zep.waypointHubId && zep.waypointHubId !== zep.originHubId && zep.waypointHubId !== zep.destHubId;
      const legStartHub = hasWaypoint && zep.legStage === 1 ? getHubById(zep.waypointHubId) : getHubById(zep.originHubId);
      const legEndHub = hasWaypoint && zep.legStage === 0 ? getHubById(zep.waypointHubId) : getHubById(zep.destHubId);

      const dx = legEndHub.x - legStartHub.x;
      const dy = legEndHub.y - legStartHub.y;
      const distMap = Math.max(0.03, Math.hypot(dx, dy));
      const dirX = dx / distMap;
      const dirY = dy / distMap;

      const wx = sampleWeatherAt(zep.x, zep.y);
      zep.activeWeatherLabel = wx.name;

      const windAlongTrack = wx.windVx * dirX + wx.windVy * dirY;
      const windFactor = Math.max(-0.28, Math.min(0.32, windAlongTrack / 85));
      zep.activeWindEffect =
        windAlongTrack > 7 ? `Tailwind (+${Math.round(windFactor * 100)}%)` : windAlongTrack < -7 ? `Headwind (${Math.round(windFactor * 100)}%)` : "Crosswind / Calm";

      let altSpeedMult = 1.0;
      let altBurnMult = 1.0;
      let stormMitigation = 1.0;
      if (zep.altitudeBand.startsWith("Low")) {
        altSpeedMult = 0.94;
        altBurnMult = 0.88;
        stormMitigation = wx.kind === "thunderstorm" || wx.kind === "sea_storm" ? 1.35 : 1.0;
      } else if (zep.altitudeBand.startsWith("High")) {
        altSpeedMult = 1.1;
        altBurnMult = 1.18;
        stormMitigation = wx.kind === "thunderstorm" ? 0.62 : wx.kind === "sea_storm" ? 0.78 : 0.95;
      }

      let weatherSpeedMult = 1.0;
      let comfortBonus = 1.0;
      if (wx.kind === "clear") {
        weatherSpeedMult = 1.04;
        comfortBonus = 1.1;
      } else if (wx.kind === "thunderstorm") {
        weatherSpeedMult = 0.82;
      } else if (wx.kind === "sea_storm") {
        weatherSpeedMult = 0.72;
      } else if (wx.kind === "fog" && zep.progress > 0.82) {
        weatherSpeedMult = 0.76;
      }

      const effectiveSpeedFactor = Math.max(0.42, (altSpeedMult + windFactor) * weatherSpeedMult);

      const headwindBurnPenalty = windFactor < 0 ? 1 + Math.abs(windFactor) * 0.7 : 1 - windFactor * 0.35;
      zep.fuel = Math.max(0, zep.fuel - simDeltaDays * 1.15 * altBurnMult * headwindBurnPenalty);

      const gasLeakBase = zep.gasType === "helium" ? 0.22 : zep.gasType === "hybrid" ? 0.14 : 0.42;
      const solarLiftRelief = wx.kind === "clear" ? 0.85 : 1.0;
      zep.gas = Math.max(0, zep.gas - simDeltaDays * gasLeakBase * altBurnMult * solarLiftRelief);

      if (wx.kind === "thunderstorm" || wx.kind === "sea_storm") {
        const stormBase = wx.kind === "sea_storm" ? 1.4 : 1.05;
        const fireOrStormRisk = (zep.gasType === "hydrogen" ? 1.42 : 0.82) * era.incidentRiskMult * stormMitigation * stormBase;
        zep.hull = Math.max(15, zep.hull - simDeltaDays * 0.95 * fireOrStormRisk);
        if (Math.random() < simDeltaDays * 0.025 * fireOrStormRisk) {
          state.reputation = Math.max(5, Number((state.reputation - 0.8).toFixed(2)));
          pushLog("WEATHER", `${zep.name} battered by ${wx.name} (${wx.pressureHpa} hPa); consider High Altitude or rerouting.`);
        }
      } else {
        zep.hull = Math.min(100, zep.hull + simDeltaDays * 0.16);
      }

      if ((zep.fuel < 28 || zep.gas < 28) && zep.progress < 0.08) {
        const needFuel = Math.min(zep.fuelCap - zep.fuel, legStartHub.fuelStorage);
        if (needFuel > 0) {
          zep.fuel += needFuel;
          legStartHub.fuelStorage -= needFuel;
        }
        const needGas = Math.min(zep.gasCap - zep.gas, legStartHub.gasStorage);
        if (needGas > 0) {
          zep.gas += needGas;
          legStartHub.gasStorage -= needGas;
        }
      }

      if (zep.fuel > 1 && zep.gas > 1) {
        const pace = ((zep.speedKnots / 235) * effectiveSpeedFactor) / distMap;
        zep.progress += pace * simDeltaDays;

        if (zep.progress >= 1) {
          zep.progress = 0;

          if (hasWaypoint && zep.legStage === 0) {
            zep.legStage = 1;
            const wpHub = getHubById(zep.waypointHubId);
            const stopoverBonus = Math.round((wpHub.paxDemand * 45 + wpHub.cargoDemand * 0.12) * era.demandMult);
            state.cash += stopoverBonus;
            const topFuel = Math.min(zep.fuelCap - zep.fuel, wpHub.fuelStorage * 0.5);
            zep.fuel += topFuel;
            wpHub.fuelStorage -= topFuel;
            const topGas = Math.min(zep.gasCap - zep.gas, wpHub.gasStorage * 0.5);
            zep.gas += topGas;
            wpHub.gasStorage -= topGas;
            SoundFX.click();
            pushLog("ROUTE", `${zep.name} made intermediate call at ${wpHub.name} (+$${stopoverBonus.toLocaleString()} transit mail/pax).`);
          } else {
            zep.legStage = 0;
            zep.tripsCompleted += 1;
            const arrivedHub = getHubById(zep.destHubId);
            const prevOrigin = getHubById(zep.originHubId);

            const feederBonus = FEEDER_LINKS.reduce((acc, fl) => {
              if (fl.from === arrivedHub.id || fl.to === arrivedHub.id) {
                return acc + fl.bonusPax * 65 + fl.bonusCargo * 0.4;
              }
              return acc;
            }, 0);

            const routeDistanceMult = 1 + Math.min(1.5, Math.hypot(arrivedHub.x - prevOrigin.x, arrivedHub.y - prevOrigin.y) * 1.4);
            const safetyFactor = 0.65 + (zep.hull / 100) * 0.35 + (zep.gasType === "helium" || zep.gasType === "hybrid" ? 0.15 : 0);
            const paxLoad = Math.min(zep.paxCap, Math.round(arrivedHub.paxDemand * era.demandMult * (0.6 + state.reputation / 140)));
            const paxRev = paxLoad * (135 + zep.baseLuxury * 1.35) * era.luxuryMult * safetyFactor * comfortBonus * routeDistanceMult;
            const cargoRev = (zep.cargoCapKg * 0.22 + feederBonus) * era.demandMult * routeDistanceMult;
            const opCost = (420 + arrivedHub.mastLevel * 90) * feederDiscount;
            const netTrip = Math.round(paxRev + cargoRev - opCost);

            state.cash += netTrip;
            zep.lastIncome = netTrip;
            state.reputation = Math.min(100, Number((state.reputation + 0.35).toFixed(2)));
            SoundFX.cash();
            pushLog("ROUTE", `${zep.name} arrived at ${arrivedHub.name} (${paxLoad} pax) — Net +$${netTrip.toLocaleString()}.`);

            zep.originHubId = arrivedHub.id;
            zep.destHubId = prevOrigin.id;
          }
        }
      } else {
        zep.lastIncome = 0;
      }

      const activeFrom = hasWaypoint && zep.legStage === 1 ? getHubById(zep.waypointHubId) : getHubById(zep.originHubId);
      const activeTo = hasWaypoint && zep.legStage === 0 ? getHubById(zep.waypointHubId) : getHubById(zep.destHubId);
      zep.x = activeFrom.x + (activeTo.x - activeFrom.x) * zep.progress;
      zep.y = activeFrom.y + (activeTo.y - activeFrom.y) * zep.progress;
      zep.heading = Math.atan2(activeTo.y - activeFrom.y, activeTo.x - activeFrom.x);

      zep.trail.push({ x: zep.x, y: zep.y });
      if (zep.trail.length > 34) zep.trail.shift();
    });

    if (Array.isArray(state.surfaceVehicles)) {
      state.surfaceVehicles.forEach((veh) => {
        const originHub = getHubById(veh.originHubId);
        const destHub = getHubById(veh.destHubId);
        const dx = destHub.x - originHub.x;
        const dy = destHub.y - originHub.y;
        const distMap = Math.max(0.03, Math.hypot(dx, dy));
        const dirX = dx / distMap;
        const dirY = dy / distMap;

        const wx = sampleWeatherAt(veh.x, veh.y);
        veh.activeWeatherLabel = wx.name;

        let modeWeatherMult = 1.0;
        if (veh.mode === "train") {
          modeWeatherMult = wx.kind === "thunderstorm" ? 0.9 : 1.02;
        } else if (veh.mode === "ship") {
          modeWeatherMult = wx.kind === "sea_storm" ? 0.68 : wx.kind === "fog" ? 0.88 : 1.0;
        } else if (veh.mode === "aircraft") {
          const windAlong = (wx.windVx * dirX + wx.windVy * dirY) / 95;
          modeWeatherMult = Math.max(0.55, (1 + windAlong) * (wx.kind === "sea_storm" || wx.kind === "thunderstorm" ? 0.66 : wx.kind === "fog" ? 0.78 : 1.05));
        }

        const fuelBurnRate = veh.mode === "aircraft" ? 1.25 : veh.mode === "ship" ? 0.85 : 0.72;
        veh.fuel = Math.max(0, veh.fuel - simDeltaDays * fuelBurnRate);

        if ((wx.kind === "sea_storm" && (veh.mode === "ship" || veh.mode === "aircraft")) || (wx.kind === "thunderstorm" && veh.mode === "aircraft")) {
          veh.condition = Math.max(20, veh.condition - simDeltaDays * 0.75 * era.incidentRiskMult);
        } else {
          veh.condition = Math.min(100, veh.condition + simDeltaDays * 0.14);
        }

        if (veh.fuel < 25 && veh.progress < 0.08) {
          const needed = Math.min(veh.fuelCap - veh.fuel, originHub.fuelStorage);
          if (needed > 0) {
            veh.fuel += needed;
            originHub.fuelStorage -= needed;
          }
        }

        if (veh.fuel > 1) {
          const speedDivisor = veh.mode === "ship" ? 190 : veh.mode === "train" ? 215 : 250;
          const pace = ((veh.speedKnots / speedDivisor) * modeWeatherMult) / distMap;
          veh.progress += pace * simDeltaDays;

          if (veh.progress >= 1) {
            veh.progress = 0;
            veh.tripsCompleted += 1;

            const stats = getSurfaceVehicleEffectiveStats(veh);
            const originCommodity = REGION_COMMODITIES[originHub.region] || { exportName: "General Freight", valueMult: 1.1 };
            const crossRegionMult = originHub.region !== destHub.region ? 1.24 : 1.04;
            const distBonus = 1 + Math.min(1.4, distMap * 1.35);

            const paxLoad = Math.min(stats.paxCap, Math.round(destHub.paxDemand * era.demandMult * (0.65 + state.reputation / 150)));
            const ticketRate = veh.mode === "aircraft" ? 145 : veh.mode === "ship" ? 95 : 88;
            const cargoRate = veh.mode === "ship" ? 0.34 : veh.mode === "train" ? 0.31 : 0.28;

            const paxRev = paxLoad * ticketRate * stats.revMult * (0.7 + veh.condition / 150);
            const cargoRev = stats.cargoCapKg * cargoRate * originCommodity.valueMult * crossRegionMult * distBonus * era.demandMult;
            const opCost = veh.maintenanceCost * feederDiscount;
            const netProfit = Math.round(paxRev + cargoRev - opCost);

            state.cash += netProfit;
            veh.lastIncome = netProfit;

            if (stats.gasDeliver > 0) {
              destHub.gasStorage = Math.min(destHub.gasMax, destHub.gasStorage + stats.gasDeliver);
            }

            destHub.paxDemand = Math.min(85, destHub.paxDemand + (veh.mode === "train" || veh.mode === "ship" ? 1 : 0));

            const modeLabel = veh.mode === "train" ? "Train" : veh.mode === "ship" ? "Ship" : "Aircraft";
            pushLog(
              modeLabel.toUpperCase(),
              `${veh.name} delivered ${originCommodity.exportName} (${paxLoad} pax) to ${destHub.name} — Net +$${netProfit.toLocaleString()}${stats.gasDeliver > 0 ? ` (+${stats.gasDeliver} gas)` : ""}.`
            );

            veh.originHubId = destHub.id;
            veh.destHubId = originHub.id;
          }
        } else {
          veh.lastIncome = 0;
        }

        veh.x = originHub.x + (destHub.x - originHub.x) * veh.progress;
        veh.y = originHub.y + (destHub.y - originHub.y) * veh.progress;
        veh.heading = Math.atan2(destHub.y - originHub.y, destHub.x - originHub.x);
      });
    }

    state.weekAccumulator += simDeltaDays;
    while (state.weekAccumulator >= 7) {
      state.weekAccumulator -= 7;
      processWeeklyTick(era, gasDiscount);
    }
  }

  function processWeeklyTick(era, gasDiscount) {
    state.hubs.forEach((h) => {
      const prodGas = (28 + h.mastLevel * 18) * (h.owned ? 1.25 : 0.7);
      const prodFuel = (30 + h.mastLevel * 16) * (h.owned ? 1.25 : 0.7);
      h.gasStorage = Math.min(h.gasMax, h.gasStorage + prodGas);
      h.fuelStorage = Math.min(h.fuelMax, h.fuelStorage + prodFuel);
    });

    const remainingContracts = [];
    for (const c of state.activeContracts) {
      c.daysLeft -= 7;
      if (c.payoutPerWeek > 0) {
        state.cash += c.payoutPerWeek;
      }
      if (c.gasBonusPerWeek > 0 || c.fuelBonusPerWeek > 0) {
        const ownedHubs = state.hubs.filter((h) => h.owned);
        if (ownedHubs.length > 0) {
          const perHubGas = c.gasBonusPerWeek / ownedHubs.length;
          const perHubFuel = c.fuelBonusPerWeek / ownedHubs.length;
          ownedHubs.forEach((h) => {
            h.gasStorage = Math.min(h.gasMax, h.gasStorage + perHubGas);
            h.fuelStorage = Math.min(h.fuelMax, h.fuelStorage + perHubFuel);
          });
        }
      }
      if (c.daysLeft > 0) {
        remainingContracts.push(c);
      } else {
        state.reputation = Math.min(100, state.reputation + c.repDelta);
        pushLog("CONTRACT", `Contract fulfilled: "${c.title}" (+${c.repDelta} Reputation).`);
      }
    }
    state.activeContracts = remainingContracts;

    let totalDividends = 0;
    state.companies.forEach((comp) => {
      comp.prevPrice = comp.price;
      const eraBias = era.warActive && comp.sector.includes("Gas") ? 0.03 : 0.004;
      const crashBias = era.id === "interwar" && yearBetween(getSimDate(state.simDays).getUTCFullYear(), 1929, 1932) ? -0.025 : 0;
      const pctChange = (Math.random() - 0.48 + eraBias + crashBias) * 0.09;
      comp.price = Math.max(6, Number((comp.price * (1 + pctChange)).toFixed(2)));
      comp.history.push(comp.price);
      if (comp.history.length > 36) comp.history.shift();

      if (comp.playerShares > 0) {
        const tier = getStakeTier(comp);
        const divMult = tier.pct >= 51 ? 1.2 : 1.0;
        totalDividends += comp.playerShares * (comp.dividendPerShare * 0.25) * divMult;
      }
    });

    if (totalDividends >= 1) {
      state.cash += Math.round(totalDividends);
    }

    if (state.cash < -25000) {
      state.cash += 75000;
      state.reputation = Math.max(10, state.reputation - 8);
      SoundFX.alert();
      pushLog("FINANCE", "Emergency Reconstruction Credit (+$75,000) issued at cost of -8 Reputation.");
      showToast("Emergency Credit Issued (+$75,000, -8 Rep) to keep operations afloat.");
    }

    void gasDiscount;
  }

  function yearBetween(y, a, b) {
    return y >= a && y <= b;
  }

  function getSurfaceVehicleEffectiveStats(veh) {
    if (veh.mode !== "train") {
      return {
        paxCap: veh.paxCap || 20,
        cargoCapKg: veh.cargoCapKg || 5000,
        revMult: 1.0,
        gasDeliver: 0
      };
    }
    let paxCap = veh.basePaxCap || 40;
    let cargoCapKg = veh.baseCargoCapKg || 6000;
    let revMult = 1.0;
    let gasDeliver = 0;
    (veh.carts || []).forEach((cartId) => {
      const ct = RAIL_CART_TYPES.find((c) => c.id === cartId);
      if (ct) {
        paxCap += ct.paxBonus || 0;
        cargoCapKg += ct.cargoBonusKg || 0;
        revMult *= ct.revMult || 1.0;
        gasDeliver += ct.gasDeliver || 0;
      }
    });
    return { paxCap, cargoCapKg, revMult, gasDeliver };
  }

  /* =====================================================================
     4. PLAYER COMMANDS
     ===================================================================== */
  function buySurfaceVehicle(mode, blueprintId) {
    const list = mode === "train" ? TRAIN_BLUEPRINTS : mode === "ship" ? SHIP_BLUEPRINTS : AIRCRAFT_BLUEPRINTS;
    const bp = list.find((b) => b.id === blueprintId);
    if (!bp) return;
    const year = getSimDate(state.simDays).getUTCFullYear();
    if (year < bp.unlockYear) {
      showToast(`${bp.name} unlocks in ${bp.unlockYear}.`);
      return;
    }
    if (state.cash < bp.cost) {
      showToast(`Insufficient funds ($${bp.cost.toLocaleString()} required).`);
      return;
    }

    const matchingCorridor = FEEDER_LINKS.find((fl) => (mode === "train" ? fl.kind === "rail" : mode === "ship" ? fl.kind === "sea" : true));
    const originHub = matchingCorridor ? getHubById(matchingCorridor.from) : state.hubs.find((h) => h.owned) || state.hubs[0];
    const destHub = matchingCorridor ? getHubById(matchingCorridor.to) : state.hubs.find((h) => h.id !== originHub.id) || state.hubs[1];

    state.cash -= bp.cost;
    if (!Array.isArray(state.surfaceVehicles)) state.surfaceVehicles = [];
    const count = state.surfaceVehicles.filter((v) => v.mode === mode).length + 1;

    const newVeh = {
      id: `veh_${mode}_${Date.now().toString(36)}_${Math.floor(Math.random() * 99)}`,
      mode,
      name: `${bp.name} #${count}`,
      blueprintId: bp.id,
      fuelType: bp.fuelType,
      x: originHub.x,
      y: originHub.y,
      heading: 0,
      fuel: bp.fuelCap,
      fuelCap: bp.fuelCap,
      condition: 100,
      speedKnots: bp.speedKnots,
      basePaxCap: bp.basePaxCap || bp.paxCap || 20,
      baseCargoCapKg: bp.baseCargoCapKg || bp.cargoCapKg || 5000,
      paxCap: bp.paxCap || bp.basePaxCap || 20,
      cargoCapKg: bp.cargoCapKg || bp.baseCargoCapKg || 5000,
      carts: mode === "train" ? ["pullman_coach"] : [],
      maintenanceCost: bp.maintenanceCost,
      originHubId: originHub.id,
      destHubId: destHub.id,
      progress: 0,
      tripsCompleted: 0,
      lastIncome: 0,
      activeWeatherLabel: "Clear Skies"
    };

    state.surfaceVehicles.push(newVeh);
    state.selectedVehicleId = newVeh.id;
    state.selectedZeppelinId = "";
    SoundFX.cash();
    const modeTitle = mode === "train" ? "Railway Consist" : mode === "ship" ? "Maritime Vessel" : "Fixed-Wing Aircraft";
    pushLog("FLEET", `Purchased ${modeTitle}: ${newVeh.name} for $${bp.cost.toLocaleString()}.`);
    renderAll();
  }

  function buyRailCart(vehId, cartTypeId) {
    const veh = (state.surfaceVehicles || []).find((v) => v.id === vehId && v.mode === "train");
    const ct = RAIL_CART_TYPES.find((c) => c.id === cartTypeId);
    if (!veh || !ct) return;
    if ((veh.carts || []).length >= 8) {
      showToast("Maximum 8 rail carts per locomotive consist.");
      return;
    }
    if (state.cash < ct.cost) {
      showToast(`Need $${ct.cost.toLocaleString()} to purchase ${ct.name}.`);
      return;
    }
    state.cash -= ct.cost;
    veh.carts.push(ct.id);
    SoundFX.cash();
    pushLog("RAILWAY", `Coupled ${ct.name} onto ${veh.name} ($${ct.cost.toLocaleString()}).`);
    renderAll();
  }

  function buyAirship(blueprintId) {
    const bp = AIRSHIP_BLUEPRINTS.find((b) => b.id === blueprintId);
    if (!bp) return;
    const year = getSimDate(state.simDays).getUTCFullYear();
    if (bp.sandboxOnly && !state.sandboxUnlocked) {
      showToast("Unlock Extended Golden-Age Sandbox first to build hybrid giants.");
      return;
    }
    if (year < bp.unlockYear) {
      showToast(`${bp.name} unlocks in ${bp.unlockYear}.`);
      return;
    }
    if (state.cash < bp.cost) {
      showToast("Insufficient funds to build this airship.");
      return;
    }

    const ownedHub = state.hubs.find((h) => h.owned) || state.hubs[0];
    const otherHub = state.hubs.find((h) => h.id !== ownedHub.id) || state.hubs[1];

    state.cash -= bp.cost;
    const newZep = {
      id: "zep_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 99),
      name: `${bp.name} #${state.zeppelins.length + 1}`,
      blueprintId: bp.id,
      x: ownedHub.x,
      y: ownedHub.y,
      heading: 0,
      altitudeBand: "Medium (1,500m)",
      gasType: state.sandboxUnlocked ? "hybrid" : year >= 1922 && !state.heliumCrisisTriggered ? "helium" : "hydrogen",
      fuel: bp.fuelCap,
      fuelCap: bp.fuelCap,
      gas: bp.gasCap,
      gasCap: bp.gasCap,
      hull: 100,
      speedKnots: bp.speedKnots,
      paxCap: bp.paxCap,
      cargoCapKg: bp.cargoCapKg,
      baseSafety: bp.baseSafety,
      baseLuxury: bp.baseLuxury,
      originHubId: ownedHub.id,
      destHubId: otherHub.id,
      waypointHubId: "",
      legStage: 0,
      progress: 0,
      trail: [{ x: ownedHub.x, y: ownedHub.y }],
      tripsCompleted: 0,
      lastIncome: 0,
      activeWeatherLabel: "Clear Skies",
      activeWindEffect: "Calm"
    };

    state.zeppelins.push(newZep);
    state.selectedZeppelinId = newZep.id;
    SoundFX.cash();
    pushLog("FLEET", `Commissioned ${newZep.name} (${bp.className}) for $${bp.cost.toLocaleString()}.`);
    renderAll();
  }

  function upgradeHub(hubId) {
    const hub = getHubById(hubId);
    const cost = hub.owned ? hub.mastLevel * 35000 : 55000;
    if (state.cash < cost) {
      showToast(`Need $${cost.toLocaleString()} for hub operation.`);
      return;
    }
    state.cash -= cost;
    if (!hub.owned) {
      hub.owned = true;
      pushLog("HUB", `Acquired & opened mooring hub at ${hub.name} ($${cost.toLocaleString()}).`);
    } else {
      hub.mastLevel += 1;
      hub.gasMax += 350;
      hub.fuelMax += 350;
      hub.gasStorage = Math.min(hub.gasMax, hub.gasStorage + 250);
      hub.fuelStorage = Math.min(hub.fuelMax, hub.fuelStorage + 250);
      pushLog("HUB", `Upgraded ${hub.name} to Mooring Mast Lv.${hub.mastLevel} & expanded gas/fuel depots.`);
    }
    SoundFX.cash();
    renderAll();
  }

  function resupplyHub(hubId) {
    const hub = getHubById(hubId);
    const era = getCurrentEra(state);
    const gasDisc = hasBoardOrBetter("Gas") ? 0.82 : 1.0;
    const missingGas = Math.max(0, hub.gasMax - hub.gasStorage);
    const missingFuel = Math.max(0, hub.fuelMax - hub.fuelStorage);
    const cost = Math.round((missingGas * 28 + missingFuel * 22) * era.gasCostMult * gasDisc);
    if (cost <= 0) {
      showToast(`${hub.name} depots are already full.`);
      return;
    }
    if (state.cash < cost) {
      showToast(`Need $${cost.toLocaleString()} to top up gas & fuel.`);
      return;
    }
    state.cash -= cost;
    hub.gasStorage = hub.gasMax;
    hub.fuelStorage = hub.fuelMax;
    SoundFX.cash();
    pushLog("LOGISTICS", `Topped up gas & fuel reserves at ${hub.name} ($${cost.toLocaleString()}).`);
    renderAll();
  }

  function tradeShares(companyId, deltaShares) {
    const comp = state.companies.find((c) => c.id === companyId);
    if (!comp) return;

    if (deltaShares > 0) {
      const maxBuyable = comp.totalShares - comp.playerShares;
      const qty = Math.min(deltaShares, maxBuyable);
      if (qty <= 0) {
        showToast(`You already hold 100% of ${comp.name}.`);
        return;
      }
      const cost = Math.round(qty * comp.price);
      if (state.cash < cost) {
        showToast(`Insufficient funds for ${qty} shares ($${cost.toLocaleString()}).`);
        return;
      }
      state.cash -= cost;
      comp.playerShares += qty;
      if (comp.playerShares >= comp.totalShares && !comp.acquired) {
        comp.acquired = true;
        state.reputation = Math.min(100, state.reputation + 4);
        pushLog("M&A", `Full Acquisition completed: ${comp.name} merged into your empire (+4 Rep).`);
      } else {
        pushLog("STOCKS", `Bought ${qty} shares of ${comp.name} @ $${comp.price.toFixed(2)}.`);
      }
      SoundFX.cash();
    } else {
      const qty = Math.min(Math.abs(deltaShares), comp.playerShares);
      if (qty <= 0) {
        showToast(`No shares of ${comp.name} to sell.`);
        return;
      }
      const proceeds = Math.round(qty * comp.price * 0.99);
      state.cash += proceeds;
      comp.playerShares -= qty;
      if (comp.playerShares < comp.totalShares) comp.acquired = false;
      pushLog("STOCKS", `Sold ${qty} shares of ${comp.name} for $${proceeds.toLocaleString()}.`);
      SoundFX.click();
    }
    renderAll();
  }

  function signContract(templateId) {
    const tpl = CONTRACT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    if (state.activeContracts.some((c) => c.templateId === tpl.id)) {
      showToast(`"${tpl.title}" is already active.`);
      return;
    }
    if (state.cash < tpl.upfrontCost) {
      showToast(`Need $${tpl.upfrontCost.toLocaleString()} upfront capital.`);
      return;
    }
    state.cash -= tpl.upfrontCost;
    state.activeContracts.push({
      id: "ct_" + Date.now().toString(36),
      templateId: tpl.id,
      title: tpl.title,
      type: tpl.type,
      daysLeft: tpl.durationDays,
      payoutPerWeek: tpl.payoutPerWeek,
      gasBonusPerWeek: tpl.gasBonusPerWeek,
      fuelBonusPerWeek: tpl.fuelBonusPerWeek,
      repDelta: tpl.repDelta
    });
    SoundFX.cash();
    pushLog("CONTRACT", `Signed "${tpl.title}" (${tpl.durationDays} days).`);
    renderAll();
  }

  function unlockSandbox() {
    const unlockCost = 120000;
    if (state.sandboxUnlocked) return;
    if (state.cash < unlockCost) {
      showToast(`Need $${unlockCost.toLocaleString()} to fund Extended Golden-Age Sandbox transition.`);
      return;
    }
    state.cash -= unlockCost;
    state.sandboxUnlocked = true;
    state.currentEraId = "sandbox";
    state.reputation = Math.min(100, state.reputation + 10);
    SoundFX.era();
    pushLog("SANDBOX", "Extended Golden-Age Sandbox unlocked! Hybrid/Diesel-Electric giants & long-term global cycles active.");
    showToast("Extended Golden-Age Sandbox Unlocked! Hybrid giants available in Vehicles.");
    renderAll();
  }

  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      SoundFX.click();
      showToast(`Saved game at ${formatDate(state.simDays)}.`);
    } catch (_) {
      showToast("Unable to save game to browser storage.");
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        showToast("No saved game found in localStorage.");
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.zeppelins) || !Array.isArray(parsed.hubs)) {
        showToast("Save data appears corrupted.");
        return;
      }
      state = Object.assign(createInitialState(), parsed);
      applyTheme(state.theme);
      SoundFX.click();
      pushLog("SYSTEM", `Loaded save from ${formatDate(state.simDays)}.`);
      showToast(`Loaded save from ${formatDate(state.simDays)}.`);
      renderAll();
    } catch (_) {
      showToast("Failed to parse saved game.");
    }
  }

  /* =====================================================================
     5. UI RENDERING (HUD, LOG, TABS & MAP BRIDGE)
     ===================================================================== */
  function drawMap() {
    if (window.MapRenderer && typeof window.MapRenderer.render === "function") {
      window.MapRenderer.render(state, {
        getHubById,
        feederLinks: FEEDER_LINKS,
        geoToNorm
      });
    }
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme === "modern" ? "modern" : "sepia");
    const btn = document.getElementById("btn-theme");
    if (btn) btn.textContent = theme === "modern" ? "Modern UI" : "Sepia UI";
    drawMap();
  }

  function renderHud() {
    const era = getCurrentEra(state);
    const season = getSeasonalContext(state.simDays);
    document.getElementById("era-badge").textContent = era.name;
    document.getElementById("era-subtitle").textContent = era.subtitle;
    document.getElementById("hud-date").textContent = formatDate(state.simDays);

    const seasonEl = document.getElementById("season-readout");
    if (seasonEl) {
      seasonEl.textContent = `N: ${season.northSeason} • S: ${season.southSeason}`;
    }

    const cashEl = document.getElementById("hud-cash");
    cashEl.textContent = `$${Math.round(state.cash).toLocaleString()}`;
    cashEl.className = `font-mono font-bold ${state.cash >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-600"}`;

    document.getElementById("hud-rep").textContent = `${Math.round(state.reputation)}%`;

    document.querySelectorAll(".speed-btn").forEach((btn) => {
      const spd = Number(btn.getAttribute("data-speed"));
      const active = Math.abs(state.speed - spd) < 0.03;
      btn.className = `speed-btn px-1.5 py-0.5 rounded text-xs font-semibold ${
        active ? "btn-primary" : "text-muted-theme hover:text-current"
      }`;
    });

    const sliderEl = document.getElementById("speed-slider");
    if (sliderEl && document.activeElement !== sliderEl) {
      sliderEl.value = String(state.speed);
    }
    const readoutEl = document.getElementById("speed-readout");
    if (readoutEl) {
      readoutEl.textContent = `${state.speed.toFixed(2)}x`;
    }

    const selZep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId);
    const selVeh = (state.surfaceVehicles || []).find((v) => v.id === state.selectedVehicleId);
    const selHub = getHubById(state.selectedHubId);
    document.getElementById("map-selection-label").textContent = selZep
      ? `Zeppelin: ${selZep.name} (${selZep.altitudeBand.split(" ")[0]} Alt)`
      : selVeh
      ? `${selVeh.mode.toUpperCase()}: ${selVeh.name}`
      : `Hub: ${selHub.name}`;
  }

  function renderLog() {
    const el = document.getElementById("event-log");
    el.innerHTML = state.logs
      .map(
        (item) => `
      <div class="flex items-start gap-2 py-0.5 border-b border-theme/40 last:border-b-0">
        <span class="font-mono text-[10px] text-muted-theme shrink-0">${escapeHtml(item.dateStr)}</span>
        <span class="text-[10px] font-bold px-1.5 rounded bg-amber-900/10 shrink-0">${escapeHtml(item.category)}</span>
        <span class="text-xs leading-snug">${escapeHtml(item.text)}</span>
      </div>
    `
      )
      .join("");
  }

  function renderTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isAct = btn.getAttribute("data-tab") === state.activeTab;
      btn.className = `tab-btn py-2.5 px-1 text-center border-b-2 transition-colors ${
        isAct ? "border-amber-700 font-bold" : "border-transparent text-muted-theme hover:text-current"
      }`;
    });

    const container = document.getElementById("tab-content");
    if (state.activeTab === "fleet") container.innerHTML = buildFleetTab();
    else if (state.activeTab === "hubs") container.innerHTML = buildHubsTab();
    else if (state.activeTab === "market") container.innerHTML = buildMarketTab();
    else if (state.activeTab === "contracts") container.innerHTML = buildContractsTab();
    else if (state.activeTab === "history") container.innerHTML = buildHistoryTab();

    bindTabEvents(container);
  }

  function buildFleetTab() {
    const sub = state.vehicleSubTab || "all";
    const zep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId) || (sub === "all" || sub === "airship" ? state.zeppelins[0] : null);
    const selSurface = (state.surfaceVehicles || []).find((v) => v.id === state.selectedVehicleId) || (sub !== "airship" && sub !== "all" ? (state.surfaceVehicles || []).find((v) => v.mode === sub) : null);
    const year = getSimDate(state.simDays).getUTCFullYear();

    const filterBarHtml = `
      <div class="grid grid-cols-5 gap-1 panel-sub p-1 text-[11px] font-semibold">
        <button data-vsub="all" class="py-1 rounded ${sub === "all" ? "btn-primary" : "text-muted-theme"}">All (${state.zeppelins.length + (state.surfaceVehicles || []).length})</button>
        <button data-vsub="airship" class="py-1 rounded ${sub === "airship" ? "btn-primary" : "text-muted-theme"}">Airships (${state.zeppelins.length})</button>
        <button data-vsub="train" class="py-1 rounded ${sub === "train" ? "btn-primary" : "text-muted-theme"}">Trains (${(state.surfaceVehicles || []).filter((v) => v.mode === "train").length})</button>
        <button data-vsub="ship" class="py-1 rounded ${sub === "ship" ? "btn-primary" : "text-muted-theme"}">Ships (${(state.surfaceVehicles || []).filter((v) => v.mode === "ship").length})</button>
        <button data-vsub="aircraft" class="py-1 rounded ${sub === "aircraft" ? "btn-primary" : "text-muted-theme"}">Planes (${(state.surfaceVehicles || []).filter((v) => v.mode === "aircraft").length})</button>
      </div>
    `;

    const zepListHtml =
      sub === "all" || sub === "airship"
        ? state.zeppelins
            .map((z) => {
              const active = zep && z.id === zep.id && !selSurface;
              const wpText = z.waypointHubId ? ` → ${getHubById(z.waypointHubId).name}` : "";
              return `
        <button data-select-zep="${z.id}" class="w-full text-left p-2 rounded-lg border transition ${
                active ? "panel-sub border-amber-700 font-semibold" : "panel-card hover:opacity-95"
              }">
          <div class="flex items-center justify-between">
            <span class="text-xs sm:text-sm">[Airship] ${escapeHtml(z.name)}</span>
            <span class="text-[11px] font-mono">Hull ${Math.round(z.hull)}%</span>
          </div>
          <div class="text-[11px] text-muted-theme flex justify-between mt-0.5">
            <span>${getHubById(z.originHubId).name}${wpText} → ${getHubById(z.destHubId).name}</span>
            <span>Fuel ${Math.round(z.fuel)}% • Gas ${Math.round(z.gas)}%</span>
          </div>
        </button>
      `;
            })
            .join("")
        : "";

    const surfaceListHtml = (state.surfaceVehicles || [])
      .filter((v) => sub === "all" || v.mode === sub)
      .map((v) => {
        const active = selSurface && v.id === selSurface.id;
        const badge = v.mode === "train" ? `Train • ${(v.carts || []).length} Carts` : v.mode === "ship" ? "Ship" : "Aircraft";
        return `
        <button data-select-surface="${v.id}" class="w-full text-left p-2 rounded-lg border transition ${
          active ? "panel-sub border-amber-700 font-semibold" : "panel-card hover:opacity-95"
        }">
          <div class="flex items-center justify-between">
            <span class="text-xs sm:text-sm">[${badge}] ${escapeHtml(v.name)}</span>
            <span class="text-[11px] font-mono">Cond ${Math.round(v.condition)}%</span>
          </div>
          <div class="text-[11px] text-muted-theme flex justify-between mt-0.5">
            <span>${getHubById(v.originHubId).name} → ${getHubById(v.destHubId).name}</span>
            <span>${escapeHtml(v.fuelType)} ${Math.round(v.fuel)}% • Last +$${v.lastIncome.toLocaleString()}</span>
          </div>
        </button>
      `;
      })
      .join("");

    const surfaceInspectorHtml = selSurface
      ? (() => {
          const eff = getSurfaceVehicleEffectiveStats(selSurface);
          const eligibleHubs = state.hubs.filter((h) => {
            if (h.id === selSurface.originHubId) return false;
            if (selSurface.mode === "train") return h.railSpur;
            if (selSurface.mode === "ship") return h.seaLink;
            return true;
          });

          const cartSectionHtml =
            selSurface.mode === "train"
              ? `
            <div class="space-y-1.5 pt-1 border-t border-theme">
              <div class="text-[11px] font-bold uppercase text-muted-theme">Coupled Rail Carts (${(selSurface.carts || []).length}/8)</div>
              <div class="flex flex-wrap gap-1">
                ${(selSurface.carts || [])
                  .map((cid) => {
                    const ct = RAIL_CART_TYPES.find((c) => c.id === cid);
                    return `<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-900/15 font-medium">${escapeHtml(ct ? ct.name : cid)}</span>`;
                  })
                  .join("")}
              </div>
              <div class="grid grid-cols-1 gap-1">
                ${RAIL_CART_TYPES.map(
                  (ct) => `
                  <button data-buy-cart="${ct.id}" data-veh-id="${selSurface.id}" class="btn-secondary px-2 py-1 text-[11px] flex items-center justify-between" ${
                    state.cash < ct.cost || (selSurface.carts || []).length >= 8 ? "disabled" : ""
                  }>
                    <span>+ ${escapeHtml(ct.name)} (${escapeHtml(ct.desc)})</span>
                    <span class="font-mono font-bold ml-2">$${(ct.cost / 1000).toFixed(1)}k</span>
                  </button>
                `
                ).join("")}
              </div>
            </div>
          `
              : "";

          return `
          <div class="panel-sub p-2.5 space-y-2">
            <div class="flex items-center justify-between">
              <div class="font-bold text-sm">${escapeHtml(selSurface.name)}</div>
              <span class="text-[11px] font-mono">Trips: ${selSurface.tripsCompleted} • +$${selSurface.lastIncome.toLocaleString()}</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
              <div class="panel-card p-1.5">Pax: <b>${eff.paxCap}</b></div>
              <div class="panel-card p-1.5">Cargo: <b>${eff.cargoCapKg}kg</b></div>
              <div class="panel-card p-1.5">${escapeHtml(selSurface.fuelType)}: <b>${Math.round(selSurface.fuel)}</b></div>
            </div>
            <div>
              <label class="block text-[11px] text-muted-theme mb-0.5">Assigned Route Destination (${selSurface.mode === "train" ? "Rail Stations" : selSurface.mode === "ship" ? "Sea Ports" : "Airports"})</label>
              <select id="surface-dest-select" data-veh-id="${selSurface.id}" class="themed-input w-full px-2 py-1 text-xs">
                ${eligibleHubs
                  .map((h) => `<option value="${h.id}" ${h.id === selSurface.destHubId ? "selected" : ""}>${h.name} (${h.region})</option>`)
                  .join("")}
              </select>
            </div>
            ${cartSectionHtml}
          </div>
        `;
        })()
      : "";

    const inspectorHtml =
      !selSurface && zep
        ? `
      <div class="panel-sub p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <div class="font-bold text-sm">${escapeHtml(zep.name)}</div>
          <span class="text-[11px] font-mono">Trips: ${zep.tripsCompleted} • Last: +$${zep.lastIncome.toLocaleString()}</span>
        </div>

        <div class="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
          <div class="panel-card p-1.5">Fuel: <b>${Math.round(zep.fuel)}/${zep.fuelCap}</b></div>
          <div class="panel-card p-1.5">Gas: <b>${Math.round(zep.gas)}/${zep.gasCap}</b></div>
          <div class="panel-card p-1.5">Hull: <b>${Math.round(zep.hull)}%</b></div>
        </div>

        <div class="panel-card px-2 py-1 text-[11px] flex items-center justify-between">
          <span>Wx: <b>${escapeHtml(zep.activeWeatherLabel || "Clear")}</b></span>
          <span class="font-mono">${escapeHtml(zep.activeWindEffect || "Calm")}</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] text-muted-theme mb-0.5">Intermediate Stopover (Optional)</label>
            <select id="zep-waypoint-select" class="themed-input w-full px-2 py-1 text-xs">
              <option value="">Direct Non-Stop Flight</option>
              ${state.hubs
                .filter((h) => h.id !== zep.originHubId && h.id !== zep.destHubId)
                .map((h) => `<option value="${h.id}" ${h.id === zep.waypointHubId ? "selected" : ""}>Via ${h.name} (${h.region})</option>`)
                .join("")}
            </select>
          </div>

          <div>
            <label class="block text-[11px] text-muted-theme mb-0.5">Final Destination Hub</label>
            <select id="zep-dest-select" class="themed-input w-full px-2 py-1 text-xs">
              ${state.hubs
                .filter((h) => h.id !== zep.originHubId)
                .map((h) => `<option value="${h.id}" ${h.id === zep.destHubId ? "selected" : ""}>${h.name} (${h.region})</option>`)
                .join("")}
            </select>
          </div>

          <div>
            <label class="block text-[11px] text-muted-theme mb-0.5">Altitude / Trim</label>
            <select id="zep-alt-select" class="themed-input w-full px-2 py-1 text-xs">
              <option value="Low (600m)" ${zep.altitudeBand.startsWith("Low") ? "selected" : ""}>Low (600m) — Economy</option>
              <option value="Medium (1,500m)" ${zep.altitudeBand.startsWith("Medium") ? "selected" : ""}>Medium (1,500m) — Balanced</option>
              <option value="High (2,800m)" ${zep.altitudeBand.startsWith("High") ? "selected" : ""}>High (2,800m) — Fast / Storm-Safe</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] text-muted-theme mb-0.5">Lifting Gas</label>
            <select id="zep-gas-select" class="themed-input w-full px-2 py-1 text-xs">
              <option value="hydrogen" ${zep.gasType === "hydrogen" ? "selected" : ""}>Hydrogen (Cheap, Higher Risk)</option>
              <option value="helium" ${zep.gasType === "helium" ? "selected" : ""}>Helium (Safe, Lower Lift)</option>
              ${state.sandboxUnlocked ? `<option value="hybrid" ${zep.gasType === "hybrid" ? "selected" : ""}>Sandbox Hybrid Lift</option>` : ""}
            </select>
          </div>

          <div class="sm:col-span-2">
            <button id="btn-repair-zep" class="btn-secondary w-full py-1 px-2 text-xs font-semibold">
              Refuel & Repair ($${Math.max(500, Math.round((100 - zep.hull) * 350 + (zep.fuelCap - zep.fuel) * 18 + (zep.gasCap - zep.gas) * 22)).toLocaleString()})
            </button>
          </div>
        </div>
      </div>
    `
        : "";

    const shipyardHtml =
      sub === "all" || sub === "airship"
        ? AIRSHIP_BLUEPRINTS.map((bp) => {
            const lockedYear = year < bp.unlockYear;
            const lockedSandbox = bp.sandboxOnly && !state.sandboxUnlocked;
            const disabled = lockedYear || lockedSandbox || state.cash < bp.cost;
            const statusNote = lockedSandbox
              ? "Requires Sandbox"
              : lockedYear
              ? `Unlocks ${bp.unlockYear}`
              : `Pax ${bp.paxCap} • Cargo ${bp.cargoCapKg}kg`;

            return `
        <div class="panel-card p-2 flex items-center justify-between gap-2">
          <div>
            <div class="font-semibold text-xs sm:text-sm">[Airship] ${escapeHtml(bp.name)}</div>
            <div class="text-[11px] text-muted-theme">${statusNote} • ${bp.speedKnots} kt</div>
          </div>
          <button data-buy-bp="${bp.id}" class="btn-primary px-2.5 py-1.5 text-xs font-semibold shrink-0" ${disabled ? "disabled" : ""}>
            $${(bp.cost / 1000).toFixed(0)}k Build
          </button>
        </div>
      `;
          }).join("")
        : "";

    const multimodalMarketList = [
      ...(sub === "all" || sub === "train" ? TRAIN_BLUEPRINTS.map((b) => Object.assign({}, b, { mode: "train", badge: "Train" })) : []),
      ...(sub === "all" || sub === "ship" ? SHIP_BLUEPRINTS.map((b) => Object.assign({}, b, { mode: "ship", badge: "Ship" })) : []),
      ...(sub === "all" || sub === "aircraft" ? AIRCRAFT_BLUEPRINTS.map((b) => Object.assign({}, b, { mode: "aircraft", badge: "Aircraft" })) : [])
    ];

    const multimodalShopHtml = multimodalMarketList
      .map((bp) => {
        const lockedYear = year < bp.unlockYear;
        const disabled = lockedYear || state.cash < bp.cost;
        const pax = bp.basePaxCap || bp.paxCap;
        const cargo = bp.baseCargoCapKg || bp.cargoCapKg;
        const note = lockedYear ? `Unlocks ${bp.unlockYear}` : `Pax ${pax} • Cargo ${cargo}kg • ${bp.fuelType}`;
        return `
        <div class="panel-card p-2 flex items-center justify-between gap-2">
          <div>
            <div class="font-semibold text-xs sm:text-sm">[${bp.badge}] ${escapeHtml(bp.name)}</div>
            <div class="text-[11px] text-muted-theme">${note} • ${bp.speedKnots} kt</div>
          </div>
          <button data-buy-surface="${bp.id}" data-mode="${bp.mode}" class="btn-primary px-2.5 py-1.5 text-xs font-semibold shrink-0" ${disabled ? "disabled" : ""}>
            $${(bp.cost / 1000).toFixed(0)}k Buy
          </button>
        </div>
      `;
      })
      .join("");

    return `
      ${filterBarHtml}
      <div class="space-y-1.5">
        ${zepListHtml}
        ${surfaceListHtml}
      </div>
      ${inspectorHtml}
      ${surfaceInspectorHtml}
      <div class="space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-muted-theme">Shipyard, Rail Works, Drydock & Hangar</div>
        ${shipyardHtml}
        ${multimodalShopHtml}
      </div>
    `;
  }

  function buildHubsTab() {
    const hubsHtml = state.hubs
      .map((h) => {
        const isSel = h.id === state.selectedHubId;
        const actionCost = h.owned ? h.mastLevel * 35000 : 55000;
        const comm = REGION_COMMODITIES[h.region] || { exportName: "General Freight" };
        return `
          <div data-select-hub="${h.id}" class="p-2.5 rounded-lg border space-y-1.5 cursor-pointer ${
            isSel ? "panel-sub border-amber-700" : "panel-card"
          }">
            <div class="flex items-center justify-between">
              <div>
                <span class="font-bold text-sm">${escapeHtml(h.name)}</span>
                <span class="text-[11px] text-muted-theme ml-1">(${escapeHtml(h.region)})</span>
              </div>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded ${
                h.owned ? "bg-emerald-700/15 text-emerald-700 dark:text-emerald-400" : "bg-slate-500/15"
              }">
                ${h.owned ? `Owned • Infra Lv.${h.mastLevel}` : "Available Hub"}
              </span>
            </div>

            <div class="text-[11px] font-medium text-amber-800 dark:text-amber-300">
              Regional Commodity Export: ${escapeHtml(comm.exportName)}
            </div>

            <div class="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
              <div>Gas: ${Math.round(h.gasStorage)}/${h.gasMax}</div>
              <div>Fuel: ${Math.round(h.fuelStorage)}/${h.fuelMax}</div>
            </div>

            <div class="text-[11px] text-muted-theme">
              Infrastructure: ${[
                `Mast Lv.${h.mastLevel}`,
                h.railSpur ? `Rail Station Lv.${h.mastLevel}` : null,
                h.seaLink ? `Sea Port Lv.${h.mastLevel}` : null,
                h.feederPlane ? `Airport Lv.${h.mastLevel}` : null
              ]
                .filter(Boolean)
                .join(" • ")}
            </div>

            <div class="flex flex-wrap gap-1.5 pt-1">
              <button data-upgrade-hub="${h.id}" class="btn-primary px-2.5 py-1 text-xs font-semibold" ${state.cash < actionCost ? "disabled" : ""}>
                ${h.owned ? `Upgrade Infra ($${(actionCost / 1000).toFixed(0)}k)` : `Open Hub ($${(actionCost / 1000).toFixed(0)}k)`}
              </button>
              <button data-resupply-hub="${h.id}" class="btn-secondary px-2.5 py-1 text-xs font-semibold">
                Top Up Gas & Fuel
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    const feedersHtml = FEEDER_LINKS.map(
      (fl) => `
      <div class="panel-card p-2 text-xs flex items-center justify-between">
        <div>
          <div class="font-semibold">${getHubById(fl.from).name} ↔ ${getHubById(fl.to).name}</div>
          <div class="text-[11px] text-muted-theme">${escapeHtml(fl.mode)}</div>
        </div>
        <div class="text-[11px] font-mono text-right">+${fl.bonusPax} pax<br/>+${fl.bonusCargo} kg</div>
      </div>
    `
    ).join("");

    return `
      <div class="space-y-2">
        <div class="text-xs font-bold uppercase tracking-wider text-muted-theme">Mooring Hubs & Gas Depots</div>
        ${hubsHtml}
      </div>
      <div class="space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-muted-theme">Multimodal Rail, Sea & Plane Feeders</div>
        ${feedersHtml}
      </div>
    `;
  }

  function buildMarketTab() {
    return state.companies
      .map((c) => {
        const tier = getStakeTier(c);
        const diff = c.price - c.prevPrice;
        const diffStr = `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}`;
        const svgSpark = buildSparklineSvg(c.history, diff >= 0);

        return `
          <div class="panel-card p-2.5 space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="font-bold text-sm">${escapeHtml(c.name)}</div>
                <div class="text-[11px] text-muted-theme">${escapeHtml(c.sector)} • Owned: <b>${c.playerShares.toLocaleString()}</b> (${tier.pct.toFixed(1)}%)</div>
                <div class="text-[11px] font-medium text-amber-700 dark:text-amber-400">${escapeHtml(tier.label)} — ${escapeHtml(tier.perk)}</div>
              </div>
              <div class="text-right shrink-0">
                <div class="font-mono font-bold text-sm">$${c.price.toFixed(2)}</div>
                <div class="font-mono text-[11px] ${diff >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-600"}">${diffStr}</div>
                ${svgSpark}
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button data-trade-comp="${c.id}" data-qty="500" class="btn-primary px-2 py-1 text-xs font-semibold">Buy 500</button>
              <button data-trade-comp="${c.id}" data-qty="2500" class="btn-secondary px-2 py-1 text-xs font-semibold">Buy 2,500</button>
              <button data-trade-comp="${c.id}" data-qty="-500" class="btn-secondary px-2 py-1 text-xs font-semibold" ${c.playerShares <= 0 ? "disabled" : ""}>Sell 500</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function buildSparklineSvg(history, positive) {
    if (!history || history.length < 2) return "";
    const w = 84;
    const h = 24;
    const min = Math.min(...history);
    const max = Math.max(...history);
    const span = Math.max(0.01, max - min);
    const pts = history
      .map((v, i) => {
        const x = (i / (history.length - 1)) * w;
        const y = h - ((v - min) / span) * (h - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    const stroke = positive ? "#16a34a" : "#dc2626";
    return `<svg width="${w}" height="${h}" class="mt-1 inline-block"><polyline fill="none" stroke="${stroke}" stroke-width="1.8" points="${pts}" /></svg>`;
  }

  function buildContractsTab() {
    const activeHtml =
      state.activeContracts.length > 0
        ? state.activeContracts
            .map(
              (c) => `
          <div class="panel-sub p-2 flex items-center justify-between text-xs">
            <div>
              <div class="font-bold">${escapeHtml(c.title)}</div>
              <div class="text-[11px] text-muted-theme">${escapeHtml(c.type)} ${c.payoutPerWeek ? `• +$${c.payoutPerWeek.toLocaleString()}/wk` : "• Depot Supply"}</div>
            </div>
            <span class="font-mono font-semibold">${c.daysLeft}d left</span>
          </div>
        `
            )
            .join("")
        : `<div class="text-xs text-muted-theme">No active contracts. Sign a supply pact or charter below.</div>`;

    const availHtml = CONTRACT_TEMPLATES.map((tpl) => {
      const already = state.activeContracts.some((c) => c.templateId === tpl.id);
      return `
        <div class="panel-card p-2.5 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="font-bold text-sm">${escapeHtml(tpl.title)}</span>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-900/10">${escapeHtml(tpl.type)}</span>
          </div>
          <p class="text-xs text-muted-theme">${escapeHtml(tpl.desc)}</p>
          <div class="flex items-center justify-between pt-1">
            <span class="text-[11px] font-mono">Duration: ${tpl.durationDays}d • Upfront: $${tpl.upfrontCost.toLocaleString()}</span>
            <button data-sign-contract="${tpl.id}" class="btn-primary px-2.5 py-1 text-xs font-semibold" ${already || state.cash < tpl.upfrontCost ? "disabled" : ""}>
              ${already ? "Active" : "Sign Contract"}
            </button>
          </div>
        </div>
      `;
    }).join("");

    return `
      <div class="space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-muted-theme">Active Contracts (${state.activeContracts.length})</div>
        ${activeHtml}
      </div>
      <div class="space-y-2">
        <div class="text-xs font-bold uppercase tracking-wider text-muted-theme">Available Contracts & Charters</div>
        ${availHtml}
      </div>
    `;
  }

  function buildHistoryTab() {
    const era = getCurrentEra(state);
    const eraTimelineHtml = ERAS.map((e) => {
      const isCur = e.id === era.id;
      return `
        <div class="p-2 rounded-lg border ${isCur ? "panel-sub border-amber-700" : "panel-card opacity-85"}">
          <div class="flex items-center justify-between text-xs font-bold">
            <span>${escapeHtml(e.name)}</span>
            <span class="font-mono">${e.startYear}${e.endYear < 9000 ? `–${e.endYear}` : "+"}</span>
          </div>
          <div class="text-[11px] text-muted-theme mt-0.5">${escapeHtml(e.perkText)}</div>
        </div>
      `;
    }).join("");

    return `
      <div class="panel-sub p-2.5 space-y-2">
        <div class="font-bold text-sm">Extended Golden-Age Sandbox</div>
        <p class="text-xs text-muted-theme">
          Overcome early hydrogen & wartime turbulence to transition into a continuous Golden Age of giant diesel-electric & hybrid airships.
        </p>
        ${
          state.sandboxUnlocked
            ? `<div class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Sandbox Mode Active — Hybrid giants unlocked & continuous global cycles enabled!</div>`
            : `<button id="btn-unlock-sandbox" class="btn-primary px-3 py-1.5 text-xs font-semibold" ${state.cash < 120000 ? "disabled" : ""}>
                Fund Sandbox Transition ($120,000)
              </button>`
        }
      </div>

      <div class="space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wider text-muted-theme">Historical Timeline & Modifiers</div>
        ${eraTimelineHtml}
      </div>
    `;
  }

  function bindTabEvents(container) {
    container.querySelectorAll("[data-vsub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.vehicleSubTab = btn.getAttribute("data-vsub");
        SoundFX.click();
        renderTabs();
      });
    });

    container.querySelectorAll("[data-select-zep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedZeppelinId = btn.getAttribute("data-select-zep");
        state.selectedVehicleId = state.selectedZeppelinId;
        SoundFX.click();
        renderAll();
      });
    });

    container.querySelectorAll("[data-select-surface]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedVehicleId = btn.getAttribute("data-select-surface");
        state.selectedZeppelinId = "";
        SoundFX.click();
        renderAll();
      });
    });

    const surfDestSel = container.querySelector("#surface-dest-select");
    if (surfDestSel) {
      surfDestSel.addEventListener("change", (e) => {
        const vid = surfDestSel.getAttribute("data-veh-id");
        const veh = (state.surfaceVehicles || []).find((v) => v.id === vid);
        if (veh) {
          veh.destHubId = e.target.value;
          veh.progress = 0;
          SoundFX.click();
          pushLog("ROUTE", `${veh.name} assigned new destination: ${getHubById(veh.destHubId).name}.`);
          renderAll();
        }
      });
    }

    container.querySelectorAll("[data-buy-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        buyRailCart(btn.getAttribute("data-veh-id"), btn.getAttribute("data-buy-cart"));
      });
    });

    container.querySelectorAll("[data-buy-surface]").forEach((btn) => {
      btn.addEventListener("click", () => {
        buySurfaceVehicle(btn.getAttribute("data-mode"), btn.getAttribute("data-buy-surface"));
      });
    });

    const wpSel = container.querySelector("#zep-waypoint-select");
    if (wpSel) {
      wpSel.addEventListener("change", (e) => {
        const zep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId);
        if (zep) {
          zep.waypointHubId = e.target.value;
          zep.legStage = 0;
          zep.progress = 0;
          SoundFX.click();
          pushLog(
            "FLIGHT",
            zep.waypointHubId
              ? `${zep.name} scheduled intermediate call at ${getHubById(zep.waypointHubId).name}.`
              : `${zep.name} switched to direct non-stop flight.`
          );
          renderAll();
        }
      });
    }

    const destSel = container.querySelector("#zep-dest-select");
    if (destSel) {
      destSel.addEventListener("change", (e) => {
        const zep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId);
        if (zep) {
          zep.destHubId = e.target.value;
          if (zep.waypointHubId === zep.destHubId) zep.waypointHubId = "";
          zep.legStage = 0;
          zep.progress = 0;
          SoundFX.click();
          pushLog("FLIGHT", `${zep.name} rerouted to ${getHubById(zep.destHubId).name}.`);
          renderAll();
        }
      });
    }

    const altSel = container.querySelector("#zep-alt-select");
    if (altSel) {
      altSel.addEventListener("change", (e) => {
        const zep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId);
        if (zep) {
          zep.altitudeBand = e.target.value;
          SoundFX.click();
          pushLog("FLIGHT", `${zep.name} trimmed to ${zep.altitudeBand}.`);
          renderAll();
        }
      });
    }

    const gasSel = container.querySelector("#zep-gas-select");
    if (gasSel) {
      gasSel.addEventListener("change", (e) => {
        const zep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId);
        if (zep) {
          zep.gasType = e.target.value;
          SoundFX.click();
          pushLog("FLIGHT", `${zep.name} switched lifting gas configuration to ${zep.gasType.toUpperCase()}.`);
          renderAll();
        }
      });
    }

    const repairBtn = container.querySelector("#btn-repair-zep");
    if (repairBtn) {
      repairBtn.addEventListener("click", () => {
        const zep = state.zeppelins.find((z) => z.id === state.selectedZeppelinId);
        if (!zep) return;
        const cost = Math.max(500, Math.round((100 - zep.hull) * 350 + (zep.fuelCap - zep.fuel) * 18 + (zep.gasCap - zep.gas) * 22));
        if (state.cash < cost) {
          showToast(`Need $${cost.toLocaleString()} for overhaul & resupply.`);
          return;
        }
        state.cash -= cost;
        zep.hull = 100;
        zep.fuel = zep.fuelCap;
        zep.gas = zep.gasCap;
        SoundFX.cash();
        pushLog("FLEET", `Overhauled & topped up ${zep.name} ($${cost.toLocaleString()}).`);
        renderAll();
      });
    }

    container.querySelectorAll("[data-buy-bp]").forEach((btn) => {
      btn.addEventListener("click", () => buyAirship(btn.getAttribute("data-buy-bp")));
    });

    container.querySelectorAll("[data-select-hub]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        state.selectedHubId = el.getAttribute("data-select-hub");
        SoundFX.click();
        renderAll();
      });
    });

    container.querySelectorAll("[data-upgrade-hub]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        upgradeHub(btn.getAttribute("data-upgrade-hub"));
      });
    });

    container.querySelectorAll("[data-resupply-hub]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        resupplyHub(btn.getAttribute("data-resupply-hub"));
      });
    });

    container.querySelectorAll("[data-trade-comp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tradeShares(btn.getAttribute("data-trade-comp"), Number(btn.getAttribute("data-qty")));
      });
    });

    container.querySelectorAll("[data-sign-contract]").forEach((btn) => {
      btn.addEventListener("click", () => signContract(btn.getAttribute("data-sign-contract")));
    });

    const sandboxBtn = container.querySelector("#btn-unlock-sandbox");
    if (sandboxBtn) {
      sandboxBtn.addEventListener("click", unlockSandbox);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAll() {
    renderHud();
    renderLog();
    renderTabs();
    drawMap();
  }

  /* =====================================================================
     6. GLOBAL CONTROLS & REAL-TIME FRAME LOOP
     ===================================================================== */
  function bindGlobalControls() {
    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.speed = Number(btn.getAttribute("data-speed"));
        SoundFX.click();
        renderHud();
      });
    });

    const speedSlider = document.getElementById("speed-slider");
    if (speedSlider) {
      speedSlider.addEventListener("input", (e) => {
        state.speed = Number(e.target.value);
        renderHud();
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && document.activeElement.tagName !== "SELECT") {
        e.preventDefault();
        state.speed = state.speed === 0 ? 1 : 0;
        SoundFX.click();
        renderHud();
      }
    });

    document.getElementById("btn-theme").addEventListener("click", () => {
      applyTheme(state.theme === "sepia" ? "modern" : "sepia");
      SoundFX.click();
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      const next = !SoundFX.isEnabled();
      SoundFX.setEnabled(next);
      e.currentTarget.textContent = next ? "SFX: On" : "SFX: Off";
      if (next) SoundFX.click();
    });

    document.getElementById("btn-save").addEventListener("click", saveGame);
    document.getElementById("btn-load").addEventListener("click", loadGame);

    document.getElementById("toast-close").addEventListener("click", () => {
      document.getElementById("toast-banner").classList.add("hidden");
    });

    document.getElementById("btn-clear-log").addEventListener("click", () => {
      state.logs = [];
      renderLog();
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.getAttribute("data-tab");
        SoundFX.click();
        renderTabs();
      });
    });

    document.getElementById("toggle-weather-layer").addEventListener("change", (e) => {
      state.showWeather = e.target.checked;
      drawMap();
    });

    document.getElementById("toggle-feeders-layer").addEventListener("change", (e) => {
      state.showFeeders = e.target.checked;
      drawMap();
    });

    document.getElementById("btn-zoom-in").addEventListener("click", () => {
      if (window.MapRenderer) window.MapRenderer.zoomBy(1.2);
      drawMap();
    });

    document.getElementById("btn-zoom-out").addEventListener("click", () => {
      if (window.MapRenderer) window.MapRenderer.zoomBy(1 / 1.2);
      drawMap();
    });

    document.getElementById("btn-zoom-reset").addEventListener("click", () => {
      if (window.MapRenderer) window.MapRenderer.resetView();
      drawMap();
    });
  }

  let lastFrameTime = performance.now();
  let uiRefreshAccum = 0;

  function frameLoop(now) {
    const realDtSec = Math.min(0.1, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (state.speed > 0) {
      state.visualTime += realDtSec * Math.max(0.25, state.speed);
      const simDaysDelta = realDtSec * 1.8 * state.speed;
      stepSimulation(simDaysDelta);
    }

    drawMap();

    uiRefreshAccum += realDtSec;
    if (uiRefreshAccum >= 0.25) {
      uiRefreshAccum = 0;
      renderHud();
      renderLog();
    }

    requestAnimationFrame(frameLoop);
  }

  window.addEventListener("DOMContentLoaded", () => {
    if (window.MapRenderer) {
      window.MapRenderer.init(() => state, {
        onRedraw: drawMap,
        onHoverNorm(nx, ny) {
          const wx = sampleWeatherAt(nx, ny);
          const probeEl = document.getElementById("weather-probe-text");
          if (probeEl) {
            probeEl.textContent = `${wx.name} • ${wx.pressureHpa} hPa • Wind ${wx.speedKt} kt ${wx.compass}`;
          }
        },
        onSelectZeppelin(id) {
          state.selectedZeppelinId = id;
          state.selectedVehicleId = id;
          state.activeTab = "fleet";
          SoundFX.click();
          renderAll();
        },
        onSelectSurfaceVehicle(id, mode) {
          state.selectedVehicleId = id;
          state.selectedZeppelinId = "";
          state.vehicleSubTab = mode;
          state.activeTab = "fleet";
          SoundFX.click();
          renderAll();
        },
        onSelectHub(id) {
          state.selectedHubId = id;
          state.activeTab = "hubs";
          SoundFX.click();
          renderAll();
        }
      });
    }

    applyTheme(state.theme);
    bindGlobalControls();
    renderAll();
    requestAnimationFrame(frameLoop);
  });
})();
