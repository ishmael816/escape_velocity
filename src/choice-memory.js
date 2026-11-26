import {cardAt,findPlacement} from './engine.js';
import {getCard} from './cards.js';
import {selection} from './engine-v32.js';

// Only repeat target-only effects. Spending, trading and discarding still ask.
export function targetContext(g){
 const q=g.opportunity;if(q?.stage!=='v32')return null;
 const p=g.players[q.player],c=cardAt(p,q.uid);if(!c)return null;
 const f=selection(g,p,c);
 if(!f.targetRequired||!f.targets.length||Object.entries(f).some(([key,value])=>
  !['targetRequired','targets','empty','slot'].includes(key)&&!!value))return null;
 return {p,c,f,signature:JSON.stringify({type:c.type,slot:f.slot,sanity:p.sanity,
  cost:getCard(c).cost,mechanic:getCard(c).mechanic,
  targets:f.targets.map(t=>({uid:t.uid,type:t.type,slot:findPlacement(p,t.uid),auto:t.auto||0}))})};
}
export function rememberTarget(g,value,enabled){
 const context=targetContext(g);if(!context)return;
 const {c,f,signature}=context;
 if(enabled&&f.targets.some(t=>t.uid===value.target))c.uiTargetChoice={target:value.target,signature};
 else delete c.uiTargetChoice;
}
export function repeatedTarget(g){
 const context=targetContext(g);if(!context){
  const q=g.opportunity;
  if(q?.stage==='v32'){const c=cardAt(g.players[q.player],q.uid);if(c)delete c.uiTargetChoice;}
  return null;
 }
 const {c,signature}=context,choice=c.uiTargetChoice;
 if(!choice)return null;
 if(signature!==choice.signature){delete c.uiTargetChoice;return null;}
 return {target:choice.target};
}
