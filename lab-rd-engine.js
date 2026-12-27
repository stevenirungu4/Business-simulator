// lab-rd-engine.js — Sovereign Holding v0.12.1
// Dual R&D Architecture (Virtonomics Factory Tech + Ticarium Goods Quality)
// + Google-style Lab Compute Cluster & Tata-style Hub Shared Services
// + Legacy RESEARCH_CATALOG global tracks (sales_speed, bom_yield, quality_moat) folded in.

const LAB_RD_ENGINE = {
  npcBaselinePct: 10,

  // Folded from research-catalog.js (global holding-level tracks)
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

  defaultLabState() {
    return {
      labLevel: 1,
      scientists: 5,
      computeClusterLevel: 0,
      factoryTech: {},
      goodsQuality: {},
      globalTracks: { sales_speed: 0, bom_yield: 0, quality_moat: 0 },
      activeProject: null
    };
  },

  ensureState(state) {
    if (!state.lab) state.lab = this.defaultLabState();
    if (!state.lab.factoryTech) state.lab.factoryTech = {};
    if (!state.lab.goodsQuality) state.lab.goodsQuality = {};
    if (!state.lab.globalTracks) {
      state.lab.globalTracks = { sales_speed: 0, bom_yield: 0, quality_moat: 0 };
    } else {
      for (const k of Object.keys(this.tracks)) {
        if (typeof state.lab.globalTracks[k] !== "number") state.lab.globalTracks[k] = 0;
      }
    }
    if (typeof state.lab.computeClusterLevel !== "number") state.lab.computeClusterLevel = 0;
    if (typeof state.lab.labLevel !== "number" || state.lab.labLevel < 1) state.lab.labLevel = 1;
    if (typeof state.lab.scientists !== "number" || state.lab.scientists < 0) state.lab.scientists = 0;
    return state.lab;
  },

  // --- Folded RESEARCH_CATALOG helpers ---
  getTrackUpgradeCost(trackId, currentLevel) {
    const t = this.tracks[trackId];
    if (!t || currentLevel >= t.maxLevel) return null;
    return Math.round(t.baseCost * Math.pow(t.costGrowth, currentLevel));
  },

  getSalesSpeedMult(levelOrState) {
    const level = typeof levelOrState === "object"
      ? (this.ensureState(levelOrState).globalTracks.sales_speed || 0)
      : (levelOrState || 0);
    return 1 + level * this.tracks.sales_speed.perLevel;
  },

  getBomCostMult(levelOrState) {
    const level = typeof levelOrState === "object"
      ? (this.ensureState(levelOrState).globalTracks.bom_yield || 0)
      : (levelOrState || 0);
    return Math.max(0.55, 1 - level * this.tracks.bom_yield.perLevel);
  },

  getPlayerQualityPct(levelOrState) {
    const level = typeof levelOrState === "object"
      ? (this.ensureState(levelOrState).globalTracks.quality_moat || 0)
      : (levelOrState || 0);
    return this.npcBaselinePct + level * this.tracks.quality_moat.perLevel;
  },

  upgradeGlobalTrack(state, trackId) {
    const lab = this.ensureState(state);
    const t = this.tracks[trackId];
    if (!t) return { ok: false, reason: "Unknown research track." };
    const cur = lab.globalTracks[trackId] || 0;
    if (cur >= t.maxLevel) return { ok: false, reason: "Track already at max level." };
    const cost = this.getTrackUpgradeCost(trackId, cur);
    if ((state.cash || 0) < cost) return { ok: false, reason: `Need $${cost.toLocaleString()} cash.` };
    state.cash -= cost;
    lab.globalTracks[trackId] = cur + 1;
    return { ok: true, trackId, level: cur + 1, cost };
  },

  // --- Existing Dual R&D helpers (enhanced with quality_moat baseline) ---
  getFactorySpeedMult(sectorId, state) {
    const lvl = this.ensureState(state).factoryTech[sectorId] || 0;
    return 1 + lvl * 0.10;
  },

  getFactoryQualityCap(sectorId, state) {
    const lvl = this.ensureState(state).factoryTech[sectorId] || 0;
    const moatBonus = (this.ensureState(state).globalTracks.quality_moat || 0) * this.tracks.quality_moat.perLevel;
    return Math.min(100, 12 + lvl * 5.5 + moatBonus);
  },

  getGoodQualityBonus(goodId, state) {
    const lvl = this.ensureState(state).goodsQuality[goodId] || 0;
    return lvl * 3.5;
  },

  getGoodPriceCapMult(goodId, state) {
    const lvl = this.ensureState(state).goodsQuality[goodId] || 0;
    return Math.min(3.0, 1.0 + lvl * 0.12);
  },

  hasMatchingUnit(sectorId, state) {
    return (state.subsidiaries || []).some(s => s.sector === sectorId);
  },

  getProjectCost(kind, currentLvl) {
    const base = kind === "factory" ? 28000 : 18000;
    return Math.round(base * Math.pow(1.42, currentLvl));
  },

  getComputeClusterCost(currentLvl) {
    return Math.round(55000 * Math.pow(1.65, currentLvl));
  },

  getComputeSpeedMult(state) {
    const cLvl = this.ensureState(state).computeClusterLevel || 0;
    return 1 + cLvl * 0.22;
  },

  getProjectSpeedPerMin(state) {
    const lab = this.ensureState(state);
    const base = 1.2 + lab.labLevel * 0.8 + lab.scientists * 0.18;
    return base * this.getComputeSpeedMult(state);
  },

  getSharedServicesSummary(state) {
    const subs = state.subsidiaries || [];
    const byCity = {};
    for (const s of subs) {
      byCity[s.cityId] = (byCity[s.cityId] || 0) + 1;
    }
    const activeHubs = Object.entries(byCity).filter(([, count]) => count >= 3);
    const hubCount = activeHubs.length;
    const overheadDiscount = Math.min(0.25, hubCount * 0.06);
    const retailMarginBonus = Math.min(0.12, hubCount * 0.03);
    const dailySharedFee = activeHubs.reduce((sum, [, count]) => sum + count * 180, 0);
    return { activeHubs, hubCount, overheadDiscount, retailMarginBonus, dailySharedFee };
  },

  startProject(state, kind, targetId) {
    const lab = this.ensureState(state);
    if (lab.activeProject) return { ok: false, reason: "A research project is already running." };

    const curLvl = kind === "factory" ? (lab.factoryTech[targetId] || 0) : (lab.goodsQuality[targetId] || 0);
    const nextLvl = curLvl + 1;

    if (kind === "factory" && nextLvl >= 5 && !this.hasMatchingUnit(targetId, state)) {
      return { ok: false, reason: `Build a matching ${targetId} unit first (Tech 5+ Industrial Testing gate).` };
    }

    const cost = this.getProjectCost(kind, curLvl);
    if (state.cash < cost) return { ok: false, reason: `Need $${cost.toLocaleString()} cash.` };

    state.cash -= cost;
    lab.activeProject = { kind, targetId, targetLvl: nextLvl, cost, stage: 1, progress: 0 };
    return { ok: true, project: lab.activeProject };
  },

  tickMinutes(state, minutes) {
    const lab = this.ensureState(state);
    const p = lab.activeProject;
    if (!p || minutes <= 0) return null;

    p.progress += this.getProjectSpeedPerMin(state) * minutes;
    if (p.progress < 34) p.stage = 1;
    else if (p.progress < 68) p.stage = 2;
    else p.stage = 3;

    if (p.progress >= 100) {
      if (p.kind === "factory") lab.factoryTech[p.targetId] = p.targetLvl;
      else lab.goodsQuality[p.targetId] = p.targetLvl;
      const completed = { ...p };
      lab.activeProject = null;
      return completed;
    }
    return null;
  },

  getStageLabel(stage) {
    if (stage === 1) return "Stage 1: Preliminary";
    if (stage === 2) return "Stage 2: Hypothesis";
    return "Stage 3: Industrial Testing";
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = LAB_RD_ENGINE;
}
