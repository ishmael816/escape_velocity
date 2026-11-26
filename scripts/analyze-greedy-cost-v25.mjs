// Isolated design study. Does not import or modify the demo engine/card pool.
// Each added income card is followed by a minimum-cost rearrangement of the
// prefix. This is an optimistic bound for greedy play, not a match simulation.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = JSON.parse(fs.readFileSync('docs/cardpool-v0.24.2.json', 'utf8'));
const get = id => source.cards.find(c => c.id === id);
const supportSets = {
  standard: [
    { id: 'S4', hours: 4, support: 2, fee: 2, price: 3, copies: 4 },
    { id: 'S8', hours: 8, support: 4, fee: 4, price: 6, copies: 4 },
  ],
  current: ['B-S', 'W-S'].map(id => {
    const c = get(id);
    return { id, hours: c.hours, support: c.support, relief: c.sundayRelief || 0,
      fee: c.upkeep, price: c.price, copies: c.copies };
  }),
};
const growth = id => {
  const c = get(id);
  return { id, hours: c.hours, stress: c.stress, fee: c.cost.money || 0,
    price: c.price, progress: c.progress, count: 1, income: 0, kind: 'growth' };
};
const search = { id: 'Q', hours: 4, stress: 0, fee: 0, price: 3,
  count: 1, income: 0, kind: 'search', draw: 3 };

function solve({ n, income = 2, hours = 4, target = 3, phase = 'growth',
  supportSet = 'standard', emptyNights = 0, p = 0.5, fine = 2, normalized8 = false, safeAux = false }) {
  const types = [];
  if (phase === 'growth') types.push(growth('A-G1'), growth('A-G2'));
  if (phase === 'early') types.push(growth('A-G1'));
  if (phase !== 'income-only') types.push({ ...search });
  if (n) types.push({ id: 'R', hours, income, fee: 0, stress: 0,
    price: hours === 4 ? 3 : 6, count: n, kind: 'income' });
  const supports = supportSets[supportSet];
  const all = [...types, ...supports.map(s => ({ ...s, count: s.copies, kind: 'support' }))];
  const sundayChoices = [Array(all.length).fill(0)];
  for (let i = 0; i < all.length; i++) {
    const a = Array(all.length).fill(0); a[i] = 1; sundayChoices.push(a);
    if (all[i].hours !== 4) continue;
    for (let j = i; j < all.length; j++) {
      if (all[j].hours !== 4 || (i === j && all[i].count < 2)) continue;
      const b = [...a]; b[j]++; sundayChoices.push(b);
    }
  }
  let best = null;
  for (const sunday of sundayChoices) {
    const sunUnits = all.reduce((s, c, i) => s + sunday[i] * c.hours / 4, 0);
    const night = Array(types.length).fill(0);
    function visit(t, used) {
      if (t < types.length) {
        const c = types[t];
        const max = c.hours === 4 ? Math.min(c.count - sunday[t], 7 - emptyNights - used) : 0;
        for (let k = 0; k <= max; k++) { night[t] = k; visit(t + 1, used + k); }
        return;
      }
      const work = types.map((c, i) => c.count - sunday[i] - night[i]);
      if (safeAux && types.some((c, i) => c.kind !== 'income' && work[i] > 0)) return;
      const workUnits = work.reduce((s, k, i) => s + k * types[i].hours / 4, 0);
      if (workUnits > 12) return;
      const s4 = supports[0], s8 = supports[1];
      const sun4 = sunday[types.length], sun8 = sunday[types.length + 1];
      for (let sn = 0; sn <= Math.min(s4.copies - sun4, 7 - emptyNights - used); sn++) {
        const support = (sn + sun4) * s4.support + sun8 * (s8.support + (s8.relief || 0));
        const stress = types.reduce((s, c) => s + c.stress * c.count, 0);
        const rawSanity = 3 + support - stress - used - sn - (sunUnits === 2 ? 2 : 0);
        if (Math.min(10, rawSanity) < target) continue;
        const supportFees = (sn + sun4) * s4.fee + sun8 * s8.fee;
        let fees = supportFees, fines = 0, lostIncome = 0, expectedIncome = 0;
        let growthProgress = 0, searches = 0;
        const placement = [];
        for (let i = 0; i < types.length; i++) {
          const c = types[i], success = sunday[i] + night[i] + work[i] * (1 - p);
          fees += c.fee * success;
          fines += work[i] * p * fine * (normalized8 ? c.hours / 4 : 1);
          lostIncome += c.income * work[i] * p;
          expectedIncome += c.income * success;
          if (c.kind === 'growth') growthProgress += success;
          if (c.kind === 'search') searches += success;
          placement.push({ id: c.id, sunday: sunday[i], nights: night[i], work: work[i] });
        }
        const cost = fees + fines + lostIncome;
        const totalCards = types.reduce((s, c) => s + c.count, 0) + sn + sun4 + sun8;
        const totalUnits = types.reduce((s, c) => s + c.count * c.hours / 4, 0) + sn + sun4 + sun8 * 2;
        const upfront = types.reduce((s, c) => s + c.count * c.price, 0) + (sn + sun4) * s4.price + sun8 * s8.price;
        // Primary target: minimum expected weekly burden; ties favor actual
        // execution, fewer cards, then more sanity. G/Q output is NOT money.
        const tie = [-(growthProgress + searches), totalCards, -rawSanity];
        const candidate = { n, cost, fees, supportFees, fines, lostIncome, expectedIncome,
          net: expectedIncome - fees - fines, withSalary: 3 + expectedIncome - fees - fines,
          sanity: Math.min(10, rawSanity), totalCards, totalUnits, upfront, growthProgress,
          searches, support4: sn + sun4, support8: sun8, supportNights: sn,
          supportSunday: sun4 + sun8, nights: used + sn, workUnits, placement, tie };
        let better = !best || cost < best.cost - 1e-9;
        if (best && Math.abs(cost - best.cost) < 1e-9) {
          for (let i = 0; i < tie.length; i++) {
            if (tie[i] === best.tie[i]) continue;
            better = tie[i] < best.tie[i]; break;
          }
        }
        if (better) best = candidate;
      }
    }
    visit(0, 0);
  }
  return best;
}

