// balance-sim.js — Standalone headless balance harness for Sovereign Holding v0.12.0
const HOPPEAN = typeof require !== "undefined" ? require("./hoppean-engine.js") : HOPPEAN_ENGINE;

function runScenario({
  name,
  days = 90,
  debt = 0,
  equityPct = 100,
  hireCoo = false,
  hireCfo = false,
  marketingBudget = 0,
  saleHours = 12,
  savingsPool = 1.0,
  buybackTranchePct = 0,
  valuation = 1200000
}) {
  const state = {
    cash: 250000,
    savingsPool,
    equityPct,
    marketingBudget,
    subsidiaries: [{ id: "sub-1", sector: "retail_grocery", cityId: "dal" }],
    executives: {
      coo: Boolean(hireCoo),
      cfo: Boolean(hireCfo),
      logistics_head: false,
      cmo: false
    },
    dailyHistory: []
  };

  const hoursFactor = Math.pow(Math.max(6, Math.min(24, saleHours)) / 12, 0.45);
  const starterDailyNet = (5200 * 1.4 - 2500 * 0.9) * (0.7 + 12 * 0.025) - 180;

  let minCash = state.cash;
  let maxCash = state.cash;
  let bankruptDay = null;
  let remainingDebt = debt;

  for (let d = 1; d <= days; d++) {
    state.savingsPool = Math.max(0.25, Math.min(1.8, savingsPool + Math.sin(d / 7) * 0.03));
    const mods = HOPPEAN.getCanonicalModifiers(state, null);
    const realRate = HOPPEAN.getRealRate(state);
    const opProfit =
      starterDailyNet * hoursFactor * mods.outputMult * (1 + d * 0.004)
      - HOPPEAN.getExecutivePayroll(state)
      - mods.marketingBudget;

    const interest = remainingDebt * (realRate / 360);
    const netCash = opProfit - interest;

    if (remainingDebt > 0 && state.cash > 75000 && netCash > 0) {
      const pay = Math.min(remainingDebt, (state.cash - 75000) * 0.35);
      remainingDebt -= pay;
      state.cash -= pay;
    }

    state.cash += netCash * ((state.equityPct ?? 100) / 100);
    state.dailyHistory.push({ day: d, opProfit, netCash });

    if (buybackTranchePct > 0 && d % 15 === 0) {
      HOPPEAN.buybackEquity(state, buybackTranchePct, valuation);
    }

    const bk = HOPPEAN.getDayBasedBankruptcyState(state, netCash, 1);
    if (bk.inReceivership && bankruptDay === null) bankruptDay = d;
    if (state.cash < minCash) minCash = state.cash;
    if (state.cash > maxCash) maxCash = state.cash;
  }

  return {
    name,
    finalCash: Math.round(state.cash),
    minCash: Math.round(minCash),
    maxCash: Math.round(maxCash),
    remainingDebt: Math.round(remainingDebt),
    finalEquityPct: Number((state.equityPct ?? 100).toFixed(1)),
    bankruptDay
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { runScenario };
}
