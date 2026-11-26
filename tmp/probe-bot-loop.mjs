import * as E from '../src/engine.js';
import fs from 'node:fs';
for(const n of [2,3,4])for(const seed of [7,42,20261009,1,2,3,4,5,6,8,9,10]){
 const g=E.createGame({playerCount:n,seed});g.players.forEach(p=>p.bot=true);
 while(g.phase!=='ended'&&g.week<=35){
  let turns=0;
  while(g.phase==='planning'){
   if(++turns>1000){fs.writeFileSync('tmp/stuck-bot-budget.json',JSON.stringify(g,null,2));throw Error(JSON.stringify({n,seed,week:g.week,day:g.day,buyer:E.activeBuyer(g),logs:g.logs.slice(-12)}));}
   E.botAct(g);
  }
  while(g.phase==='resolving'){E.resolveAll(g);if(g.opportunity)E.botOpportunity(g);}
  for(const p of E.playingPlayers(g)){E.botDraft(g,p.id);if(!p.escaped&&!Object.hasOwn(g.escapeDecisions,p.id))E.chooseEscape(g,p.id);}
  E.closeWeek(g);
 }
 console.log(JSON.stringify({n,seed,week:g.week,ended:g.phase==='ended'}));
}
