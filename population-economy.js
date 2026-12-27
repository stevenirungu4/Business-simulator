// Pure math population & retail clearing engine (NO DOM access)
const POPULATION_ECONOMY = {
  cohorts: [
    { id: "workers",   label: "Working Households", share: 0.62, savingsRate: 0.08, elasticity: { food: 0.35, fuel: 0.55, retail: 0.90, travel: 1.35 } },
    { id: "merchants", label: "Trades & Producers", share: 0.26, savingsRate: 0.18, elasticity: { food: 0.25, fuel: 0.70, retail: 0.80, travel: 1.15 } },
    { id: "capital",   label: "Capital Owners",     share: 0.12, savingsRate: 0.34, elasticity: { food: 0.15, fuel: 0.45, retail: 0.65, travel: 0.95 } }
  ],

  getCityPopulation(city, state) {
    const basePop = Math.round((city?.demandBase || 10000) * 12);
    const localSubs = (state?.subsidiaries || []).filter(s => s.cityId === city?.id).length;
    const growthMult = 1 + Math.min(0.45, localSubs * 0.04);
    return Math.round(basePop * growthMult);
  },

  getEffectiveWage(city, state) {
    const baseWage = Number.isFinite(Number(city?.wage)) ? Number(city.wage) : 1.0;
    const localSubs = (state?.subsidiaries || []).filter(s => s.cityId === city?.id).length;
    const laborTightness = 1 + Math.max(0, localSubs - 1) * 0.045;
    return baseWage * laborTightness;
  },

  getSkuDemandUnits(city, skuCategory, priceMult, quality, reputation, state, salesSpeedMult = 1.0) {
    const pop = this.getCityPopulation(city, state);
    const perCapitaBase = {
      food: 0.22,
      fuel: 0.14,
      retail: 0.11,
      travel: 0.04
    }[skuCategory] ?? 0.10;

    const avgElasticity = this.cohorts.reduce((acc, c) => acc + c.share * (c.elasticity[skuCategory] ?? 1.0), 0);
    const priceEffect = Math.max(0.35, Math.min(1.6, 1 / Math.pow(Math.max(0.5, priceMult), avgElasticity)));
    const qualityEffect = 0.72 + (quality * 0.08) + (reputation / 400);

    return pop * perCapitaBase * (city?.wealth || 1.0) * priceEffect * qualityEffect * salesSpeedMult;
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = POPULATION_ECONOMY;
}
