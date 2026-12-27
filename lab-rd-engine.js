// lab-rd-engine.js — Sovereign Holding v0.9.0
// Dual R&D Architecture combining Virtonomics (Factory Tech) + Ticarium (Goods Quality).
//
// 1. FACTORY TECH (Virtonomics-style):
//    - Applies industry-wide to ALL owned units of a sector type.
//    - Speeds up manufacturing output rate (+10% speed/level) & raises the
//      manufacturing quality cap (+5.5% ceiling/level).
//    - Tech 5+ requires owning at least one matching factory/mine (Industrial Testing gate).
//
// 2. GOODS QUALITY (Ticarium-style):
//    - Applies to individual SKUs/goods (e.g., bread, smartphones, cars, jewelry).
//    - Directly boosts the quality of goods sold to customers (+3.5% Q/level) and
//      unlocks higher price tolerance (up to 3x ceiling at max level, like Legend products).
//    - Uses timed R&D projects accelerated by Lab Level & Scientists.

const LAB_RD_ENGINE = {
  defaultLabState() {
    return {
      labLevel: 1,
      scientists: 5,
      factoryTech: {},      // { sectorId: level }
      goodsQuality: {},     // { goodId: level }
      activeProject: null   // { kind: 'factory'|'good', targetId, stage: 1|2|3, progress: 0..100, cost, targetLvl }
    };
  },

  ensureState(state) {
    if (!state.lab) state.lab = this.defaultLabState();
    if (!state.lab.factoryTech) state.lab.factoryTech = {};
    if (!state.lab.goodsQuality) state.lab.goodsQuality = {};
    return state.lab;
  },

  // Effective manufacturing speed multiplier from Virtonomics Factory Tech
  getFactorySpeedMult(sectorId, state) {
    const lvl = this.ensureState(state).factoryTech[sectorId] || 0;
    return 1 + lvl * 0.10;
  },

  // Effective manufacturing quality ceiling from Virtonomics Factory Tech
  getFactoryQualityCap(sectorId, state) {
    const lvl = this.ensureState(state).factoryTech[sectorId] || 0;
    return Math.min(100, 12 + lvl * 5.5);
  },

  // Effective Ticarium per-SKU quality bonus & price-tolerance multiplier
  getGoodQualityBonus(goodId, state) {
    const lvl = this.ensureState(state).goodsQuality[goodId] || 0;
    return lvl * 3.5;
  },
  getGoodPriceCapMult(goodId, state) {
    const lvl = this.ensureState(state).goodsQuality[goodId] || 0;
    return Math.min(3.0, 1.0 + lvl * 0.12);
  },

  // Check if Virtonomics Tech 5+ Industrial Testing gate is satisfied
  hasMatchingUnit(sectorId, state) {
    return (state.subsidiaries || []).some(s => s.sector === sectorId);
  },

  getProjectCost(kind, currentLvl) {
    const base = kind === "factory" ? 28000 : 18000;
    return Math.round(base * Math.pow(1.42, currentLvl));
  },

  getProjectSpeedPerMin(state) {
    const lab = this.ensureState(state);
    // Scales with labLevel and scientists so players can invest to speed up timers
    return 1.2 + lab.labLevel * 0.8 + lab.scientists * 0.18;
  },

  startProject(state, kind, targetId) {
    const lab = this.ensureState(state);
    if (lab.activeProject) return { ok: false, reason: "A research project is already running." };

    const curLvl = kind === "factory" ? (lab.factoryTech[targetId] || 0) : (lab.goodsQuality[targetId] || 0);
    const nextLvl = curLvl + 1;

    // Virtonomics rule: Factory Tech 5+ requires owning a matching factory/mine for Stage 3 Industrial Testing
    if (kind === "factory" && nextLvl >= 5 && !this.hasMatchingUnit(targetId, state)) {
      return { ok: false, reason: `Build a matching ${targetId} unit first (Tech 5+ Industrial Testing gate).` };
    }

    const cost = this.getProjectCost(kind, curLvl);
    if (state.cash < cost) return { ok: false, reason: `Need $${cost.toLocaleString()} cash.` };

    state.cash -= cost;
    lab.activeProject = {
      kind, targetId, targetLvl: nextLvl, cost,
      stage: 1, // 1: Preliminary, 2: Hypothesis, 3: Industrial Testing
      progress: 0
    };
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
      if (p.kind === "factory") {
        lab.factoryTech[p.targetId] = p.targetLvl;
      } else {
        lab.goodsQuality[p.targetId] = p.targetLvl;
      }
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
