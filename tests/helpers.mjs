import * as E from '../src/engine.js';
import {CARDS} from '../src/cards.js';
export const make=(options={})=>quiet(E.createGame({playerCount:2,mode:'hotseat',...options}));
export function quiet(g){g.opportunity=null;g.eventQueue=[];g.eventStages={};g.inspection={name:'平静',inspectionCount:0,times:[],rolls:[],blockedTimes:[],gain:{}};return g;}
export function keepMarket(g){while(g.marketRefresh)E.chooseMarketRefresh(g,g.marketRefresh.player);while(g.weekendReserve)E.chooseReserve(g,g.weekendReserve.player);}
export function passKeeping(g,id){keepMarket(g);if(g.phase==='planning')E.pass(g,id);keepMarket(g);}
// Prepared phase fixtures for isolated card-mechanic tests; full flow is tested in fixed-week-v33.
export function placementTurn(g,id=0){g.day=3;g.turn=0;while(E.activeBuyer(g)!==id)g.turn++;}
export function adjustmentTurn(g,id=0){placementTurn(g,id);g.day=2;}
export function turn(g,id=0){keepMarket(g);while(g.phase==='planning'&&E.activeBuyer(g)!==id)passKeeping(g,E.activeBuyer(g));}
export function lock(g){keepMarket(g);while(g.phase==='planning')passKeeping(g,E.activeBuyer(g));}
export function finish(g){lock(g);E.resolveAll(g);}
export function next(g){for(const p of E.playingPlayers(g)){E.botDraft(g,p.id);if(!Object.hasOwn(g.escapeDecisions,p.id))E.chooseEscape(g,p.id,false);}E.closeWeek(g);quiet(g);}
export function add(g,p,type){const c={uid:`fixture-${++g.uid}`,type};p.cards.push(c);return c;}
export function skills(p,pattern){p.skills=[];for(const r of new Set(pattern))p.skills.push(...CARDS.filter(d=>d.skill===r).slice(0,[...pattern].filter(x=>x===r).length).map(d=>({uid:'archive-'+d.id,type:d.id})));}
// Prepared midgame boards isolate resolution from purchase sequencing; empty nights already formed markers in earlier weeks.
export function rig(g,p,plan){p.cards=[];p.schedule={};for(const [type,day,period=0]of plan){const c=add(g,p,type);(p.schedule[`${day}-${period}`]||=[]).push(c.uid);}p.inspirationSlots=Array.from({length:7},(_,day)=>day+'-2').filter(k=>!(p.schedule[k]||[]).length);E.syncSanity(g,p);}
export function seedFor(faces){for(let seed=1;seed<1000000;seed++){let x=seed;const actual=faces.map(()=>{x^=x<<13;x^=x>>>17;x^=x<<5;x>>>=0;return Math.floor(x/4294967296*6)+1;});if(actual.every((n,i)=>n===faces[i]))return seed;}throw Error('No fixture seed');}
