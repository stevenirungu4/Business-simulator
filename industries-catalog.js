const INDUSTRIES_CATALOG = {
  // Strict Ticarium-style progression ladder
  unlockLadder: [
    { tier: 1, id: "retail",        label: "Retail",        unlockCost: 0 },
    { tier: 2, id: "farming",       label: "Farming",       unlockCost: 45000 },
    { tier: 3, id: "livestock",     label: "Livestock",     unlockCost: 90000 },
    { tier: 4, id: "manufacturing", label: "Manufacturing", unlockCost: 160000 },
    { tier: 5, id: "mining",        label: "Mining",        unlockCost: 260000 }
  ],

  sectors: {
    retail: {
      id: "retail", label: "Retail Shop", archetype: "Retail / B2C",
      unlockTier: 1, skuCategory: "retail", outputGood: "consumer_goods",
      cost: 60000, baseRev: 5200, baseCost: 2500, laborWeight: 0.45,
      dailyOutput: 180,
      bom: { packaged_food: 0.25, consumer_goods: 0.35, crude_fuel: 0.10 },
      npcWholesalePenalty: 1.18 // +18% cost if buying from NPC instead of internal chain
    },
    farming: {
      id: "farming", label: "Crop Farm", archetype: "Farming",
      unlockTier: 2, skuCategory: "food", outputGood: "grain",
      cost: 85000, baseRev: 6800, baseCost: 3500, laborWeight: 0.40,
      dailyOutput: 420,
      bom: { crude_fuel: 0.20, steel: 0.05 },
      npcWholesalePenalty: 1.15
    },
    livestock: {
      id: "livestock", label: "Livestock Ranch", archetype: "Livestock",
      unlockTier: 3, skuCategory: "food", outputGood: "livestock_dairy",
      cost: 125000, baseRev: 10200, baseCost: 5400, laborWeight: 0.35,
      dailyOutput: 260,
      bom: { grain: 0.55, crude_fuel: 0.15 },
      npcWholesalePenalty: 1.15
    },
    manufacturing: {
      id: "manufacturing", label: "Manufacturing Plant", archetype: "Manufacturing",
      unlockTier: 4, skuCategory: "retail", outputGood: "consumer_goods",
      cost: 185000, baseRev: 15800, baseCost: 8600, laborWeight: 0.25,
      dailyOutput: 300,
      bom: { steel: 0.35, grain: 0.15, crude_fuel: 0.20 },
      npcWholesalePenalty: 1.14
    },
    food_plant: {
      id: "food_plant", label: "Food Processor", archetype: "Manufacturing",
      unlockTier: 4, skuCategory: "food", outputGood: "packaged_food",
      cost: 155000, baseRev: 12800, baseCost: 7100, laborWeight: 0.28,
      dailyOutput: 340,
      bom: { grain: 0.35, livestock_dairy: 0.30, crude_fuel: 0.15 },
      npcWholesalePenalty: 1.14
    },
    logistics: {
      id: "logistics", label: "Freight Trucking", archetype: "Logistics / B2B",
      unlockTier: 4, skuCategory: "fuel", outputGood: "crude_fuel",
      cost: 110000, baseRev: 8800, baseCost: 4800, laborWeight: 0.30,
      dailyOutput: 320,
      bom: { crude_fuel: 0.50, steel: 0.10 },
      npcWholesalePenalty: 1.12
    },
    aviation: {
      id: "aviation", label: "Regional Airline", archetype: "Aviation / Transport",
      unlockTier: 4, skuCategory: "travel", outputGood: "seat_mile",
      cost: 220000, baseRev: 19200, baseCost: 11000, laborWeight: 0.22,
      dailyOutput: 500,
      bom: { crude_fuel: 0.60, steel: 0.12 },
      npcWholesalePenalty: 1.16
    },
    mining: {
      id: "mining", label: "Ore & Fuel Mine", archetype: "Mining / Extraction",
      unlockTier: 5, skuCategory: "fuel", outputGood: "iron_ore",
      cost: 280000, baseRev: 24800, baseCost: 12900, laborWeight: 0.35,
      dailyOutput: 600,
      bom: { crude_fuel: 0.28, steel: 0.12 },
      npcWholesalePenalty: 1.10
    }
  }
};
