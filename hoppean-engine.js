// Pure math Hoppean / Austrian sound-money engine (NO DOM access)
const HOPPEAN_ENGINE = {
  executives: {
    coo: {
      id: "coo",
      title: "Chief Operating Officer",
      salaryPerDay: 1800,
      outputBonus: 0.12,
      spoilageReduction: 0.15,
      desc: "+12% daily output, -15% spoilage. Fixed overhead; cashflow drag when small."
    },
    cfo: {
      id: "cfo",
      title: "Chief Financial Officer",
      salaryPerDay: 2000,
      rateDiscount: 0.015,
      workingCapBonus: 0.08,
      desc: "-1.5% debt risk premium, tighter working capital. Pays off with scale/debt."
    },
    logistics_head: {
      id: "logistics_head",
      title: "Head of Logistics",
      salaryPerDay: 1500,
      freightDiscount: 0.15,
      desc: "-15% inter-city freight cost per unit mass. Best with multi-city B2B."
    },
    cmo: {
      id: "cmo",
      title: "Chief Marketing Officer",
      salaryPerDay: 1600,
      marketingLift: 0.18,
      desc: "+18% marketing effectiveness & reputation ceiling. Wasted if quality is low."
    }
  },

  marketFirms: [
    { ticker: "TXR", name: "Texas Rail Corp", sector: "logistics", cityId: "dal", totalShares: 1000, baseCashflow: 4200, riskPremium: 0.06, payoutRatio: 0.40 },
    { ticker: "GLS", name: "Great Lakes Steel", sector: "manufacturing", cityId: "chi", totalShares: 1000, baseCashflow: 5800, riskPremium: 0.07, payoutRatio: 0.35 },
    { ticker: "PGC", name: "Plains Grain Co", sector: "farming", cityId: "den", totalShares: 1000, baseCashflow: 2900, riskPremium: 0.055, payoutRatio: 0.45 },
    { ticker: "CEN", name: "Coastal Energy", sector: "oil_refinery", cityId: "atl", totalShares: 1000, baseCashflow: 6500, riskPremium: 0.075, payoutRatio: 0.30 },
    { ticker: "MRG", name: "Metro Retail Group", sector: "retail", cityId: "nyc", totalShares: 1000, baseCashflow: 3400, riskPremium: 0.065, payoutRatio: 0.50 }
  ],

  getRealRate(state) {
    const base = Math.max(0.03, Math.min(0.18, 0.06 / Math.max(0.25, state.savingsPool || 1.0)));
    const cfoActive = Boolean(state.executives?.cfo);
    return Math.max(0.025, base - (cfoActive ? 0.015 : 0));
  },

  getLiquidationInventoryValue(state, goodsCatalog) {
    let total = 0;
    for (const [id, g] of Object.entries(goodsCatalog || {})) {
      const qty = state.inventory?.[id] || 0;
      const spot = state.commodities?.[id]?.price || g.basePrice || 1;
      const haircut = g.spoilDays > 0 ? 0.55 : 0.85;
      total += qty * spot * haircut;
    }
    return total;
  },

  getImputedHoldingValuation(state, goodsCatalog, riskPremium = 0.06) {
    const hist = state.dailyHistory || [];
    const avgOpProfit = hist.length > 0
      ? hist.reduce((a, d) => a + (d.opProfit || 0), 0) / hist.length
      : (state.subsidiaries || []).reduce((a, s) => a + (s.lastProfit || 0), 0);
    const r = this.getRealRate(state) + riskPremium;
    const dcf = Math.max(0, (avgOpProfit * 360) / r);
    const invVal = this.getLiquidationInventoryValue(state, goodsCatalog);
    return Math.round(dcf + invVal + Math.max(0, state.cash || 0) - (state.debt || 0));
  },

  getMarketFirmSharePrice(firm, state) {
    const r = this.getRealRate(state) + firm.riskPremium;
    const firmVal = (firm.baseCashflow * 360) / r;
    const drift = state.marketDrift?.[firm.ticker] || 1.0;
    return Math.max(10, (firmVal * drift) / firm.totalShares);
  },

  getExecutivePayroll(state) {
    let sum = 0;
    for (const [id, ex] of Object.entries(this.executives)) {
      if (state.executives?.[id]) sum += ex.salaryPerDay;
    }
    return sum;
  },

  getSynergies(state, researchCatalog) {
    const subs = state.subsidiaries || [];
    const hasLogistics = subs.some(s => s.sector === "logistics");
    const hasFoodPlant = (cityId) => subs.some(s => s.cityId === cityId && s.sector === "food_plant");
    const hasLivestock = (cityId) => subs.some(s => s.cityId === cityId && (s.sector === "livestock" || s.sector === "ranch_meat"));
    const cities = [...new Set(subs.map(s => s.cityId))];

    const jitFreight = (state.researchLevels?.bom_yield || 0) >= 2 && hasLogistics;
    const playerQ = researchCatalog ? researchCatalog.getPlayerQualityPct(state.researchLevels?.quality_moat || 0) : 10;
    const brandPremium = playerQ >= 20 && (state.marketingBudget || 0) > 0;
    const coldChain = cities.some(c => hasFoodPlant(c) && hasLivestock(c));

    return {
      jitFreight,
      brandPremium,
      coldChain,
      freightMult: (jitFreight ? 0.90 : 1.0) * (state.executives?.logistics_head ? 0.85 : 1.0),
      spoilageMult: (coldChain ? 0.75 : 1.0) * (state.executives?.coo ? 0.85 : 1.0),
      outputMult: state.executives?.coo ? 1.12 : 1.0
    };
  },

  applyMarketingAndTruthCheck(state, researchCatalog) {
    const budget = Math.max(0, state.marketingBudget || 0);
    const cmoMult = state.executives?.cmo ? 1.18 : 1.0;
    const playerQ = researchCatalog ? researchCatalog.getPlayerQualityPct(state.researchLevels?.quality_moat || 0) : 10;
    const qualityGap = playerQ - 10; // vs 10% NPC baseline

    for (const sub of state.subsidiaries || []) {
      if (budget > 0) {
        const gain = Math.min(2.5, (budget / 2500) * cmoMult);
        if (qualityGap <= 0 && sub.reputation > 75) {
          // Hoppean truth check: marketing junk causes faster reputation decay
          sub.reputation = Math.max(25, sub.reputation - 0.8);
        } else {
          sub.reputation = Math.min(100, sub.reputation + gain * (0.4 + Math.min(1.0, qualityGap / 20)));
        }
      } else {
        sub.reputation = Math.max(40, sub.reputation - 0.15);
      }
    }
    return budget;
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = HOPPEAN_ENGINE;
}
