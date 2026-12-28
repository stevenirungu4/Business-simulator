// staff-engine.js — Sovereign Holding v0.12.2
// Pure-math HR & staffing engine (NO DOM access).
// Designed for per-subsidiary Virtonomics-style staffing AND future airline crew/ground-ops readiness.

const STAFF_ENGINE = {
  baseDailyWageByCategory: {
    retail: 140,
    farms: 120,
    livestock: 130,
    manufacturing: 175,
    mining: 200,
    aviation: 320
  },

  baseHeadcountByCategory: {
    retail: 12,
    farms: 18,
    livestock: 16,
    manufacturing: 28,
    mining: 34,
    aviation: 45
  },

  defaultStaffState() {
    return {
      cityWageIndex: 1.0,
      trainingPoolBudget: 0,
      aviationReady: {
        pilots: 0,
        cabinCrew: 0,
        groundOps: 0,
        dispatchers: 0
      }
    };
  },

  ensureSubsidiaryStaff(sub, category = "retail") {
    if (!sub || typeof sub !== "object") {
      return { headcount: 0, wageMult: 1.0, qualification: 50, morale: 80 };
    }
    const req = this.baseHeadcountByCategory[category] || 12;
    if (typeof sub.headcount !== "number" || !Number.isFinite(sub.headcount)) sub.headcount = req;
    if (typeof sub.wageMult !== "number" || !Number.isFinite(sub.wageMult)) sub.wageMult = 1.0;
    if (typeof sub.qualification !== "number" || !Number.isFinite(sub.qualification)) sub.qualification = 50;
    if (typeof sub.morale !== "number" || !Number.isFinite(sub.morale)) sub.morale = 80;
    return {
      headcount: sub.headcount,
      wageMult: sub.wageMult,
      qualification: sub.qualification,
      morale: sub.morale
    };
  },

  getRequiredHeadcount(sub, category = "retail") {
    const base = this.baseHeadcountByCategory[category] || 12;
    const tierMult = Math.max(1, Number(sub?.tier || sub?.level || 1));
    return Math.round(base * tierMult);
  },

  getSubStaffMetrics(sub, category = "retail", cityWealth = 1.0) {
    const st = this.ensureSubsidiaryStaff(sub, category);
    const req = this.getRequiredHeadcount(sub, category);
    const baseWage = this.baseDailyWageByCategory[category] || 140;
    const dailyWagePerHead = baseWage * Math.max(0.5, cityWealth) * Math.max(0.6, st.wageMult);
    const dailyPayroll = st.headcount * dailyWagePerHead;

    const staffingRatio = req > 0 ? st.headcount / req : 1;
    const coverageMult = Math.max(0.25, Math.min(1.2, 0.45 + staffingRatio * 0.6));
    const qualMult = 0.75 + (st.qualification / 100) * 0.45;
    const moraleMult = 0.75 + (st.morale / 100) * 0.35;
    const productivityMult = Number((coverageMult * qualMult * moraleMult).toFixed(3));

    return {
      headcount: st.headcount,
      requiredHeadcount: req,
      staffingRatio: Number(staffingRatio.toFixed(2)),
      wageMult: st.wageMult,
      qualification: st.qualification,
      morale: st.morale,
      dailyPayroll,
      productivityMult
    };
  },

  getCompanySummary(subsidiaries = [], sectorsCatalog = {}, cities = []) {
    const cityMap = Object.fromEntries((cities || []).map(c => [c.id, c]));
    let totalHeadcount = 0;
    let totalRequired = 0;
    let totalDailyPayroll = 0;
    let weightedQualSum = 0;
    let weightedMoraleSum = 0;
    const byCategory = {};

    for (const sub of subsidiaries || []) {
      const sec = sectorsCatalog?.[sub.sector] || {};
      const cat = sec.category || "retail";
      const city = cityMap[sub.cityId];
      const m = this.getSubStaffMetrics(sub, cat, city?.wealth || 1.0);

      totalHeadcount += m.headcount;
      totalRequired += m.requiredHeadcount;
      totalDailyPayroll += m.dailyPayroll;
      weightedQualSum += m.qualification * Math.max(1, m.headcount);
      weightedMoraleSum += m.morale * Math.max(1, m.headcount);

      if (!byCategory[cat]) {
        byCategory[cat] = { category: cat, units: 0, headcount: 0, required: 0, dailyPayroll: 0, avgQual: 0 };
      }
      byCategory[cat].units += 1;
      byCategory[cat].headcount += m.headcount;
      byCategory[cat].required += m.requiredHeadcount;
      byCategory[cat].dailyPayroll += m.dailyPayroll;
      byCategory[cat].avgQual += m.qualification;
    }

    for (const entry of Object.values(byCategory)) {
      entry.avgQual = entry.units ? Number((entry.avgQual / entry.units).toFixed(1)) : 0;
    }

    const denom = Math.max(1, totalHeadcount);
    return {
      totalHeadcount,
      totalRequired,
      totalDailyPayroll,
      avgQualification: Number((weightedQualSum / denom).toFixed(1)),
      avgMorale: Number((weightedMoraleSum / denom).toFixed(1)),
      byCategory
    };
  },

  adjustHeadcount(sub, delta, category = "retail") {
    const st = this.ensureSubsidiaryStaff(sub, category);
    const next = Math.max(0, Math.round(st.headcount + Number(delta || 0)));
    sub.headcount = next;
    return next;
  },

  setWageMult(sub, wageMult, category = "retail") {
    this.ensureSubsidiaryStaff(sub, category);
    const clamped = Math.max(0.6, Math.min(1.8, Number(wageMult) || 1.0));
    sub.wageMult = Number(clamped.toFixed(2));
    return sub.wageMult;
  },

  getTrainingCost(sub, category = "retail") {
    const st = this.ensureSubsidiaryStaff(sub, category);
    const base = this.baseDailyWageByCategory[category] || 140;
    return Math.round(Math.max(1, st.headcount) * base * 3.5 * (1 + st.qualification / 100));
  },

  trainStaff(sub, category = "retail", gain = 6) {
    const st = this.ensureSubsidiaryStaff(sub, category);
    sub.qualification = Math.min(100, Number((st.qualification + gain).toFixed(1)));
    sub.morale = Math.min(100, Number((st.morale + 2).toFixed(1)));
    return sub.qualification;
  },

  tickStaffMorale(subsidiaries = [], sectorsCatalog = {}, cities = [], dtDays = 1) {
    const cityMap = Object.fromEntries((cities || []).map(c => [c.id, c]));
    const d = Math.max(0, Number(dtDays) || 0);
    for (const sub of subsidiaries || []) {
      const sec = sectorsCatalog?.[sub.sector] || {};
      const cat = sec.category || "retail";
      const city = cityMap[sub.cityId];
      const m = this.getSubStaffMetrics(sub, cat, city?.wealth || 1.0);
      const targetMorale = m.wageMult >= 1.05 ? 92 : m.wageMult >= 0.95 ? 80 : 62;
      sub.morale = Math.max(25, Math.min(100, sub.morale + (targetMorale - sub.morale) * Math.min(1, d * 0.25)));
    }
  },

  getAirlineReadiness(subsidiaries = [], sectorsCatalog = {}) {
    const airUnits = (subsidiaries || []).filter(s => sectorsCatalog?.[s.sector]?.category === "aviation");
    if (!airUnits.length) return { unlocked: false, readinessPct: 0, units: 0, totalCrew: 0 };
    let totalCrew = 0;
    let qualSum = 0;
    for (const u of airUnits) {
      const st = this.ensureSubsidiaryStaff(u, "aviation");
      totalCrew += st.headcount;
      qualSum += st.qualification;
    }
    const avgQ = qualSum / airUnits.length;
    return {
      unlocked: true,
      readinessPct: Math.min(100, Math.round((totalCrew / (airUnits.length * 45)) * 60 + avgQ * 0.4)),
      units: airUnits.length,
      totalCrew
    };
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = STAFF_ENGINE;
}