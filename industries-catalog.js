// Expanded Sector & Building Catalog — Sovereign Holding v0.8.3
// Referenced directly from Virtonomics, Ticarium, and Sim Companies Google Sheets
const INDUSTRIES_CATALOG = {
  unlockLadder: [
    { tier: 1, label: "Basic Retail (Grocery & Fuel)", unlockCost: 0 },
    { tier: 2, label: "Farms & Primary Forestry", unlockCost: 25000 },
    { tier: 3, label: "Livestock & Ranches", unlockCost: 55000 },
    { tier: 4, label: "Manufacturing & Specialty Retail", unlockCost: 95000 },
    { tier: 5, label: "Mining, Energy & High-Ticket Retail", unlockCost: 165000 }
  ],

  sectors: {
    // ───────── RETAIL (Ascending Expense: Grocery -> Auto/Luxury) ─────────
    retail_grocery: {
      id: "retail_grocery", label: "Grocery Store", category: "retail", unlockTier: 1,
      cost: 45000, baseRev: 4800, baseCost: 2200, dailyOutput: 220,
      goodsSold: ["Bread", "Milk", "Eggs", "Meat", "Produce", "Coffee"],
      desc: "High-turnover daily staples (food & beverages). Low margin, fast cash flow."
    },
    retail_fuel: {
      id: "retail_fuel", label: "Gas & Fuel Station", category: "retail", unlockTier: 1,
      cost: 65000, baseRev: 6200, baseCost: 3100, dailyOutput: 260,
      goodsSold: ["Petrol", "Diesel", "Motor Oil", "Snacks"],
      desc: "Simple high-traffic fuel & convenience retail paired with oil refineries."
    },
    retail_clothing: {
      id: "retail_clothing", label: "Clothing & Apparel Store", category: "retail", unlockTier: 1,
      cost: 85000, baseRev: 7800, baseCost: 3900, dailyOutput: 150,
      goodsSold: ["Apparel", "Footwear", "Sportswear", "Accessories"],
      desc: "Balanced mid-margin fashion retail; sensitive to brand and quality."
    },
    retail_pharmacy: {
      id: "retail_pharmacy", label: "Pharmacy & Drugstore", category: "retail", unlockTier: 2,
      cost: 110000, baseRev: 9800, baseCost: 4800, dailyOutput: 130,
      goodsSold: ["Medicines", "Vitamins", "Hygiene", "Cosmetics"],
      desc: "Consistent high-trust health & personal care demand."
    },
    retail_hardware: {
      id: "retail_hardware", label: "Hardware & Materials Store", category: "retail", unlockTier: 3,
      cost: 140000, baseRev: 12400, baseCost: 6300, dailyOutput: 170,
      goodsSold: ["Lumber", "Planks", "Cement", "Bricks", "Tools", "Paint"],
      desc: "Steady construction & B2B/B2C staple with reliable margins."
    },
    retail_furniture: {
      id: "retail_furniture", label: "Furniture & Home Goods", category: "retail", unlockTier: 4,
      cost: 175000, baseRev: 15200, baseCost: 7800, dailyOutput: 95,
      goodsSold: ["Sofas", "Beds", "Tables", "Chairs", "Kitchen Gear"],
      desc: "Showroom retail where assortment breadth and quality drive profit."
    },
    retail_electronics: {
      id: "retail_electronics", label: "Electronics & Appliances", category: "retail", unlockTier: 4,
      cost: 225000, baseRev: 19800, baseCost: 10200, dailyOutput: 85,
      goodsSold: ["Smartphones", "Laptops", "TVs", "Appliances", "Audio"],
      desc: "Tech- and quality-sensitive retail with strong profit per unit."
    },
    retail_department: {
      id: "retail_department", label: "General Department Store", category: "retail", unlockTier: 4,
      cost: 280000, baseRev: 24500, baseCost: 12800, dailyOutput: 210,
      goodsSold: ["Grocery", "Apparel", "Home Goods", "Electronics"],
      desc: "Large multi-category footprint with broad city reach & assortment bonus."
    },
    retail_auto: {
      id: "retail_auto", label: "Auto Dealership / Car Salon", category: "retail", unlockTier: 5,
      cost: 360000, baseRev: 31800, baseCost: 16800, dailyOutput: 24,
      goodsSold: ["Economy Cars", "Luxury Cars", "Trucks", "Auto Parts"],
      desc: "High-ticket vehicles with slower turnover and heavy capital needs."
    },
    retail_luxury: {
      id: "retail_luxury", label: "Jewelry & Luxury Boutique", category: "retail", unlockTier: 5,
      cost: 480000, baseRev: 43500, baseCost: 22000, dailyOutput: 14,
      goodsSold: ["Gold Jewelry", "Diamonds", "Watches", "Perfumes"],
      desc: "Ultra-high wealth districts; extreme quality & brand prestige margins."
    },

    // ───────── FARMS & FORESTRY (Ascending Expense) ─────────
    forestry: {
      id: "forestry", label: "Timber Camp (Forestry)", category: "farms", unlockTier: 2,
      cost: 72000, baseRev: 6100, baseCost: 3100, dailyOutput: 380,
      goodsSold: ["Timber", "Firewood", "Resin"],
      desc: "Feeds Sawmills, Furniture, and Hardware Stores."
    },
    farming: {
      id: "farming", label: "Grain & Crop Farm", category: "farms", unlockTier: 2,
      cost: 85000, baseRev: 6800, baseCost: 3500, dailyOutput: 420,
      goodsSold: ["Wheat", "Corn", "Vegetables", "Soy"],
      desc: "Core agricultural output for Food Plants and Livestock feed."
    },
    cotton_farm: {
      id: "cotton_farm", label: "Cotton & Fiber Farm", category: "farms", unlockTier: 2,
      cost: 92000, baseRev: 7600, baseCost: 3900, dailyOutput: 340,
      goodsSold: ["Raw Cotton", "Flax", "Natural Fiber"],
      desc: "Primary fiber input for Textile Mills and Apparel."
    },
    coffee_plantation: {
      id: "coffee_plantation", label: "Coffee & Orchard Farm", category: "farms", unlockTier: 2,
      cost: 112000, baseRev: 9400, baseCost: 4800, dailyOutput: 310,
      goodsSold: ["Coffee Beans", "Apples", "Oranges", "Cocoa"],
      desc: "High-value specialty crop feeding Grocery & Food Processing."
    },

    // ───────── LIVESTOCK (Ascending Expense) ─────────
    livestock: {
      id: "livestock", label: "Dairy & Poultry Ranch", category: "livestock", unlockTier: 3,
      cost: 125000, baseRev: 10200, baseCost: 5400, dailyOutput: 260,
      goodsSold: ["Milk", "Cheese", "Eggs", "Poultry"],
      desc: "Steady perishable supply feeding Grocery and Food Plants."
    },
    ranch_meat: {
      id: "ranch_meat", label: "Beef & Leather Ranch", category: "livestock", unlockTier: 3,
      cost: 145000, baseRev: 11900, baseCost: 6200, dailyOutput: 240,
      goodsSold: ["Beef", "Pork", "Hides", "Wool"],
      desc: "Produces meat for Grocery/Restaurants and hides/wool for Apparel."
    },

    // ───────── MANUFACTURING (Ascending Expense) ─────────
    food_plant: {
      id: "food_plant", label: "Food Processing Plant", category: "manufacturing", unlockTier: 4,
      cost: 155000, baseRev: 12800, baseCost: 7100, dailyOutput: 340,
      goodsSold: ["Bread", "Canned Food", "Dairy Products", "Beverages"],
      desc: "Converts Grain, Milk, Meat, and Beans into shelf-ready groceries."
    },
    sawmill_furniture: {
      id: "sawmill_furniture", label: "Sawmill & Furniture Plant", category: "manufacturing", unlockTier: 4,
      cost: 165000, baseRev: 13800, baseCost: 7500, dailyOutput: 220,
      goodsSold: ["Planks", "Tables", "Chairs", "Beds", "Sofas"],
      desc: "Processes Timber into Hardware Planks and Furniture."
    },
    textile_mill: {
      id: "textile_mill", label: "Textile & Apparel Mill", category: "manufacturing", unlockTier: 4,
      cost: 175000, baseRev: 14900, baseCost: 8100, dailyOutput: 280,
      goodsSold: ["Fabric", "Clothing", "Footwear", "Sportswear"],
      desc: "Spins Cotton and Wool into Apparel for Clothing & Dept Stores."
    },
    manufacturing: {
      id: "manufacturing", label: "Metal & Parts Factory", category: "manufacturing", unlockTier: 4,
      cost: 185000, baseRev: 15800, baseCost: 8600, dailyOutput: 300,
      goodsSold: ["Steel", "Tools", "Auto Parts", "Industrial Parts"],
      desc: "Smelts ore into industrial components for Hardware & Auto."
    },
    oil_refinery: {
      id: "oil_refinery", label: "Oil Refinery", category: "manufacturing", unlockTier: 4,
      cost: 215000, baseRev: 18400, baseCost: 10200, dailyOutput: 360,
      goodsSold: ["Petrol", "Diesel", "Plastic", "Motor Oil"],
      desc: "Flexible refinery feeding Gas Stations and Plastics."
    },
    electronics_fab: {
      id: "electronics_fab", label: "Electronics Fab", category: "manufacturing", unlockTier: 4,
      cost: 245000, baseRev: 21500, baseCost: 12200, dailyOutput: 190,
      goodsSold: ["Chips", "Smartphones", "Laptops", "TVs"],
      desc: "High-tech assembly for Electronics & Department Stores."
    },
    auto_plant: {
      id: "auto_plant", label: "Automotive Assembly Plant", category: "manufacturing", unlockTier: 5,
      cost: 340000, baseRev: 29800, baseCost: 16400, dailyOutput: 45,
      goodsSold: ["Economy Cars", "Luxury Cars", "Trucks"],
      desc: "Combines Steel, Electronics, and Parts into finished vehicles."
    },

    // ───────── MINING & EXTRACTION (Ascending Expense) ─────────
    coal_mine: {
      id: "coal_mine", label: "Coal & Silica Quarry", category: "mining", unlockTier: 5,
      cost: 265000, baseRev: 23200, baseCost: 12100, dailyOutput: 580,
      goodsSold: ["Coal", "Silica", "Cement Limestone", "Clay"],
      desc: "Bulk quarry output for Power, Electronics Silicon, and Hardware."
    },
    mining: {
      id: "mining", label: "Iron & Bauxite Ore Mine", category: "mining", unlockTier: 5,
      cost: 280000, baseRev: 24800, baseCost: 12900, dailyOutput: 600,
      goodsSold: ["Iron Ore", "Bauxite", "Copper Ore"],
      desc: "Core metals feedstock for Metal Factories and Auto Plants."
    },
    oil_rig: {
      id: "oil_rig", label: "Crude Oil Rig", category: "mining", unlockTier: 5,
      cost: 320000, baseRev: 28600, baseCost: 14800, dailyOutput: 520,
      goodsSold: ["Crude Oil", "Natural Gas"],
      desc: "Primary feedstock for Oil Refineries and Petrol/Diesel chains."
    },
    precious_mine: {
      id: "precious_mine", label: "Gold & Diamond Mine", category: "mining", unlockTier: 5,
      cost: 410000, baseRev: 37200, baseCost: 19200, dailyOutput: 90,
      goodsSold: ["Gold Ore", "Raw Diamonds", "Silver"],
      desc: "Ultra-high-value extraction for Luxury Jewelry Boutiques."
    }
  }
};

// Backwards-compatibility alias if older saves reference sector: "retail"
INDUSTRIES_CATALOG.sectors.retail = INDUSTRIES_CATALOG.sectors.retail_grocery;

if (typeof module !== "undefined" && module.exports) {
  module.exports = INDUSTRIES_CATALOG;
}
