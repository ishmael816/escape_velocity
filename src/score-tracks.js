export const trackTier=score=>score>=9?3:score>=7?2:score>=5?1:0;
export function trackScores(p){
 const scores={credit:3,health:3};
 for(const result of p.deliveries||[])scores[result.track]+=result.points;
 if(p.tokens)for(const key of Object.keys(scores))scores[key]=Math.min(10,scores[key]);
 return scores;
}
export function immuneTo(p,effect){
 const tier=trackTier(trackScores(p).health);
 return tier>=2&&effect==='sunday'||tier===3&&['rain','night','ai','blocked','wellbeing'].includes(effect);
}
const trackNames={credit:'星际信用',health:'精神健康'};
export function dial(p){
 const scores=trackScores(p);
 function point(degrees,r){
  const a=degrees*Math.PI/180;
  return [180+r*Math.cos(a),158-r*Math.sin(a)].map(n=>n.toFixed(2)).join(' ');
 }
 function scale(track,left){
  const angle=n=>left?178-8.4*n:2+8.4*n;
  const color=left?'#a74631':'#186c62',score=scores[track];
  const arc=(a,b,stroke)=>'<path d="M '+point(angle(a),137)+' A 137 137 0 0 '+(left?'1':'0')+' '+point(angle(b),137)+'" fill="none" stroke="'+stroke+'" stroke-width="13"/>';
  const ticks=Array.from({length:11},(_,n)=>{
   const major=[0,3,5,7,9].includes(n);
   const [x,y]=point(angle(n),110).split(' ');
   return '<path d="M '+point(angle(n),127)+' L '+point(angle(n),major?119:124)+'" stroke="'+color+'"/>'+(major?'<text x="'+x+'" y="'+y+'" dy=".34em" text-anchor="middle">'+(n===9?'9+':n)+'</text>':'');
  }).join('');
  const a=angle(Math.min(score,10));
  const tint=left?['#e4dfd3','#e8cbbd','#daa995','#c88165']:['#e4dfd3','#c5ded4','#9bc7b9','#78aa9b'];
  const bands=[[0,5],[5,7],[7,9],[9,10]].map(([lo,hi],i)=>arc(lo+(i?0.08:0),hi,tint[i])).join('');
  return bands+arc(0,Math.min(10,score),color)+ticks+'<path fill="'+color+'" d="M '+point(a-85,4)+' L '+point(a,99)+' L '+point(a+85,4)+' Z"/>';
 }
 const tier=trackTier(scores.health);
 return '<section class="track-dial" aria-label="双轨仪表盘"><svg viewBox="20 12 320 154" role="img" aria-label="星际信用 '+scores.credit+'，精神健康 '+scores.health+'">'+scale('credit',true)+scale('health',false)+'<circle cx="180" cy="158" r="6" fill="#343d38"/></svg><div class="dial-readings">'+Object.entries(scores).map(([key,n])=>'<span>'+trackNames[key]+' <b>'+n+'</b></span>').join('')+'</div><div class="dial-benefits">每周分红 +'+trackTier(scores.credit)+' 现金 · '+(tier?'周一看 '+(tier+1)+' 张'+(p.tokens?'，可留待原价买':'选 1'):'尚无额外抽牌')+(tier>=2&&!p.tokens?' · '+(tier===3?'负面事件豁免':'周日撤回豁免'):'')+'</div><details><summary>5／7／9+ 档奖励</summary><table><thead><tr><th>分数</th><th>分红</th><th>周一选牌'+(p.tokens?'':'／事件豁免')+'</th></tr></thead><tbody><tr><td>5–6</td><td>+1</td><td>看 2 选 1'+(p.tokens?'待购':'')+'</td></tr><tr><td>7–8</td><td>+2</td><td>看 3 选 1'+(p.tokens?'待购':'')+ (p.tokens?'':'，免周日强制撤回')+'</td></tr><tr><td>9+</td><td>+3</td><td>看 4 选 1'+(p.tokens?'待购':'')+ (p.tokens?'':'，另免事件停工、弃牌')+'</td></tr></tbody></table></details></section>';
}
