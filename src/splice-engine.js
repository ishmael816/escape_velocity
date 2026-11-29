import {getCard,slotLabel,DAYS} from './cards.js';
import {spliceEvents} from './public-commissions.js';
import {markerNames,trackNames,schools} from './splice-cards.js';
import {trackScores} from './score-tracks.js';
import {cardsInSlot,findPlacement,without,changeSchedule,recycle,log,fillMarket,sanityState,canBuy,activityDanger,eventBlocksSlot} from './engine.js';

export const markerRoutes={inspiration:'A',auto:'B',principal:'C',duty:'W'};
function pairsAt(p,day,period){
 const upper=cardsInSlot(p,{day,period})[0],lower=cardsInSlot(p,{day,period:period+1})[0];
 if(!upper||!lower||upper===lower)return [];
 const ends=(c,side)=>getCard(c).job==='flip'?[...getCard(c).edges]:[getCard(c).edges[side]];
 const matches=[...new Set(ends(upper,1))].filter(r=>r!=='-'&&ends(lower,0).includes(r));
 return matches.map(route=>({value:upper.uid+'|'+lower.uid+'|'+route,label:getCard(upper).name+' ＋ '+getCard(lower).name+' · '+markerNames[route],route}));
}
export function partners(p,c,s){
 const period=getCard(c).hours===8?0:s.period;
 const candidate={...p,schedule:without(p.schedule,c.uid)};
 (candidate.schedule[s.day+'-'+period]??=[]).push(c.uid);
 return [0,1].flatMap(i=>pairsAt(candidate,s.day,i)).filter(x=>x.value.split('|').includes(c.uid))
 .map(x=>p.cards.find(t=>x.value.split('|').includes(t.uid)&&t.uid!==c.uid));
}
export function snapshotSchedule(g,p){
 p.commissionWeek={week:g.week,executions:[],weekendFree:!Object.entries(p.schedule).some(([key,ids])=>Number(key[0])>=5&&ids.length)};
 p.lockedDaytime=Array.from({length:7},(_,day)=>[0,1].filter(period=>cardsInSlot(p,{day,period}).length).length);
 p.lockedDays=Array.from({length:7},(_,day)=>[...new Set([0,1,2].flatMap(period=>cardsInSlot(p,{day,period}).map(c=>c.uid)))]);
}
function award(g,p,o){p.tokens[o.route]++;p.lastSpliceWeek=g.week;log(g,p,o.label+' +1。','progress');}
export function settlePairs(g){
 g.pairs=[];
 for(const p of g.players.filter(p=>!p.escaped)){
  snapshotSchedule(g,p);
  for(let day=0;day<7;day++){
  const options=[0,1].flatMap(i=>pairsAt(p,day,i));
  if(options.length===1)award(g,p,options[0]);
  if(options.length>1)g.pairs.push({stage:'splice',effect:'pair',source:DAYS[day]+'拼接 · 选一对',player:p.id,options});
  }
 }
 g.opportunity=g.pairs.shift()||null;
}
export function clearCard(c){for(const key of ['brace','bracedWeek','weld','progress','lastExecutedWeek','skipExecutionWeek'])delete c[key];}
export function attach(g,p,c,kind){
 const s=c&&findPlacement(p,c.uid),field=kind==='W'?'brace':'weld';
 if(!s||!['W','B'].includes(kind)||!p.tokens[kind]||c[field]||kind==='W'&&s.period===2||
    kind==='B'&&getCard(c).hours!==4)throw Error('请选择有库存且能安装的在场牌。');
 p.tokens[kind]--;c[field]=true;log(g,p,getCard(c).name+(kind==='W'?'戴上':'装上')+markerNames[kind]+'。','progress');
}
export function recipes(g,p,c){
 return deliveryOptions(p,getCard(c).recipe,c,g);
}
export function deliveryOptions(p,r,axis,g){
 if(!r||trackScores(p)[r.track]>=10)return [];
 const ready=p.skills.filter(c=>!c.delivered),second=r.zone==='a'?ready:p.cards.filter(t=>getCard(t).hours===4&&findPlacement(p,t.uid));
 const pos=axis&&findPlacement(p,axis.uid);
 const support=pos&&cardsInSlot(p,{day:pos.day,period:2}).some(t=>getCard(t).job==='neighborDiscount'&&!activityDanger(g,p,t,{day:pos.day,period:2}));
 const out=[],seen=new Set();
 for(const a of ready.filter(t=>getCard(t).route===r.route))for(const b of second){
  const field=r.zone==='b',job=getCard(b).job;
  const wild=field&&(b.weld||job==='wild'||job==='minerMaterial'&&r.second==='W');
  if(a===b||r.second!=='*'&&getCard(b).route!==r.second&&!wild)continue;
  const fee=Math.max(0,r.fee-Number(field&&job==='cheapMaterial')-Number(!!support));
  if(p.money<fee)continue;
  const group=[a.uid,b.uid].sort().join('|');if(seen.has(group))continue;seen.add(group);
  out.push({value:a.uid+'|'+b.uid,label:'结算《'+getCard(a).name+'》'+' ＋ '+(r.zone==='a'?'结算':'弃置')+'《'+getCard(b).name+'》', fee,a:a.uid,b:b.uid});
 }return out;
}
export function payDelivery(g,p,r,choice){
 const archive=p.skills.find(t=>t.uid===choice.a);
 const second=(r.zone==='a'?p.skills:p.cards).find(t=>t.uid===choice.b);
 archive.delivered=true;
 if(r.zone==='a')second.delivered=true;
 else{
  changeSchedule(g,p,without(p.schedule,second.uid));
  p.cards=p.cards.filter(t=>t!==second);
  if(getCard(second).job==='keepPart'&&second.weld)p.tokens.B++;
  if(getCard(second).job==='echo'&&second.progress){clearCard(second);p.cards.push(second);}
  else recycle(g,p,second);
 }
 p.money-=choice.fee??r.fee;
 return [archive.type,second.type];
}
function offer(g,p,c,effect,source,options){
 if(!options.length||g.previewMode)return false;
 g.opportunity={stage:'splice',player:p.id,uid:c.uid,effect,source,options};return true;
}
function income(g,p,c,n){
 if(!n)return;
 p.money+=n;p.weeklyEarnings.push({uid:c.uid,type:c.type,money:n,profit:n});
 log(g,p,getCard(c).name+' · 到账 '+n+' 元。','income');
}
function advanceArchive(g,p,c,extra){
 const d=getCard(c);
 if(!d.progressTarget)return;
 c.progress=(c.progress||0)+1+extra;
 if(c.progress<d.progressTarget)return;
 const slot=findPlacement(p,c.uid);
 if(!slot)return;
 if(c.brace&&['salvage','keepHelmet'].includes(d.job))p.tokens.W++;
 if(c.weld&&d.job==='salvage')p.tokens.B++;
 if(['reserveMiner','reserveAxis','brokerCargo','scout','replace','eventOrder'].includes(d.job)||d.job==='passWeld'&&c.weld)
  (g.spliceAfter??=[]).push({job:d.job,uid:c.uid,slot,player:p.id});
 c.archivedDay=g.timeline[g.cursor]?.day??slot.day;
 changeSchedule(g,p,without(p.schedule,c.uid));p.cards=p.cards.filter(x=>x!==c);
 clearCard(c);c.archivedWeek=g.week;p.skills.push(c);log(g,p,d.name+' 已归档。','progress');
}
function finish(g,p,c){
 if(g.spliceAfter?.length){
  g.spliceAfter.push({resume:true,uid:c.uid,player:p.id});
  return;
 }
 completeExecution(g,p,c);
}
function completeExecution(g,p,c){
 const d=getCard(c);
 if(d.recipe){offer(g,p,c,'delivery',d.name+' · '+d.deliveryText,recipes(g,p,c));return;}
 if(d.progressTarget&&p.tokens.A&&(c.progress||0)+1<d.progressTarget&&offer(g,p,c,'inspire',d.name,[{value:'yes',label:'用1灵感，额外推进1次'}]))return;
 advanceArchive(g,p,c,0);
}
const optionsFor=cards=>cards.map(c=>({value:c.uid,label:getCard(c).name}));
const fieldCards=p=>p.cards.filter(c=>getCard(c).hours===4&&findPlacement(p,c.uid));
function marketTake(g,p,card,keep){
 const lane=getCard(card).hours;
 g.market[lane]=g.market[lane].filter(t=>t!==card);
 if(keep)p.reserved=card;else p.cards.push(card);
 fillMarket(g);
}
function basicExecution(g,p,c,slot){
 const d=getCard(c),job=d.job,field=fieldCards(p),hand=p.cards.filter(t=>!findPlacement(p,t.uid));
 const runs=(p.commissionWeek?.executions??[]).filter(r=>r.day===slot.day&&r.uid!==c.uid);
 const day=p.lockedDays?.[slot.day]??[...new Set([0,1,2].flatMap(period=>cardsInSlot(p,{day:slot.day,period}).map(t=>t.uid)))];
 const ask=(action,options)=>offer(g,p,c,'basic-'+action,d.name,options);
 const progress=(c.progress||0)+1<d.progressTarget;
 const another=field.filter(t=>t!==c&&getCard(t).progressTarget);
 switch(job){
 case 'wage':income(g,p,c,d.fixedProfit);break;
 case 'nightPay':income(g,p,c,slot.period===2?2:1);break;
 case 'soloPay':if(day.length===1)income(g,p,c,2);break;
 case 'streetPay':income(g,p,c,runs.some(r=>getCard(r.type).route!==d.route)?2:1);break;
 case 'closeMine':
  if(ask('closeMine',[{value:'close',label:'收工弃牌，获得3金币'},{value:'stay',label:'留场，获得1金币'}]))return true;
  income(g,p,c,1);break;
 case 'helmetProgress':if(c.brace)c.progress=(c.progress||0)+1;break;
 case 'followingArchive':if(p.skills.some(t=>t.archivedWeek===g.week&&t.archivedDay===slot.day))c.progress=(c.progress||0)+1;break;
 case 'duet':if(runs.length===1)c.progress=(c.progress||0)+1;break;
 case 'manifest':if(p.reserved)c.progress=(c.progress||0)+1;break;
 case 'discardProgress':return progress&&ask(job,optionsFor(hand));
 case 'rehearseOther':return p.tokens.A>0&&ask(job,optionsFor(another));
 case 'handDuet':return ask(job,hand.flatMap(h=>another.map(t=>({value:h.uid+'|'+t.uid,label:'弃《'+getCard(h).name+'》，推进《'+getCard(t).name+'》'}))));
 case 'weldSelf':return !c.weld&&p.tokens.B>0&&ask('install',optionsFor([c]));
 case 'weldBelow':return slot.period<2&&p.tokens.B>0&&ask('install',optionsFor(cardsInSlot(p,{day:slot.day,period:slot.period+1}).filter(t=>getCard(t).hours===4&&!t.weld)));
 case 'shiftPart':return ask(job,field.filter(t=>t.weld).flatMap(a=>field.filter(t=>!t.weld).map(b=>({value:a.uid+'|'+b.uid,label:getCard(a).name+' → '+getCard(b).name}))));
 case 'exchange':return p.reserved&&getCard(p.reserved).hours===4&&ask(job,optionsFor(g.market[4]));
 case 'barter':return p.tokens.C>0&&ask(job,optionsFor(g.market[4].filter(t=>getCard(t).price.money===2)));
 case 'buyReserved':return p.reserved&&getCard(p.reserved).hours===4&&!canBuy(g,p,getCard(p.reserved))&&ask(job,optionsFor([p.reserved]));
 case 'retail':case 'bulk':case 'sale':{
  const amounts=job==='bulk'?(p.tokens.C>=2?[2]:[]):job==='retail'?(p.tokens.C?[1]:[]):Array.from({length:p.tokens.C},(_,i)=>i+1);
  return ask(job,amounts.map(n=>({value:String(n),label:'出售'+n+'箱，获得'+saleValue(job,n,g.freightPrice)+'金币'})));
 }
 }
 return false;
}
function saleValue(job,n,price){return job==='retail'?Math.max(3,price):n*price+(job==='bulk'?2:0);}
function applyBasic(g,p,c,action,choice){
 const [first,second]=choice.value.split('|');
 const owned=uid=>p.cards.find(t=>t.uid===uid);
 const discard=t=>{p.cards=p.cards.filter(x=>x!==t);recycle(g,p,t);};
 const market=g.market[4].find(t=>t.uid===first);
 switch(action){
 case 'closeMine':
  income(g,p,c,first==='close'?3:1);
  if(first==='close'){changeSchedule(g,p,without(p.schedule,c.uid));discard(c);}
  return true;
 case 'discardProgress':discard(owned(first));c.progress=(c.progress||0)+1;break;
 case 'rehearseOther':p.tokens.A--;advanceArchive(g,p,owned(first),0);break;
 case 'handDuet':discard(owned(first));advanceArchive(g,p,owned(second),0);break;
 case 'install':attach(g,p,owned(first),'B');break;
 case 'shiftPart':delete owned(first).weld;owned(second).weld=true;break;
 case 'exchange':{const old=p.reserved;marketTake(g,p,market,true);g.decks[4].unshift(old);fillMarket(g);break;}
 case 'barter':p.tokens.C--;marketTake(g,p,market,false);break;
 case 'buyReserved':p.money-=getCard(p.reserved).price.money;p.cards.push(p.reserved);p.reserved=null;break;
 case 'retail':case 'bulk':case 'sale':
  p.tokens.C-=Number(first);income(g,p,c,saleValue(action,Number(first),g.freightPrice));break;
 }
 return false;
}
function drainArchives(g){
 while(!g.opportunity&&g.spliceAfter?.length){
  const q=g.spliceAfter.shift(),p=g.players[q.player];
  if(q.resume){
   const source=p.cards.find(t=>t.uid===q.uid);
   if(source&&findPlacement(p,source.uid))completeExecution(g,p,source);
   continue;
  }
  const c=p.skills.find(t=>t.uid===q.uid);
  if(!c||g.previewMode)continue;
  let options=[];
  switch(q.job){
  case 'reserveMiner':if(!p.reserved)options=optionsFor(g.market[4].filter(t=>getCard(t).route==='W'));break;
  case 'reserveAxis':if(!p.reserved)options=optionsFor(g.market[8]);break;
  case 'brokerCargo':if(p.tokens.C)options=optionsFor(g.market[4].filter(t=>getCard(t).route==='C'));break;
  case 'passWeld':options=optionsFor(fieldCards(p).filter(t=>!t.weld));break;
  case 'eventOrder':
   if(g.inspectionDeck.length>=2){
    const names=g.inspectionDeck.slice(-2).reverse().map(i=>spliceEvents[i].name+'（'+spliceEvents[i].freightPrice+'金币／箱）');
    options=[{value:'keep',label:names.join(' → ')},{value:'swap',label:names.reverse().join(' → ')}];
   }break;
  case 'scout':
   if(!p.reserved)options=Object.entries(schools).filter(([r])=>g.decks[4].some(t=>getCard(t).route===r)).map(([value,label])=>({value,label}));
   break;
  case 'replace':{
   if(cardsInSlot(p,q.slot).length||eventBlocksSlot(g,p,q.slot))break;
   const candidates=p.cards.filter(t=>getCard(t).hours===4&&!findPlacement(p,t.uid));
   options=optionsFor(candidates.filter(t=>sanityState(g,p,{...p.schedule,[q.slot.key]:[t.uid]}).raw>=0));
   break;
  }
  }
  if(options.length)g.opportunity={...q,stage:'splice',after:true,effect:q.job,source:getCard(c).name+' · 归档',options};
 }
}
function afterChoice(g,p,q,value){
 if(q.job==='scoutCard'){
  const selected=q.revealed.find(t=>t.uid===value);
  if(selected)p.reserved=selected;
  g.decks[4].unshift(...q.revealed.filter(t=>t!==selected));return;
 }
 if(value===null)return;
 switch(q.job){
 case 'reserveMiner':case 'reserveAxis':case 'brokerCargo':{
  const lane=q.job==='reserveAxis'?8:4;
  const card=g.market[lane].find(t=>t.uid===value);
  if(q.job==='brokerCargo')p.tokens.C--;
  marketTake(g,p,card,q.job!=='brokerCargo');break;
 }
 case 'passWeld':p.cards.find(t=>t.uid===value).weld=true;break;
 case 'replace':{
  changeSchedule(g,p,{...p.schedule,[q.slot.key]:[value]});
  p.cards.find(t=>t.uid===value).skipExecutionWeek=g.week;break;
 }
 case 'eventOrder':
  if(value==='swap')g.inspectionDeck.push(...g.inspectionDeck.splice(-2).reverse());break;
 case 'scout':{
  const revealed=g.decks[4].filter(t=>getCard(t).route===value).slice(-2).reverse();
  g.decks[4]=g.decks[4].filter(t=>!revealed.includes(t));
  g.opportunity={...q,job:'scoutCard',revealed,options:optionsFor(revealed)};break;
 }
 }
}
function run(g,p,c){
 if(c.lastExecutedWeek===g.week||c.skipExecutionWeek===g.week)return;
 c.lastExecutedWeek=g.week;const d=getCard(c);
 const slot=findPlacement(p,c.uid);
 if(p.commissionWeek?.week===g.week)
  p.commissionWeek.executions.push({uid:c.uid,type:c.type,day:slot.day,period:d.recipe?1:slot.period});
 log(g,p,slotLabel(slot)+' · '+d.name+'执行。');
 if(d.hours===4){
  if(basicExecution(g,p,c,slot))return;
  finish(g,p,c);return;
 }
 const braced=c.brace||c.bracedWeek===g.week;
 income(g,p,c,d.fixedProfit+(d.job==='brace'&&braced?1:0)+(d.job==='fit'&&c.weld?1:0));
 if(d.job==='reserve'&&!p.reserved&&offer(g,p,c,'reserve',d.name,g.market[4].map(t=>({value:t.uid,label:'待购 · '+getCard(t).name}))))return;
 if(d.job==='refit'){
  const done=p.cards.filter(t=>getCard(t).hours===4&&t.lastExecutedWeek===g.week&&findPlacement(p,t.uid));
  const hand=p.cards.filter(t=>getCard(t).hours===4&&!findPlacement(p,t.uid));
  const options=done.flatMap(old=>hand.map(next=>({value:old.uid+'|'+next.uid,label:getCard(old).name+' → '+getCard(next).name})));
  if(offer(g,p,c,'refit',d.name,options))return;
 }
 if(d.job==='sale'&&p.tokens.C&&offer(g,p,c,'sale',d.name+' · 每箱'+g.freightPrice+'元',
  Array.from({length:p.tokens.C},(_,i)=>({value:String(i+1),label:'出售'+(i+1)+'箱'}))))return;
 if(d.job==='workshop'&&p.tokens.B){
  const targets=p.cards.filter(t=>getCard(t).hours===4&&!t.weld&&findPlacement(p,t.uid));
  if(offer(g,p,c,'weld',d.name,targets.map(t=>({value:t.uid,label:'装零件 · '+getCard(t).name}))))return;
 }
 if(d.job==='rehearse'&&p.tokens.A){
  const targets=p.cards.filter(t=>getCard(t).progressTarget&&findPlacement(p,t.uid));
  if(offer(g,p,c,'rehearse',d.name,targets.map(t=>({value:t.uid,label:'用灵感推进 · '+getCard(t).name}))))return;
 }
 finish(g,p,c);
}
function respond(g,id,value){
 const q=g.opportunity,p=g.players[id],choice=q.options.find(o=>o.value===value);
 if(q.player!==id||(!choice&&(value!==null||q.effect==='pair')))throw Error('请选择当前可用的选项。');
 if(q.effect==='pair'){award(g,p,choice);g.opportunity=g.pairs.shift()||null;return;}
 if(q.after){g.opportunity=null;afterChoice(g,p,q,value);return;}
 const c=p.cards.find(t=>t.uid===q.uid),d=getCard(c);
 if(q.effect==='delivery'&&choice&&!recipes(g,p,c).some(x=>x.value===value))throw Error('交付材料或资金不足。');
 g.opportunity=null;
 if(q.effect==='rescue'){
  if(choice&&p.money>=1){p.money--;run(g,p,c);}
  else p.caught++;
  return;
 }
 if(q.effect==='delivery'){
  if(!choice)return;
  const r=d.recipe,types=payDelivery(g,p,r,choice);
  const usedExecutedCard=r.zone==='b'&&p.commissionWeek?.week===g.week&&p.commissionWeek.executions.some(run=>run.uid===choice.b);
  p.deliveries.push({week:g.week,track:r.track,points:r.points,axis:c.type,axisUid:c.uid,materials:types,usedExecutedCard});
  log(g,p,d.name+' · '+choice.label+'，付'+(choice.fee??r.fee)+'元，'+trackNames[r.track]+' +'+r.points+'。','progress');return;
 }
 if(q.effect==='inspire'){if(choice){p.tokens.A--;if(d.job==='encore')income(g,p,c,1);}advanceArchive(g,p,c,choice?1:0);return;}
 if(q.effect.startsWith('basic-')){
  if(!choice&&q.effect==='basic-closeMine')income(g,p,c,1);
  if(!choice||!applyBasic(g,p,c,q.effect.slice(6),choice))finish(g,p,c);
  return;
 }
 if(choice){
  if(q.effect==='reserve'){const t=g.market[4].find(x=>x.uid===value);p.reserved=t;g.market[4]=g.market[4].filter(x=>x!==t);fillMarket(g);}
  if(q.effect==='refit'){const [oldId,newId]=value.split('|'),old=p.cards.find(t=>t.uid===oldId),next=p.cards.find(t=>t.uid===newId);
   const s=findPlacement(p,oldId),schedule=without(p.schedule,oldId);schedule[s.key]=[newId];clearCard(old);next.skipExecutionWeek=g.week;changeSchedule(g,p,schedule);}
  if(q.effect==='sale'){const n=Number(value);p.tokens.C-=n;income(g,p,c,n*g.freightPrice);}
  if(q.effect==='weld')attach(g,p,p.cards.find(t=>t.uid===value),'B');
  if(q.effect==='rehearse'){const t=p.cards.find(t=>t.uid===value);p.tokens.A--;advanceArchive(g,p,t,0);}
 }
 finish(g,p,c);
}
export function execute(g,p,c){run(g,p,c);drainArchives(g);}
export function choose(g,id,value){respond(g,id,value);drainArchives(g);}
export function botValue(g,p,c){
 const d=getCard(c),scores=trackScores(p);
 if(d.recipe){
  const r=d.recipe,owned=p.cards.filter(t=>getCard(t).recipe?.track===r.track);
  if(scores[r.track]>=10||owned.some(t=>getCard(t).recipe.route===r.route&&getCard(t).recipe.zone==='a'))return 0;
  const match=p.skills.some(t=>getCard(t).route===r.route&&!t.delivered);
  return (match?85:12)+(r.zone==='a'?10:0)-scores[r.track]*2-owned.length*27;
 }
 const need=p.cards.some(t=>getCard(t).recipe?.route===d.route&&scores[getCard(t).recipe.track]<10&&!p.skills.some(x=>getCard(x).route===d.route&&!x.delivered));
 const useful=p.cards.some(t=>getCard(t).recipe?.second===d.route);
 const steady=['wage','nightPay','streetPay','soloPay'];
 if(steady.includes(d.job)&&!p.cards.some(t=>steady.includes(getCard(t).job))&&p.money<=8)
  return (d.job==='wage'?44:40)-d.price.money;
 return (d.progressTarget?39-d.progressTarget*2:12)+(need?17:0)+(useful?4:0)
  -(p.skills.some(x=>getCard(x).route===d.route&&!x.delivered)?7:0)-p.cards.filter(t=>getCard(t).route===d.route&&!getCard(t).recipe).length*4-d.price.money+d.fixedProfit;
}

