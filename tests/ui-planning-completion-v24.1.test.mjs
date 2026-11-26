import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {make,rig,lock} from './helpers.mjs';
let run=0;
async function harness(g,body){
 const previous=Object.fromEntries(['document','localStorage','setTimeout','clearTimeout'].map(k=>[k,globalThis[k]]));
 const key='escape-velocity-game-v34-unified',storage=new Map([[key,JSON.stringify(g)],['escape-velocity-game-v24','old-C3-preserved']]),listeners={},timers=new Map();let id=0;
 const root={innerHTML:'',addEventListener:(n,fn)=>listeners[n]=fn},scroll={scrollLeft:0,scrollIntoView(){}},toast={textContent:'',classList:{add(){},remove(){}}};
 globalThis.setTimeout=(fn,ms)=>{timers.set(++id,{fn,ms});return id;};globalThis.clearTimeout=i=>timers.delete(i);
 globalThis.document={querySelector:s=>s==='#app'?root:s==='#toast'?toast:s==='.calendar-scroll'||s==='#shelf'||s==='.calendar-panel'?scroll:null,addEventListener(){},querySelectorAll:()=>[]};
 globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 const click=(action,data={})=>listeners.click({target:{closest:()=>({dataset:{action,...data}})}}),saved=()=>JSON.parse(storage.get(key));
 const tick=(ms=420)=>{const entry=[...timers.entries()].find(([,t])=>t.ms===ms);assert(entry,'scheduled automatic action');timers.delete(entry[0]);entry[1].fn();};
 try{await import('../src/app.js?completion='+ ++run);await body({click,saved,tick,root,timers,storage});assert.equal(storage.get('escape-velocity-game-v24'),'old-C3-preserved');}
 finally{for(const [k,v]of Object.entries(previous))globalThis[k]=v;}
}
test('UI completion requires explicit risk confirmation, stops before dice, and leaves search to the player',async()=>{
 const g=make();rig(g,g.players[0],[['B04',6]]);g.players[1].planningDoneWeek=1;
 await harness(g,async({click,saved,tick,root,timers})=>{
  // Loaded completed players pause even when another human still has a turn.
  click('player',{id:'0'});click('finish-planning');assert(root.innerHTML.includes('确认风险'));assert.equal(saved().actionCount,0);
  click('confirm-done');assert.equal(saved().actionCount,0);for(let i=0;i<10;i++)tick();assert(saved().weekendReserve);click('reserve-skip');assert.equal(saved().phase,'resolving');assert.equal(saved().inspectionResolved,false);
  assert.equal([...timers.values()].filter(t=>t.ms===420).length,0);
  click('resolve');for(let i=0;i<30&&!saved().opportunity;i++)tick(180);assert(saved().opportunity);assert.equal(saved().opportunity.stage,'choose');assert(root.innerHTML.includes('活动选择'));
  assert.equal([...timers.values()].filter(t=>t.ms===420).length,0);
 });
});
test('UI reload pauses before bot actions; resume and cancel do not buy or erase prior consent',async()=>{
 const g=make({mode:'bots'});g.players[0].planningDoneWeek=1;g.turn=1;
 await harness(g,async({click,saved,root,timers})=>{
  assert(root.innerHTML.includes('继续自动跳过'));assert.equal(timers.size,0);assert.equal(saved().actionCount,0);
  click('resume-auto');assert.equal([...timers.values()].filter(t=>t.ms===420).length,1);assert.equal(saved().actionCount,0);
  click('cancel-done');assert.equal(saved().players[0].planningDoneWeek,undefined);assert.equal(saved().actionCount,0);
  assert.equal(saved().players[0].cards.length,0);
 });
});
test('opening help interrupts pending automatic passes until the dialog is closed',async()=>{
 const g=make();await harness(g,async({click,saved,tick,timers})=>{
  click('finish-planning');click('confirm-done');assert.equal([...timers.values()].filter(t=>t.ms===420).length,1);
  click('rules');assert.equal([...timers.values()].filter(t=>t.ms===420).length,0);assert.equal(saved().actionCount,0);
  click('close');tick();assert.equal(saved().actionCount,1);assert.equal(E.activeBuyer(saved()),1);
  assert.equal([...timers.values()].filter(t=>t.ms===420).length,0);
 });
});

