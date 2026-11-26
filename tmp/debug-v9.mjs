import * as E from '../src/engine.js';
import {getCard} from '../src/cards.js';
const g=E.createGame({playerCount:Number(process.argv[2]||2),seed:Number(process.argv[3]||1)});g.players.forEach(p=>p.bot=true);
while(g.phase!=='ended'&&g.week<=35){while(g.phase==='planning')E.botAct(g);E.resolveAll(g);for(const p of g.players){E.botDraft(g,p.id);if(!Object.hasOwn(g.escapeDecisions,p.id))E.chooseEscape(g,p.id);}E.closeWeek(g);}
console.log(JSON.stringify({week:g.week,phase:g.phase,players:g.players.map(p=>({id:p.id,income:p.income,sanity:p.sanity,state:E.sanityState(g,p),inspiration:p.inspiration,skills:E.skillCounts(p),cards:p.cards.map(c=>({type:c.type,place:E.findPlacement(p,c.uid),missing:E.skillMissing(p,getCard(c))}))})),logs:g.logs.slice(-35)},null,2));
