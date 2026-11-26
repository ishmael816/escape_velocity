import * as E from './engine.js';
import {COMBOS,comboById} from './combos.js';
import {buildTrace,createComboPicker} from './escape-trace.js';
import {boardSVG,flowSVG,esc} from './trace-view.js';
const pick=createComboPicker(),params=new URLSearchParams(location.search);
let trace=buildTrace(comboById(params.get('combo'))?.id||pick()),index=0,playing=false,timer=null,speed=1000,showQuiet=false;
const root=document.querySelector('#demo');
const visible=()=>trace.frames.map((f,i)=>({f,i})).filter(({f})=>showQuiet||!f.quiet);
function stop(){playing=false;clearTimeout(timer);timer=null;}
function schedule(){clearTimeout(timer);if(!playing)return;timer=setTimeout(()=>{const next=visible().find(({i})=>i>index);if(next){index=next.i;if(index===trace.frames.length-1)stop();render();schedule();}else{stop();render();}},speed);}
function load(id,autoplay=false){stop();trace=buildTrace(id);index=0;playing=autoplay;history.replaceState(null,'',`?combo=${id}`);render();schedule();}
function render(){
 const c=trace.combo,f=trace.frames[index],p=E.player(f.after),r=f.after.resolution,steps=visible(),position=steps.findIndex(x=>x.i===index),final=E.player(trace.final);
 root.innerHTML=`<header><div class="brand"><span class="brand-mark">↗</span><h1>逃离过程</h1></div><a href="./">返回牌局</a></header><main class="demo-main">
 <div class="demo-top"><label>组合形态<select id="combo" aria-label="组合形态">${COMBOS.map(v=>`<option value="${v.id}" ${v.id===c.id?'selected':''}>${v.name} · ${v.columns.flat().length}张</option>`).join('')}</select></label><button class="primary" data-do="random">一键随机演示</button><button data-do="export">导出完整流程图</button></div>
 <div class="demo-intro"><h2>${c.name}</h2><p>${c.idea}</p><p class="hint">${c.columns.flat().length}张预置牌 · 入口${c.inlet}枚 · ${c.demoEscapes||1}次逃离 · 不含公共奖励 · 本例结束：理智${final.sanity} / 副业${final.business}</p></div>
 <div class="playbar"><button data-do="first" aria-label="回到开始">↤</button><button data-do="prev" ${index===0?'disabled':''}>上一步</button><button class="primary" data-do="play">${playing?'暂停':'播放'}</button><button data-do="next" ${index===trace.frames.length-1?'disabled':''}>下一步</button><button data-do="last">看结果</button><label>速度<select id="speed" aria-label="播放速度">${[[1800,'慢'],[1000,'标准'],[400,'快']].map(([v,t])=>`<option value="${v}" ${speed===v?'selected':''}>${t}</option>`).join('')}</select></label><span class="play-status">${playing?'播放中':'已暂停'} · 第${f.round}次逃离 · ${Math.max(0,position)+1}/${steps.length}步</span></div>
 <input class="scrubber" id="progress" aria-label="演示进度" type="range" min="0" max="${steps.length-1}" value="${Math.max(0,position)}">
 <div class="demo-layout"><section class="network-panel"><div class="live-metrics"><span>理智 <b>${p.sanity}<small>/10</small></b></span><span>副业 <b>${p.business}<small>/10</small></b></span><span>本次生产 <b>${r?.generated||0}</b></span><span>本次传递 <b>${r?.moved||0}</b></span><span>手牌 <b>${p.hand.length}</b></span></div><div class="frame-caption" aria-live="polite"><strong>${f.title}</strong><p>${f.detail}</p></div><div class="trace-board">${boardSVG(f,c)}</div><div class="trace-key"><span style="--rail:#c84b47">红</span><span style="--rail:#e8ba32">黄</span><span style="--rail:#338263">绿</span><span style="--rail:#fff">白</span><small>同色竖接生产 · 同色横接右传 · 金框为当前牌</small></div><p class="hint">${c.tradeoff}</p><a class="combo-open" href="./?combo=${c.id}">打开此组合，自行操作 ↗</a></section>
 <aside class="trace-panel"><div class="timeline-head"><strong>过程记录</strong><label><input id="quiet" type="checkbox" ${showQuiet?'checked':''}>显示无效步骤</label></div><p class="hint">默认合并无连接、无资源的跳过；主动保留资源仍单列。导出图保留全部步骤。</p><ol class="trace-list">${steps.map(({f:step,i},j)=>`<li><button data-do="seek" data-index="${i}" class="${index===i?'current':i<index?'done':''}" ${index===i?'aria-current="step"':''}><span class="step-no">${String(j+1).padStart(2,'0')}</span><span><strong>${esc(step.title)}</strong><small>第${step.round}次 · ${esc(step.detail)}</small></span></button></li>`).join('')}</ol></aside></div></main>`;
 const list=root.querySelector('.trace-list'),active=list.querySelector('.current');if(active)list.scrollTop=active.offsetTop-list.offsetTop-80;
}
root.addEventListener('click',event=>{const button=event.target.closest('[data-do]');if(!button||button.disabled)return;const action=button.dataset.do;
 if(action==='export'){const url=URL.createObjectURL(new Blob([flowSVG(trace)],{type:'image/svg+xml;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`逃离流程-${trace.combo.name}.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
 if(action==='random'){let id=pick();if(id===trace.combo.id)id=pick();load(id,true);return;}
 if(action==='play'){if(playing)stop();else{if(index===trace.frames.length-1)index=0;playing=true;}render();schedule();return;}
 stop();const steps=visible();if(action==='first')index=0;if(action==='last')index=trace.frames.length-1;if(action==='next')index=steps.find(x=>x.i>index)?.i??index;if(action==='prev')index=steps.filter(x=>x.i<index).at(-1)?.i??0;if(action==='seek')index=Number(button.dataset.index);render();
});
root.addEventListener('change',event=>{const el=event.target;if(el.id==='combo')load(el.value);if(el.id==='speed'){speed=Number(el.value);schedule();}if(el.id==='quiet'){showQuiet=el.checked;if(!showQuiet&&trace.frames[index].quiet)index=visible().filter(x=>x.i<index).at(-1)?.i||0;render();}});
root.addEventListener('input',event=>{if(event.target.id==='progress'){stop();index=visible()[Number(event.target.value)].i;render();}});
window.addEventListener('pagehide',stop);
playing=params.get('autoplay')==='1';render();schedule();
