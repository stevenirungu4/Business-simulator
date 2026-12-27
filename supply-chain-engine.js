// supply-chain-engine.js — Sovereign Holding v0.9.0
// Implements:
//   - Quality Inheritance (weighted input Q + Virtonomics factory tech cap + Ticarium good Q)
//   - Internal Buffering & B2B Fallback (pulls from warehouse first, buys shortfall on spot market)
//   - Dynamic Input Markets (surplus raw goods raise local supply & gently nudge spot prices)

const SUPPLY_CHAIN_ENGINE = {
  // Compute inherited quality for a produced good from its BOM inputs, factory tech, and good R&D
  computeProducedQuality(goodId, sectorId, state, recipes, labEngine) {
    const recipe = recipes[goodId];
    const factoryCap = labEngine.getFactoryQualityCap(sectorId, state);
    const goodBonus = labEngine.getGoodQualityBonus(goodId, state);
    const invQ = state.inventoryQuality || {};

    let inputEntries = Object.entries(recipe?.inputs || {});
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

    // Quality Inheritance blend: 50% inputs, 50% factory tech cap + direct Ticarium good Q bonus
    const inherited = avgInputQ * 0.50 + factoryCap * 0.50 + goodBonus;
    return Math.max(5, Math.min(100, Number(inherited.toFixed(1))));
  },

  // Pull inputs from internal warehouse buffer first; automatically fall back to NPC spot market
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

      state.inventory[inId] = avail - fromInternal;
      internalUsed += fromInternal;

      const spotPrice = state.commodities?.[inId]?.price ?? (recipes[inId]?.basePrice || 1.0);
      const mass = recipes[inId]?.mass || 1.0;

      // Internal freight is 35% of external B2B freight
      freightCost += fromInternal * mass * 0.04 * freightMult;
      if (shortfall > 0) {
        b2bBought += shortfall;
        totalCost += shortfall * spotPrice;
        freightCost += shortfall * mass * 0.11 * freightMult;
        // Dynamic Input Market: buying from spot nudges demand pressure slightly up
        if (state.marketPressure) {
          state.marketPressure[inId] = (state.marketPressure[inId] || 0) + shortfall * 0.002;
        }
      }
    }
    return { internalUsed, b2bBought, totalCost, freightCost };
  },

  // Dynamic Input Markets: gently adjust spot prices based on rolling supply/demand pressure
  tickDynamicMarkets(state, recipes) {
    if (!state.marketPressure) state.marketPressure = {};
    if (!state.commodities) state.commodities = {};

    for (const [id, r] of Object.entries(recipes)) {
      if (!state.commodities[id]) state.commodities[id] = { price: r.basePrice, prev: r.basePrice };
      const c = state.commodities[id];
      c.prev = c.price;

      const pressure = Math.max(-0.25, Math.min(0.25, state.marketPressure[id] || 0));
      const targetPrice = r.basePrice * (1 + pressure);
      // Mean-revert smoothly toward target
      c.price = Math.max(r.basePrice * 0.65, Math.min(r.basePrice * 1.55, c.price * 0.96 + targetPrice * 0.04));
      state.marketPressure[id] = pressure * 0.85;
    }
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SUPPLY_CHAIN_ENGINE;
}
