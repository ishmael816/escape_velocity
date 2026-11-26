import {getCard,slotLabel,DAYS} from './cards.js';
import {markerNames,trackNames} from './splice-cards.js';
import {trackScores} from './score-tracks.js';
import {cardsInSlot,findPlacement,without,changeSchedule,recycle,log,fillMarket} from './engine.js';

export const markerRoutes={inspiration:'A',auto:'B',principal:'C',duty:'W'};
function pairAt(p,day,period){
 const upper=cardsInSlot(p,{day,period})[0],lower=cardsInSlot(p,{day,period:period+1})[0];
 if(!upper||!lower||upper===lower)return null;
 const route=getCard(upper).edges[1];
 if(route==='-'||route!==getCard(lower).edges[0])return null;
 return {value:upper.uid+'|'+lower.uid,label:getCard(upper).name+' ＋ '+getCard(lower).name+' · '+markerNames[route],route};
}
export function partners(p,c,s){
 const period=getCard(c).hours===8?0:s.period;
 const candidate={...p,schedule:without(p.schedule,c.uid)};
 (candidate.schedule[s.day+'-'+period]??=[]).push(c.uid);
 return [0,1].map(i=>pairAt(candidate,s.day,i)).filter(x=>x&&x.value.split('|').includes(c.uid))
 .map(x=>p.cards.find(t=>x.value.split('|').includes(t.uid)&&t.uid!==c.uid));
}
function award(g,p,o){p.tokens[o.route]++;log(g,p,o.label+' +1。','progress');}
export function settlePairs(g){
 g.pairs=[];
 for(const p of g.players.filter(p=>!p.escaped))for(let day=0;day<7;day++){
  const options=[0,1].map(i=>pairAt(p,day,i)).filter(Boolean);
  if(options.length===1)award(g,p,options[0]);
  if(options.length===2)g.pairs.push({stage:'splice',effect:'pair',source:DAYS[day]+'拼接 · 选一对',player:p.id,options});
 }
 g.opportunity=g.pairs.shift()||null;
}
export function clearCard(c){for(const key of ['brace','bracedWeek','weld','progress','lastExecutedWeek'])delete c[key];}
export function attach(g,p,c,kind){
 const s=c&&findPlacement(p,c.uid),field=kind==='W'?'brace':'weld';
 if(!s||!['W','B'].includes(kind)||!p.tokens[kind]||c[field]||kind==='W'&&s.period===2||
    kind==='B'&&getCard(c).hours!==4)throw Error('请选择有库存且能安装的在场牌。');
 p.tokens[kind]--;c[field]=true;log(g,p,getCard(c).name+'装上'+markerNames[kind]+'。','progress');
}
const archiveReady=(g,p)=>p.skills.filter(c=>!c.delivered);
export function recipes(g,p,c){
 const r=getCard(c).recipe;
 if(!r||p.money<r.fee||trackScores(p)[r.track]>=10)return [];
 const ready=archiveReady(g,p),second=r.zone==='a'?ready:p.cards.filter(t=>getCard(t).hours===4&&findPlacement(p,t.uid));
 const out=[],seen=new Set();
 for(const a of ready.filter(t=>getCard(t).route===r.route))for(const b of second){
  if(a===b||r.second!=='*'&&getCard(b).route!==r.second&&!(r.zone==='b'&&b.weld))continue;
  const group=[a.uid,b.uid].sort().join('|');if(seen.has(group))continue;seen.add(group);
  out.push({value:a.uid+'|'+b.uid,label:'横置'+getCard(a).name+' ＋ '+(r.zone==='a'?'横置':'弃')+getCard(b).name, a:a.uid,b:b.uid});
 }return out;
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
 changeSchedule(g,p,without(p.schedule,c.uid));p.cards=p.cards.filter(x=>x!==c);
 clearCard(c);p.skills.push(c);log(g,p,d.name+' 已归档。','progress');
}
function finish(g,p,c){
 const d=getCard(c);
 if(d.recipe){offer(g,p,c,'delivery',d.name+' · '+d.deliveryText,recipes(g,p,c));return;}
 if(d.progressTarget&&p.tokens.A&&(c.progress||0)+1<d.progressTarget&&offer(g,p,c,'inspire',d.name,[{value:'yes',label:'用1灵感，额外推进1次'}]))return;
 advanceArchive(g,p,c,0);
}
export function execute(g,p,c){
 if(c.lastExecutedWeek===g.week)return;
 c.lastExecutedWeek=g.week;const d=getCard(c);
 log(g,p,slotLabel(findPlacement(p,c.uid))+' · '+d.name+'执行。');
 if(d.job==='advance'){const n=Math.min(1,Math.max(0,g.config.salary-(p.salaryAdvance||0)));p.salaryAdvance=(p.salaryAdvance||0)+n;p.money+=n;if(n)log(g,p,'预领本周工资1元。','income');}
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
  if(offer(g,p,c,'weld',d.name,targets.map(t=>({value:t.uid,label:'装焊件 · '+getCard(t).name}))))return;
 }
 if(d.job==='rehearse'&&p.tokens.A){
  const targets=p.cards.filter(t=>getCard(t).progressTarget&&findPlacement(p,t.uid));
  if(offer(g,p,c,'rehearse',d.name,targets.map(t=>({value:t.uid,label:'用灵感推进 · '+getCard(t).name}))))return;
 }
 finish(g,p,c);
}
export function choose(g,id,value){
 const q=g.opportunity,p=g.players[id],choice=q.options.find(o=>o.value===value);
 if(q.player!==id||(!choice&&(value!==null||q.effect==='pair')))throw Error('请选择当前可用的选项。');
 if(q.effect==='pair'){award(g,p,choice);g.opportunity=g.pairs.shift()||null;return;}
 const c=p.cards.find(t=>t.uid===q.uid),d=getCard(c);
 if(q.effect==='delivery'&&choice&&!recipes(g,p,c).some(x=>x.value===value))throw Error('交付材料或资金不足。');
 g.opportunity=null;
 if(q.effect==='delivery'){
  if(!choice)return;
  const r=d.recipe,materials=[...p.skills,...p.cards];
  const types=[choice.a,choice.b].map(uid=>materials.find(t=>t.uid===uid).type);
  p.skills.find(t=>t.uid===choice.a).delivered=true;
  if(r.zone==='a')p.skills.find(t=>t.uid===choice.b).delivered=true;
  else{const b=p.cards.find(t=>t.uid===choice.b);changeSchedule(g,p,without(p.schedule,b.uid));p.cards=p.cards.filter(t=>t!==b);clearCard(b);recycle(g,p,b);}
  p.money-=r.fee;p.deliveries.push({week:g.week,track:r.track,points:r.points,axis:c.type,materials:types});
  log(g,p,d.name+' · '+choice.label+'，付'+r.fee+'元，'+trackNames[r.track]+' +'+r.points+'。','progress');return;
 }
 if(q.effect==='inspire'){if(choice){p.tokens.A--;if(d.job==='encore')income(g,p,c,1);}advanceArchive(g,p,c,choice?1:0);return;}
 if(choice){
  if(q.effect==='reserve'){const t=g.market[4].find(x=>x.uid===value);p.reserved=t;g.market[4]=g.market[4].filter(x=>x!==t);fillMarket(g);}
  if(q.effect==='refit'){const [oldId,newId]=value.split('|'),old=p.cards.find(t=>t.uid===oldId),next=p.cards.find(t=>t.uid===newId);
   const s=findPlacement(p,oldId),schedule=without(p.schedule,oldId);schedule[s.key]=[newId];clearCard(old);next.lastExecutedWeek=g.week;changeSchedule(g,p,schedule);}
  if(q.effect==='sale'){const n=Number(value);p.tokens.C-=n;income(g,p,c,n*g.freightPrice);}
  if(q.effect==='weld')attach(g,p,p.cards.find(t=>t.uid===value),'B');
  if(q.effect==='rehearse'){const t=p.cards.find(t=>t.uid===value);p.tokens.A--;advanceArchive(g,p,t,0);}
 }
 finish(g,p,c);
}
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
 return (d.progressTarget?39-d.progressTarget*2:12)+(need?17:0)+(useful?4:0)
  -(p.skills.some(x=>getCard(x).route===d.route&&!x.delivered)?7:0)-p.cards.filter(t=>getCard(t).route===d.route&&!getCard(t).recipe).length*4-d.price.money+d.fixedProfit;
}

