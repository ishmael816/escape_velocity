import {trackScores} from './score-tracks.js';
import {DAYS,getCard,slotLabel} from './cards.js';
import {findPlacement} from './engine.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function escapeRecap(g,p){
 const contributions=p.deliveries||[];
 return `<section class="escape-recap" aria-label="${esc(p.name)}的逃离纪念"><span>第 ${p.escapedWeek||g.week} 周 · ${esc(p.name)}</span><h2>已逃离工位</h2><p class="escape-totals">星际信用 <b>${trackScores(p).credit}</b>　精神健康 <b>${trackScores(p).health}</b></p><div class="escape-contributions">${contributions.map(x=>`<span>${x.commission?esc(x.commission):x.materials.map(type=>esc(getCard(type).name)).join('＋')} · ${x.track==='credit'?'信用':'健康'} <b>+${x.points}</b></span>`).join('')}</div><details><summary>回看逃离时的日程</summary><div class="escape-week">${DAYS.map((day,i)=>`<div><b>${day}</b>${p.cards.filter(c=>findPlacement(p,c.uid)?.day===i).map(c=>`<button data-action="detail" data-type="${c.type}"><small>${esc(slotLabel(findPlacement(p,c.uid)))}</small>${esc(getCard(c).name)}</button>`).join('')||'<small>留白</small>'}</div>`).join('')}</div></details></section>`;
}

