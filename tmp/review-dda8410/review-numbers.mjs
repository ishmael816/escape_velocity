import fs from 'node:fs';
import * as E from './src/engine.js';
import {getCard} from './src/cards.js';
import {make,skills,add,turn,finish,lock} from './tests/helpers.mjs';
import {offer} from './tests/regression-helpers-v22.mjs';

// Prepared, fully funded boards: tests resilience, NOT acquisition speed.
const specs=[
 {name:'A double publication',skills:'AA',plan:[['A-H',6],['A-H',0],['A-M',1]]},
 {name:'B double subscription',skills:'BB',plan:[['B-H',0],['B-H',1],['B-S',6]]},
 {name:'C double brand, night support',skills:'CC',plan:[['C-H',6],['C-H',0],['B-S',1,2]]},
 {name:'W double training, night support',skills:'WW',plan:[['W-H',6],['W-H',0],['W-M',1],['B-S',2,2]]},
];
const seq=n=>n?[1,2,3,4,5,6].flatMap(f=>seq(n-1).map(s=>[f,...s])):[[]];
const reports=specs.map(spec=>{
 const g=make({playerCount:3,startMoney:100}),p=g.players[0];skills(p,spec.skills);
 for(const [type,day,period=0] of [...spec.plan].sort((a,b)=>getCard(b[0]).support-getCard(a[0]).support)){
  g.day=0;g.turn=0;g.first=0;const c=add(g,p,type);E.place(g,0,c.uid,{day,period});
 }
 g.day=0;g.turn=0;g.first=0;const quiet=E.preview(g,0);
 const survival=[0,1,2,3].map(n=>{
  const outcomes=seq(n).map(faces=>{
   const q=structuredClone(g);lock(q);
   q.inspectionResolved=true;q.inspection.times=[...new Set(faces)].flatMap(f=>[0,1].map(period=>({day:f-1,period})));
   E.rollInspections(q);E.resolveAll(q);return E.eligible(q,q.players[0]);
  });return {checks:n,pass:outcomes.filter(Boolean).length,total:outcomes.length};
 });
 const defs=spec.plan.map(([type])=>getCard(type));
 return {...spec,quiet:{income:quiet.income,sanity:quiet.sanity},price:defs.reduce((n,d)=>n+d.price.money,0),capital:defs.reduce((n,d)=>n+d.capital,0),upkeep:defs.reduce((n,d)=>n+d.upkeep,0),survival};
});
// Real first-week public purchases, 3-player supply, favourable offers, no event.
const g=make({playerCount:3}),p=g.players[0];
for(const day of [1,3,5]){turn(g);const c=offer(g,'W-E');E.buy(g,0,c.uid);turn(g);E.place(g,0,c.uid,{day,period:0});}
finish(g);
const careerOpening={assumptions:'favourable offers; quiet week; actual purchases and scheduling; three copies from shared finite supply',actions:g.logs.filter(l=>l.player===0&&/购买|安排「/.test(l.text)).length,income:p.income,sanity:p.sanity,cash:p.money};
const out={source:'dda84103ae6d043eab3bc7e44f3c8cf171b6051f',preparedBoards:reports,careerOpening};
fs.writeFileSync('review-numbers.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
