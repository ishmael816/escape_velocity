// Design calculation only: no imports from or writes to the playable engine.
// Exact prefix minima, with free rearrangement and guaranteed-safe support.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

function distribution(n) {
  let tail = 1;
  const out = [];
  for (let k = 0; k <= n; k++) {
    const next = tail * (n - k) / 6;
    out.push(tail - next);
    tail = next;
  }
  return out;
}
function expectedCaught(n, checks = 1) {
  if (!checks) return 0;
  return distribution(n).reduce((s, p, k) => s + p * (k + expectedCaught(n - k, checks - 1)), 0);
}
export function risk(days, checks) { return days ? expectedCaught(days, checks) / days : 0; }

const supports = [
  { id: 'S4', hours: 4, support: 2, fee: 2, price: 3, count: 4 },
  { id: 'S8', hours: 8, support: 4, fee: 4, price: 6, count: 4 },
];
const auxiliary = {
  G1: { id: 'G1', hours: 4, income: 0, fee: 1, stress: 0, price: 2, count: 1, kind: 'growth', steps: 2 },
  G2: { id: 'G2', hours: 4, income: 0, fee: 1, stress: 1, price: 2, count: 1, kind: 'growth', steps: 3 },
  Q: { id: 'Q', hours: 4, income: 0, fee: 0, stress: 0, price: 3, count: 1, kind: 'search' },
};

