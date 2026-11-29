import {currentCommission} from './public-commissions.js';
import {delivery} from './splice-ui.js';
import {immuneTo} from './score-tracks.js';
import {DAYS,slotLabel} from './cards.js';
import {riskText} from './sanity-rules.js';
import {eventFor} from './engine.js';
import {icon} from './icons.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function eventPresentation(e){
 if(e.kind==='commission')return {tone:'bonus',icon:'calendar',value:'+'+(e.recipe?.points??1),label:'公共委托',short:'公共委托',timing:'周末活动结束后、领薪前完成',effect:e.text};
 if(e.effect)return {tone:e.inspectionCount?'inspection':['bonus','intern','news','dinner','tea'].includes(e.effect)?'bonus':'team',icon:e.inspectionCount?'eye':e.effect==='bonus'?'money':'calendar',value:e.inspectionCount?'D6':e.wellbeing?'≤'+e.wellbeing.max:e.timing==='reveal'?'即':'周',label:e.inspectionCount?'查岗 · 最多追查一次':e.wellbeing?'排程余量检查':'公共事件',short:e.inspectionCount?'查岗 · 最多追查一次':e.timing==='reveal'?'立即处理':'结算前处理',timing:e.timing==='reveal'?'揭露后立即处理，不消耗行动':'锁定日程后、活动执行前处理',effect:e.text};
 const blocked=(e.blockedTimes||[]).map(s=>slotLabel(Array.isArray(s)?{day:s[0],period:s[1]}:s));
 if(e.inspectionCount)return {tone:'inspection',icon:'eye',value:e.inspectionCount,label:'轮查岗',short:`查岗 ${e.inspectionCount} 轮`,timing:'锁定日程后掷骰',effect:'D6 决定周一至周六的查岗日期。每轮命中后最多追查一次，落空或重复即停止。'};
 if(blocked.length)return {tone:'team',icon:'calendar',value:'×',label:blocked.join('、'),short:`${blocked.join('、')}不可用`,timing:'安排日程时生效',effect:`${blocked.join('、')}被团建占用，在职玩家无法在该时段活动。`};
 if(e.kind==='weekend')return {tone:'weekend',icon:'calendar',value:'六',label:'本周自由安排',short:'周六临时自由',timing:'仅限本周',effect:'周六临时自由；不改变长期排程余量，不推进双休项目。'};
 if(e.gain?.money)return {tone:'bonus',icon:'money',value:`+${e.gain.money}`,label:'资金',short:`资金 +${e.gain.money}`,timing:'周末结算时发放',effect:'在职玩家获得奖金，不计活动营收收入。'};
 return {tone:'weekend',icon:'calendar',value:'周',label:'本周事件',short:e.name,timing:'本周生效',effect:e.text||''};
}
export function eventBar(g,p){
 const e=eventFor(g,p),v=eventPresentation(e);
 const c=currentCommission(g);
 const status=c?(g.publicCommission.claimed.includes(p.id)?'你已完成':'每人限领一次'):'';
 const commission=c?`<div class="active-commission">${e.kind==='commission'?'':'<strong>公共委托 · '+esc(c.name)+'</strong>'}${c.recipe?delivery(c):'<span>'+esc(c.text)+'</span>'}<small>${status}</small></div>`:'';
 return `<button class="simple-event event-trigger event-${v.tone}" data-action="event" aria-label="查看本周事件：${esc(e.name)}"><span class="event-mini-icon">${icon(v.icon,19)}</span><b>${esc(e.name)}</b><span class="event-brief">${immuneTo(p,e.effect)?'你已豁免附加效果':esc(v.short)}${e.wellbeing?` · 排程余量 ≤${e.wellbeing.max} 有额外影响`:''}</span><span class="event-open">${p.tokens?'行情 '+g.freightPrice+' 元／箱 · ':''}查看事件 ${icon('arrow',15)}</span></button>${commission}`;
}
export function eventReveal(g,p){
 const e=eventFor(g,p),v=eventPresentation(e),personal=!!g.eventOverrides?.[p.id];
 const order=currentCommission(g);
 const risk=e.wellbeing;
 const affected=g.players.filter(x=>!x.escaped&&!immuneTo(x,'wellbeing')&&risk&&eventFor(g,x)===e&&x.sanity<=e.wellbeing.max);
 const rolls=g.inspectionResolved?g.inspection.rolls||[]:[];
 return `<div class="dialog-backdrop event-backdrop"><section class="dialog-panel event-dialog event-${v.tone}" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1">
 <button class="dialog-close icon-button" data-action="close" aria-label="关闭事件">${icon('x',20)}</button>
 <div class="event-card-face"><span class="event-week">第 ${g.week} 周 · ${personal?esc(p.name)+'的事件':'公共事件'}</span><div class="event-emblem">${icon(v.icon,66)}</div><strong class="event-value">${esc(v.value)}</strong><span class="event-value-label">${esc(v.label)}</span><div class="event-seal">${icon('calendar',22)}</div></div>
 <div class="event-reading"><h2 id="dialog-title">${esc(e.name)}</h2><p class="event-timing">${esc(v.timing)}</p>${e.recipe?delivery(e):'<p>'+esc(v.effect)+'</p>'}${p.tokens?'<p>星港行情 · 每箱 '+g.freightPrice+' 元</p>':''}
 ${order?`<p>${e.kind==='commission'?'每位玩家都可完成一次，直到下张委托替换。':'仍可完成《'+esc(order.name)+'》 · '+esc(order.text)}${g.publicCommission.claimed.includes(p.id)?'　你已完成。':''}</p>`:''}
 ${e.inspectionCount?`<p class="event-consequence">D6查周一至周六，首查命中后最多追查一次；落空或重复即停。命中活动暂停收入、执行费用和进度，<strong>不罚现金，排程余量影响保留。</strong></p>`:''}
 ${immuneTo(p,e.effect)?'<p>精神健康奖励：本次附加效果豁免。</p>':''}
 ${risk?`<div class="event-risk">${icon('sanity',22)}<div><strong>排程余量 ≤${risk.max}</strong><p>${esc(riskText(risk).replace(/^排程余量≤\d+：/,''))}</p><small>${g.inspectionResolved?'本周判定与处理见结算记录。':`按检查时的排程余量判定。${affected.length?'当前达到条件：'+affected.map(x=>esc(x.name)).join('、')+'。':'当前无人达到条件。'}`}</small></div></div>`:''}
 ${g.inspectionResolved&&e.inspectionCount?`<p class="event-rolls">已掷查岗骰：${rolls.map(n=>`${'⚀⚁⚂⚃⚄⚅'[n-1]} ${DAYS[n-1]}`).join(' · ')||'无'}</p>`:''}
 <button class="primary-button event-continue" data-action="close">${g.eventRevealPending?'知道了，开始本周安排':'返回桌面'} ${icon('arrow',18)}</button></div></section></div>`;
}
