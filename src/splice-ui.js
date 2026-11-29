import {markerNames,schools,socketText,trackNames} from './splice-cards.js';
import './marker-art.js';
import './delivery-art.js';
function markerIcon(name,side) {
 const {path,color}=globalThis.spliceMarkerArt[name];
 const view=side==='upper'?'-32 0 64 32':side==='lower'?'-32 -32 64 32':'-32 -32 64 64';
 return `<svg class="marker-icon" viewBox="${view}" role="img" aria-label="${name}"><title>${name}</title><path d="${path}" fill="${color}" fill-rule="evenodd"/></svg>`;
}
function iconText(value) {
 return value.replace(/头盔|灵感|零件|货箱/g,name=>markerIcon(name));
}
export function delivery(d) {
 if (!d.recipe) return '';
 const {route,zone,second,fee,track,points}=d.recipe;
 const materials=[{field:false,school:schools[route]}, {field:zone==='b',school:schools[second]}];
 return '<div class="splice-delivery"><svg viewBox="0 0 244 70" role="group" aria-label="交付成本">'+globalThis.spliceDeliveryArt.cost(materials,fee)+'</svg><b>↳ '+trackNames[track]+' +'+points+'</b></div>';
}
export function cardText(d,c={}){
 const progress=d.progressTarget?'归档 '+(c?.progress||0)+'/'+d.progressTarget:'';
 const status=[progress,c?.brace?'已戴头盔':'',c?.weld?'已装零件':''].filter(Boolean).join(' · ');
 const socket=(r,side)=>r==='-'?'':'<span class="splice-socket '+side+'">'+markerIcon(markerNames[r],side)+'</span>';
 return socket(d.edges[0],'upper')+'<div class="splice-copy"><span>'+iconText(d.rule)+'</span>'+
  delivery(d)+(status?'<small>'+iconText(status)+'</small>':'')+'</div>'+socket(d.edges[1],'lower');
}
export function detailText(d){
 return '<section class="splice-detail"><p>'+schools[d.route]+' · '+d.hours+'h · 购买 '+d.price.money+' 元'+(d.skillCount?' · 需任意2张归档':'')+'</p>'+
 '<p>'+iconText(d.rule)+'</p>'+delivery(d)+
 '<p>'+[d.progressTarget?'满'+d.progressTarget+'格归档':'常驻',iconText(socketText(d))||'无拼接槽'].join(' · ')+'</p></section>';
}
export const spliceHelp='<section><h3>逃离条件</h3><p>星际信用和精神健康均从3开始。周末两轨都到10可逃离，剩一人时结束。目标局长6–9周。</p></section>'+
 '<section><h3>一周怎么玩</h3><p>周一、周二各买一张或刷新市场。周三移动、撤回、安装，或弃两张手牌／日程牌换任意指示物。周四、周五各安排一张。周末先锁定日程、领拼接奖励，再查岗，最后按时段执行。</p></section>'+
 '<section><h3>公共委托</h3><p>翻到公共委托就替换桌上的旧委托。查岗周沿用桌上的委托。周末活动执行完、领薪前，每人可按公共配方选两张材料并付金币，推进指定轨道。委托无需购买或排入日程，每人对同一张留场委托限交一次。</p></section>'+
 '<section><h3>拼接与归档</h3><p>同一天，上牌的下槽和下牌的上槽图案相同，每周获得一枚该指示物。每张牌每周只能参加一对。次数牌每次成功执行推进1格，进度满时结算归档效果并腾出格子。常驻牌留场，按牌面结算。撤回会清除进度和已装指示物。</p></section>'+
 '<section><h3>四种指示物</h3><p>矿工的头盔可给白天牌戴上，遇查岗才消耗。歌者的灵感可在归档牌执行时多推一次进度。炉匠的零件令在场Ⅰ级牌交付时可充任任一流派。掮客的货箱须执行出货活动，按本周行情卖出。</p></section>'+
 '<section><h3>Ⅱ级交付</h3><p>有任意两张归档后，可买Ⅱ级牌。每张轴占完整白天，执行自身效果后可按牌面付费交付一次。档案盒表示归档牌，Ⅰ级牌背表示在场Ⅰ级牌。有流派图标就选该流派，留空可选任意流派。每张归档牌全局只可结算一次，结算后仍提供技能。在场材料直接弃置，零件随牌移除。各轴独立结算。</p></section>'+
 '<section><h3>市场与周结</h3><p>刷新占一次采购，可换相邻两张Ⅰ级或一张Ⅱ级。周日上午空闲可在周末锁一张待买牌，下次采购付原价。基础周薪3元，信用提高分红，健康提高周初选牌效率。</p></section>';

