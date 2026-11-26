import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import * as F from '../src/event-effects.js';
import {EVENTS,getCard} from '../src/cards.js';
import {make,rig,add,skills,lock,seedFor} from './helpers.mjs';
const event=(g,effect)=>{g.inspection={...EVENTS.find(e=>e.effect===effect),times:[],rolls:[],blockedTimes:[]};g.eventStages={};};
test('event pool migration preserves current event and resumes with new deck only once',()=>{
 const g=make();delete g.eventModel;g.inspectionDeck=[99];g.inspectionDiscard=[98];const current=g.inspection;
 F.upgradeEvents(g);assert.equal(g.inspection,current);assert.deepEqual(g.inspectionDeck,[]);assert.deepEqual(g.inspectionDiscard,[]);
 g.inspectionDeck=[0];F.upgradeEvents(g);assert.deepEqual(g.inspectionDeck,[0]);
});
test('planning bot resolves immediate event before attempting its weekly action',()=>{
 const g=make();for(const p of g.players)p.bot=true;event(g,'intern');F.beginEvents(g,'reveal');
 E.botAct(g);assert.equal(g.players[0].duty,1);E.botAct(g);assert.equal(g.opportunity,null);assert.equal(g.actionCount,0);
});
function drain(g){for(const p of g.players)p.bot=true;for(let i=0;i<150&&g.phase==='resolving';i++){if(g.opportunity)E.botOpportunity(g);else E.step(g);}assert.equal(g.phase,'escape');}

