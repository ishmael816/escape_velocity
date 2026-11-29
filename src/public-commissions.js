import {EVENTS,getCard} from './cards.js';
import {trackScores} from './score-tracks.js';
import {schools,trackNames} from './splice-cards.js';
import {deliveryOptions,payDelivery} from './splice-engine.js';

const asCommission=c=>({...c,kind:'commission',inspectionCount:0,text:c.condition+' → '+trackNames[c.track]+' +'+(c.recipe?.points??1)});
function order(id,name,route,zone,second,track){
 const fee=zone==='a'?1:2;
 const recipe={route,zone,second,fee,track,points:2};
 const condition=schools[route]+'归档 ＋ '+schools[second]+(zone==='a'?'归档':'在场Ⅰ级牌')+' ＋ '+fee+'金币';
 return asCommission({id,name,condition,track,recipe});
}
const commissions=[
 order('miners-radio','矿工点歌台','W','b','A','health'),
 order('tour-posters','巡演招贴','A','b','C','credit'),
 order('harbor-repair','港机抢修','C','b','B','credit'),
 order('lamp-service','矿灯义修','B','b','W','health'),
 order('shipping-register','矿石联运','W','a','C','credit'),
 order('sound-archive','矿区留声馆','A','a','B','health'),
];
const scheduleCommissions=[
 {id:'night-market',name:'收工夜市',condition:'同一天下午执行矿工或炉匠Ⅰ级牌，夜晚执行歌者或掮客Ⅰ级牌。',track:'health'},
 {id:'roadshow',name:'巡回集市',condition:'连续两天，在同一时段各执行一张同流派Ⅰ级牌。',track:'credit'},
 {id:'weekend-off',name:'周末轮休',condition:'周六、周日留空。周五上午和下午各执行一张Ⅰ级牌，两张须不同流派。',track:'health'},
 {id:'premiere',name:'联名首展',condition:'结算一张本周新归档的牌。本周须在夜晚执行过另一流派的Ⅰ级牌。',track:'credit'},
 {id:'last-pickup',name:'末班回收',condition:'完成一次Ⅱ级交付，弃掉的在场Ⅰ级牌须在本周先执行过。',track:'credit'},
 {id:'open-house',name:'工坊开放日',condition:'同一天，白天执行Ⅱ级牌并跳过交付，夜晚执行同流派Ⅰ级牌。',track:'health'},
].map(asCommission);

// A saved game can have a revealed commission or a pending claim from the former deck.
const legacyCommissions=[
 {id:'clinic',name:'夜班义诊',condition:'捐出 4 金币',money:4,track:'health'},
 {id:'freight',name:'星港急件',condition:'交出库存中的 1 个货箱',token:'C',track:'credit'},
 {id:'repairs',name:'修好广播塔',condition:'交出库存中的 1 个零件',token:'B',track:'health'},
 {id:'shift',name:'搭班招募',condition:'本周至少完成一次拼接',track:'credit'},
 {id:'stories',name:'征集矿区口述史',condition:'本周至少归档一张活动牌',track:'health'},
 {id:'trial',name:'试营业',condition:'本周至少成功执行一张Ⅱ级牌',track:'credit'},
].map(asCommission);

// Each entry is one physical card. Both categories share the weekly draw.
const ordinaryCheck=EVENTS.find(card=>card.effect==='inspection');
const checks=Array.from({length:9},()=>({...ordinaryCheck,name:'查岗',text:'锁定日程后掷骰查岗。首查命中，最多追查一次。'}));
export const spliceEvents=[...checks,...commissions].map((e,i)=>({...e,freightPrice:2+i%3}));
export function currentCommission(g){
 const active=g.publicCommission;
 if(!active)return;
 if(!active.cardId)return legacyCommissions[active.index-checks.length];
 return commissions.find(c=>c.id===active.cardId)??scheduleCommissions.find(c=>c.id===active.cardId);
}

function metCondition(g,p,c,runs){
 const activities=runs.filter(r=>!getCard(r.type).recipe);
 const route=r=>getCard(r.type).route;
 const deliveries=p.deliveries.filter(d=>d.week===g.week&&d.axis);
 switch(c.id){
 case 'night-market':
  return activities.some(a=>a.period===1&&['W','B'].includes(route(a))&&activities.some(b=>
   b.day===a.day&&b.period===2&&['A','C'].includes(route(b))));
 case 'roadshow':
  return activities.some(a=>activities.some(b=>b.day===a.day+1&&b.period===a.period&&route(b)===route(a)));
 case 'weekend-off':
  return p.commissionWeek?.weekendFree&&activities.some(a=>a.day===4&&a.period===0&&
   activities.some(b=>b.day===4&&b.period===1&&route(b)!==route(a)));
 case 'last-pickup':
  return deliveries.some(d=>d.usedExecutedCard);
 case 'open-house':
  return runs.some(a=>getCard(a.type).recipe&&!deliveries.some(d=>d.axisUid===a.uid)&&
   activities.some(b=>b.day===a.day&&b.period===2&&route(b)===route(a)));
 }
 if(c.money)return p.money>=c.money;
 if(c.token)return p.tokens[c.token]>=1;
 if(c.id==='shift')return p.lastSpliceWeek===g.week;
 if(c.id==='stories')return p.skills.some(card=>card.archivedWeek===g.week);
 return c.id==='trial'&&p.cards.some(card=>card.lastExecutedWeek===g.week&&getCard(card).recipe);
}

export function commissionOptions(g,p){
 const c=currentCommission(g);
 if(!c||p.escaped||g.publicCommission.claimed.includes(p.id)||trackScores(p)[c.track]>=10)return [];
 if(c.recipe)return deliveryOptions(p,c.recipe).map(o=>({...o,label:o.label+' ＋ '+o.fee+'金币 → '+trackNames[c.track]+' +'+c.recipe.points}));
 const runs=p.commissionWeek?.week===g.week?p.commissionWeek.executions:[];
 if(c.id==='premiere'){
  return p.skills.filter(a=>!a.delivered&&a.archivedWeek===g.week&&runs.some(r=>
   r.period===2&&!getCard(r.type).recipe&&getCard(r.type).route!==getCard(a).route))
   .map(a=>({value:a.uid,label:'结算《'+getCard(a).name+'》 → '+trackNames[c.track]+' +1'}));
 }
 return metCondition(g,p,c,runs)?[{value:'yes',label:c.text}]:[];
}
export const canClaim=(g,p)=>commissionOptions(g,p).length>0;

export function claimCommission(g,p,value='yes'){
 const choice=commissionOptions(g,p).find(o=>o.value===value);
 if(!choice)throw Error('当前无法完成这张委托。');
 const c=currentCommission(g),materials=c.recipe?payDelivery(g,p,c.recipe,choice):[];
 if(c.id==='premiere'){
  const archive=p.skills.find(a=>a.uid===value);
  archive.delivered=true;
  materials.push(archive.type);
 }
 if(c.money)p.money-=c.money;
 if(c.token)p.tokens[c.token]--;
 p.deliveries.push({week:g.week,commission:c.name,track:c.track,points:c.recipe?.points??1,materials});
 g.publicCommission.claimed.push(p.id);
}
