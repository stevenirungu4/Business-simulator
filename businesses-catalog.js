const BUSINESS_CATALOG = {
  goods: {
    agri_raw:   { label: "Raw Agri / Grain",  category: "food",   basePrice: 1.00, mass: 1.0 },
    ore_steel:  { label: "Steel & Alloys",    category: "retail", basePrice: 1.00, mass: 1.4 },
    crude_fuel: { label: "Fuel & Distillate", category: "fuel",   basePrice: 1.00, mass: 1.1 },
    consumer_sku:{ label: "Consumer Goods",   category: "retail", basePrice: 1.25, mass: 0.6 },
    seat_mile:  { label: "Air Seat-Miles",    category: "travel", basePrice: 1.40, mass: 0.2 }
  },

  sectors: {
    retail: {
      label: "Retail Chain",
      archetype: "Retail / B2C",
      skuCategory: "retail",
      outputGood: "consumer_sku",
      cost: 60000,
      baseRev: 4800,
      baseCost: 2600,
      bom: { agri_raw: 0.20, ore_steel: 0.15, crude_fuel: 0.15 },
      laborWeight: 0.50,
      npcBackstop: 0.85
    },
    logistics: {
      label: "Freight Trucking",
      archetype: "Logistics / B2B",
      skuCategory: "fuel",
      outputGood: "crude_fuel",
      cost: 110000,
      baseRev: 8600,
      baseCost: 4900,
      bom: { crude_fuel: 0.55, ore_steel: 0.10, agri_raw: 0.05 },
      laborWeight: 0.30,
      npcBackstop: 0.90
    },
    food: {
      label: "Food & Agri",
      archetype: "Extraction & Processing",
      skuCategory: "food",
      outputGood: "agri_raw",
      cost: 85000,
      baseRev: 6500,
      baseCost: 3700,
      bom: { agri_raw: 0.45, crude_fuel: 0.20, ore_steel: 0.05 },
      laborWeight: 0.30,
      npcBackstop: 0.92
    },
    aviation: {
      label: "Regional Airline",
      archetype: "Aviation / Transport",
      skuCategory: "travel",
      outputGood: "seat_mile",
      cost: 220000,
      baseRev: 18500,
      baseCost: 11200,
      bom: { crude_fuel: 0.60, ore_steel: 0.15, agri_raw: 0.05 },
      laborWeight: 0.20,
      npcBackstop: 0.80
    }
  }
};
