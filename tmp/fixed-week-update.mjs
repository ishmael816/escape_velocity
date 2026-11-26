import fs from 'node:fs';
const edit=(file,fn)=>fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));
edit('src/engine.js',s=>{
 s=s.replace("marketModel:'mixed-II-v2',marketRefresh:null","marketModel:'mixed-II-v2',planningModel:'fixed-week-v1',weekendReserve:null,marketRefresh:null");
 s=s.replace("freeDays:[],cards:[]","freeDays:[],reserved:null,cards:[]");
 s=s.replace("g.phase='planning';g.day=0;","g.phase='planning';g.weekendReserve=null;g.day=0;");
 s=s.replace("const clone=structuredClone(g),buyer=clone.players[p.id];pay(buyer,d.price)","const clone=structuredClone(g),buyer=clone.players[p.id];clone.day=3;pay(buyer,d.price)");
 const a=s.indexOf('export function botAct(g)'),b=s.indexOf('export function botDraft',a);
 const old=s.slice(a,b),refresh=old.slice(old.indexOf(' if(g.marketRefresh)'),old.indexOf(' if(p.protectionFrom'));
 const protection=old.slice(old.indexOf(' if(p.protectionFrom'),old.indexOf(' for(const c of p.cards)'));
 const purchase=old.slice(old.indexOf(' if(g.day<6)'),old.lastIndexOf(' pass(g,p.id);')).replace('if(g.day<6)','if(g.day<2)').replace('Object.values(g.market).flat().filter','[...Object.values(g.market).flat(),...(p.reserved?[p.reserved]:[])].filter');
 const hand=old.slice(old.indexOf(' const hand=unplacedCards'),old.indexOf(' const reserve=supportPlan'));
 const replacement=`export function botAct(g){const p=g.players[activeBuyer(g)];if(g.phase!=='planning'||!p?.bot)return;
 if(g.weekendReserve){const offers=Object.values(g.market).flat().filter(c=>botValue(g,p,c)>4&&skillMissing(p,getCard(c)).length<=1).sort((a,b)=>botValue(g,p,b)-botValue(g,p,a));chooseReserve(g,p.id,offers[0]?.uid??null);return;}
${refresh}${protection}
 if(g.day<2){${purchase}pass(g,p.id);return;}
 if(g.day===2){
  for(const c of [...p.cards]){const old=findPlacement(p,c.uid);if(!old)continue;
   const d=getCard(c),needsRest=old.period===2&&sanityState(g,p).value<g.config.escapeSanity&&d.support<g.config.nightStress4;
   if(activityDanger(g,p,c,old)||needsRest){const target=bestSlot(g,p,c);if(target&&(!needsRest||target.period!==2))place(g,p.id,c.uid,target);else unplace(g,p.id,c.uid);}
  }
  for(const c of [...p.cards]){if(!findPlacement(p,c.uid)||!getCard(c).stress)continue;
   const clone=structuredClone(g),other=clone.players[p.id];other.schedule=without(other.schedule,c.uid);syncSanity(clone,other);const after=preview(clone,p.id);
   if(after.income>=g.config.escapeIncome&&after.sanity>=g.config.escapeSanity){(p.botRetired||=[]).push(c.uid);unplace(g,p.id,c.uid);}
  }
  pass(g,p.id);return;
 }
${hand} pass(g,p.id);
}
`;
 return s.slice(0,a)+replacement+s.slice(b);
});
edit('src/app.js',s=>s.replaceAll('escape-velocity-game-v32-balance-2','escape-velocity-game-v33-fixed-week').replaceAll('0.32.1','0.33.0')
 .replace('saved?.version===32&&','saved?.version===32&&saved.planningModel===\'fixed-week-v1\'&&')
 .replace('const editable=p=>!game.marketRefresh','const editable=p=>!game.weekendReserve&&!game.marketRefresh')
 .replace("game.phase==='planning'&&E.planningDone(game,E.activeBuyer(game))","game.phase==='planning'&&!game.weekendReserve&&E.planningDone(game,E.activeBuyer(game))")
 .replace("if(a==='select'){","if(a==='reserve'||a==='reserve-skip'){act(()=>E.chooseReserve(game,p.id,a==='reserve'?t.dataset.uid:null));return;}\n if(a==='select'){")
 .replaceAll('editable(p)&&s.day>=game.day',"editable(p)&&game.day===2")
 .replace('移动、撤回未过去的日程免费；首次安排仍耗一次行动。可先撤回基础牌，再安排升级牌。','周三调度已有日程；周四、周五各安排一张，可撤回旧牌腾位置。')
 .replaceAll('全员躺平立即结算本周。','全员跳过进入下一阶段。'));
