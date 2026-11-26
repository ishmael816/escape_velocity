import {splicePool} from './splice-cards.js';
import {ROUTES} from './routes.js';
import {riskText} from './sanity-rules.js';
import design from './cardpool-data.js';
import {markerRules} from './marker-rules.js';

export const DAYS=['周一','周二','周三','周四','周五','周六','周日'];
export const SIZE={1:'小',2:'中',3:'大'};
export {ROUTES, archiveText} from './routes.js';
export const DEFAULTS=design.defaults;
// Card levels name the two time-based pools; skill requirements remain independent.
export const cardLevel=hours=>Number(hours)===8?'II级牌':'I级牌';
export function adapt(d){
 const route=ROUTES[d.route||'W'];
 return {...d,kind:'activity',size:{2:1,4:2,8:3}[d.hours],category:route.name,icon:route.icon,
  price:{money:d.price},cost:{...d.cost},gain:{...((d.gain.profit||d.gain.cash||d.gain.salary)?{money:(d.gain.profit||0)+(d.gain.cash||0)+(d.gain.salary||0)}:{})},
  sanityImpact:(d.support||0)-(d.stress||0),
  fixedProfit:d.gain.profit||0,salaryGain:d.gain.salary||0,income:!!d.mechanic?.salaryTransfer||!!(d.mechanic?.capital&&d.mechanic?.goodsIncome!==false)||!!d.mechanic?.artist||!!d.mechanic?.agent||!!d.gain.profit||!!d.maturation||!!d.capitalRatio||d.dice?.resource==='profit',
  once:d.kind==='growth'||d.kind==='once',skill:d.kind==='growth'?d.route:null,
  tier:d.advanced?'advanced':'basic',draft:d.search||null,rule:d.mechanic?markerRules(d):d.dice?'':d.effect,
  progressTarget:d.progress,unlockWeekend:d.permission==='weekend',unlockProtection:d.permission==='protection',permanent:!!d.permanent,route:d.route||'W',
 };
}
export const CARDS=design.cards.filter(d=>!d.advanced).map(adapt);
export const ADVANCED=design.cards.filter(d=>d.advanced).map(adapt);
export const SPLICE_CARDS=splicePool(design.cards,adapt);
export const CARD_MAP=Object.fromEntries([...CARDS,...ADVANCED,...SPLICE_CARDS].map(d=>[d.id,d]));
export const getCard=value=>CARD_MAP[typeof value==='string'?value:value?.type];
// One public vocabulary for every card; legacy fields remain for saved games and
// balance tooling. Pay each activity's cost before receiving its immediate gains.
export function cardPhases(d){return {
 purchase:{price:d.price,skills:d.requires||''},
 play:{sanity:(d.support||0)-(d.stress||0),sundayRelief:d.sundayRelief||0,capital:d.capital||0,capitalRatio:d.capitalRatio||0,parallel:!!d.parallel,professional:!!d.professional,offHours:!!d.offHours},
 settlement:{sanity:{min:d.minSanity||0,max:d.maxSanity??10},inspiration:d.inspirationRequired||0,pay:{...d.cost,money:(d.cost?.money||0)+(d.upkeep||0)},receive:d.gain,opportunity:d.opportunity,dice:d.dice,skill:d.skill,hireFee:d.hireFee},
};}
export const MARKET_LIMITS=design.market;
export const marketLane=d=>d.hours;
export const slotKey=s=>`${s.day}-${s.period}`;
export const slotLabel=s=>`${DAYS[s.day]}${['上午','下午','夜晚'][s.period]}`;
export const inspectionText=e=>`预告查岗 ${e.inspectionCount} 轮；每轮命中后最多追查一次，落空或重复即停止，各玩家分别判定。查停只暂停结算，保留排程余量影响。`+(e.wellbeing?' '+riskText(e.wellbeing):'');
export const EVENTS=design.events.flatMap(e=>Array.from({length:e.copies},()=>({
 id:e.id,effect:e.effect,timing:e.timing,name:e.name,wellbeing:e.wellbeing,kind:e.inspectionCount?'inspection':e.blocked?'team':e.temporaryWeekend?'weekend':'bonus',
 inspectionCount:e.inspectionCount,blockedTimes:e.blocked?[[e.blocked.day-1,e.blocked.slot==='am'?0:1]]:[],
 gain:e.cash?{money:e.cash}:{},employeesOnly:true,
 text:e.text||(e.inspectionCount?inspectionText(e):(e.blocked?`本周${e.blocked.slot==='am'?'周日上午':'周日下午'}团建，在职玩家该时段无法活动。`:e.temporaryWeekend?'本周周六临时自由；不改变长期排程余量，不推进双休项目。':`周末发放奖金 ${e.cash}，不计活动营收收入。`)+(e.wellbeing?' '+riskText(e.wellbeing):'')),
})));
export const INSPECTIONS=EVENTS;

// The physical supply is fixed, shared, and independent of player count.
export const cardCopies=d=>d.copies??design.copiesPerCard;