test('refresh picker can cancel freely and confirms two neighbors as one action',async()=>{
 const g=make(),targets=[E.marketCell(g,'W',0).uid,E.marketCell(g,'A',0).uid];
 await harness(g,async({click,saved,root})=>{
  assert(root.innerHTML.includes('data-action="refresh-start"'));
  click('refresh-start');assert(root.innerHTML.includes('data-action="refresh-confirm" disabled'));
  click('refresh-pick',{uid:targets[0]});assert(root.innerHTML.includes('refresh-neighbor'));
  click('refresh-cancel');assert.equal(saved().actionCount,0);
  click('refresh-start');for(const uid of targets)click('refresh-pick',{uid});
  assert(root.innerHTML.includes('确认刷新 2 张'));click('refresh-confirm');
  assert.equal(saved().actionCount,1);assert.equal(E.activeBuyer(saved()),1);assert.equal(saved().marketRefresh,null);
  assert(targets.every(uid=>!saved().market[4].some(c=>c.uid===uid)));
 });
});
test('II picker selects one card and consumes the normal action',async()=>{
 const g=make(),target=g.market[8][0].uid;
 await harness(g,async({click,saved,root})=>{
  click('refresh-start');click('refresh-pick',{uid:target});assert(root.innerHTML.includes('确认刷新 1 张'));click('refresh-confirm');
  assert.equal(saved().actionCount,1);assert(!saved().market[8].some(c=>c.uid===target));
 });
});

test('one settlement run handles bot choices, can pause, and keeps the human view',async()=>{
 const g=make({mode:'bots'});rig(g,g.players[1],[['B04',0]]);lock(g);
 await harness(g,async({click,saved,tick,root,timers})=>{
  click('resolve');tick(180);click('pause-resolution');
  assert.equal([...timers.values()].filter(t=>t.ms===180).length,0);
  const cursor=saved().cursor;click('resolve');
  for(let i=0;i<40&&!saved().opportunity;i++)tick(180);
  assert(saved().opportunity);assert.equal(saved().opportunity.player,1);
  assert(root.innerHTML.includes('当前查看：你'));assert(!root.innerHTML.includes('aria-label="结算选择"'));
  click('rules');assert.equal([...timers.values()].filter(t=>t.ms===180).length,0);
  click('close');tick(180);assert.equal(saved().opportunity,null);
  for(let i=0;i<40&&saved().phase==='resolving';i++)tick(180);
  assert.equal(saved().phase,'escape');assert(saved().cursor>=cursor);
  assert(saved().uiForecast);assert(root.innerHTML.includes('结算前试算'));
 });
});

test('a human choice pauses the runner and completing it resumes settlement',async()=>{
 const g=make();rig(g,g.players[0],[['B04',0]]);lock(g);
 await harness(g,async({click,saved,tick,root,timers})=>{
  click('resolve');for(let i=0;i<40&&!saved().opportunity;i++)tick(180);
  assert(saved().opportunity);assert.equal(saved().opportunity.player,0);
  assert.equal([...timers.values()].filter(t=>t.ms===180).length,0);
  click('opp-skip');assert.equal(saved().opportunity,null);
  for(let i=0;i<40&&saved().phase==='resolving';i++)tick(180);
  assert.equal(saved().phase,'escape');assert(root.innerHTML.includes('本周累计收入'));
 });
});

test('card details expose costs before art, help starts with action guidance',async()=>{
 const g=make();await harness(g,async({click,root})=>{
  click('detail',{type:'A06'});
  assert(root.innerHTML.includes('购买费用'));assert(root.innerHTML.includes('每次执行费用'));
  assert(root.innerHTML.includes('维护费'));assert(root.innerHTML.includes('副业 +1'));
  click('close');click('rules');assert(root.innerHTML.includes('怎么赢'));assert(root.innerHTML.includes('当前能做什么'));
  assert(root.innerHTML.indexOf('help-start')<root.innerHTML.indexOf('icon-help'));
 });
});

test('weekly event pauses bots until dismissed and can reopen without spending an action',async()=>{
 const g=make({mode:'bots'});g.eventRevealPending=true;g.turn=1;
 await harness(g,async({click,saved,root,timers})=>{
  assert(root.innerHTML.includes('event-dialog'));assert.equal(timers.size,0);
  click('close');assert.equal(saved().eventRevealPending,false);assert.equal(saved().actionCount,0);
  assert.equal([...timers.values()].filter(t=>t.ms===420).length,1);
  click('event');assert(root.innerHTML.includes('event-dialog'));assert.equal(timers.size,0);
  click('close');assert.equal(saved().actionCount,0);
 });
});
test('next week reveals its event before any new action',async()=>{
 const g=make();g.phase='escape';g.escapeDecisions=Object.fromEntries(g.players.map(p=>[p.id,false]));
 await harness(g,async({click,saved,root,timers})=>{
  click('next-week');assert.equal(saved().week,2);assert.equal(saved().eventRevealPending,true);
  assert(root.innerHTML.includes('event-dialog'));assert.equal(saved().actionCount,0);assert.equal(timers.size,0);
  click('close');assert.equal(saved().eventRevealPending,false);
 });
});
