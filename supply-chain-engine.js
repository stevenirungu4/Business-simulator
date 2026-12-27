// supply-chain-engine.js — Sovereign Holding v0.11.0
// Quality Inheritance + Per-SKU Valuation + Internal Buffering & B2B Fallback

const SUPPLY_CHAIN_ENGINE = {
  computeProducedQuality(goodId, sectorId, state, recipes, labEngine) {
    const recipe = recipes[goodId];
    const factoryCap = labEngine.getFactoryQualityCap(sectorId, state);
    const goodBonus = labEngine.getGoodQualityBonus(goodId, state);
    const invQ = state.inventoryQuality || {};

    const inputEntries = Object.entries(recipe?.inputs || {});
    let avgInputQ = 10;
    if (inputEntries.length > 0) {
      let wSum = 0, qSum = 0;
      for (const [inId, qty] of inputEntries) {
        const q = (state.inventory[inId] || 0) > 0 ? (invQ[inId] || 10) : (recipes[inId]?.npcQ || 10);
        qSum += q * qty;
        wSum += qty;
      }
      avgInputQ = wSum > 0 ? qSum / wSum : 10;
    } else {
      avgInputQ = Math.min(100, 10 + goodBonus * 0.6);
    }

    const inherited = avgInputQ * 0.50 + factoryCap * 0.50 + goodBonus;
    return Math.max(5, Math.min(100, Number(inherited.toFixed(1))));
  },

  getSkuValuation(goodId, state, recipes) {
    const qty = Math.max(0, state.inventory?.[goodId] || 0);
    const r = recipes[goodId];
    if (!r || qty <= 0) return { qty: 0, unitValue: 0, totalValue: 0, quality: r?.npcQ || 10 };
    const spot = state.commodities?.[goodId]?.price ?? r.basePrice;
    const q = state.inventoryQuality?.[goodId] ?? r.npcQ;
    const qMult = 0.85 + (q / 100) * 0.65;
    const basis = Math.max(0, state.skuValuation?.[goodId] || 0);
    const totalValue = Math.max(basis * 0.5, qty * spot * qMult);
    return { qty, unitValue: totalValue / qty, totalValue, quality: q };
  },

  sellSkuPercentage(goodId, pct, state, recipes) {
    const clampedPct = Math.max(0, Math.min(1, Number(pct) || 0));
    const qty = Math.max(0, state.inventory?.[goodId] || 0);
    if (qty <= 0 || clampedPct <= 0) return { ok: false, soldQty: 0, payout: 0 };

    const { totalValue } = this.getSkuValuation(goodId, state, recipes);
    const payout = totalValue * clampedPct;
    const soldQty = qty * clampedPct;

    state.inventory[goodId] = Math.max(0, qty - soldQty);
    if (state.skuValuation) {
      state.skuValuation[goodId] = Math.max(0, (state.skuValuation[goodId] || 0) * (1 - clampedPct));
    }
    state.cash = (state.cash || 0) + payout;
    if (state.marketPressure) {
      state.marketPressure[goodId] = (state.marketPressure[goodId] || 0) - soldQty * 0.004;
    }
    return { ok: true, soldQty, payout };
  },

  consumeInputsWithFallback(goodId, unitsToMake, state, recipes, freightMult = 1.0) {
    const recipe = recipes[goodId];
    if (!recipe || !recipe.inputs || unitsToMake <= 0) {
      return { internalUsed: 0, b2bBought: 0, totalCost: 0, freightCost: 0 };
    }

    let internalUsed = 0, b2bBought = 0, totalCost = 0, freightCost = 0;
    for (const [inId, qtyPerUnit] of Object.entries(recipe.inputs)) {
      const needed = qtyPerUnit * unitsToMake;
      const avail = Math.max(0, state.inventory[inId] || 0);
      const fromInternal = Math.min(avail, needed);
      const shortfall = Math.max(0, needed - fromInternal);

      if (avail > 0 && fromInternal > 0 && state.skuValuation) {
        const frac = fromInternal / avail;
        state.skuValuation[inId] = Math.max(0, (state.skuValuation[inId] || 0) * (1 - frac));
      }
      state.inventory[inId] = avail - fromInternal;
      internalUsed += fromInternal;

      const spotPrice = state.commodities?.[inId]?.price ?? (recipes[inId]?.basePrice || 1.0);
      const mass = recipes[inId]?.mass || 1.0;

      freightCost += fromInternal * mass * 0.04 * freightMult;
      if (shortfall > 0) {
        b2bBought += shortfall;
        totalCost += shortfall * spotPrice;
        freightCost += shortfall * mass * 0.11 * freightMult;
        if (state.marketPressure) {
          state.marketPressure[inId] = (state.marketPressure[inId] || 0) + shortfall * 0.0015;
        }
      }
    }
    return { internalUsed, b2bBought, totalCost, freightCost };
  },

  tickDynamicMarkets(state, recipes) {
    if (!state.marketPressure) state.marketPressure = {};
    if (!state.commodities) state.commodities = {};

    for (const [id, r] of Object.entries(recipes)) {
      if (!state.commodities[id]) state.commodities[id] = { price: r.basePrice, prev: r.basePrice };
      const c = state.commodities[id];
      c.prev = c.price;

      const pressure = Math.max(-0.25, Math.min(0.25, state.marketPressure[id] || 0));
      const targetPrice = r.basePrice * (1 + pressure);
      c.price = Math.max(r.basePrice * 0.65, Math.min(r.basePrice * 1.55, c.price * 0.96 + targetPrice * 0.04));
      state.marketPressure[id] = pressure * 0.85;
    }
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SUPPLY_CHAIN_ENGINE;
}
