import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import * as E from './engine.js';
import {COMBOS,createCombo,settleCombo} from './combos.js';
import {buildTrace,createComboPicker} from './escape-trace.js';
import {flowSVG} from './trace-view.js';
const reports=[];
for(const c of COMBOS){
 const trace=buildTrace(c.id),direct=createCombo(c.id),initial=structuredClone(trace.frames[0]);
 for(let n=0;n<(c.demoEscapes||1);n++){if(n)E.continueGame(direct);settleCombo(direct);}
 assert.deepEqual(trace.final,direct,`${c.id}: replay equals actual engine`);
 assert.equal(trace.frames.filter(f=>Number.isInteger(f.step)).length,c.columns.flat().length*3*(c.demoEscapes||1));
 for(const f of trace.frames){E.assertState(f.before);E.assertState(f.after);const p=E.player(f.after),r=f.after.resolution;if(r){const total=p.board.reduce((n,_,col)=>n+E.count(p,col),0);const start=trace.frames.find(g=>g.kind==='start'&&g.round===f.round);const opening=E.player(start.after).board.reduce((n,_,col)=>n+E.count(E.player(start.after),col),0);assert.equal(total,opening+r.generated-r.spent-r.lost,`${c.id}: token conservation at ${f.title}`);}}
 const cleanup=trace.frames.find(f=>f.kind==='cleanup');assert.equal(E.player(cleanup.before).board.flat().filter(Boolean).length,c.columns.flat().length);assert.equal(E.player(cleanup.after).hand.length,c.returned);assert.deepEqual(trace.frames[0],initial);
 trace.final.players[0].sanity=9;assert.deepEqual(trace.frames[0],initial,'snapshots are independent');
 const svg=flowSVG(trace);assert(!svg.includes('undefined'));assert(svg.includes('结算后的牌面'));
 reports.push({id:c.id,frames:trace.frames.length,visible:trace.frames.filter(f=>!f.quiet).length,rounds:c.demoEscapes||1,gain:direct.history.map(h=>h.cardGain)});
}
let seed=92;const picker=createComboPicker(()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;});let previous;
for(let bag=0;bag<100;bag++){const ids=[];for(let i=0;i<COMBOS.length;i++){const id=picker();assert.notEqual(id,previous);previous=id;ids.push(id);}assert.equal(new Set(ids).size,COMBOS.length);}
writeFileSync(new URL('./escape-process.svg',import.meta.url),flowSVG(buildTrace('sidebranch')));
writeFileSync(new URL('./trace-verification.json',import.meta.url),JSON.stringify(reports,null,2));
console.log('PASS: 12 replay/engine equivalence checks; all snapshots conserve cards and resources; 100 random bags; full SVG export.');
console.log(JSON.stringify(reports));
