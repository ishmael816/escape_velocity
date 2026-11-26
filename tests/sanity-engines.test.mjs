import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../src/engine.js';
import * as V from '../src/engine-v32.js';
import * as W from '../src/wellbeing.js';
import {getCard} from '../src/cards.js';
import {make,rig,lock,add,seedFor} from './helpers.mjs';
import {validatePool} from '../src/card-studio-model.js';
import {opportunityPanel} from '../src/opportunity-ui.js';
import {cardFace} from '../src/card-face.js';
const pool=JSON.parse(fs.readFileSync('data/cardpool-v31.json','utf8'));
function drain(g){
 lock(g);let guard=300;
 while(g.phase==='resolving'&&guard--){
  const q=g.opportunity,p=q&&g.players[q.player];
  if(!q)E.resolveAll(g);
  else if(q.stage==='v32')E.chooseActivity(g,p.id,V.defaultChoice(g,p,E.cardAt(p,q.uid)));
  else if(q.stage==='wellbeing')E.chooseActivity(g,p.id,W.wellbeingCandidates(g,p.id,q.effect)[0].uid);
  else if(q.stage==='lane')E.chooseOpportunityLane(g,p.id,4);
  else if(q.stage==='hire')E.chooseHire(g,p.id);
  else E.chooseOpportunity(g,p.id);
 }
 assert(guard>0);assert.equal(g.phase,'escape');
}
function board(sanity,plan){const g=make({startSanity:sanity,startMoney:60});rig(g,g.players[0],plan);return g;}
function risk(g,effect,max=2){g.inspection.wellbeing={effect,max};}

test('all focus cards have executable rewards and explicit card text',()=>{
 const cards=pool.cards.filter(c=>c.mechanic.focus);assert.equal(cards.length,3);
 for(const c of cards){assert([6,8].includes(c.mechanic.focus.min));assert(cardFace(getCard(c.id)).includes('理智≥'+c.mechanic.focus.min));}
 assert.deepEqual(validatePool(pool),[]);
});
test('sanity 6 rewards cash while writing and business keep printed income',()=>{
 for(const [type,low,high]of [['A06',1,1],['A08',3,3],['C13',3,3]]){
  for(const [sanity,expected]of [[5,low],[6,high],[7,high]]){
   const g=board(sanity,[[type,0]]);drain(g);assert.equal(g.players[0].income,expected,type+' @'+sanity);assert.equal(g.players[0].settlement.otherIncome,0);
  }
 }
});
test('technical search rewards sanity 6 with four choices and cash, without requiring skills',()=>{
 for(const sanity of [5,6]){
  const g=board(sanity,[['B04',0]]);lock(g);E.resolveAll(g);
  assert.equal(g.opportunity.stage,'choose');assert.equal(g.opportunity.count,sanity===6?4:2);
  assert.equal(getCard('B04').requires,'');drain(g);assert.equal(g.players[0].money,63);
 }
});
test('creative free search spends inspiration and scales from two to three I candidates',()=>{
 for(const sanity of [5,6]){
  const g=board(sanity,[['A10',0]]);lock(g);E.resolveAll(g);
  E.chooseActivity(g,0,V.defaultChoice(g,g.players[0],g.players[0].cards[0]));
  assert.equal(g.opportunity.count,sanity===6?3:2);assert(g.opportunity.free);assert.equal(g.opportunity.lane,4);
  assert.equal(E.inspirationCount(g.players[0]),6);drain(g);
 }
});
test('below bonus upgrades to two rather than stacking three at sanity 6',()=>{
 for(const sanity of [5,6]){
  const g=board(sanity,[['B06',0],['B03',0,1]]);drain(g);assert.equal(g.players[0].income,sanity===6?3:2);
 }
});
test('mature subscription has three income and sanity 6 adds cash',()=>{
 for(const sanity of [5,6]){
  const g=board(sanity,[['B09',0]]);g.players[0].cards[0].auto=1;
  drain(g);assert.equal(g.players[0].income,3);assert.equal(g.players[0].settlement.otherIncome,0);
 }
});
test('capital investment gives cash at sanity 8 without extra escape income',()=>{
 for(const sanity of [7,8]){const g=board(sanity,[['C06',0]]);g.players[0].cards[0].principal=3;drain(g);assert.equal(g.players[0].income,4);assert.equal(g.players[0].settlement.otherIncome,0);}
});
test('painting spends one inspiration for a 50 percent four-cash bonus, never extra side income',()=>{
 for(const face of [1,2,3,4,5,6]){
  const g=board(6,[['A11',0]]);g.diceRandom=seedFor([face]);lock(g);E.resolveAll(g);const count=E.inspirationCount(g.players[0]);
  E.chooseActivity(g,0,{useInspiration:true,optionalSource:'0-2'});drain(g);
  assert.equal(g.players[0].income,1);assert.equal(g.players[0].settlement.otherIncome,face>=4?4:0);assert.equal(E.inspirationCount(g.players[0]),count-1);
 }
});

