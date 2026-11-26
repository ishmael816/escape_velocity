import {markerNames,schools,socketText} from './splice-cards.js';
export function cardText(d,c={}){
 const progress=d.progressTarget?'归档 '+(c?.progress||0)+'/'+d.progressTarget:'';
 const status=[progress,c?.brace?'已装支护':'',c?.weld?'已装焊件':''].filter(Boolean).join(' · ');
 const socket=(r,side)=>r==='-'?'':'<span class="splice-socket '+side+' route-'+r+'">'+(side==='upper'?'↑':'↓')+markerNames[r]+'</span>';
 return socket(d.edges[0],'upper')+'<div class="splice-copy"><span>'+d.rule+'</span>'+
  (d.deliveryText?'<span>'+d.deliveryText+'</span>':'')+(status?'<small>'+status+'</small>':'')+'</div>'+socket(d.edges[1],'lower');
}
export function detailText(d){
 return '<section class="splice-detail"><p>'+schools[d.route]+' · '+d.hours+'h · 购买 '+d.price.money+' 元'+(d.skillCount?' · 需任意2张归档':'')+'</p>'+
 '<p>'+d.rule+'</p>'+(d.deliveryText?'<p>'+d.deliveryText+'</p>':'')+
 '<p>'+[d.progressTarget?'执行'+d.progressTarget+'次归档':'常驻',socketText(d)||'无拼接槽'].join(' · ')+'</p></section>';
}
export const spliceHelp='<section><h3>逃离条件</h3><p>星际信用和精神健康均从3开始。周末两轨都到10可逃离，剩一人时结束。目标局长6–9周。</p></section>'+
 '<section><h3>一周怎么玩</h3><p>周一、周二各买一张或刷新市场。周三移动、撤回、安装，或弃两张手牌／日程牌换任意指示物。周四、周五各安排一张。周末先锁定日程、领拼接奖励，再查岗，最后按时段执行。</p></section>'+
 '<section><h3>拼接与归档</h3><p>同一天，上牌的下槽和下牌的上槽图案相同，每周获得一枚该指示物。每张牌每周只能参加一对。进度满立即归档，腾出日程格。撤回会清除进度和已装指示物。</p></section>'+
 '<section><h3>四种指示物</h3><p>矿工的支护装在白天牌上，遇查岗才消耗。歌者的灵感可在归档牌执行时多推一次进度。炉匠的焊件令在场Ⅰ级牌交付时可充任任一流派。掮客的货箱须执行出货活动，按本周行情卖出。</p></section>'+
 '<section><h3>Ⅱ级交付</h3><p>有任意两张归档后，可买Ⅱ级牌。每张轴占完整白天，执行自身效果后可按牌面付费交付一次。横置的归档仍提供技能，每张归档全局只可交付一次。在场材料直接弃置，焊件随牌移除。各轴独立结算。</p></section>'+
 '<section><h3>市场与周结</h3><p>刷新占一次采购，可换相邻两张Ⅰ级或一张Ⅱ级。周日上午空闲可在周末锁一张待买牌，下次采购付原价。基础周薪3元，信用提高分红，健康提高选牌效率与事件豁免。</p></section>';

