import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import * as E from './engine.js';
import {COMBOS,createCombo,settleCombo,compareCombo} from './combos.js';
const results=[];
const autoExpected={sidebranch:[1,2],longhaul:[2,3],triple:[3,1],bank:[0,1],doublebridge:[6,2],greenconfluence:[4,1],fourcolor:[1,1],vertical:[1,1],relay:[1,1],pipeline:[1,0],burst:[1,3],confluence:[4,1]};
for(const c of COMBOS){const {planned,automatic}=compareCombo(c.id);assert.deepEqual(planned.cardGain,c.expected,c.name);assert.equal(planned.generated,c.generated,c.name+' production');assert.equal(planned.moved,c.moved,c.name+' movement');assert.equal(planned.removed.length,c.removed);assert.equal(planned.returned.length,c.returned);assert.equal(planned.reward,0);const s=createCombo(c.id),curve=[];for(let n=0;n<3;n++){settleCombo(s);curve.push(s.history.at(-1).cardGain);if(s.winner!==null||!E.player(s).board.flat().some(Boolean))break;if(n<2)E.continueGame(s);}if(c.id==='pipeline')assert.deepEqual(curve,[[0,0],[2,0],[2,0]]);if(c.id==='bank')assert.deepEqual(curve,[[0,0],[0,3],[0,0]]);results.push({id:c.id,name:c.name,cards:c.columns.flat().length,inlet:c.inlet,planned:planned.cardGain,automatic:automatic.cardGain,generated:planned.generated,moved:planned.moved,removed:planned.removed,returned:planned.returned,curve,events:planned.events});}
for(const r of results)assert.deepEqual(r.automatic,autoExpected[r.id]);
const longRun=createCombo('confluence');for(let n=0;n<4;n++){settleCombo(longRun);if(n<3)E.continueGame(longRun);}assert.equal(longRun.winner,0);assert.equal(E.player(longRun).escapes,4);
const stored=createCombo('pipeline');settleCombo(stored);E.continueGame(stored);const restored=JSON.parse(JSON.stringify(stored));settleCombo(stored);settleCombo(restored);assert.deepEqual(stored,restored);
writeFileSync(new URL('./combo-verification.json',import.meta.url),JSON.stringify({conditions:'预置合法牌面，初始双轨0，关闭公共奖励；非随机完整对局。',results},null,2));console.log(JSON.stringify(results.map(({events,...r})=>r),null,2));
