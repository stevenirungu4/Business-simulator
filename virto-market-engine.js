// virto-market-engine.js — Sovereign Holding v0.9.0
// Adds Per-SKU Demand & Price Elasticity so high-ticket goods (cars, jewelry)
// behave differently from fast-moving staples (bread, milk, fuel).

const VIRTO_MARKET_ENGINE = {
  // Price elasticity & velocity profiles by good category
  skuProfiles: {
    food:       { baseVel: 1.45, elasticity: 1.35, qWeight: 0.70, wealthWeight: 0.45 },
    fuel:       { baseVel: 1.60, elasticity: 1.50, qWeight: 0.50, wealthWeight: 0.50 },
    apparel:    { baseVel: 0.95, elasticity: 1.20, qWeight: 1.00, wealthWeight: 0.85 },
    health:     { baseVel: 0.85, elasticity: 0.75, qWeight: 1.25, wealthWeight: 0.70 },
    industrial: { baseVel: 0.90, elasticity: 1.15, qWeight: 0.90, wealthWeight: 0.65 },
    home:       { baseVel: 0.60, elasticity: 1.05, qWeight: 1.15, wealthWeight: 1.05 },
    tech:       { baseVel: 0.55, elasticity: 0.95, qWeight: 1.40, wealthWeight: 1.15 },
    auto:       { baseVel: 0.22, elasticity: 0.85, qWeight: 1.50, wealthWeight: 1.40 },
    luxury:     { baseVel: 0.14, elasticity: 0.55, qWeight: 1.85, wealthWeight: 1.80 }
  },

  // Per-SKU sales rate per minute
  getSkuSalesPerMin(sub, goodId, city, state, recipes, labEngine) {
    const r = recipes[goodId] || { category: "food", basePrice: 2.0, npcQ: 10 };
    const prof = this.skuProfiles[r.category] || this.skuProfiles.food;

    const quality = (state.inventoryQuality?.[goodId] || r.npcQ) + labEngine.getGoodQualityBonus(goodId, state);
    const clampedQ = Math.max(5, Math.min(100, quality));
    const qFactor = Math.pow(clampedQ / Math.max(1, r.npcQ), 0.35 * prof.qWeight);

    const priceMult = sub.priceMult || 1.0;
    const priceCap = labEngine.getGoodPriceCapMult(goodId, state);
    const effectivePriceMult = Math.min(priceCap * 1.15, priceMult);
    const priceFactor = Math.max(0.18, Math.pow(1 / effectivePriceMult, prof.elasticity));

    const wealthFactor = Math.pow(city.wealth || 1.0, prof.wealthWeight);
    const mktMult = (state.marketingBudget || 0) > 0
      ? 1 + Math.min(0.45, Math.sqrt(state.marketingBudget) / 110) * (clampedQ >= r.npcQ ? 1.0 : 0.4)
      : 1.0;

    const itemsPerMin = prof.baseVel * 0.45 * qFactor * priceFactor * wealthFactor * mktMult;
    return { itemsPerMin, quality: clampedQ, priceFactor, qFactor, mktMult };
  },

  getCityMarketBreakdown(city, state, industries) {
    const npcs = [
      { name: `${city.name} ValueCo`,   sector: "retail_grocery",     share: 0.34, priceMult: 0.94, quality: 10 },
      { name: "Continental Retail",     sector: "retail_department",  share: 0.28, priceMult: 1.00, quality: 14 },
      { name: "Apex Prestige",          sector: "retail_luxury",      share: 0.16, priceMult: 1.18, quality: 22 }
    ];
    const totalDemand = Math.round((city.demandBase || 10000) * (city.wealth || 1.0));
    const npcSupply = npcs.reduce((a, n) => a + Math.round(totalDemand * n.share), 0);
    const playerSupply = (state.subsidiaries || [])
      .filter(s => s.cityId === city.id)
      .reduce((a, s) => a + (industries.sectors[s.sector]?.dailyOutput || 150), 0);
    const avgNpcQ = npcs.reduce((a, n) => a + n.quality * n.share, 0) / npcs.reduce((a, n) => a + n.share, 0);
    return {
      npcs: npcs.map(n => ({ ...n, supply: Math.round(totalDemand * n.share) })),
      totalDemand, npcSupply, playerSupply,
      remainingDemand: Math.max(0, totalDemand - npcSupply - playerSupply),
      avgNpcQ
    };
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = VIRTO_MARKET_ENGINE;
}
