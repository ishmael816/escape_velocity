// Shared data rules for cards, editor previews and settlement.
export const riskNames={hospital:'当日暂停',hand:'精力涣散',withdraw:'无力维持',discard:'项目中断',discardAny:'已经神经衰弱了'};
export function riskText(r){
 if(!r)return '';
 const effect={hospital:'掷D6决定周一至周六，当天全部活动暂停',hand:'自选弃1张手牌',withdraw:'自选1张非正排程余量多次活动撤回手牌',discard:'自选弃置1张非正排程余量多次活动',discardAny:'自选弃置场上一张牌'}[r.effect];
 return `排程余量≤${r.max}：${effect}。没有目标则略过；每周仅检查一次。`;
}
export function focusText(d){
 const f=d.mechanic?.focus;if(!f)return '';
 return `排程余量≥${f.min}：`+[
  f.profit?`活动营收 +${f.profit}`:'',f.cash?`资金 +${f.cash}`:'',
  f.look?`看牌数改为${f.look}`:'',f.belowBonus?`下邻加成改为 +${f.belowBonus}`:'',
  f.reroll?'收益骰掷2取高':'',
 ].filter(Boolean).join('；');
}
export function focusedMechanic(d,p){
 const m=d.mechanic||{},f=m.focus;
 return f&&p.sanity>=f.min?{...m,...(f.belowBonus?{belowBonus:f.belowBonus}:{})}:m;
}
