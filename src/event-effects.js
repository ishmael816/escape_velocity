import {trackScores,trackTier,immuneTo} from './score-tracks.js';
import {currentCommission,canClaim,claimCommission,commissionOptions} from './public-commissions.js';
import {getCard,ROUTES,slotLabel} from './cards.js';
import {playingPlayers,eventFor,findPlacement,coveredSlots,workType,skillCounts,returnToHand,recycle,shuffle,log} from './engine.js';

export function upgradeEvents(g){
 const model=g.config.edition==='splice'?'public-commissions-v1':'flavor-v1';
 if(g.eventModel===model)return;
 // Preserve the current week's revealed event and any choice in progress.
 // The next draw uses the new pool rather than reinterpreting old indices.
 g.inspectionDeck=[];g.inspectionDiscard=[];g.eventModel=model;
}

export function eventPaused(g,p,c,s){
 if(g.previewMode||immuneTo(p,eventFor(g,p).effect))return false;
 const e=eventFor(g,p);
 return (p.eventPaused||[]).includes(c.uid)||
  (g.inspectionResolved&&e.effect==='rain'&&coveredSlots(getCard(c),s).some(t=>t.period===0&&workType(p,t)))||
  (g.inspectionResolved&&e.effect==='night'&&s.period===2&&(g.inspection.visited?.[p.id]||[]).includes(s.day));
}
const scheduled=p=>p.cards.filter(c=>findPlacement(p,c.uid));
export function targets(g,p,effect){
 if(effect==='screenshot-card')return scheduled(p).filter(c=>!(p.inspectionProtected||[]).includes(c.uid)&&!getCard(c).professional&&coveredSlots(getCard(c),findPlacement(p,c.uid)).some(t=>workType(p,t)&&(g.inspection.playerTimes?.[p.id]||[]).some(x=>x.day===t.day&&x.period===t.period)));
 if(effect==='screenshot-hand')return p.cards.filter(c=>!findPlacement(p,c.uid));
 return scheduled(p).filter(c=>effect==='frontdesk'||(effect==='sunday'?findPlacement(p,c.uid).day===6:effect==='ai'&&!c.auto&&coveredSlots(getCard(c),findPlacement(p,c.uid)).some(t=>workType(p,t))));
}
export const availableRoutes=g=>Object.keys(ROUTES).filter(r=>[...g.decks[4],...g.discard[4]].some(c=>getCard(c).route===r));
function drawRoute(g,route,n){
 const out=[];
 for(let i=0;i<n;i++){
  let index=g.decks[4].findLastIndex(c=>getCard(c).route===route);
  if(index<0){const refill=g.discard[4].filter(c=>getCard(c).route===route);g.discard[4]=g.discard[4].filter(c=>getCard(c).route!==route);g.decks[4].push(...shuffle(g,refill));index=g.decks[4].findLastIndex(c=>getCard(c).route===route);}
  if(index<0)break;out.push(...g.decks[4].splice(index,1));
 }
 return out;
}
// Separate queues make reveal / pre-dice / post-dice choices resumable in a save.
export function beginEvents(g,timing){
 g.eventStages??={};if(g.eventStages[timing])return;
 g.eventStages[timing]=true;
 const order=Array.from({length:g.players.length},(_,i)=>g.players[(g.first+i)%g.players.length]).filter(p=>!p.escaped);
 g.eventQueue??=[];
 for(const p of order){
  if(timing==='commission'){
   if(canClaim(g,p))g.eventQueue.push({player:p.id,effect:'commission',source:currentCommission(g).name});
   continue;
  }
  const e=eventFor(g,p),effect=e.effect;
  if(timing==='reveal'&&p.healthDrawWeek!==g.week){
   p.healthDrawWeek=g.week;
   const tier=trackTier(trackScores(p).health);
   if(tier&&(!p.tokens||!p.reserved))g.eventQueue.push({player:p.id,effect:'draw-route',source:'精神健康',reserve:!!p.tokens,drawCount:tier+1});
  }
  if(immuneTo(p,effect))continue;
  if(timing==='reveal'&&e.timing==='reveal')g.eventQueue.push({player:p.id,effect,source:e.name});
  if(timing==='before'&&effect==='frontdesk')g.eventQueue.push({player:p.id,effect,source:e.name});
  if(timing==='after'&&['screenshot','tea','dinner','ai'].includes(effect))g.eventQueue.push({player:p.id,effect,source:e.name});
 }
 continueEvents(g);
}
export function continueEvents(g){
 while(!g.opportunity&&g.eventQueue?.length){
  const q=g.eventQueue.shift(),p=g.players[q.player];
  if(p.escaped||q.effect==='draw-route'&&!availableRoutes(g).length)continue;
  if(q.effect==='bonus'){const n=skillCounts(p).W*2;p.money+=n;log(g,p,q.source+'：履职归档 '+skillCounts(p).W+'，资金 +'+n+'。');continue;}
  if(q.effect==='intern'&&(p.money<2||!availableRoutes(g).includes('W'))){log(g,p,q.source+'：资金不足，略过。');continue;}
  if(q.effect==='screenshot'){
   if(!targets(g,p,'screenshot-card').length||!targets(g,p,'screenshot-hand').length)continue;
   q.effect='screenshot-card';
  }
  if(q.effect==='tea'&&targets(g,p,'screenshot-card').length)continue;
  if(['tea','dinner','news'].includes(q.effect)){if(!availableRoutes(g).length){log(g,p,q.source+'：I级牌堆无牌，略过。');continue;}q.drawCount=q.effect==='news'?3:1;q.effect='draw-route';}
  if(['sunday','frontdesk','ai'].includes(q.effect)&&!targets(g,p,q.effect).length){log(g,p,q.source+'：没有目标，略过。');continue;}
  g.opportunity={...q,stage:'event'};
 }
}
export function eventOptions(g){
 const q=g.opportunity,p=g.players[q.player];
 if(q.effect==='commission')return [...commissionOptions(g,p),{value:null,label:'本周跳过'}];
 if(q.effect==='intern')return [{value:'yes',label:'支付2资金，抽1张履职I级牌'},{value:null,label:'不参加'}];
 if(q.effect==='draw-route')return availableRoutes(g).map(r=>({value:r,label:ROUTES[r].name+' · '+(q.drawCount>1?'看'+q.drawCount+'选1':'抽1张')}));
 if(q.effect==='draw-card'&&q.reserve)return [...q.options.map(c=>({value:c.uid,label:'待购 · '+getCard(c).name+' '+getCard(c).price.money+'元',card:c})),{value:null,label:'跳过'}];
 if(q.effect==='draw-card')return q.options.map(c=>({value:c.uid,label:'取得「'+getCard(c).name+'」',card:c}));
 const options=targets(g,p,q.effect).map(c=>({value:c.uid,label:getCard(c).name+(findPlacement(p,c.uid)?' · '+slotLabel(findPlacement(p,c.uid)):''),card:c}));
 if(['frontdesk','screenshot-card','screenshot-hand'].includes(q.effect))options.push({value:null,label:'放弃，不处理'});
 return options;
}
export function chooseEvent(g,id,value){
 const q=g.opportunity,p=g.players[id];
 if(q?.stage!=='event'||q.player!==id||!eventOptions(g).some(x=>x.value===value))throw Error('请选择当前事件的有效选项。');
 if(q.effect==='commission'&&value!==null){const choice=commissionOptions(g,p).find(o=>o.value===value);claimCommission(g,p,value);log(g,p,'完成公共委托「'+q.source+'」：'+choice.label,'progress');}
 if(q.effect==='intern'&&value==='yes'){if(p.money<2)throw Error('资金不足。');const cards=drawRoute(g,'W',1);if(!cards.length)throw Error('履职牌堆已空。');p.money-=2;p.cards.push(...cards);log(g,p,q.source+'：资金 −2，取得「'+getCard(cards[0]).name+'」。');}
 if(q.effect==='draw-route'){
  const options=drawRoute(g,value,q.drawCount);
  if(q.drawCount>1){g.opportunity={...q,effect:'draw-card',options};return;}
  p.cards.push(...options);log(g,p,q.source+'：取得'+options.map(c=>'「'+getCard(c).name+'」').join('、')+'。');
 }else if(q.effect==='draw-card'){
  if(q.reserve){p.reserved=q.options.find(c=>c.uid===value)||null;g.decks[4].unshift(...q.options.filter(c=>c.uid!==value));g.opportunity=null;continueEvents(g);return;}
  p.cards.push(q.options.find(c=>c.uid===value));g.discard[4].push(...q.options.filter(c=>c.uid!==value));log(g,p,q.source+'：取得「'+getCard(p.cards.at(-1)).name+'」，其余弃置。');
 }else if(value!==null&&['sunday','frontdesk'].includes(q.effect))returnToHand(g,p,p.cards.find(c=>c.uid===value),q.source);
 else if(q.effect==='ai'){(p.eventPaused??=[]).push(value);log(g,p,q.source+'：「'+getCard(p.cards.find(c=>c.uid===value)).name+'」本周暂停，排程余量影响保留。');}
 else if(q.effect==='screenshot-card'&&value!==null){g.opportunity={...q,effect:'screenshot-hand',target:value};return;}
 else if(q.effect==='screenshot-hand'&&value!==null){const c=p.cards.find(c=>c.uid===value);p.cards=p.cards.filter(c=>c.uid!==value);recycle(g,p,c);p.inspectionProtected.push(q.target);log(g,p,q.source+'：弃置「'+getCard(c).name+'」，保护「'+getCard(p.cards.find(c=>c.uid===q.target)).name+'」，不撤销追查。');}
 g.opportunity=null;continueEvents(g);
}
export function botEvent(g){const options=eventOptions(g),q=g.opportunity;chooseEvent(g,q.player,q.effect==='frontdesk'?null:options[0].value);}
