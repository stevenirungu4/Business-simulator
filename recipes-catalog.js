// recipes-catalog.js — Sovereign Holding v0.9.0
// Multi-stage BOM (Bill of Materials) recipes mapped from Virtonomics & Ticarium chains.
// Stage 1: Raw Extraction/Farm -> Stage 2: Intermediate -> Stage 3: Final Retail Good

const RECIPES_CATALOG = {
  // ── STAGE 1: RAW (no material inputs, only labor/equipment/land) ──
  wheat:           { id: "wheat",           label: "Wheat & Grain",      stage: 1, category: "food",       basePrice: 0.90,  mass: 1.0, spoilDays: 120, npcQ: 10, inputs: {} },
  timber:          { id: "timber",          label: "Timber Logs",        stage: 1, category: "industrial", basePrice: 1.00,  mass: 1.6, spoilDays: 0,   npcQ: 10, inputs: {} },
  cotton:          { id: "cotton",          label: "Raw Cotton",         stage: 1, category: "apparel",    basePrice: 1.15,  mass: 0.6, spoilDays: 0,   npcQ: 10, inputs: {} },
  coffee_beans:    { id: "coffee_beans",    label: "Coffee Beans",       stage: 1, category: "food",       basePrice: 1.60,  mass: 0.8, spoilDays: 180, npcQ: 10, inputs: {} },
  iron_ore:        { id: "iron_ore",        label: "Iron Ore",           stage: 1, category: "industrial", basePrice: 0.95,  mass: 2.2, spoilDays: 0,   npcQ: 10, inputs: {} },
  coal:            { id: "coal",            label: "Coal",               stage: 1, category: "fuel",       basePrice: 0.85,  mass: 1.9, spoilDays: 0,   npcQ: 10, inputs: {} },
  silica:          { id: "silica",          label: "Silica Sand",        stage: 1, category: "industrial", basePrice: 0.80,  mass: 1.8, spoilDays: 0,   npcQ: 10, inputs: {} },
  crude_oil:       { id: "crude_oil",       label: "Crude Oil",          stage: 1, category: "fuel",       basePrice: 1.10,  mass: 1.4, spoilDays: 0,   npcQ: 10, inputs: {} },
  gold_ore:        { id: "gold_ore",        label: "Gold & Gems",        stage: 1, category: "luxury",     basePrice: 6.50,  mass: 0.4, spoilDays: 0,   npcQ: 10, inputs: {} },

  // ── STAGE 1.5 / LIVESTOCK (uses Stage 1 feed) ──
  milk:            { id: "milk",            label: "Fresh Milk",         stage: 2, category: "food",       basePrice: 1.35,  mass: 1.1, spoilDays: 10,  npcQ: 10, inputs: { wheat: 0.6 } },
  eggs:            { id: "eggs",            label: "Eggs",               stage: 2, category: "food",       basePrice: 1.55,  mass: 0.8, spoilDays: 18,  npcQ: 10, inputs: { wheat: 0.5 } },
  meat:            { id: "meat",            label: "Beef & Meat",        stage: 2, category: "food",       basePrice: 2.10,  mass: 1.0, spoilDays: 12,  npcQ: 10, inputs: { wheat: 1.2 } },
  wool:            { id: "wool",            label: "Wool & Hides",       stage: 2, category: "apparel",    basePrice: 1.75,  mass: 0.7, spoilDays: 180, npcQ: 10, inputs: { wheat: 0.7 } },

  // ── STAGE 2: INTERMEDIATE PROCESSING ──
  flour:           { id: "flour",           label: "Flour",              stage: 2, category: "food",       basePrice: 1.40,  mass: 0.9, spoilDays: 150, npcQ: 10, inputs: { wheat: 1.3 } },
  planks:          { id: "planks",          label: "Lumber & Planks",    stage: 2, category: "industrial", basePrice: 1.85,  mass: 1.3, spoilDays: 0,   npcQ: 10, inputs: { timber: 1.4 } },
  fabric:          { id: "fabric",          label: "Textile Fabric",     stage: 2, category: "apparel",    basePrice: 2.30,  mass: 0.5, spoilDays: 0,   npcQ: 10, inputs: { cotton: 1.1, wool: 0.3 } },
  steel:           { id: "steel",           label: "Steel & Alloys",     stage: 2, category: "industrial", basePrice: 2.15,  mass: 1.7, spoilDays: 0,   npcQ: 10, inputs: { iron_ore: 1.4, coal: 0.8 } },
  plastic:         { id: "plastic",         label: "Plastic & Glass",    stage: 2, category: "industrial", basePrice: 1.95,  mass: 0.8, spoilDays: 0,   npcQ: 10, inputs: { crude_oil: 0.9, silica: 0.4 } },
  fuel:            { id: "fuel",            label: "Petrol & Diesel",    stage: 3, category: "fuel",       basePrice: 2.25,  mass: 1.1, spoilDays: 0,   npcQ: 10, inputs: { crude_oil: 1.2 } },
  chips:           { id: "chips",           label: "CPUs & Microchips",  stage: 2, category: "tech",       basePrice: 5.20,  mass: 0.2, spoilDays: 0,   npcQ: 10, inputs: { silica: 1.2, gold_ore: 0.08, plastic: 0.4 } },

  // ── STAGE 3: FINISHED RETAIL GOODS ──
  bread:           { id: "bread",           label: "Bread & Bakery",     stage: 3, category: "food",       basePrice: 2.10,  mass: 0.6, spoilDays: 6,   npcQ: 10, inputs: { flour: 0.9, eggs: 0.15, milk: 0.1 } },
  packaged_food:   { id: "packaged_food",   label: "Packaged Food",      stage: 3, category: "food",       basePrice: 2.65,  mass: 0.7, spoilDays: 60,  npcQ: 10, inputs: { meat: 0.5, milk: 0.4, coffee_beans: 0.15 } },
  clothing:        { id: "clothing",        label: "Clothing & Apparel", stage: 3, category: "apparel",    basePrice: 4.10,  mass: 0.4, spoilDays: 0,   npcQ: 10, inputs: { fabric: 1.1 } },
  furniture:       { id: "furniture",       label: "Furniture",          stage: 3, category: "home",       basePrice: 8.50,  mass: 2.4, spoilDays: 0,   npcQ: 10, inputs: { planks: 2.2, fabric: 0.4, steel: 0.3 } },
  tools:           { id: "tools",           label: "Hardware & Tools",   stage: 3, category: "industrial", basePrice: 5.80,  mass: 1.3, spoilDays: 0,   npcQ: 10, inputs: { steel: 1.2, plastic: 0.5, planks: 0.4 } },
  medicines:       { id: "medicines",       label: "Medicines & Care",   stage: 3, category: "health",     basePrice: 6.40,  mass: 0.3, spoilDays: 180, npcQ: 10, inputs: { plastic: 0.4, coffee_beans: 0.2, silica: 0.2 } },
  smartphones:     { id: "smartphones",     label: "Smartphones & PCs",  stage: 3, category: "tech",       basePrice: 18.00, mass: 0.35, spoilDays: 0,  npcQ: 10, inputs: { chips: 1.3, plastic: 0.8, steel: 0.3 } },
  cars:            { id: "cars",            label: "Cars & Vehicles",    stage: 3, category: "auto",       basePrice: 68.00, mass: 8.5, spoilDays: 0,   npcQ: 10, inputs: { steel: 10.0, chips: 1.8, plastic: 3.5, fabric: 1.5 } },
  jewelry:         { id: "jewelry",         label: "Luxury Jewelry",     stage: 3, category: "luxury",     basePrice: 95.00, mass: 0.15, spoilDays: 0,  npcQ: 10, inputs: { gold_ore: 4.5, chips: 0.2 } }
};

// Which primary output good each sector produces (for internal buffering & quality inheritance)
const SECTOR_OUTPUTS = {
  forestry: "timber", farming: "wheat", cotton_farm: "cotton", coffee_plantation: "coffee_beans",
  livestock: "milk", ranch_meat: "meat",
  food_plant: "packaged_food", sawmill_furniture: "furniture", textile_mill: "clothing",
  manufacturing: "steel", oil_refinery: "fuel", electronics_fab: "smartphones", auto_plant: "cars",
  coal_mine: "coal", mining: "iron_ore", oil_rig: "crude_oil", precious_mine: "gold_ore"
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { RECIPES_CATALOG, SECTOR_OUTPUTS };
}
