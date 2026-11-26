import test from 'node:test';
import assert from 'node:assert/strict';
import {make,rig,add} from './helpers.mjs';
import * as E from '../src/engine.js';
import {getCard} from '../src/cards.js';
import {targetContext,rememberTarget,repeatedTarget} from '../src/choice-memory.js';
import {reservedPurchaseReason} from '../src/minimal-ui.js';

test('reserved purchase reports phase, turn, funds and skills without hiding the reason',()=>{
 const g=make(),p=g.players[0];p.money=13;p.reserved={uid:'reserve',type:'W06'};
 for(const day of [0,1]){g.day=day;assert.equal(reservedPurchaseReason(g,p,true),'');}
 assert.match(reservedPurchaseReason(g,p,false),/等待/);
 p.money=0;assert.match(reservedPurchaseReason(g,p,true),/资金不足/);
 p.money=13;
 // Use an actual skill-gated offer from the current card pool.
 const gated=Object.values(g.market).flat().find(c=>getCard(c).requires);
 assert.ok(gated);p.reserved=gated;assert.match(reservedPurchaseReason(g,p,true),/缺少技能/);
 for(const day of [2,3,4]){g.day=day;assert.match(reservedPurchaseReason(g,p,true),/周一、周二/);}
 g.day=0;g.phase='resolving';assert.match(reservedPurchaseReason(g,p,true),/周一、周二/);
});

test('reserved card can also be bought on Tuesday without changing market offers',()=>{
 const g=make(),p=g.players[0];g.day=1;p.money=13;
 p.reserved={uid:'tuesday-reserve',type:'W06'};
 const before=JSON.stringify(g.market);E.buy(g,0,p.reserved.uid);
 assert.equal(p.reserved,null);assert.equal(p.money,10);
 assert.ok(p.cards.some(c=>c.uid==='tuesday-reserve'));
 assert.equal(JSON.stringify(g.market),before);
});

test('reserved purchases charge once, leave the market intact, and consume the turn',()=>{
 const g=make(),p=g.players[0];p.money=13;
 p.reserved={uid:'reserved-report',type:'W06'};
 const card=p.reserved,price=getCard(card).price.money,market=JSON.stringify(g.market),actions=g.actionCount;
 E.buy(g,0,card.uid);
 assert.equal(p.money,13-price);assert.equal(p.reserved,null);
 assert.equal(p.cards.filter(c=>c.uid===card.uid).length,1);
 assert.equal(JSON.stringify(g.market),market);assert.equal(g.actionCount,actions+1);
 assert.throws(()=>E.buy(g,0,card.uid));assert.equal(p.money,13-price);
});

test('target memory is opt-in, persists, and resets on sanity or layout changes',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['B06',3,0],['A06',3,1]]);
 const [source,target]=p.cards;g.phase='resolving';g.opportunity={stage:'v32',player:0,uid:source.uid};
 assert.ok(targetContext(g));assert.equal(repeatedTarget(g),null);
 rememberTarget(g,{target:target.uid},true);
 assert.deepEqual(repeatedTarget(JSON.parse(JSON.stringify(g))),{target:target.uid});
 p.sanity++;assert.equal(repeatedTarget(g),null);assert.equal(source.uiTargetChoice,undefined);
 rememberTarget(g,{target:target.uid},true);p.schedule['3-1']=[];
 assert.equal(repeatedTarget(g),null);
 p.schedule['3-1']=[target.uid];rememberTarget(g,{target:target.uid},false);
 assert.equal(repeatedTarget(g),null);
});

test('resource-spending choices cannot be silently repeated',()=>{
 const g=make(),p=g.players[0],c=add(g,p,'A10');
 g.opportunity={stage:'v32',player:0,uid:c.uid};
 assert.equal(targetContext(g),null);rememberTarget(g,{},true);assert.equal(c.uiTargetChoice,undefined);
});