export function solve({ n, income = 2, hours = 4, target = 3, phase = 'bare', checks = 1, safeAux = false, emptyNights = 0, previous = null, auxIds = null, safeIds = [], selectValue = r => r.cost }) {
  const types = [];
  if (auxIds) types.push(...auxIds.map(id => auxiliary[id]));
  else {
  if (phase === 'growth') types.push(auxiliary.G1, auxiliary.G2);
  if (phase === 'early') types.push(auxiliary.G1);
  if (phase !== 'bare') types.push(auxiliary.Q);
  }
  if (n) types.push({ id: 'R', hours, income, fee: 0, stress: 0, price: hours === 4 ? 3 : 6, count: n, kind: 'income' });
  const all = [...types, ...supports];
  const sundayOptions = [Array(all.length).fill(0)];
  for (let i = 0; i < all.length; i++) {
    const a = Array(all.length).fill(0); a[i] = 1; sundayOptions.push(a);
    if (all[i].hours !== 4) continue;
    for (let j = i; j < all.length; j++) {
      if (all[j].hours !== 4 || (i === j && all[i].count < 2)) continue;
      const b = [...a]; b[j]++; sundayOptions.push(b);
    }
  }
  let best;
  for (const sunday of sundayOptions) {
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
      if (safeAux && types.some((c, i) => c.kind !== 'income' && work[i])) return;
      if (types.some((c, i) => safeIds.includes(c.id) && work[i])) return;
      const workUnits = work.reduce((s, k, i) => s + k * types[i].hours / 4, 0);
      if (workUnits > 12) return;
      // Tight packing minimizes exposed dates: an 8h card uses a whole day.
      const days = Math.ceil(workUnits / 2);
      const q = risk(days, checks);
      const sun4 = sunday[types.length], sun8 = sunday[types.length + 1];
      for (let sn = 0; sn <= Math.min(4 - sun4, 7 - emptyNights - used); sn++) {
        if (previous) {
          if (sn < previous.supportNights || sun4 < previous.supportSunday4 || sun8 < previous.support8) continue;
          if (types.some((c, i) => {
            const old = previous.placement.find(p => p.id === c.id);
            return old && (sunday[i] < old.sunday || night[i] < old.nights || work[i] < old.work);
          })) continue;
        }
        const stress = types.reduce((s, c) => s + c.stress * c.count, 0);
        const sanity = 3 + 2 * (sn + sun4) + 4 * sun8 - stress - used - sn - (sunUnits === 2 ? 2 : 0);
        if (sanity < target) continue;
        const supportFees = 2 * (sn + sun4) + 4 * sun8;
        let fees = supportFees, fines = 0, lostIncome = 0, expectedIncome = 0;
        let progress = 0, searches = 0;
        const placement = [];
        for (let i = 0; i < types.length; i++) {
          const c = types[i], success = sunday[i] + night[i] + work[i] * (1 - q);
          fees += c.fee * success;
          fines += work[i] * q;
          lostIncome += c.income * work[i] * q;
          expectedIncome += c.income * success;
          if (c.kind === 'growth') progress += success;
          if (c.kind === 'search') searches += success;
          placement.push({ id: c.id, sunday: sunday[i], nights: night[i], work: work[i], expectedExecutions: success });
        }
        const cost = fees + fines + lostIncome;
        const totalCards = types.reduce((s, c) => s + c.count, 0) + sn + sun4 + sun8;
        const tie = [-(progress + searches), totalCards, -sanity];
        const row = { n, cost, fees, supportFees, fines, lostIncome, expectedIncome,
          net: expectedIncome - fees - fines, withSalary: 3 + expectedIncome - fees - fines,
          sanity, totalCards, progress, searches, workUnits, days, q, nights: used + sn,
          support4: sn + sun4, support8: sun8, supportNights: sn, supportSunday4: sun4,
          upfront: types.reduce((s, c) => s + c.count * c.price, 0) + 3 * (sn + sun4) + 6 * sun8,
          placement, tie };
        let better = !best || selectValue(row) < selectValue(best) - 1e-9;
        if (best && Math.abs(selectValue(row) - selectValue(best)) < 1e-9) {
          for (let i = 0; i < tie.length; i++) {
            if (tie[i] === best.tie[i]) continue;
            better = tie[i] < best.tie[i]; break;
          }
        }
        if (better) best = row;
      }
    }
    visit(0, 0);
  }
  if (best) delete best.tie;
  return best || null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const configs = {
  bare4: {},
  early4: { phase: 'early' },
  growth4: { phase: 'growth', target: 2 },
  growth4_floor3: { phase: 'growth' },
  growth4_safe: { phase: 'growth', target: 2, safeAux: true },
  growth4_twoChecks: { phase: 'growth', target: 2, checks: 2 },
  growth4_inspiration: { phase: 'growth', target: 2, emptyNights: 2 },
  escape4: { phase: 'mature', target: 6 },
  escape4_safe: { phase: 'mature', target: 6, safeAux: true },
  growth8: { phase: 'growth', target: 2, hours: 8, income: 4 },
  growth8_safe: { phase: 'growth', target: 2, hours: 8, income: 4, safeAux: true },
  escape8: { phase: 'mature', target: 6, hours: 8, income: 4 },
  growth4_zeroChecks: { phase: 'growth', target: 2, checks: 0 },
};
const curves = {};
for (const [name, config] of Object.entries(configs)) {
  const rows = [];
  for (let n = 0; n <= (config.hours === 8 ? 7 : 15); n++) {
    const r = solve({ ...config, n });
    if (!r) break;
    r.marginal = rows.length ? r.cost - rows.at(-1).cost : null;
    rows.push(r);
  }
  curves[name] = rows;
}
for (const [name, config] of Object.entries({ growth4_fixed: configs.growth4, growth8_fixed: configs.growth8 })) {
  const rows = [];
  let previous = null;
  for (let n = 0; n <= (config.hours === 8 ? 7 : 15); n++) {
    const r = solve({ ...config, n, previous });
    if (!r) break;
    r.marginal = previous ? r.cost - previous.cost : null;
    rows.push(r);
    previous = r;
  }
  configs[name] = config;
  curves[name] = rows;
}
const packed = [];
for (let n = 1; n <= 12; n++) {
  const days = Math.ceil(n / 2), q = risk(days, 1), cost = 3 * n * q;
  packed.push({ n, days, q, cost, marginal: cost - (packed.at(-1)?.cost || 0) });
}
// Independent enumeration of all terminal dice sequences checks the formula.
function enumerate(n) {
  let expectation = 0, mass = 0;
  function visit(mask, prob) {
    for (let d = 0; d < 6; d++) {
      const p = prob / 6;
      if (d >= n || (mask & (1 << d))) {
        mass += p;
        expectation += p * mask.toString(2).replaceAll('0', '').length;
      } else visit(mask | (1 << d), p);
    }
  }
  visit(0, 1);
  assert.ok(Math.abs(mass - 1) < 1e-10);
  return expectation;
}
for (let n = 0; n <= 6; n++) {
  assert.ok(Math.abs(enumerate(n) - expectedCaught(n)) < 1e-10);
  assert.ok(Math.abs(distribution(n).reduce((a, b) => a + b, 0) - 1) < 1e-10);
}
assert.equal(curves.bare4[1].cost, 0);
assert.ok(Math.abs(curves.bare4[2].cost - .5) < 1e-9);
for (const [name, rows] of Object.entries(curves)) for (const r of rows) {
  assert.ok(r.workUnits <= 12 && r.days <= 6 && r.nights <= 7);
  assert.ok(r.sanity >= (configs[name].target ?? 3));
  assert.ok(Math.abs(r.cost - r.fees - r.fines - r.lostIncome) < 1e-9);
  assert.ok(r.expectedIncome >= 0 && Number.isFinite(r.cost));
}
for (const base of ['growth4', 'growth8']) {
  for (const r of curves[`${base}_fixed`]) {
    assert.ok(r.cost >= curves[base][r.n].cost - 1e-9);
  }
}
// At each prefix, a simple keep-all-existing-cards greedy algorithm is also run.
// It permits adding safe supports, but never relocates previously placed cards.
function fixedGreedy(maxN = 15) {
  let state = { rSun: 0, rNight: 0, rWork: 0, sSun: 0, sNight: 0, s8: 0, cost: 0 };
  const rows = [];
  for (let n = 1; n <= maxN; n++) {
    let best;
    for (const loc of ['rSun', 'rNight', 'rWork']) {
      for (let sSun = state.sSun; sSun <= 2; sSun++) {
        for (let sNight = state.sNight; sNight <= 4; sNight++) {
          for (let s8 = state.s8; s8 <= 1; s8++) {
            const s = { ...state, sSun, sNight, s8, [loc]: state[loc] + 1 };
            const sun = s.rSun + s.sSun + 2 * s.s8;
            if (sun > 2 || s.rNight + s.sNight > 7 || s.rWork > 12 || s.sSun + s.sNight > 4) continue;
            const sanity = 3 + 2 * (s.sSun + s.sNight) + 4 * s.s8 - s.rNight - s.sNight - (sun === 2 ? 2 : 0);
            if (sanity < 3) continue;
            const cost = 2 * (s.sSun + s.sNight) + 4 * s.s8 + 3 * s.rWork * risk(Math.ceil(s.rWork / 2), 1);
            if (!best || cost < best.cost - 1e-9) best = { ...s, cost, sanity };
          }
        }
      }
    }
    if (!best) break;
    rows.push({ n, ...best, marginal: best.cost - state.cost });
    assert.ok(best.cost >= curves.bare4[n].cost - 1e-9);
    state = best;
  }
  return rows;
}
const output = {
  assumptions: { checks: 1, finePerCard: 1, nightStress: 1, fullSundayStress: 2, baseSanity: 3,
    supports, auxiliary, notes: [
      'Only ordinary non-immune, non-parallel cards; no permanent weekends.',
      'Safe supports maintain the target even when all work activities are stopped.',
      'All work cards can be packed into ceil(workUnits/2) dates; equal marginal hit probability by date.',
      'Auxiliary G1/G2 numeric costs copied from v0.24.2; Q is a no-fee generic repeat search.',
      'G2 final one-off cash is not a weekly flow and is excluded.',
      'Cash minimum does not price delayed growth or missed searches; their execution rates are reported separately.',
      'Prefix curves allow free relocation; *_fixed and fixedGreedy retain existing placements and supports.',
      'No event mixture, team-building, market competition, liquidity or action-count simulation.',
      'Support templates obey proposed B=P/3+h/4. They are not current actual support cards.',
    ] }, configs, packed, curves, fixedGreedy: fixedGreedy(),
  risk: Array.from({ length: 7 }, (_, days) => ({ days, q1: risk(days, 1), q2: risk(days, 2), q3: risk(days, 3) })),
};
fs.writeFileSync('docs/chain-greedy-study-v26.json', JSON.stringify(output, null, 2) + '\n');
for (const [name, rows] of Object.entries(curves)) {
  console.log(name);
  console.table(rows.map(r => ({ n: r.n, C: +r.cost.toFixed(3), dC: r.marginal === null ? null : +r.marginal.toFixed(3),
    D: r.days, W: r.workUnits, N: r.nights, S4: r.support4, S8: r.support8,
    G: +r.progress.toFixed(3), Q: +r.searches.toFixed(3), mind: r.sanity, netWage: +r.withSalary.toFixed(3) })));
}
console.log('All mathematical and placement assertions passed.');
}
