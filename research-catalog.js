const RESEARCH_CATALOG = {
  npcBaselinePct: 10,
  tracks: {
    sales_speed: {
      label: "Sales Velocity & Turnover",
      desc: "Raises how fast retail shops clear inventory into local demand.",
      baseCost: 25000,
      costGrowth: 1.55,
      perLevel: 0.08,
      maxLevel: 20
    },
    bom_yield: {
      label: "BOM Yield & Efficiency",
      desc: "Reduces raw/intermediate input waste across factories, farms, and mines.",
      baseCost: 35000,
      costGrowth: 1.60,
      perLevel: 0.025,
      maxLevel: 15
    },
    quality_moat: {
      label: "Quality & Process R&D",
      desc: "Pushes your output quality above the 10% NPC baseline.",
      baseCost: 40000,
      costGrowth: 1.65,
      perLevel: 2,
      maxLevel: 20
    }
  },

  getUpgradeCost(trackId, currentLevel) {
    const t = this.tracks[trackId];
    if (!t || currentLevel >= t.maxLevel) return null;
    return Math.round(t.baseCost * Math.pow(t.costGrowth, currentLevel));
  },

  getSalesSpeedMult(level) {
    return 1 + (level || 0) * this.tracks.sales_speed.perLevel;
  },

  getBomCostMult(level) {
    return Math.max(0.55, 1 - (level || 0) * this.tracks.bom_yield.perLevel);
  },

  getPlayerQualityPct(level) {
    return this.npcBaselinePct + (level || 0) * this.tracks.quality_moat.perLevel;
  }
};
