/* =========================================================================
   SINGLE-FILE 2D WORLD MAP RENDERER & INTERACTION MODULE
   ========================================================================= */
(function () {
  "use strict";

  const mapView = {
    zoom: 1,
    panX: 0,
    panY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    movedDuringDrag: false
  };

  let canvas = null;
  let ctx = null;
  let mapContainer = null;

  /* High-resolution offscreen aged sepia cartography canvas generated once */
  const agedMapBuffer = document.createElement("canvas");
  agedMapBuffer.width = 1600;
  agedMapBuffer.height = 900;
  let agedMapReady = false;

  /* Geographic polygons in [lon, lat] degrees so continents and hubs share exact coordinates */
  const GEO_CONTINENTS = [
    // North America + Central America Isthmus (Alaska, Canada, USA, Mexico, Guatemala, Honduras, Nicaragua, Costa Rica, Panama)
    [
      [-168, 66], [-156.5, 71.0], [-141.0, 70.2], [-125, 71], [-95, 70], [-82, 66], [-78, 54], [-64, 59], [-55, 51],
      [-66, 44], [-74, 40], [-81, 25], [-97, 26], [-97, 19], [-93.5, 18.2], [-90.5, 21.3],
      [-87.2, 21.1], [-88.3, 18.4], [-88.8, 15.9], [-86.5, 15.8], [-83.2, 14.9], [-83.8, 11.3],
      [-82.7, 9.6], [-79.6, 9.4], [-77.4, 8.2], [-78.2, 7.3], [-80.4, 7.6], [-82.9, 8.3],
      [-85.7, 10.6], [-87.8, 13.1], [-91.6, 13.9], [-94.4, 16.0], [-99.9, 16.8], [-104.3, 19.0],
      [-105.4, 21.5], [-106.4, 23.2], [-110.9, 27.9], [-114.6, 31.5], [-112.8, 28.0], [-109.9, 23.0],
      [-112.2, 24.8], [-114.2, 28.2], [-117.1, 32.6], [-120.5, 34.4], [-122.5, 37.8], [-124.4, 40.5],
      [-124.0, 46.2], [-124.7, 48.4], [-127.8, 50.5], [-134.5, 58.3], [-151.5, 59.5], [-162, 55]
    ],
    // Greenland
    [[-54, 60], [-44, 60], [-20, 71], [-22, 82], [-50, 82], [-68, 76]],
    // South America (connected to Panama at [-77.4, 8.2], including Horn/Patagonia & Brazil bulge)
    [
      [-77.4, 8.2], [-75.5, 10.4], [-71.6, 12.2], [-66.9, 10.6], [-62, 10], [-50, 1.8], [-35.2, -5.5],
      [-39, -15], [-43.2, -22.9], [-48.6, -26.5], [-53.4, -33.7], [-58.4, -34.6], [-65, -43],
      [-68, -55.4], [-74.8, -51.5], [-75, -41], [-71.6, -33.0], [-70.3, -18.5], [-77.1, -12.0], [-81.1, -5.0], [-78.2, 7.2]
    ],
    // British Isles
    [[-10, 52], [-6, 58], [-2, 58], [1.7, 51.5], [-4.5, 50]],
    // Scandinavia
    [[5, 59], [11, 63], [18, 69], [28, 71], [30, 65], [22, 60], [13, 55.5]],
    // Continental Europe + Western Asia + Eastern Asia (Eurasia, including Iberia, Italy, Anatolia, India, Indochina & Malay Peninsula)
    [
      [-9.5, 37.0], [-9.3, 42.9], [-2.0, 47.0], [2.0, 51.0], [8.5, 54.5], [14.3, 54.1], [24.0, 55.0], [29.0, 60.0],
      [40, 67], [60, 70], [85, 73], [115, 73], [145, 70], [170, 66], [162, 59], [141, 54],
      [135, 43], [128, 35], [122, 40], [122, 31], [114.2, 22.3], [108, 16], [103.8, 1.3], [98.4, 7.8],
      [96.2, 16.8], [88.5, 22.0], [80.3, 13.1], [77.5, 8.1], [72.8, 19.0], [67, 25], [56, 26],
      [51, 30], [48, 38], [39, 42], [35.8, 35.8], [32.3, 31.3], [29.0, 41.0], [24, 38], [16.9, 41.1],
      [18.4, 40.2], [15.7, 37.9], [12.2, 41.8], [8.9, 44.4], [3.2, 42.4], [-5.6, 36.0]
    ],
    // Higher-accuracy Africa polygon (Mediterranean, Red Sea, Horn of Africa, Mozambique Channel, Cape & Gulf of Guinea)
    [
      [-17.2, 14.7], [-16.5, 28.0], [-5.6, 35.9], [10.2, 37.1], [16.6, 31.2], [25.2, 31.6],
      [31.3, 31.3], [32.3, 31.3], [29.9, 29.9], [33.8, 27.2], [39.5, 15.6], [43.3, 12.5],
      [51.3, 11.8], [49.0, 6.0], [41.8, -1.3], [39.3, -6.8], [40.7, -15.0], [34.9, -19.8],
      [32.6, -26.0], [27.9, -33.0], [20.0, -34.8], [18.4, -33.9], [16.5, -28.6], [13.2, -8.8],
      [9.7, 3.9], [3.4, 6.4], [-4.0, 5.3], [-10.8, 6.3], [-15.6, 11.8]
    ],
    // Madagascar
    [[44.1, -25.0], [47.0, -25.2], [50.4, -15.5], [49.3, -12.0], [46.3, -15.7]],
    // Australia
    [
      [114, -22], [122, -17], [131, -12], [136, -14], [142, -11], [146, -19], [153, -28],
      [150, -37], [144, -38.5], [138, -35], [131, -32], [115, -34.5]
    ],
    // New Zealand (North & South Islands)
    [[173, -35], [178, -37.5], [174.5, -41.3], [167, -46], [172, -43.5]],
    // Japan & Philippines
    [[130, 31.5], [136, 34.5], [141, 38], [145, 43.5], [140, 42], [133, 35.5]],
    [[120, 18.5], [122.5, 14.5], [126, 7.5], [122, 10]]
  ];

  /* Extra hubs for Central America, 10 African Hubs & global Air, Rail, and Port hubs */
  const EXTRA_HUBS = [
    // Central America (Air + Rail + Port hubs)
    { id: "guatemala_city", name: "Guatemala City / Puerto Barrios", region: "Central America", lat: 14.63, lon: -90.51, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 460, gasMax: 820, fuelStorage: 500, fuelMax: 820, paxDemand: 28, cargoDemand: 4300 },
    { id: "tegucigalpa_puerto_cortes", name: "Tegucigalpa / Puerto Cortes", region: "Central America", lat: 14.07, lon: -87.19, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 440, gasMax: 800, fuelStorage: 480, fuelMax: 800, paxDemand: 24, cargoDemand: 3900 },
    { id: "managua_corinto", name: "Managua / Corinto", region: "Central America", lat: 12.14, lon: -86.27, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 440, gasMax: 800, fuelStorage: 470, fuelMax: 800, paxDemand: 25, cargoDemand: 4000 },
    { id: "san_jose_limon", name: "San Jose / Puerto Limon", region: "Central America", lat: 9.93, lon: -84.08, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 480, gasMax: 840, fuelStorage: 510, fuelMax: 840, paxDemand: 29, cargoDemand: 4400 },
    { id: "panama_colon", name: "Panama City / Colon Canal", region: "Central America", lat: 9.0, lon: -79.52, owned: false, mastLevel: 2, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 620, gasMax: 980, fuelStorage: 660, fuelMax: 980, paxDemand: 42, cargoDemand: 7200 },

    // Africa Hubs (10 hubs across North, West, Central, East & Southern Africa)
    { id: "casablanca_tangier", name: "Casablanca / Tangier Port", region: "Africa (North)", lat: 33.57, lon: -7.59, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 520, gasMax: 880, fuelStorage: 550, fuelMax: 880, paxDemand: 33, cargoDemand: 5100 },
    { id: "algiers_oran", name: "Algiers Rail & Med Port", region: "Africa (North)", lat: 36.75, lon: 3.04, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 490, gasMax: 850, fuelStorage: 530, fuelMax: 850, paxDemand: 30, cargoDemand: 4700 },
    { id: "cairo_alexandria", name: "Cairo / Alexandria Hub", region: "Africa (North)", lat: 30.04, lon: 31.24, owned: false, mastLevel: 2, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 600, gasMax: 960, fuelStorage: 640, fuelMax: 960, paxDemand: 41, cargoDemand: 6200 },
    { id: "dakar_port", name: "Dakar Atlantic Air & Port", region: "Africa (West)", lat: 14.72, lon: -17.47, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 510, gasMax: 860, fuelStorage: 540, fuelMax: 860, paxDemand: 31, cargoDemand: 4800 },
    { id: "lagos_apapa", name: "Lagos Air & Gulf Port", region: "Africa (West)", lat: 6.52, lon: 3.38, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 520, gasMax: 880, fuelStorage: 560, fuelMax: 880, paxDemand: 35, cargoDemand: 5400 },
    { id: "kinshasa_matadi", name: "Kinshasa / Matadi Congo Hub", region: "Africa (Central)", lat: -4.44, lon: 15.27, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 470, gasMax: 830, fuelStorage: 500, fuelMax: 830, paxDemand: 26, cargoDemand: 4500 },
    { id: "addis_ababa_djibouti", name: "Addis Ababa / Djibouti Corridor", region: "Africa (East)", lat: 9.03, lon: 38.74, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 480, gasMax: 840, fuelStorage: 510, fuelMax: 840, paxDemand: 29, cargoDemand: 4600 },
    { id: "nairobi_mombasa", name: "Nairobi / Mombasa Hub", region: "Africa (East)", lat: -1.29, lon: 36.82, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 510, gasMax: 870, fuelStorage: 540, fuelMax: 870, paxDemand: 34, cargoDemand: 5200 },
    { id: "johannesburg_rand", name: "Johannesburg / Rand Reef Hub", region: "Africa (South)", lat: -26.2, lon: 28.05, owned: false, mastLevel: 2, hasAir: true, hasRail: true, hasPort: false, railSpur: true, seaLink: false, feederPlane: true, gasStorage: 580, gasMax: 940, fuelStorage: 610, fuelMax: 940, paxDemand: 39, cargoDemand: 6100 },
    { id: "bulawayo_beira", name: "Bulawayo / Beira Rail & Port", region: "Africa (South)", lat: -20.15, lon: 28.58, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: false, gasStorage: 460, gasMax: 820, fuelStorage: 490, fuelMax: 820, paxDemand: 25, cargoDemand: 4300 },

    // Additional Global Air, Rail & Port Hubs
    { id: "hamburg_port", name: "Hamburg Elbe Port & Rail", region: "Europe", lat: 53.55, lon: 9.99, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 560, gasMax: 920, fuelStorage: 600, fuelMax: 920, paxDemand: 37, cargoDemand: 6100 },
    { id: "marseille_port", name: "Marseille Med Port & Rail", region: "Europe", lat: 43.3, lon: 5.37, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 520, gasMax: 880, fuelStorage: 550, fuelMax: 880, paxDemand: 34, cargoDemand: 5400 },
    { id: "houston_galveston", name: "Houston / Galveston Port", region: "North America (USA)", lat: 29.76, lon: -95.37, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 580, gasMax: 950, fuelStorage: 650, fuelMax: 950, paxDemand: 36, cargoDemand: 6300 },
    { id: "colombo_port", name: "Colombo Deepwater Port", region: "Western Asia", lat: 6.93, lon: 79.85, owned: false, mastLevel: 1, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 520, gasMax: 880, fuelStorage: 560, fuelMax: 880, paxDemand: 33, cargoDemand: 5500 },
    { id: "singapore_strait", name: "Singapore Strait Hub", region: "Eastern Asia", lat: 1.35, lon: 103.82, owned: false, mastLevel: 2, hasAir: true, hasRail: true, hasPort: true, railSpur: true, seaLink: true, feederPlane: true, gasStorage: 650, gasMax: 1000, fuelStorage: 680, fuelMax: 1000, paxDemand: 45, cargoDemand: 7400 }
  ];

  /* Land-only rail corridors (trains NEVER cross sea) + sea & air corridors including Central America & Africa */
  const EXTRA_FEEDER_LINKS = [
    // Central America overland rail & coastal sea/air links (strictly land-based rail)
    { id: "f_ca_mex_gua", from: "houston_galveston", to: "guatemala_city", kind: "rail", mode: "Inter-American Overland Rail", waypoints: [[25.5, -97.5], [19.5, -96.2], [16.5, -93.2]], bonusPax: 9, bonusCargo: 1650 },
    { id: "f_ca_gua_hon", from: "guatemala_city", to: "tegucigalpa_puerto_cortes", kind: "rail", mode: "Isthmus Highland Railway", waypoints: [[15.2, -88.8]], bonusPax: 7, bonusCargo: 1300 },
    { id: "f_ca_hon_nic", from: "tegucigalpa_puerto_cortes", to: "managua_corinto", kind: "rail", mode: "Central Pacific Rail Line", waypoints: [[13.2, -86.8]], bonusPax: 7, bonusCargo: 1350 },
    { id: "f_ca_nic_cr", from: "managua_corinto", to: "san_jose_limon", kind: "rail", mode: "Costa Rica Trunk Railway", waypoints: [[11.0, -85.1]], bonusPax: 8, bonusCargo: 1450 },
    { id: "f_ca_cr_pan", from: "san_jose_limon", to: "panama_colon", kind: "rail", mode: "Isthmian Rail & Canal Spur", waypoints: [[9.3, -81.8]], bonusPax: 10, bonusCargo: 1850 },

    // Africa overland rail corridors (strictly land-based, no sea crossings)
    { id: "f_af_rail_maghreb", from: "casablanca_tangier", to: "algiers_oran", kind: "rail", mode: "Atlas Maghreb Express Rail", waypoints: [[34.2, -4.5], [35.4, 0.2]], bonusPax: 8, bonusCargo: 1450 },
    { id: "f_af_rail_nile", from: "cairo_alexandria", to: "addis_ababa_djibouti", kind: "rail", mode: "Nile & Red Sea Highland Rail", waypoints: [[24.0, 32.8], [15.5, 36.2]], bonusPax: 8, bonusCargo: 1500 },
    { id: "f_af_rail_horn_east", from: "addis_ababa_djibouti", to: "nairobi_mombasa", kind: "rail", mode: "Rift Valley Trunk Railway", waypoints: [[4.5, 37.8]], bonusPax: 8, bonusCargo: 1400 },
    { id: "f_af_rail_east_zam", from: "nairobi_mombasa", to: "bulawayo_beira", kind: "rail", mode: "Great Lakes & Zambezi Rail", waypoints: [[-6.8, 35.5], [-14.2, 31.8]], bonusPax: 8, bonusCargo: 1550 },
    { id: "f_af_rail_congo_zam", from: "kinshasa_matadi", to: "bulawayo_beira", kind: "rail", mode: "Katanga-Zambezi Mineral Rail", waypoints: [[-8.5, 22.0], [-14.5, 27.5]], bonusPax: 7, bonusCargo: 1600 },
    { id: "f_af_rail_sa_cape", from: "bulawayo_beira", to: "johannesburg_rand", kind: "rail", mode: "Limpopo-Rand Trunk Rail", waypoints: [[-22.9, 29.8]], bonusPax: 9, bonusCargo: 1650 },
    { id: "f_af_rail_jhb_ct", from: "johannesburg_rand", to: "capetown", kind: "rail", mode: "Blue Train & Karoo Line", waypoints: [[-29.5, 25.2], [-32.3, 21.8]], bonusPax: 10, bonusCargo: 1700 },

    // Central America & Africa Sea / Air Feeders
    { id: "f_ca_sea_carib", from: "houston_galveston", to: "panama_colon", kind: "sea", mode: "Caribbean & Canal Steamship", bonusPax: 12, bonusCargo: 2400 },
    { id: "f_ca_sea_pac", from: "panama_colon", to: "lima", kind: "sea", mode: "South Pacific Coastal Liner", bonusPax: 11, bonusCargo: 2200 },
    { id: "f_ca_air_bridge", from: "guatemala_city", to: "panama_colon", kind: "plane", mode: "Isthmus Air Mail Express", bonusPax: 8, bonusCargo: 1400 },
    { id: "f_af_sea_dakar_lagos", from: "dakar_port", to: "lagos_apapa", kind: "sea", mode: "West African Mail Steamer", bonusPax: 10, bonusCargo: 1850 },
    { id: "f_af_sea_lagos_congo", from: "lagos_apapa", to: "kinshasa_matadi", kind: "sea", mode: "Gulf of Guinea Cargo Liner", bonusPax: 8, bonusCargo: 1750 },
    { id: "f_af_sea_nairobi_durban", from: "nairobi_mombasa", to: "durban", kind: "sea", mode: "Swahili Coast Monsoon Liner", bonusPax: 9, bonusCargo: 1700 },

    // Additional overland rail & maritime port corridors
    { id: "f_eu_hamburg_rail", from: "hamburg_port", to: "berlin", kind: "rail", mode: "Elbe-Spree Express Rail", waypoints: [[53.3, 11.6]], bonusPax: 9, bonusCargo: 1700 },
    { id: "f_eu_marseille_rail", from: "marseille_port", to: "paris", kind: "rail", mode: "Rhone-Seine Trunk Rail", waypoints: [[45.7, 4.8], [47.3, 3.6]], bonusPax: 9, bonusCargo: 1600 },
    { id: "f_sa_sea_colombo", from: "karachi", to: "colombo_port", kind: "sea", mode: "Bay of Bengal Mail Steamer", bonusPax: 10, bonusCargo: 1900 },
    { id: "f_ea_sea_singapore", from: "colombo_port", to: "singapore_strait", kind: "sea", mode: "Strait of Malacca Liner", bonusPax: 12, bonusCargo: 2500 }
  ];

  /* Smooth polyline points in screen space using Catmull-Rom / quadratic mid-point smoothing */
  function traceSmoothScreenPath(targetCtx, screenPts, closed) {
    if (!Array.isArray(screenPts) || screenPts.length === 0) return;
    if (screenPts.length === 1) {
      targetCtx.moveTo(screenPts[0].x, screenPts[0].y);
      return;
    }
    if (screenPts.length === 2 && !closed) {
      targetCtx.moveTo(screenPts[0].x, screenPts[0].y);
      targetCtx.lineTo(screenPts[1].x, screenPts[1].y);
      return;
    }

    if (!closed) {
      targetCtx.moveTo(screenPts[0].x, screenPts[0].y);
      for (let i = 1; i < screenPts.length - 1; i++) {
        const midX = (screenPts[i].x + screenPts[i + 1].x) * 0.5;
        const midY = (screenPts[i].y + screenPts[i + 1].y) * 0.5;
        targetCtx.quadraticCurveTo(screenPts[i].x, screenPts[i].y, midX, midY);
      }
      const last = screenPts[screenPts.length - 1];
      targetCtx.lineTo(last.x, last.y);
      return;
    }

    const n = screenPts.length;
    const firstMidX = (screenPts[n - 1].x + screenPts[0].x) * 0.5;
    const firstMidY = (screenPts[n - 1].y + screenPts[0].y) * 0.5;
    targetCtx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < n; i++) {
      const curr = screenPts[i];
      const next = screenPts[(i + 1) % n];
      const midX = (curr.x + next.x) * 0.5;
      const midY = (curr.y + next.y) * 0.5;
      targetCtx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    targetCtx.closePath();
  }

  /* Build land-only rail route geometry & mid-route waypoints so trains never cross sea */
  function getFeederPathPoints(fl, getHubById, geoToNorm) {
    const h1 = getHubById(fl.from);
    const h2 = getHubById(fl.to);
    if (!h1 || !h2) return [];

    const pts = [{ x: h1.x, y: h1.y }];
    if (Array.isArray(fl.waypoints)) {
      fl.waypoints.forEach(([lat, lon]) => {
        const n = geoToNorm(lat, lon);
        pts.push({ x: n.x, y: n.y });
      });
    } else if (fl.kind === "rail") {
      // Insert an interior land mid-route control point offset slightly toward the continental interior
      const midX = (h1.x + h2.x) * 0.5;
      const midY = (h1.y + h2.y) * 0.5;
      const dx = h2.x - h1.x;
      const dy = h2.y - h1.y;
      const len = Math.max(0.001, Math.hypot(dx, dy));
      const perpX = -dy / len;
      const perpY = dx / len;
      const interiorSign = midY < 0.5 ? 1 : -1;
      const bend = Math.min(0.025, len * 0.14) * (perpY * interiorSign >= 0 ? 1 : -1);
      pts.push({
        x: Math.max(0.02, Math.min(0.98, midX + perpX * bend)),
        y: Math.max(0.06, Math.min(0.92, midY + perpY * bend))
      });
    }
    pts.push({ x: h2.x, y: h2.y });
    return pts;
  }

  function ensureExtendedHubsAndFeeders(st, helpers) {
    if (!st || !Array.isArray(st.hubs) || !helpers || typeof helpers.geoToNorm !== "function") return;
    const existingIds = new Set(st.hubs.map((h) => h.id));
    EXTRA_HUBS.forEach((eh) => {
      if (!existingIds.has(eh.id)) {
        const pt = helpers.geoToNorm(eh.lat, eh.lon);
        st.hubs.push(Object.assign({}, eh, { x: pt.x, y: pt.y }));
        existingIds.add(eh.id);
      }
    });

    if (Array.isArray(helpers.feederLinks)) {
      const linkIds = new Set(helpers.feederLinks.map((fl) => fl.id));
      EXTRA_FEEDER_LINKS.forEach((efl) => {
        if (!linkIds.has(efl.id)) {
          helpers.feederLinks.push(efl);
          linkIds.add(efl.id);
        }
      });
    }
  }

  /* Enforce that trains never travel across a sea: only along land rail corridors or between land-connected rail hubs */
  function enforceLandOnlyTrains(st, feederLinks) {
    if (!st || !Array.isArray(st.surfaceVehicles)) return;
    const railPairs = new Set();
    const railAdjacency = new Map();

    (feederLinks || []).forEach((fl) => {
      if (fl.kind === "rail") {
        railPairs.add(`${fl.from}::${fl.to}`);
        railPairs.add(`${fl.to}::${fl.from}`);
        if (!railAdjacency.has(fl.from)) railAdjacency.set(fl.from, []);
        if (!railAdjacency.has(fl.to)) railAdjacency.set(fl.to, []);
        railAdjacency.get(fl.from).push(fl.to);
        railAdjacency.get(fl.to).push(fl.from);
      }
    });

    const railHubs = st.hubs.filter((h) => h.railSpur);
    st.surfaceVehicles.forEach((veh) => {
      if (veh.mode !== "train") return;
      const o = st.hubs.find((h) => h.id === veh.originHubId);
      const d = st.hubs.find((h) => h.id === veh.destHubId);
      const connectedByRail = o && d && o.railSpur && d.railSpur && railPairs.has(`${o.id}::${d.id}`);
      if (!connectedByRail && railHubs.length >= 2) {
        const startHub = o && o.railSpur ? o : railHubs[0];
        const neighbors = railAdjacency.get(startHub.id) || [];
        const targetId =
          neighbors.length > 0
            ? neighbors[0]
            : railHubs.find((h) => h.id !== startHub.id).id;
        veh.originHubId = startHub.id;
        veh.destHubId = targetId;
        veh.progress = Math.max(0, Math.min(0.99, veh.progress || 0));
      }
    });
  }

  /* Resize canvas to match container dimensions and devicePixelRatio */
  function resizeCanvas() {
    if (!mapContainer || !canvas || !ctx) return;
    const w = mapContainer.clientWidth;
    const h = mapContainer.clientHeight;
    if (w <= 0 || h <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* Convert normalized world coordinates [0..1] to screen pixels under zoom & pan */
  function worldToScreen(nx, ny) {
    const w = (mapContainer && mapContainer.clientWidth) || 800;
    const h = (mapContainer && mapContainer.clientHeight) || 450;
    const centerX = w * 0.5;
    const centerY = h * 0.5;
    const rawX = nx * w;
    const rawY = ny * h;
    return {
      x: (rawX - centerX) * mapView.zoom + centerX + mapView.panX,
      y: (rawY - centerY) * mapView.zoom + centerY + mapView.panY
    };
  }

  /* Inverse transform: convert screen pixels back to normalized world coordinates [0..1] */
  function screenToWorld(sx, sy) {
    const w = (mapContainer && mapContainer.clientWidth) || 800;
    const h = (mapContainer && mapContainer.clientHeight) || 450;
    const centerX = w * 0.5;
    const centerY = h * 0.5;
    const rawX = (sx - mapView.panX - centerX) / mapView.zoom + centerX;
    const rawY = (sy - mapView.panY - centerY) / mapView.zoom + centerY;
    return {
      nx: Math.max(0, Math.min(1, rawX / w)),
      ny: Math.max(0, Math.min(1, rawY / h))
    };
  }

  function buildAgedSepiaMapBuffer(geoToNorm) {
    const bCtx = agedMapBuffer.getContext("2d");
    const bw = agedMapBuffer.width;
    const bh = agedMapBuffer.height;

    // 1) Aged parchment / sepia ocean base with radial vignette
    const oceanGrad = bCtx.createRadialGradient(bw * 0.5, bh * 0.45, 120, bw * 0.5, bh * 0.5, bw * 0.65);
    oceanGrad.addColorStop(0, "#e5d4b3");
    oceanGrad.addColorStop(0.65, "#d6c19b");
    oceanGrad.addColorStop(1, "#b89e74");
    bCtx.fillStyle = oceanGrad;
    bCtx.fillRect(0, 0, bw, bh);

    // 2) Fine paper grain, subtle tea-stain blotches & smoothed latitude/longitude cartographic lines
    for (let i = 0; i < 2400; i++) {
      const gx = (i * 7919) % bw;
      const gy = (i * 6271) % bh;
      bCtx.fillStyle = i % 2 === 0 ? "rgba(115, 82, 44, 0.045)" : "rgba(255, 248, 231, 0.05)";
      bCtx.fillRect(gx, gy, 2, 2);
    }

    const stains = [
      { x: 0.22, y: 0.56, r: 170 },
      { x: 0.68, y: 0.34, r: 210 },
      { x: 0.82, y: 0.68, r: 165 }
    ];
    stains.forEach((st) => {
      const sg = bCtx.createRadialGradient(st.x * bw, st.y * bh, 10, st.x * bw, st.y * bh, st.r);
      sg.addColorStop(0, "rgba(138, 92, 42, 0.11)");
      sg.addColorStop(1, "rgba(138, 92, 42, 0)");
      bCtx.fillStyle = sg;
      bCtx.beginPath();
      bCtx.arc(st.x * bw, st.y * bh, st.r, 0, Math.PI * 2);
      bCtx.fill();
    });

    // Smoothed graticule lines & Equator
    bCtx.strokeStyle = "rgba(96, 68, 38, 0.18)";
    bCtx.lineWidth = 1;
    for (let lon = -150; lon <= 150; lon += 30) {
      const lonPts = [];
      for (let lat = -65; lat <= 80; lat += 15) {
        const p = geoToNorm(lat, lon);
        lonPts.push({ x: p.x * bw, y: p.y * bh });
      }
      bCtx.beginPath();
      traceSmoothScreenPath(bCtx, lonPts, false);
      bCtx.stroke();
    }
    for (let lat = -60; lat <= 75; lat += 15) {
      const latPts = [];
      for (let lon = -180; lon <= 180; lon += 30) {
        const p = geoToNorm(lat, lon);
        latPts.push({ x: p.x * bw, y: p.y * bh });
      }
      bCtx.beginPath();
      traceSmoothScreenPath(bCtx, latPts, false);
      bCtx.stroke();
    }

    const eqPts = [];
    for (let lon = -180; lon <= 180; lon += 30) {
      const p = geoToNorm(0, lon);
      eqPts.push({ x: p.x * bw, y: p.y * bh });
    }
    bCtx.save();
    bCtx.strokeStyle = "rgba(139, 58, 30, 0.35)";
    bCtx.setLineDash([8, 6]);
    bCtx.lineWidth = 1.4;
    bCtx.beginPath();
    traceSmoothScreenPath(bCtx, eqPts, false);
    bCtx.stroke();
    bCtx.restore();

    // 3) Smoothed aged sepia landmass fills, double-line coastal engraving & hachured mountain chains
    GEO_CONTINENTS.forEach((poly) => {
      const smoothPts = poly.map(([lon, lat]) => {
        const pt = geoToNorm(lat, lon);
        return { x: pt.x * bw, y: pt.y * bh };
      });

      bCtx.save();
      bCtx.shadowColor = "rgba(74, 48, 22, 0.28)";
      bCtx.shadowBlur = 10;
      bCtx.shadowOffsetX = 3;
      bCtx.shadowOffsetY = 4;

      bCtx.fillStyle = "#efe2c6";
      bCtx.strokeStyle = "#5c4024";
      bCtx.lineWidth = 2.2;
      bCtx.lineJoin = "round";
      bCtx.lineCap = "round";
      bCtx.beginPath();
      traceSmoothScreenPath(bCtx, smoothPts, true);
      bCtx.fill();
      bCtx.stroke();
      bCtx.restore();
    });

    // Smoothed engraved mountain ranges (including Central American cordillera & East African Rift/Drakensberg)
    const ridges = [
      [[-114, 52], [-110, 42], [-106, 33]],
      [[-92, 15], [-87, 13.5], [-84, 10.2], [-80, 9.1]],
      [[-70, -14], [-71, -26], [-71, -38]],
      [[6, 46], [11, 47], [15, 47]],
      [[37, 8], [36.5, -2], [33.5, -14], [28.5, -28.5]],
      [[74, 35], [84, 29], [95, 29]],
      [[148, -25], [149, -35]]
    ];
    bCtx.strokeStyle = "rgba(104, 70, 36, 0.42)";
    bCtx.lineWidth = 1.4;
    ridges.forEach((chain) => {
      const chainPts = chain.map(([lon, lat]) => {
        const pt = geoToNorm(lat, lon);
        return { x: pt.x * bw, y: pt.y * bh };
      });
      bCtx.beginPath();
      traceSmoothScreenPath(bCtx, chainPts, false);
      bCtx.stroke();
    });

    // Antique cartographic titles (including CENTRAL AMERICA)
    const labels = [
      { text: "NORTH AMERICA", lat: 54, lon: -104 },
      { text: "CENTRAL AMERICA", lat: 12.5, lon: -86.5 },
      { text: "SOUTH AMERICA", lat: -15, lon: -58 },
      { text: "EUROPE", lat: 50, lon: 15 },
      { text: "AFRICA", lat: 6, lon: 22 },
      { text: "WESTERN ASIA", lat: 34, lon: 46 },
      { text: "EASTERN ASIA", lat: 37, lon: 112 },
      { text: "AUSTRALIA", lat: -25, lon: 134 }
    ];
    bCtx.save();
    bCtx.textAlign = "center";
    bCtx.font = "bold 20px Georgia, serif";
    bCtx.fillStyle = "rgba(78, 52, 26, 0.56)";
    labels.forEach((lbl) => {
      const pt = geoToNorm(lbl.lat, lbl.lon);
      bCtx.fillText(lbl.text, pt.x * bw, pt.y * bh);
    });
    bCtx.restore();

    // Decorative antique compass rose in Southern Ocean
    const rosePt = geoToNorm(-52, 8);
    const rx = rosePt.x * bw;
    const ry = rosePt.y * bh;
    bCtx.save();
    bCtx.translate(rx, ry);
    bCtx.strokeStyle = "rgba(92, 64, 36, 0.55)";
    bCtx.lineWidth = 1.5;
    bCtx.beginPath();
    bCtx.arc(0, 0, 34, 0, Math.PI * 2);
    bCtx.stroke();
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      const len = a % 2 === 0 ? 44 : 26;
      bCtx.beginPath();
      bCtx.moveTo(0, 0);
      bCtx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      bCtx.stroke();
    }
    bCtx.font = "bold 14px Georgia, serif";
    bCtx.fillStyle = "rgba(92, 64, 36, 0.7)";
    bCtx.textAlign = "center";
    bCtx.fillText("N", 0, -48);
    bCtx.restore();

    // Subtle border frame like an archival chart sheet
    bCtx.strokeStyle = "rgba(92, 64, 36, 0.45)";
    bCtx.lineWidth = 6;
    bCtx.strokeRect(8, 8, bw - 16, bh - 16);

    agedMapReady = true;
  }

  function drawStylizedContinents(w, h, state, geoToNorm) {
    if (!agedMapReady) buildAgedSepiaMapBuffer(geoToNorm);

    const styles = getComputedStyle(document.documentElement);
    const grid = styles.getPropertyValue("--canvas-grid").trim();

    const topLeft = worldToScreen(0, 0);
    const botRight = worldToScreen(1, 1);
    const mapW = botRight.x - topLeft.x;
    const mapH = botRight.y - topLeft.y;

    ctx.fillStyle = state.theme === "modern" ? "#081224" : "#cbb48b";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    if (state.theme === "modern") {
      ctx.filter = "invert(0.88) hue-rotate(185deg) saturate(0.75) brightness(0.72)";
    }
    ctx.drawImage(agedMapBuffer, topLeft.x, topLeft.y, mapW, mapH);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    const waveShift = Math.sin(state.visualTime * 0.8) * 5;
    for (let wy = 0.2; wy <= 0.84; wy += 0.16) {
      const pLeft = worldToScreen(0.03, wy);
      const pMid = worldToScreen(0.5, wy + Math.sin(state.visualTime * 0.6 + wy * 10) * 0.004);
      const pRight = worldToScreen(0.97, wy);
      ctx.beginPath();
      traceSmoothScreenPath(
        ctx,
        [
          { x: pLeft.x + waveShift, y: pLeft.y },
          { x: pMid.x + waveShift, y: pMid.y },
          { x: pRight.x + waveShift, y: pRight.y }
        ],
        false
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderMap(state, helpers) {
    if (!mapContainer || !canvas || !ctx || !state || !helpers) return;
    const { getHubById, feederLinks, geoToNorm } = helpers;
    const w = mapContainer.clientWidth;
    const h = mapContainer.clientHeight;
    if (w <= 0 || h <= 0) return;

    ensureExtendedHubsAndFeeders(state, helpers);
    enforceLandOnlyTrains(state, feederLinks);

    drawStylizedContinents(w, h, state, geoToNorm);

    // Multimodal Feeder Lines (smoothed along land mid-routes for rail) + Animated Steam Trains & Ocean Liners
    if (state.showFeeders && Array.isArray(feederLinks)) {
      feederLinks.forEach((fl, idx) => {
        const pathPts = getFeederPathPoints(fl, getHubById, geoToNorm);
        if (pathPts.length < 2) return;
        const screenPts = pathPts.map((pt) => worldToScreen(pt.x, pt.y));

        ctx.save();
        if (fl.kind === "rail") {
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = state.theme === "sepia" ? "rgba(120, 66, 28, 0.55)" : "rgba(251, 191, 36, 0.45)";
          ctx.lineWidth = 1.6;
        } else if (fl.kind === "sea") {
          ctx.setLineDash([2, 5]);
          ctx.strokeStyle = state.theme === "sepia" ? "rgba(28, 82, 118, 0.55)" : "rgba(56, 189, 248, 0.48)";
          ctx.lineWidth = 1.5;
        } else {
          ctx.setLineDash([7, 4]);
          ctx.strokeStyle = state.theme === "sepia" ? "rgba(44, 94, 79, 0.5)" : "rgba(45, 212, 191, 0.45)";
          ctx.lineWidth = 1.3;
        }
        ctx.beginPath();
        traceSmoothScreenPath(ctx, screenPts, false);
        ctx.stroke();
        ctx.restore();

        const t = (Math.sin(state.visualTime * 0.45 + idx * 1.3) + 1) * 0.5;
        const segIdx = Math.min(screenPts.length - 2, Math.floor(t * (screenPts.length - 1)));
        const localT = t * (screenPts.length - 1) - segIdx;
        const vx = screenPts[segIdx].x + (screenPts[segIdx + 1].x - screenPts[segIdx].x) * localT;
        const vy = screenPts[segIdx].y + (screenPts[segIdx + 1].y - screenPts[segIdx].y) * localT;
        ctx.fillStyle = fl.kind === "rail" ? "#78350f" : fl.kind === "sea" ? "#0369a1" : "#0f766e";
        ctx.fillRect(vx - 2, vy - 2, 4, 4);
      });
    }

    // Airship Active Route Lines (smoothed including intermediate waypoint legs)
    state.zeppelins.forEach((zep) => {
      const o = getHubById(zep.originHubId);
      const d = getHubById(zep.destHubId);
      if (!o || !d) return;
      const hasWp = zep.waypointHubId && zep.waypointHubId !== zep.originHubId && zep.waypointHubId !== zep.destHubId;
      const isSelected = zep.id === state.selectedZeppelinId;

      const routeScreenPts = [worldToScreen(o.x, o.y)];
      if (hasWp) {
        const wp = getHubById(zep.waypointHubId);
        if (wp) routeScreenPts.push(worldToScreen(wp.x, wp.y));
      }
      routeScreenPts.push(worldToScreen(d.x, d.y));

      ctx.strokeStyle = isSelected ? "#d97706" : "rgba(139, 58, 30, 0.4)";
      ctx.lineWidth = isSelected ? 2.2 : 1.3;
      ctx.beginPath();
      traceSmoothScreenPath(ctx, routeScreenPts, false);
      ctx.stroke();

      if (zep.trail && zep.trail.length > 1) {
        const trailScreenPts = zep.trail.map((pt) => worldToScreen(pt.x, pt.y));
        ctx.strokeStyle = isSelected ? "rgba(217, 119, 6, 0.72)" : "rgba(139, 58, 30, 0.42)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        traceSmoothScreenPath(ctx, trailScreenPts, false);
        ctx.stroke();
      }
    });

    // Deep Weather Systems
    if (state.showWeather && Array.isArray(state.weatherCells)) {
      state.weatherCells.forEach((cell, idx) => {
        const p = worldToScreen(cell.x, cell.y);
        const r = cell.radius * Math.min(w, h) * mapView.zoom;

        ctx.save();
        if (cell.kind === "clear") {
          ctx.fillStyle = "rgba(217, 155, 38, 0.11)";
          ctx.strokeStyle = "rgba(217, 155, 38, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (cell.kind === "trade_wind") {
          ctx.fillStyle = "rgba(14, 116, 144, 0.1)";
          ctx.strokeStyle = "rgba(14, 116, 144, 0.4)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          const angle = Math.atan2(cell.windVy, cell.windVx);
          ctx.translate(p.x, p.y);
          ctx.rotate(angle);
          ctx.strokeStyle = "rgba(14, 116, 144, 0.75)";
          for (let row = -1; row <= 1; row++) {
            const offset = ((state.visualTime * 18 + row * 12) % (r * 1.1)) - r * 0.55;
            ctx.beginPath();
            ctx.moveTo(offset - 8, row * 8);
            ctx.lineTo(offset + 8, row * 8);
            ctx.lineTo(offset + 4, row * 8 - 3);
            ctx.stroke();
          }
        } else if (cell.kind === "fog") {
          ctx.fillStyle = "rgba(148, 163, 184, 0.24)";
          ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          const isSea = cell.kind === "sea_storm";
          ctx.fillStyle = isSea ? "rgba(153, 27, 27, 0.18)" : "rgba(120, 53, 15, 0.17)";
          ctx.strokeStyle = isSea ? "rgba(185, 28, 28, 0.6)" : "rgba(146, 64, 14, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.translate(p.x, p.y);
          ctx.rotate(state.visualTime * (isSea ? 0.9 : 0.6) + idx);
          ctx.beginPath();
          for (let arm = 0; arm < 2; arm++) {
            ctx.rotate(Math.PI);
            ctx.moveTo(4, 0);
            ctx.quadraticCurveTo(r * 0.45, r * 0.35, r * 0.72, 0);
          }
          ctx.stroke();

          if (Math.sin(state.visualTime * 5 + idx * 3) > 0.96) {
            ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      });
    }

    // Hubs with Mooring Mast Icons, Mode Badges (Air/Rail/Port) & Pulsing Selection Beacon
    state.hubs.forEach((hub) => {
      const p = worldToScreen(hub.x, hub.y);
      const isSel = hub.id === state.selectedHubId;

      if (isSel) {
        const pulseR = 10 + Math.sin(state.visualTime * 3.5) * 3.5;
        ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = hub.owned ? "#15803d" : "#64748b";
      ctx.strokeStyle = isSel ? "#f59e0b" : "#ffffff";
      ctx.lineWidth = isSel ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, hub.owned ? 6 : 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (hub.owned) {
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 6);
        ctx.lineTo(p.x, p.y - 12);
        ctx.stroke();
      }

      // Small multimodal indicators (Air / Rail / Port)
      const tags = [];
      if (hub.feederPlane || hub.hasAir) tags.push("A");
      if (hub.railSpur || hub.hasRail) tags.push("R");
      if (hub.seaLink || hub.hasPort) tags.push("P");

      ctx.font = "600 10.5px Inter, sans-serif";
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim();
      ctx.fillText(`${hub.name} [${tags.join("/")}]`, p.x + 8, p.y + 3.5);
    });

    // Zeppelins
    state.zeppelins.forEach((zep) => {
      const p = worldToScreen(zep.x, zep.y);
      const isSel = zep.id === state.selectedZeppelinId;
      const isHigh = zep.altitudeBand.startsWith("High");
      const isLow = zep.altitudeBand.startsWith("Low");
      const shadowOffset = isHigh ? 13 : isLow ? 5 : 9;

      ctx.save();
      ctx.translate(p.x + shadowOffset * 0.5, p.y + shadowOffset);
      ctx.rotate(zep.heading);
      ctx.fillStyle = "rgba(20, 15, 10, 0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(p.x, p.y);

      const ringR = isHigh ? 14 : isLow ? 8 : 11;
      ctx.strokeStyle = isSel ? "#f59e0b" : "rgba(180, 83, 9, 0.5)";
      ctx.lineWidth = isSel ? 2 : 1;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(zep.heading);

      const propFlicker = Math.sin(state.visualTime * 28) * 3.5;
      ctx.strokeStyle = "rgba(255, 251, 235, 0.85)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4, -5 - propFlicker);
      ctx.lineTo(-4, -5 + propFlicker);
      ctx.moveTo(-4, 5 - propFlicker);
      ctx.lineTo(-4, 5 + propFlicker);
      ctx.stroke();

      ctx.fillStyle = isSel ? "#ea580c" : "#8b3a1e";
      ctx.strokeStyle = "#fffbeb";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const inStorm =
        zep.activeWeatherLabel.includes("Squall") ||
        zep.activeWeatherLabel.includes("Gale") ||
        zep.activeWeatherLabel.includes("Typhoon");
      if (inStorm) {
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(p.x + 12, p.y - 10, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px sans-serif";
        ctx.fillText("!", p.x + 10.5, p.y - 7);
      }

      ctx.font = "bold 10.5px Inter, sans-serif";
      ctx.fillStyle = isSel ? "#d97706" : getComputedStyle(document.documentElement).getPropertyValue("--text-main").trim();
      ctx.fillText(zep.name, p.x - 18, p.y - 15);
    });

    // Player-Owned Trains & Carts, Ships, and Fixed-Wing Aircraft
    (state.surfaceVehicles || []).forEach((veh) => {
      const p = worldToScreen(veh.x, veh.y);
      const isSel = veh.id === state.selectedVehicleId;

      ctx.save();
      ctx.translate(p.x, p.y);
      if (isSel) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(veh.heading);

      if (veh.mode === "train") {
        const cartCount = Math.min(5, (veh.carts || []).length);
        ctx.fillStyle = isSel ? "#d97706" : "#78350f";
        ctx.strokeStyle = "#fef3c7";
        ctx.lineWidth = 1;
        ctx.fillRect(-3, -3, 8, 6);
        ctx.strokeRect(-3, -3, 8, 6);
        for (let c = 1; c <= cartCount; c++) {
          ctx.fillStyle = c % 2 === 0 ? "#92400e" : "#b45309";
          ctx.fillRect(-3 - c * 6, -2.5, 4.5, 5);
        }
      } else if (veh.mode === "ship") {
        ctx.fillStyle = isSel ? "#0284c7" : "#0369a1";
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(3, -4);
        ctx.lineTo(-8, -3.5);
        ctx.lineTo(-8, 3.5);
        ctx.lineTo(3, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = isSel ? "#14b8a6" : "#0f766e";
        ctx.strokeStyle = "#ccfbf1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(-2, -8);
        ctx.lineTo(-4, -2);
        ctx.lineTo(-8, -4);
        ctx.lineTo(-8, 4);
        ctx.lineTo(-4, 2);
        ctx.lineTo(-2, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function zoomBy(factor) {
    mapView.zoom = Math.max(0.75, Math.min(2.8, Number((mapView.zoom * factor).toFixed(2))));
  }

  function resetView() {
    mapView.zoom = 1;
    mapView.panX = 0;
    mapView.panY = 0;
  }

  function initMapRenderer(getState, callbacks) {
    mapContainer = document.getElementById("map-container");
    canvas = document.getElementById("world-canvas");
    ctx = canvas ? canvas.getContext("2d") : null;
    if (!mapContainer || !canvas || !ctx) return;

    resizeCanvas();

    canvas.addEventListener("mousedown", (e) => {
      mapView.dragging = true;
      mapView.movedDuringDrag = false;
      mapView.dragStartX = e.clientX - mapView.panX;
      mapView.dragStartY = e.clientY - mapView.panY;
    });

    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const { nx, ny } = screenToWorld(sx, sy);
        if (callbacks && typeof callbacks.onHoverNorm === "function") {
          callbacks.onHoverNorm(nx, ny);
        }
      }

      if (!mapView.dragging) return;
      const nx = e.clientX - mapView.dragStartX;
      const ny = e.clientY - mapView.dragStartY;
      if (Math.hypot(nx - mapView.panX, ny - mapView.panY) > 4) {
        mapView.movedDuringDrag = true;
      }
      mapView.panX = nx;
      mapView.panY = ny;
      if (callbacks && typeof callbacks.onRedraw === "function") {
        callbacks.onRedraw();
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (!mapView.dragging) return;
      mapView.dragging = false;
      if (!mapView.movedDuringDrag) {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const st = getState();
        if (!st) return;

        for (const zep of st.zeppelins) {
          const p = worldToScreen(zep.x, zep.y);
          if (Math.hypot(sx - p.x, sy - p.y) <= 15) {
            callbacks.onSelectZeppelin(zep.id);
            return;
          }
        }
        for (const veh of st.surfaceVehicles || []) {
          const p = worldToScreen(veh.x, veh.y);
          if (Math.hypot(sx - p.x, sy - p.y) <= 13) {
            callbacks.onSelectSurfaceVehicle(veh.id, veh.mode);
            return;
          }
        }
        for (const hub of st.hubs) {
          const p = worldToScreen(hub.x, hub.y);
          if (Math.hypot(sx - p.x, sy - p.y) <= 13) {
            callbacks.onSelectHub(hub.id);
            return;
          }
        }
      }
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        zoomBy(e.deltaY < 0 ? 1.15 : 0.87);
        if (callbacks && typeof callbacks.onRedraw === "function") {
          callbacks.onRedraw();
        }
      },
      { passive: false }
    );

    window.addEventListener("resize", () => {
      resizeCanvas();
      if (callbacks && typeof callbacks.onRedraw === "function") {
        callbacks.onRedraw();
      }
    });
  }

  window.MapRenderer = {
    init: initMapRenderer,
    resize: resizeCanvas,
    render: renderMap,
    zoomBy,
    resetView
  };
})();