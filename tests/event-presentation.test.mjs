import test from 'node:test';
import assert from 'node:assert/strict';
import {EVENTS} from '../src/cards.js';
import {eventPresentation,eventReveal,eventBar} from '../src/event-presentation.js';
import {make} from './helpers.mjs';

test('event presentation covers every event without exposing unrolled inspection dates',()=>{
 const g=make();
 for(const e of EVENTS){
  const v=eventPresentation(e);assert(v.effect);assert(v.short);
  g.inspection={...e,rolls:[6],times:[]};g.inspectionResolved=false;
  const html=eventReveal(g,g.players[0]);
  assert(html.includes(e.name));assert(!html.includes('已掷查岗骰'));
  assert(eventBar(g,g.players[0]).includes('data-action="event"'));
  if(e.inspectionCount){assert(html.includes('理智影响保留'));assert(html.includes('最多追查一次'));}
  else assert(!html.includes('每张罚'));
  if(e.wellbeing)assert(html.includes(`理智 ≤${e.wellbeing.max}`));
 }
});
test('event view follows personal overrides and only shows dice after resolution',()=>{
 const g=make(),p=g.players[0];
 g.inspection={...EVENTS.find(e=>e.inspectionCount),rolls:[3]};
 g.inspectionResolved=true;
 assert(eventReveal(g,p).includes('⚂ 周三'));
 g.eventOverrides={[p.id]:EVENTS.find(e=>e.effect==='bonus')};
 const html=eventReveal(g,p);assert(html.includes('的事件'));assert(html.includes('发放奖金'));assert(!html.includes('已掷查岗骰'));
});
