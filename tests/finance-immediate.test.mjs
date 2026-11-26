import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import * as V from '../src/engine-v32.js';
import {getCard} from '../src/cards.js';
import {make,rig,lock,finish,next,seedFor} from './helpers.mjs';

test('chronological income pays support; support is not prepaid and cannot borrow later cash',()=>{
 const g=make({startMoney:0}),p=g.players[0];rig(g,p,[['A06',0],['A06',1],['W10',6]]);lock(g);
 E.rollInspections(g);assert.equal(p.money,0);assert.equal(p.sanity,5);
 E.resolveAll(g);assert.equal(p.money,3);assert.equal(p.sanity,5);assert(E.findPlacement(p,p.cards.find(c=>c.type==='W10').uid));
 const h=make({startMoney:0}),q=h.players[0];rig(h,q,[['W10',0,2],['A06',1],['A06',2]]);finish(h);
 assert.equal(q.money,5);assert.equal(q.sanity,3);assert.equal(E.findPlacement(q,q.cards.find(c=>c.type==='W10').uid),null);
});

test('activity must pay its own fee before earning; week-end salary cannot fund it',()=>{
 const g=make({startMoney:0}),p=g.players[0];rig(g,p,[['W14',0]]);p.duty=2;finish(g);
 assert.equal(p.settlement.activityMoney,0);assert.equal(p.money,5);assert.equal(E.findPlacement(p,p.cards[0].uid),null);
});

test('completion bonus is available for the next activity, without a second week-end payout',()=>{
 const g=make({startMoney:1}),p=g.players[0];rig(g,p,[['B01',0],['W10',6]]);p.cards[0].progress=2;
 finish(g);assert.equal(p.skills[0].type,'B01');assert.equal(p.money,4);assert.equal(p.sanity,5);
 assert.equal(p.settlement.activityMoney,3);assert.equal(p.settlement.total,6);
 const saved=JSON.stringify(g);E.resolveAll(g);assert.equal(JSON.stringify(g),saved);
});

test('search can spend cash from an earlier activity before any weekly salary',()=>{
 const g=make({startMoney:2}),p=g.players[0];rig(g,p,[['A06',0],['W06',1]]);
 g.decks[4]=[{uid:'search-target',type:'W01'}];g.discard[4]=[];lock(g);E.resolveAll(g);
 assert.equal(g.opportunity.stage,'choose');assert.equal(p.money,5);
 const candidate=g.opportunity.options[0],price=getCard(candidate).price.money;
 E.chooseOpportunity(g,0,candidate.uid);assert.equal(p.money,5-price);E.resolveAll(g);assert.equal(p.money,8-price);
});

test('trade income is credited at choice confirmation and can fund later fees',()=>{
 const g=make({startMoney:0}),p=g.players[0];rig(g,p,[['C03',0],['W10',6]]);p.principal=1;lock(g);E.resolveAll(g);
 assert.equal(g.opportunity.stage,'v32');E.chooseActivity(g,0,{trade:'sell',quantity:1,capitalSource:'reserve'});
 const live=g.players[0];assert.equal(live.money,3);E.resolveAll(g);assert.equal(live.money,4);assert.equal(live.sanity,5);
});

test('paused support keeps placement sanity without paying or receiving a phantom refund',()=>{
 const g=make({startMoney:0}),p=g.players[0];rig(g,p,[['W10',0,2]]);g.inspection.effect='night';g.inspection.inspectionCount=1;g.diceRandom=seedFor([1,2]);finish(g);
 assert.equal(p.money,3);assert.equal(p.sanity,4);assert(E.findPlacement(p,p.cards[0].uid));
});

test('failed progress keeps cubes; auto discount does not alter fixed completion bonus',()=>{
 const g=make({startMoney:0}),p=g.players[0];rig(g,p,[['B01',0]]);const c=p.cards[0];c.progress=1;finish(g);
 assert.equal(c.progress,1);assert.equal(p.money,3);
 next(g);c.auto=1;finish(g);assert.equal(c.progress,2);assert.equal(p.money,6);
 next(g);finish(g);assert.equal(p.money,12);assert.equal(c.progressCoins,undefined);
});

test('market remains unchanged for three idle weeks; only protection expires',()=>{
 const g=make(),ids=()=>Object.values(g.market).flat().map(c=>c.uid);const original=ids();g.marketProtected=['II:0'];
 for(let n=0;n<3;n++){finish(g);next(g);assert.deepEqual(ids(),original);assert.deepEqual(g.marketProtected,[]);}
 assert.equal(g.logs.some(l=>l.tone==='market-aging'),false);
});

test('old in-flight save credits pending cash and releases only future support prepayments once',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0],['W10',1],['W10',2]]);lock(g);
 g.financeModel=undefined;g.progressModel=2;p.money=0;p.cards[0].lastExecutedWeek=1;p.cards[1].lastExecutedWeek=1;p.cards[2].progressCoins=1;
 p.supportWeek=1;p.supports=[{uid:p.cards[1].uid,active:true,fee:2,amount:2},{uid:p.cards[2].uid,active:true,fee:2,amount:2}];
 p.weeklyEarnings=[{uid:p.cards[0].uid,type:'A06',money:1,profit:1}];
 E.upgradeFinance(g);assert.equal(p.money,3);assert.equal(p.cards[2].progressCoins,undefined);assert.equal(g.progressModel,3);
 const saved=JSON.stringify(g);E.upgradeFinance(g);assert.equal(JSON.stringify(g),saved);
});

test('completed old save never pays activity income or support refunds a second time',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0]]);finish(g);delete g.financeModel;g.progressModel=2;const money=p.money;
 E.upgradeFinance(g);assert.equal(p.money,money);
});


test('retired players never receive their previous weekly earnings during migration',()=>{
 const g=make(),p=g.players[0];rig(g,p,[['A06',0]]);finish(g);p.escaped=true;p.money=50;g.week++;g.phase='resolving';delete g.financeModel;g.progressModel=2;delete p.settlement.week;
 E.upgradeFinance(g);assert.equal(p.money,50);
});
