// Design-only sensitivity study; imports no playable engine and changes no cards.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {solve, risk} from './analyze-chain-greedy-v26.mjs';

const inspiration = [];
for (const n of [3, 5, 7, 9]) {
  const cfg = {n, target: 6, auxIds: ['Q'], safeAux: true};
  const base = solve(cfg);
  for (let k = 0; k <= 5; k++) {
    const r = solve({...cfg, emptyNights: k});
    if (r) assert.ok(r.cost >= base.cost - 1e-9);
    inspiration.push({n, empty: k, cost: r?.cost ?? null,
      delta: r ? r.cost - base.cost : null, nights: r?.nights ?? null,
      days: r?.days ?? null, support4: r?.support4 ?? null,
      support8: r?.support8 ?? null});
  }
}

// Baseline and counterfactual have the same income cards and one SAFE search.
// Grower can be exposed. safeAux is deliberately false, but Q must remain safe;
// solve() below has a dedicated safeIds restriction for this matched output.
const growth = [];
for (const target of [2,3]) for (const n of [2, 4, 6]) for (const id of ['G1', 'G2']) {
  const cfg = {n, target, auxIds: ['Q'], safeIds: ['Q']};
  const base = solve(cfg);
  const steps = id === 'G1' ? 2 : 3;
  const addedPurchase = row => 2 + 3*Math.max(0,row.support4-base.support4) + 6*Math.max(0,row.support8-base.support8);
  const projectCost = row => addedPurchase(row) + steps/row.placement.find(p=>p.id===id).expectedExecutions*(row.cost-base.cost);
  const r = solve({...cfg, auxIds: [id, 'Q'], selectValue: projectCost});
  assert.equal(base.searches, 1); assert.equal(r.searches, 1);
  const s = r.placement.find(p => p.id === id).expectedExecutions;
  const weeks = steps / s, weeklyCost = r.cost - base.cost;
  // Incremental upfront includes grower price AND any added support purchase.
  const upfront = addedPurchase(r);
  const finalCash = id === 'G2' ? 1 : 0;
  growth.push({n, target, id, success: s, weeks, weeklyCost, upfront,
    fullCost: upfront + weeks * weeklyCost - finalCash,
    finalCash, days: r.days, placement: r.placement});
}

// One forgone purchase: price 3, net +1/wk, horizon 3. No compounding.
const capital = [1, 2, 3].map(freeCashPerWeek => {
  const missedWeeks = Math.min(3, Math.ceil(3 / freeCashPerWeek));
  return {locked: 3, freeCashPerWeek, missedWeeks, lostNet: missedWeeks,
    weeklyCost: missedWeeks / 3, lambda: missedWeeks / 9};
});
capital.push({locked: 3, spareCashAfterLock: 3, missedWeeks: 0, lostNet: 0, weeklyCost: 0, lambda: 0});

function choose(n,k) {let x=1;for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return x;}
const search = [4,8,12].map(targets=>({deck:40,targets,draw:3,
  hit:1-choose(40-targets,3)/choose(40,3),
  // Example: 50% can act; extra net +1 for 3 weeks, vs same expenditure alternative.
  grossOpportunity:(1-choose(40-targets,3)/choose(40,3))*.5*3}));
assert.ok(search[0].hit < search[1].hit && search[1].hit < search[2].hit);
for (const r of growth) assert.ok(r.fullCost > 0 && r.weeks >= (r.id==='G1'?2:3));
for (const n of [3,5,7,9]) {
  const rows=inspiration.filter(r=>r.n===n);
  for(let k=1;k<rows.length;k++) if(rows[k].cost!==null&&rows[k-1].cost!==null)
    assert.ok(rows[k].cost>=rows[k-1].cost-1e-9);
}
const out={notes:[
  'Design study only, not a gameplay simulation.',
  'Inspiration: existing v26 proposed rules; safe search and supports; target sanity 6; free rearrangement.',
  'Growth: target sanity 2/3, safe search; fixed background while completing one grower; minimizes expected completion cost; no discount or income reinvestment.',
  'Growth fullCost includes whole extra support purchase, even if reusable afterwards: conservative project accounting, not a global optimum.',
  'No additional generic time/risk surcharge: already included in portfolio difference.',
  'Capital and search examples are explicit scenarios, not calibrated universal prices.',
],inspiration,growth,capital,search,checkRisk:Array.from({length:6},(_,i)=>({days:i+1,q:risk(i+1,1)}))};
fs.writeFileSync('docs/resource-budget-study-v27.json', JSON.stringify(out,null,2)+'\n');
console.table(inspiration.map(({n,empty,delta,nights})=>({n,empty,delta:delta===null?null:+delta.toFixed(3),nights})));
console.table(growth.map(({n,target,id,weeks,weeklyCost,upfront,fullCost})=>({n,target,id,weeks:+weeks.toFixed(3),weeklyCost:+weeklyCost.toFixed(3),upfront,fullCost:+fullCost.toFixed(3)})));
console.table(capital);console.table(search);
console.log('Resource-study assertions passed.');