const curves = {};
const configs = {
  bare: { phase: 'income-only', income: 1 },
  early: { phase: 'early', income: 1 },
  growth_r1: { phase: 'growth', income: 1 },
  growth_r2: { phase: 'growth', income: 2 },
  growth_r3: { phase: 'growth', income: 3 },
  mature_r3: { phase: 'mature', income: 3, target: 6 },
  mature_8h_r3: { phase: 'mature', income: 3, hours: 8, target: 6 },
  mature_8h_r4: { phase: 'mature', income: 4, hours: 8, target: 6 },
  mature_8h_r4_normalized: { phase: 'mature', income: 4, hours: 8, target: 6, normalized8: true },
  current_support: { phase: 'growth', income: 2, supportSet: 'current' },
  inspiration: { phase: 'growth', income: 2, emptyNights: 2 },
  no_inspection: { phase: 'growth', income: 2, p: 0 },
  growth_safe_r3: { phase: 'growth', income: 3, safeAux: true },
  early_safe_r1: { phase: 'early', income: 1, safeAux: true },
  mature_safe_r3: { phase: 'mature', income: 3, target: 6, safeAux: true },
  early_floor2: { phase: 'early', income: 1, target: 2 },
  growth_floor2: { phase: 'growth', income: 3, target: 2 },
  unified_r2: { phase: 'growth', income: 2, target: 2, p: 11 / 36, fine: 1 },
  unified_r2_floor3: { phase: 'growth', income: 2, target: 3, p: 11 / 36, fine: 1 },
  unified_8h_r4: { phase: 'growth', income: 4, hours: 8, target: 2, p: 11 / 36, fine: 1 },
};
for (const [name, config] of Object.entries(configs)) {
  curves[name] = [];
  let previous = null;
  for (let n = 0; n <= (config.hours === 8 ? 7 : 15); n++) {
    const result = solve({ ...config, n });
    if (!result) break;
    result.marginalCost = previous === null ? null : result.cost - previous;
    previous = result.cost;
    delete result.tie;
    curves[name].push(result);
  }
}
assert.equal(solve({ n: 1, income: 1, phase: 'income-only' }).cost, 0);
assert.equal(solve({ n: 2, income: 1, phase: 'income-only' }).cost, 1.5);
assert.equal(solve({ n: 2, income: 2, phase: 'income-only', p: 0 }).cost, 0);
for (const rows of Object.values(curves)) for (const r of rows) {
  assert.ok(r.workUnits <= 12 && r.nights <= 7 && r.totalUnits <= 21);
  assert.ok(Number.isFinite(r.net));
  assert.ok(Math.abs(r.cost - r.fees - r.fines - r.lostIncome) < 1e-8);
}
const output = { configs, assumptions: { inspectionProbability: 0.5, fine: 2, nightStress: 1,
  baselineSanity: 3, sundayFullStress: 2, salary: 3, supportSets,
  notes: ['All support is placed safely; sanity floor holds for every check outcome.',
    'Minimum cash burden prefix with free repacking within the safe-support model; not a match simulation.',
    'Floor 3 is a design benchmark, not the actual placement minimum. Floor-2 sensitivity is included.',
    'Growth/search output is reported separately, never credited as cash.',
    'Sufficient prior cash for fees/fines; no liquidity truncation.',
    'No skill access, market draw, player interaction, timing, or win-probability simulation.',
    'Standard R cards are templates with unlimited supply; supports retain four copies/type.',
    'Current support variant uses actual B-S and W-S, including Sunday relief.',
    'Price normalization R4=3, R8=6; upfront is bookkeeping, not part of weekly objective.'] }, curves };
fs.mkdirSync('docs', { recursive: true });
const choose = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = v * (n - i + 1) / i; return v; };
output.diagnostics = {
  noCheckedDaysForThree8hCards: choose(3, 3) / choose(6, 3),
  atLeastThreeSafeDaysForFour8hCards: choose(4, 3) / choose(6, 3),
  searchExamples: [3, 6].map(k => ({ deck: 36, wanted: 8, draw: k,
    atLeastOne: 1 - choose(28, k) / choose(36, k) })),
};
fs.writeFileSync('docs/greedy-cost-study-v25.json', JSON.stringify(output, null, 2) + '\n');
for (const [name, rows] of Object.entries(curves)) {
  console.log(name);
  console.table(rows.filter(r => [0,1,2,3,4,5,6,8,10,12,14,15].includes(r.n)).map(r => ({
    n: r.n, units: r.totalUnits, S: r.support4 + r.support8, cost: r.cost,
    delta: r.marginalCost, net: r.net, wageNet: r.withSalary,
    progress: r.growthProgress, searches: r.searches, mind: r.sanity,
  })));
}