test('21 physical events include 11 inspections, three sanity risks and one permanent loss at zero',()=>{
 const sum=f=>pool.events.filter(f).reduce((n,e)=>n+e.copies,0);
 assert.equal(sum(()=>true),21);assert.equal(sum(e=>e.inspectionCount),11);assert.equal(sum(e=>e.wellbeing),3);
 assert.equal(sum(e=>e.wellbeing?.effect==='discardAny'),1);assert.equal(pool.events.find(e=>e.wellbeing?.effect==='discardAny').wellbeing.max,0);
});
test('event eligibility uses placement sanity; later fee failure never repeats risk checks',()=>{
 const g=board(3,[['W10',6]]),p=g.players[0];add(g,p,'A06');risk(g,'hand',3);
 lock(g);E.rollInspections(g);assert.equal(g.opportunity,null);assert.equal(p.sanity,5);
 const before=structuredClone(g);E.rollInspections(g);assert.deepEqual(g,before);
 const h=board(3,[['W10',6]]);h.players[0].money=0;add(h,h.players[0],'A06');risk(h,'hand',3);
 lock(h);E.rollInspections(h);assert.equal(h.opportunity,null);assert.equal(h.players[0].sanity,5);E.resolveAll(h);assert.equal(h.players[0].sanity,3);assert.equal(h.opportunity,null);
});
test('discard choices are atomic, resumable, cannot skip, and process multiple players once',()=>{
 let g=board(2,[]);for(const p of g.players)add(g,p,'A06');risk(g,'hand');lock(g);E.rollInspections(g);
 g=JSON.parse(JSON.stringify(g));const before=structuredClone(g);
 assert.throws(()=>E.chooseActivity(g,0,null));assert.deepEqual(g,before);
 assert.throws(()=>E.chooseActivity(g,1,g.players[0].cards[0].uid));assert.deepEqual(g,before);
 assert(opportunityPanel(g).includes('opp-discard'));assert(!opportunityPanel(g).includes('opp-activity-skip'));
 const c=g.players[0].cards[0];E.chooseActivity(g,0,c.uid);assert.equal(g.opportunity.player,1);
 E.chooseActivity(g,1,g.players[1].cards[0].uid);assert.equal(g.opportunity,null);
 assert.equal(g.discard[4].filter(x=>x.uid===c.uid).length,1);E.rollInspections(g);assert.equal(g.opportunity,null);drain(g);
});
test('withdraw releases principal and duty, clears progress and automatic markers, excludes support and growth',()=>{
 const g=board(0,[['C06',0],['W10',1],['B02',2]]),p=g.players[0],c=p.cards[0];
 c.principal=3;c.duty=1;c.progress=1;c.auto=1;risk(g,'withdraw');lock(g);E.rollInspections(g);
 assert.deepEqual(W.wellbeingCandidates(g,0,'withdraw').map(x=>x.uid),[c.uid]);
 E.chooseActivity(g,0,c.uid);assert.equal(E.findPlacement(p,c.uid),null);assert.equal(p.principal,3);assert.equal(p.duty,1);assert.equal(c.progress,undefined);assert.equal(c.auto,undefined);
});
test('zero-sanity discard removes one board card and clears markers; no eligible target is harmless',()=>{
 const g=board(0,[['C06',0]]),p=g.players[0],c=p.cards[0];c.principal=2;c.progress=1;c.auto=1;
 risk(g,'discard',0);lock(g);E.rollInspections(g);E.chooseActivity(g,0,c.uid);
 assert(!p.cards.includes(c));assert.equal(p.principal,2);assert.equal(c.progress,undefined);assert.equal(c.auto,undefined);assert(g.discard[8].includes(c));
 const h=board(0,[]);risk(h,'discard',0);drain(h);assert.equal(h.opportunity,null);
});
test('hospital pauses all periods, waives paused support, preserves progress and charges no fine',()=>{
 const g=board(0,[['B02',0],['W10',0,1],['A06',0,2]]),p=g.players[0];p.freeDays=[0];p.cards[0].progress=1;
 risk(g,'hospital');g.diceRandom=seedFor([1,2]);lock(g);E.rollInspections(g);
 assert.equal(p.hospitalDay,0);assert.equal(p.money,60);assert.equal(p.supports[0].active,true);assert.equal(p.sanity,1);
 drain(g);assert.equal(p.money,63);assert.equal(p.income,0);assert.equal(p.caught,0);assert.equal(p.cards[0].progress,1);assert.equal(p.cards.length,3);
});
test('hospital pauses an 8h card exactly once, does not leak to next week, and ignores retired seats',()=>{
 const g=board(2,[['B09',0]]),p=g.players[0];g.players[1].escaped=true;risk(g,'hospital');g.diceRandom=seedFor([1]);drain(g);
 assert.equal(p.income,0);assert.equal(p.cards[0].progress,undefined);assert.equal(g.players[1].hospitalWeek,undefined);
 assert.equal(g.logs.filter(x=>x.text.includes('订阅产品')&&x.text.includes('就医')).length,1);
 g.week++;assert.equal(W.hospitalPaused(g,p,p.cards[0],{day:0,period:0}),false);
});
test('forecast does not draw penalties or read dice, and labels the omitted event',()=>{
 const g=board(2,[['A06',0]]);risk(g,'hospital');const before=structuredClone(g),a=E.preview(g,0);
 assert.deepEqual(g,before);assert(a.uncertain);assert(a.warnings.some(x=>x.text.includes('精神状态事件')));
 g.diceRandom++;assert.deepEqual(E.preview(g,0),a);
});
test('studio rejects unsupported focus and dangerous permanent-loss thresholds',()=>{
 for(const mutate of [p=>{p.cards[0].mechanic.focus={min:6,look:4};},p=>{p.events[0].wellbeing={effect:'discard',max:2};}]){
  const p=structuredClone(pool);mutate(p);assert(validatePool(p).length>0);
 }
});
