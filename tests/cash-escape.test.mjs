import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.js';
import {make,finish,rig} from './helpers.mjs';

test('escape requires sanity and either income or spendable cash, only after settlement',()=>{
 for(const [sanity,income,money,expected] of [[6,0,50,true],[6,9,49,false],[6,10,0,true],[5,10,50,false],[6,10,50,true]]){
  const g=make({startSanity:sanity}),p=g.players[0];p.income=income;p.money=money;
  assert.equal(E.eligible(g,p),false);
  g.phase='resolving';assert.equal(E.eligible(g,p),false);
  g.phase='escape';assert.equal(E.eligible(g,p),expected);
 }
});

test('salary can complete cash escape and winner retires through the normal N−1 ending',()=>{
 const g=make({startSanity:6}),p=g.players[0];p.money=47;
 finish(g);assert.equal(p.money,50);assert.equal(p.income,0);
 assert.equal(E.eligible(g,p),true);assert.equal(Object.hasOwn(g.escapeDecisions,p.id),false);
 E.chooseEscape(g,p.id);E.closeWeek(g);
 assert.equal(p.escaped,true);assert.equal(g.phase,'ended');assert.equal(p.money,50);
});

test('goods and progress cubes are not spendable cash',()=>{
 const g=make({startSanity:6}),p=g.players[0];p.money=49;p.principal=20;
 rig(g,p,[['W01',0,2]]);p.cards[0].progress=20;
 g.phase='escape';assert.equal(E.eligible(g,p),false);
});

test('support maintenance is paid before checking the final cash balance',()=>{
 for(const [money,expected] of [[48,false],[49,true]]){
  const g=make({startSanity:5}),p=g.players[0];p.money=money;
  rig(g,p,[['W10',0,2]]);finish(g);
  assert.equal(p.sanity,6);assert.equal(p.money,money-2+3);
  assert.equal(E.eligible(g,p),expected);
 }
});

test('old configurations without a cash threshold default to 50',()=>{
 const g=make({startSanity:6}),p=g.players[0];delete g.config.escapeCash;
 g.phase='escape';p.money=50;assert.equal(E.eligible(g,p),true);
 p.money=49;assert.equal(E.eligible(g,p),false);
});
