// Pure math Virtonomics-style City Competition & Continuous Per-Minute Sales Engine (NO DOM access)
const VIRTO_MARKET_ENGINE = {
  npcCompetitorsByCity: {
    nyc: [
      { name: "Hudson Retail Group", sector: "retail", share: 0.34, priceMult: 1.05, quality: 12, supply: 4800 },
      { name: "Empire Foods Co", sector: "food_plant", share: 0.28, priceMult: 1.02, quality: 11, supply: 3900 },
      { name: "Metro Apparel LLC", sector: "textile_mill", share: 0.22, priceMult: 1.08, quality: 10, supply: 2600 }
    ],
    atl: [
      { name: "Peachtree Mart", sector: "retail", share: 0.38, priceMult: 0.98, quality: 10, supply: 3600 },
      { name: "Dixie Grain & Feed", sector: "farming", share: 0.31, priceMult: 0.96, quality: 10, supply: 3100 },
      { name: "Southern Freight Inc", sector: "logistics", share: 0.25, priceMult: 1.00, quality: 11, supply: 2200 }
    ],
    mia: [
      { name: "Suncoast Traders", sector: "retail", share: 0.36, priceMult: 1.03, quality: 11, supply: 3200 },
      { name: "Atlantic Apparel", sector: "textile_mill", share: 0.29, priceMult: 1.00, quality: 10, supply: 2400 },
      { name: "Tropic Foods", sector: "food_plant", share: 0.24, priceMult: 0.99, quality: 10, supply: 2100 }
    ],
    chi: [
      { name: "Midwest Steel Works", sector: "manufacturing", share: 0.40, priceMult: 1.01, quality: 12, supply: 4400 },
      { name: "Lakefront Retail", sector: "retail", share: 0.30, priceMult: 1.00, quality: 10, supply: 3300 },
      { name: "Prairie Livestock", sector: "livestock", share: 0.26, priceMult: 0.97, quality: 10, supply: 2700 }
    ],
    dal: [
      { name: "Lone Star Grocers", sector: "retail", share: 0.35, priceMult: 0.97, quality: 10, supply: 3700 },
      { name: "Texas Crude Refining", sector: "oil_refinery", share: 0.33, priceMult: 1.02, quality: 11, supply: 3900 },
      { name: "Red River Ranch", sector: "livestock", share: 0.24, priceMult: 0.96, quality: 10, supply: 2500 }
    ],
    den: [
      { name: "Front Range Mining", sector: "mining", share: 0.39, priceMult: 0.99, quality: 11, supply: 3100 },
      { name: "Rockies Outfitters", sector: "retail", share: 0.28, priceMult: 1.01, quality: 10, supply: 2100 },
      { name: "High Plains Grain", sector: "farming", share: 0.27, priceMult: 0.95, quality: 10, supply: 2300 }
    ],
    lax: [
      { name: "Pacific Electronics", sector: "electronics_fab", share: 0.37, priceMult: 1.06, quality: 13, supply: 4600 },
      { name: "Westside Department", sector: "retail", share: 0.31, priceMult: 1.04, quality: 11, supply: 4100 },
      { name: "Golden State Foods", sector: "food_plant", share: 0.23, priceMult: 1.01, quality: 10, supply: 2900 }
    ],
    sea: [
      { name: "Cascade Timber Co", sector: "forestry", share: 0.38, priceMult: 0.98, quality: 11, supply: 2900 },
      { name: "Sound Tech Retail", sector: "retail", share: 0.30, priceMult: 1.05, quality: 12, supply: 2600 },
      { name: "Emerald Foods", sector: "food_plant", share: 0.25, priceMult: 1.02, quality: 11, supply: 2100 }
    ]
  },

  techTree: {
    sales_speed:      { label: "Sales Velocity",       branch: "Retail",        baseCost: 25000, growth: 1.55, maxLvl: 20, desc: "+4% items/min sales rate & turnover per level." },
    quality_moat:     { label: "Quality & Process Q",  branch: "Retail",        baseCost: 40000, growth: 1.65, maxLvl: 20, desc: "Raises product Q above NPC baseline, boosting per-minute demand & marketing ROI." },
    bom_yield:        { label: "BOM Yield",            branch: "Manufacturing", baseCost: 35000, growth: 1.60, maxLvl: 15, desc: "Reduces raw/intermediate input waste per batch." },
    agri_genetics:    { label: "Seed & Crop Genetics", branch: "Farming",       baseCost: 30000, growth: 1.55, maxLvl: 15, desc: "+6% farm output per level (grain, timber, cotton)." },
    animal_husbandry: { label: "Animal Husbandry",     branch: "Livestock",     baseCost: 35000, growth: 1.58, maxLvl: 15, desc: "+6% dairy/meat yield per level." },
    mining_drills:    { label: "Extraction Drills",    branch: "Mining",        baseCost: 45000, growth: 1.62, maxLvl: 15, desc: "+7% ore/coal extraction efficiency per level." },
    automation_eng:   { label: "Factory Automation",   branch: "Manufacturing", baseCost: 50000, growth: 1.65, maxLvl: 15, desc: "Reduces labor cost per unit produced by 3% per level." },
    logistics_route:  { label: "Route Optimization",   branch: "Logistics",     baseCost: 38000, growth: 1.58, maxLvl: 15, desc: "-3.5% inter-city freight mass cost per level." }
  },

  getCityMarketBreakdown(city, state, industriesCatalog) {
    const npcs = this.npcCompetitorsByCity[city.id] || [];
    const playerSubs = (state.subsidiaries || []).filter(s => s.cityId === city.id);
    const totalDemand = Math.round(city.demandBase * city.wealth * (1 + playerSubs.length * 0.04));
    const npcSupply = npcs.reduce((a, n) => a + n.supply, 0);
    const playerSupply = playerSubs.reduce((sum, s) => {
      const sec = industriesCatalog?.sectors?.[s.sector];
      const baseOut = sec ? sec.dailyOutput : 180;
      return sum + Math.round(baseOut * (0.7 + Math.min(0.6, (s.employees || 10) * 0.025)));
    }, 0);
    const remainingDemand = Math.max(0, totalDemand - npcSupply - playerSupply);
    const avgNpcQ = npcs.length ? npcs.reduce((a, n) => a + n.quality, 0) / npcs.length : 10.5;
    const avgNpcPriceMult = npcs.length ? npcs.reduce((a, n) => a + n.priceMult, 0) / npcs.length : 1.0;
    return { city, totalDemand, npcSupply, playerSupply, remainingDemand, avgNpcQ, avgNpcPriceMult, npcs, playerSubs };
  },

  // Continuous per-minute sales rate (items/min) driven by Q, marketing, price, and research
  getSalesRatePerMinute(sub, city, state, industriesCatalog, researchCatalog) {
    const sec = industriesCatalog?.sectors?.[sub.sector] || industriesCatalog?.sectors?.retail;
    const mkt = this.getCityMarketBreakdown(city, state, industriesCatalog);
    const tech = state.techLevels || {};
    const rLvls = state.researchLevels || {};

    const quality = Number(sub.quality ?? researchCatalog?.getPlayerQualityPct?.(rLvls.quality_moat || 0) ?? 10);
    const priceMult = Math.max(0.5, Number(sub.priceMult) || 1.0);
    const qRatio = quality / Math.max(1, mkt.avgNpcQ);
    const priceElasticity = 1.0 / Math.pow(priceMult / Math.max(0.5, mkt.avgNpcPriceMult), 1.35);

    // Virtonomics-style marketing: penalized if quality lags NPC baseline
    const dailyMkt = Number(state.marketingBudget) || 0;
    const truthFactor = Math.max(0.25, Math.min(1.6, quality / Math.max(1, mkt.avgNpcQ)));
    const mktMult = 1.0 + Math.min(0.85, (dailyMkt / 2500) * 0.25 * truthFactor);

    const salesSpeedLvl = Math.max(tech.sales_speed || 0, rLvls.sales_speed || 0);
    const speedMult = (1.0 + salesSpeedLvl * 0.04) * (1.0 + ((sub.techLvl || 1) - 1) * 0.08);

    const empFactor = 0.7 + Math.min(0.6, (sub.employees || 10) * 0.025);
    const baseCapPerMin = ((sec ? sec.dailyOutput : 180) / 1440) * empFactor;
    const demandShare = Math.min(1.5, Math.max(0.25, (mkt.remainingDemand + mkt.playerSupply * 0.35) / Math.max(1, mkt.totalDemand)));

    const itemsPerMin = baseCapPerMin * speedMult * Math.pow(qRatio, 1.2) * priceElasticity * mktMult * (0.65 + demandShare * 0.5);
    return {
      itemsPerMin,
      itemsPerHour: itemsPerMin * 60,
      quality,
      qRatio,
      mktMult,
      speedMult,
      priceElasticity
    };
  },

  formatCountdown(ms) {
    const clamped = Math.max(0, ms);
    const h = Math.floor(clamped / 3600000);
    const m = Math.floor((clamped % 3600000) / 60000);
    const s = Math.floor((clamped % 60000) / 1000);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = VIRTO_MARKET_ENGINE;
}
