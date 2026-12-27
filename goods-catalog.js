const GOODS_CATALOG = {
  // Tiers: 1 = finished/retail, 2 = agri, 3 = livestock, 4 = intermediate/manufacturing, 5 = raw mining
  grain: {
    id: "grain", label: "Grain & Feed", category: "food", tier: 2,
    basePrice: 1.00, mass: 1.0, spoilDays: 90, npcQ: 10
  },
  livestock_dairy: {
    id: "livestock_dairy", label: "Livestock & Dairy", category: "food", tier: 3,
    basePrice: 1.45, mass: 1.1, spoilDays: 14, npcQ: 10
  },
  iron_ore: {
    id: "iron_ore", label: "Iron Ore", category: "industrial", tier: 5,
    basePrice: 0.95, mass: 2.0, spoilDays: 0, npcQ: 10
  },
  crude_fuel: {
    id: "crude_fuel", label: "Crude & Fuel", category: "fuel", tier: 5,
    basePrice: 1.10, mass: 1.4, spoilDays: 0, npcQ: 10
  },
  steel: {
    id: "steel", label: "Refined Steel", category: "industrial", tier: 4,
    basePrice: 1.85, mass: 1.6, spoilDays: 0, npcQ: 10
  },
  packaged_food: {
    id: "packaged_food", label: "Packaged Food", category: "food", tier: 4,
    basePrice: 2.15, mass: 0.7, spoilDays: 45, npcQ: 10
  },
  consumer_goods: {
    id: "consumer_goods", label: "Consumer Goods", category: "retail", tier: 4,
    basePrice: 2.60, mass: 0.6, spoilDays: 0, npcQ: 10
  },
  seat_mile: {
    id: "seat_mile", label: "Air Seat-Miles", category: "travel", tier: 4,
    basePrice: 3.10, mass: 0.1, spoilDays: 1, npcQ: 10
  }
};
