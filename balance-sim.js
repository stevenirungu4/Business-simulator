#!/usr/bin/env node
// Standalone Balance Harness for Sovereign Holding v0.8.1
// Run: node balance-sim.js
const HOPPEAN = require("./hoppean-engine.js");

function runScenario(name, { days = 90, debtStart = 0, hireCoo = false, hireCfo = false, marketing = 0, equityPct = 100, saleHours = 10 }) {
  let cash = 250000;
  let debt = debtStart;
  let savingsPool = 1.0;
  let minCash = cash;
  let maxCash = cash;
  let bankruptDay = null;

  const state = {
    savingsPool,
    executives: { coo: hireCoo, cfo: hireCfo, logistics_head: false, cmo: false },
    marketingBudget: marketing
  };

  // Starter retail proxy: baseRev 5200 * 1.4 - baseCost 2500 * 0.9 - ~150 BOM/freight
  const cyclesPerDay = 24 / saleHours;
  const starterNetPerCycle = (5200 * 1.4 - 2500 * 0.9) * (0.7 + 12 * 0.025) - 180;

  for (let d = 1; d <= days; d++) {
    savingsPool = Math.max(0.45, Math.min(1.8, savingsPool + (Math.sin(d / 7) * 0.03)));
    state.savingsPool = savingsPool;
    const realRate = HOPPEAN.getRealRate(state);
    const revCenter = starterNetPerCycle * cyclesPerDay * (hireCoo ? 1.12 : 1.0) * (1 + d * 0.008);
    const execCost = HOPPEAN.getExecutivePayroll(state);
    const interest = debt * (realRate / 360);
    const fcf = revCenter - (execCost + interest + marketing);

    cash += fcf * (equityPct / 100);
    if (cash < minCash) minCash = cash;
    if (cash > maxCash) maxCash = cash;
    if (cash < 0 && !bankruptDay) bankruptDay = d;
  }

  return { name, days, endCash: Math.round(cash), minCash: Math.round(minCash), maxCash: Math.round(maxCash), bankruptDay };
}

const scenarios = [
  runScenario("Self-Funded Lean (10h)", { days: 90, saleHours: 10 }),
  runScenario("Debt-Heavy ($150k)", { days: 90, debtStart: 150000 }),
  runScenario("Debt-Heavy + CFO", { days: 90, debtStart: 150000, hireCfo: true }),
  runScenario("Equity Diluted (80%)", { days: 90, equityPct: 80 }),
  runScenario("Early COO + Marketing", { days: 90, hireCoo: true, marketing: 1200 })
];

console.log("=== Sovereign Holding v0.8.1 — 90-Day Balance Harness ===");
console.table(scenarios);
