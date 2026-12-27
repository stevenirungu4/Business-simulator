// hoppean-engine.js — Sovereign Holding v0.12.0 (Market-Native, No Gov/Tax)
// Day-based receivership, equity buybacks, scale-gated executives, canonical synergies & marketing ledger.

const HOPPEAN_ENGINE = {
  executiveSalaries: {
    coo: 1800,
    cfo: 2000,
    logistics_head: 1500,
    cmo: 1600
  },

  getExecutivePayroll(state) {
    const execs = state?.executives || {};
    let total = 0;
    for (const [role, active] of Object.entries(execs)) {
      if (active) total += this.executiveSalaries[role] || 0;
    }
    return total;
  },

  canEmployExecutives(state) {
    const subs = state?.subsidiaries || [];
    const hist = state?.dailyHistory || [];
    const avgProfit = hist.length
      ? hist.reduce((sum, d) => sum + (d.opProfit || 0), 0) / hist.length
      : 0;
    return subs.length >= 4 || avgProfit >= 12000;
  },

  getRealRate(state) {
    const pool = Math.max(0.25, Math.min(2.5, Number(state?.savingsPool ?? 1.0)));
    return Math.max(0.025, Math.min(0.22, 0.06 / pool));
  },

  getSynergies(state) {
    const subs = state?.subsidiaries || [];
    const execs = state?.executives || {};
    const hasLogistics = subs.some(s => s.sector === "logistics");
    const byCity = {};
    for (const s of subs) {
      byCity[s.cityId] = byCity[s.cityId] || new Set();
      byCity[s.cityId].add(s.sector);
    }
    const hasColdChain = Object.values(byCity).some(
      set => set.has("food_plant") && set.has("livestock")
    );

    const outputMult = execs.coo ? 1.12 : 1.0;
    const spoilageMult = (execs.coo ? 0.85 : 1.0) * (hasColdChain ? 0.75 : 1.0);
    const freightMult = (execs.logistics_head ? 0.88 : 1.0) * (hasLogistics ? 0.90 : 1.0);

    return { outputMult, spoilageMult, freightMult, hasLogistics, hasColdChain };
  },

  // Canonical synergy & overhead owner (reconciles LAB_RD_ENGINE shared services once).
  getCanonicalModifiers(state, labEngine) {
    const syn = this.getSynergies(state);
    const shared = labEngine?.getSharedServicesSummary
      ? labEngine.getSharedServicesSummary(state)
      : { overheadDiscount: 0, retailMarginBonus: 0, dailySharedFee: 0 };

    const marketingBudget = Math.max(0, Number(state?.marketingBudget) || 0);
    const cmoMult = state?.executives?.cmo ? 1.18 : 1.0;
    const marketingLift = marketingBudget > 0
      ? Math.min(1.25, 1 + Math.log1p(marketingBudget / 1500) * 0.08 * cmoMult)
      : 1.0;

    return {
      outputMult: syn.outputMult * marketingLift,
      spoilageMult: syn.spoilageMult,
      freightMult: Math.max(0.5, syn.freightMult * (1 - (shared.overheadDiscount || 0))),
      retailMarginBonus: shared.retailMarginBonus || 0,
      dailySharedFee: shared.dailySharedFee || 0,
      marketingBudget
    };
  },

  // Continuous-time (day-based) receivership: 14 negative-cash days; 3 positive days to exit.
  getDayBasedBankruptcyState(state, dailyNetCash, dtDays = 1) {
    state.negativeCashDays = state.negativeCashDays || 0;
    state.recoveryDays = state.recoveryDays || 0;
    state.inReceivership = Boolean(state.inReceivership);

    const d = Math.max(0, Number(dtDays) || 0);
    if ((state.cash || 0) < 0 && dailyNetCash < 0) {
      state.negativeCashDays += d;
      state.recoveryDays = 0;
      if (state.negativeCashDays >= 14) state.inReceivership = true;
    } else if ((state.cash || 0) >= 0) {
      state.negativeCashDays = 0;
      if (state.inReceivership) {
        state.recoveryDays += d;
        if (state.recoveryDays >= 3) state.inReceivership = false;
      }
    }
    return {
      inReceivership: state.inReceivership,
      negativeCashDays: state.negativeCashDays
    };
  },

  // Equity buyback to rectify dilution via retained earnings (10% market premium).
  buybackEquity(state, pct, valuation) {
    const share = Math.max(0, Math.min(25, Number(pct) || 0));
    const equityPct = Number.isFinite(state.equityPct) ? state.equityPct : 100;
    const missing = Math.max(0, 100 - equityPct);
    const actualPct = Math.min(share, missing);
    if (actualPct <= 0 || !(valuation > 0)) return { ok: false, reason: "no_equity_to_buyback" };

    const cost = valuation * (actualPct / 100) * 1.1;
    if ((state.cash || 0) < cost) return { ok: false, reason: "insufficient_liquidity", cost };

    state.cash -= cost;
    state.equityPct = equityPct + actualPct;
    return { ok: true, cost, equityPct: state.equityPct };
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = HOPPEAN_ENGINE;
}