test('all inspection variants ignore even a legacy nonzero fine and preserve placement sanity',()=>{
 for(const effect of ['inspection','night','frontdesk','screenshot']){
  const g=make({inspectionFine:99}),p=g.players[0];rig(g,p,[['A11',0]]);event(g,effect);g.diceRandom=seedFor([1,2]);lock(g);drain(g);
  assert.equal(p.money,11,effect);assert.equal(p.sanity,4,effect);assert.equal(p.caught,1,effect);
 }
});
test('immediate bonus counts all career archives including duplicates, ignores salary tokens and retired players, runs once',()=>{
 const g=make(),p=g.players[0];skills(p,'WW');p.skills.push({...p.skills[0],uid:'duplicate'});p.duty=7;g.players[1].escaped=true;event(g,'bonus');
 F.beginEvents(g,'reveal');assert.equal(p.money,14);assert.equal(g.players[1].money,8);F.beginEvents(g,'reveal');assert.equal(p.money,14);assert.equal(g.actionCount,0);
});
test('intern choices resume in player order, cannot spend twice or bypass a pending event',()=>{
 let g=make();event(g,'intern');g.first=1;F.beginEvents(g,'reveal');assert.equal(g.opportunity.player,1);
 assert.throws(()=>E.pass(g,1));const before=structuredClone(g);assert.throws(()=>E.chooseActivity(g,0,'yes'));assert.deepEqual(g,before);
 g=JSON.parse(JSON.stringify(g));E.chooseActivity(g,1,'yes');E.chooseActivity(g,0,null);assert.equal(g.players[1].money,6);assert.equal(g.players[1].duty,1);assert.equal(g.players[0].money,8);assert.equal(g.actionCount,0);assert.equal(g.opportunity,null);
});
test('news looks only in chosen route, ignores purchase skills and preserves every physical card',()=>{
 const g=make();event(g,'news');F.beginEvents(g,'reveal');const total=g.decks[4].length+g.discard[4].length;
 E.chooseActivity(g,0,'B');const options=g.opportunity.options;assert.equal(options.length,3);assert(options.every(c=>getCard(c).route==='B'));
 const uid=options[0].uid;E.chooseActivity(g,0,uid);assert(g.players[0].cards.some(c=>c.uid===uid));assert.equal(g.discard[4].length,2);assert.equal(g.decks[4].length+g.discard[4].length+1,total);assert.equal(g.players[0].money,8);
 E.chooseActivity(g,1,'W');E.chooseActivity(g,1,g.opportunity.options[0].uid);assert.equal(g.opportunity,null);assert.equal(g.actionCount,0);
});
test('Sunday event withdraws an entire II card once, returning goods and removing its placement',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['C06',6]]);const c=p.cards[0];c.principal=3;c.auto=1;event(g,'sunday');F.beginEvents(g,'reveal');E.chooseActivity(g,0,c.uid);
 assert.equal(E.findPlacement(p,c.uid),null);assert.equal(p.principal,3);assert.equal(c.auto,undefined);assert(p.cards.includes(c));assert.equal(g.opportunity,null);assert.equal(g.actionCount,0);
});
test('midnight cancels night on even a daytime miss, with no chase from night work',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A11',0,2]]);event(g,'night');g.diceRandom=seedFor([1,2]);lock(g);drain(g);
 assert.deepEqual(g.inspection.rolls,[1]);assert.equal(p.income,0);assert.equal(p.sanity,3);assert.equal(p.money,11);assert.equal(p.caught,0);
});
test('front desk is optional and before dice; withdrawal prevents an otherwise triggered chase',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0]]);event(g,'frontdesk');g.diceRandom=seedFor([1,2]);lock(g);const rng=g.diceRandom;E.rollInspections(g);
 assert.equal(g.opportunity.effect,'frontdesk');assert.equal(g.diceRandom,rng);E.chooseActivity(g,0,p.cards[0].uid);drain(g);assert.deepEqual(g.inspection.rolls,[1]);assert.equal(p.caught,0);
});
test('screenshot discards exactly one hand card after dice and does not undo a chase',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0],['A06',1]]);const hand=add(g,p,'A01');event(g,'screenshot');g.diceRandom=seedFor([1,2]);lock(g);E.rollInspections(g);
 assert.deepEqual(g.inspection.rolls,[1,2]);assert.equal(g.opportunity.effect,'screenshot-card');E.chooseActivity(g,0,p.cards[0].uid);
 assert.equal(g.opportunity.effect,'screenshot-hand');assert(p.cards.includes(hand));E.chooseActivity(g,0,hand.uid);drain(g);assert.equal(p.caught,1);assert.equal(p.income,1);assert(g.discard[4].includes(hand));
});
test('tea evaluates final protections, gives no reward for a remaining caught activity',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0]]);p.duty=1;event(g,'tea');g.diceRandom=seedFor([1,2]);lock(g);E.rollInspections(g);assert.equal(g.opportunity.stage,'duty');E.chooseActivity(g,0,p.cards[0].uid);E.step(g);
 assert.equal(g.opportunity.effect,'draw-route');assert.equal(g.opportunity.player,0);E.chooseActivity(g,0,'A');assert.equal(g.opportunity.player,1);E.chooseActivity(g,1,'B');drain(g);assert.equal(p.caught,0);assert.equal(p.cards.length,2);
 const h=make();rig(h,h.players[0],[['A06',0]]);event(h,'tea');h.diceRandom=seedFor([1,2]);lock(h);E.rollInspections(h);assert.equal(h.opportunity.player,1);
});
test('rain affects work mornings including II cards, but excludes afternoons and permanent Saturdays',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0],['A06',0,1],['A06',5],['A06',6]]);p.weekend=true;event(g,'rain');lock(g);drain(g);assert.equal(p.income,3);assert.equal(p.caught,0);
 const h=make();rig(h,h.players[0],[['B09',0]]);event(h,'rain');lock(h);drain(h);assert.equal(h.players[0].income,0);
});
test('AI pauses only the chosen work activity; automatic marker is immunity, sanity remains',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A11',0],['A06',1],['A06',2,2]]);p.cards[1].auto=1;event(g,'ai');lock(g);E.rollInspections(g);
 assert.deepEqual(F.eventOptions(g).map(x=>x.value),[p.cards[0].uid]);E.chooseActivity(g,0,p.cards[0].uid);drain(g);assert.equal(p.sanity,3);assert.equal(p.income,2);assert.equal(p.money,13);
});
test('zero sanity can discard support or unfinished growth; event eligibility is snapshotted once',()=>{
 const g=make({startSanity:0}),p=g.players[0];rig(g,p,[['A11',0,2]]);event(g,'wellbeing'); // first is the zero-sanity discard event
 lock(g);E.rollInspections(g);assert.equal(g.opportunity.effect,'discardAny');const c=p.cards[0];E.chooseActivity(g,0,c.uid);drain(g);assert(!p.cards.includes(c));assert(g.discard[4].includes(c));assert.equal(g.wellbeingWeek,1);
});
test('every new event and immediate-choice queue completes a week with automatic players',()=>{
 for(const e of [...new Map(EVENTS.map(e=>[e.id,e])).values()]){
  const g=make();g.inspection={...e,times:[],rolls:[],blockedTimes:[]};F.beginEvents(g,'reveal');while(g.opportunity)E.botOpportunity(g);
  lock(g);drain(g);assert.equal(g.phase,'escape',e.name);
 }
});
