import * as E from './engine.js';
import {COMBOS,comboById,createCombo,comboChoice} from './combos.js';
const copy=s=>structuredClone(s);
export function buildTrace(id){
 const combo=comboById(id),s=createCombo(id),frames=[];
 const add=(kind,title,detail,before,after,extra={})=>frames.push({kind,title,detail,before:copy(before),after:copy(after),round:E.player(after).escapes||1,...extra});
 add('start','准备逃离',`${combo.columns.flat().length}张预置牌 · 入口${combo.inlet}枚 · 本例不含公共奖励`,s,s);
 for(let round=0;round<(combo.demoEscapes||1);round++){
  if(round){E.continueGame(s);add('start','资源保留，开始第二次逃离','不补牌、不加资源；上一轮未消费的指示物继续留场。',s,s,{round:2});}
  E.act(s,'escape');E.finishPlay(s);
  while(s.phase==='resolve'){
   const before=copy(s),x=E.current(s),choice=comboChoice(s),opts=E.options(s);let preCleanup=null;
   E.resolve(s,choice,snapshot=>{preCleanup=copy(snapshot);});
   const after=preCleanup||s,r=after.resolution,detail=r.events.at(-1),retain=choice.skip&&x.step===2&&opts.length>0;
   add(choice.skip?'skip':['produce','move','cash'][x.step],`${x.col+1}列${x.row+1}层 · ${E.def(x.card).name} · ${retain?'保留资源':['生产','传递','兑现'][x.step]}`,retain?'本步骤可以兑现，路线选择保留，留给下游或下一次逃离。':detail,before,after,{col:x.col,row:x.row,step:x.step,uid:x.uid,quiet:!!choice.skip&&!retain});
   if(preCleanup){const r=s.resolution;add('cleanup','统一拆除与回手',`弃置${r.removed.length}张：${r.removed.join('、')||'无'}；回手${r.returned.length}张：${r.returned.join('、')||'无'}。回收${r.salvaged}枚，损失${r.lost}枚。`,preCleanup,s);}
  }
  const r=s.history.at(-1);add('end',`第${round+1}次逃离完成`, `本次理智 +${r.cardGain[0]} / 副业 +${r.cardGain[1]}；生产${r.generated}枚，传递${r.moved}次，剩余${E.player(s).board.reduce((n,_,c)=>n+E.count(E.player(s),c),0)}枚。`,s,s);
 }
 return {combo,frames,final:copy(s)};
}
// A shuffled bag shows every formation before repeating; the boundary cannot repeat either.
export function createComboPicker(random=Math.random){let bag=[],last=null;return()=>{if(!bag.length){bag=COMBOS.map(c=>c.id);for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag.at(-1)===last)[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];}last=bag.pop();return last;};}
