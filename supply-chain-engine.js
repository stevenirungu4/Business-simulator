// Pure math supply chain engine (NO DOM access)
const SUPPLY_CHAIN_ENGINE = {
  resolveInputs(sub, sector, state, goodsCatalog, researchCatalog) {
    const bom = sector.bom || {};
    const bomMult = researchCatalog ? researchCatalog.getBomCostMult(state.researchLevels?.bom_yield || 0) : 1;
    const useInternal = sub.supplySource === "internal";

    let totalInputCost = 0;
    let totalFreightCost = 0;
    let internalTransfers = 0;
    let npcPurchases = 0;

    for (const [goodId, weight] of Object.entries(bom)) {
      const good = goodsCatalog[goodId] || { basePrice: 1.0, mass: 1.0 };
      const spot = (state.commodities && state.commodities[goodId]?.price) || good.basePrice;
      const unitsNeeded = weight * (sector.dailyOutput || 100) * 0.25 * bomMult;

      const availInternal = (state.inventory && state.inventory[goodId]) || 0;
      if (useInternal && availInternal >= unitsNeeded) {
        state.inventory[goodId] = Math.max(0, availInternal - unitsNeeded);
        totalInputCost += unitsNeeded * spot * 0.88; // internal transfer at cost/discount
        internalTransfers += unitsNeeded;
      } else {
        // NPC wholesale backstop (prevents Day 1 deadlocks at a margin penalty)
        const penalty = sector.npcWholesalePenalty || 1.15;
        totalInputCost += unitsNeeded * spot * penalty;
        npcPurchases += unitsNeeded;
      }
      totalFreightCost += unitsNeeded * good.mass * 0.08;
    }

    return {
      totalInputCost,
      totalFreightCost,
      internalTransfers: Math.round(internalTransfers),
      npcPurchases: Math.round(npcPurchases)
    };
  },

  applyProductionAndSpoilage(sub, sector, state, goodsCatalog) {
    const outId = sector.outputGood;
    if (!outId || !state.inventory) return 0;

    const produced = (sector.dailyOutput || 100) * (0.85 + sub.quality * 0.06);
    state.inventory[outId] = (state.inventory[outId] || 0) + produced;

    // Spoilage check for perishable goods
    const good = goodsCatalog[outId];
    if (good && good.spoilDays > 0) {
      const spoilRate = Math.min(0.15, 1 / (good.spoilDays * 1.5));
      state.inventory[outId] = Math.max(0, state.inventory[outId] * (1 - spoilRate));
    }
    return produced;
  }
};
