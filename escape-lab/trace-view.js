import * as E from './engine.js';
import {colorInk,trackName,valueAt} from './cards.js';
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=(x,y,text,size=12,fill='#233e3b',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(text)}</text>`;
const rail=(path,color)=>`<path d="${path}" fill="none" stroke="#64756f" stroke-width="7"/><path d="${path}" fill="none" stroke="${colorInk(color)}" stroke-width="4.5"/>`;
const X=c=>22+c*164,Y=r=>64+r*138,W=140,H=112,ports=[22,54,86,118];
export function boardMarkup(frame,combo){
 const p=E.player(frame.after),old=E.player(frame.before),columns=combo.columns.length,rows=Math.max(...combo.columns.map(c=>c.length)),width=columns*164+20,height=rows*138+66;
 let body='';
 for(let c=0;c<columns;c++){
  body+=tx(X(c),20,`第${c+1}列 · 2枚→${valueAt(c,2)}点`,12)+tx(X(c),42,`资源 ${E.count(p,c)} / ${E.capacity(p,c)}`,13,'#216b56','font-weight="600"');
  for(let r=0;r<rows;r++){
   const card=p.board[c][r],ghost=!card&&frame.kind==='cleanup'?old.board[c][r]:null,d=card||ghost;if(!d)continue;const spec=E.def(d),x=X(c),y=Y(r),active=d.uid===frame.uid;
   body+=`<g opacity="${ghost?.45:1}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" fill="${active?'#fff6db':'#fff'}" stroke="${active?'#ac7818':spec.life==='once'?'#b58649':'#afc1b7'}" stroke-width="${active?3:1}"/>`;
   for(let i=0;i<4;i++){const color=spec.top[i];if(color){const j=spec.bottom.indexOf(color);body+=rail(`M${x+ports[i]} ${y} V${y+36} L${x+ports[j]} ${y+76} V${y+H}`,color);}}
   body+=rail(`M${x} ${y+58} H${x+70}`,spec.left)+rail(`M${x+70} ${y+58} H${x+W}`,spec.right);
   body+=`<rect x="${x+5}" y="${y+9}" width="130" height="24" fill="#fffffff5"/>`+tx(x+9,y+25,`${spec.id} ${spec.name}`,12);
   body+=`<rect x="${x+5}" y="${y+78}" width="130" height="29" fill="#fffffff5"/>`+tx(x+9,y+90,`${trackName(spec.track)} · ${spec.life==='once'?'一次':'多次'}`,10);
   for(let i=0;i<spec.slots;i++)body+=`<circle cx="${x+13+i*14}" cy="${y+101}" r="4" fill="${i<d.tokens?'#b88d24':'#eff3ed'}" stroke="#9da998"/>`;
   if(ghost)body+=`<rect x="${x+32}" y="${y+43}" width="76" height="28" fill="#fff"/>`+tx(x+70,y+62,p.hand.some(h=>h.uid===d.uid)?'回手':'弃置',14,'#4d3430','text-anchor="middle" font-weight="700"');
   body+='</g>';
   const right=p.board[c+1]?.[r];if(card&&right&&spec.right===E.def(right).left){body+=rail(`M${x+W} ${y+58} H${X(c+1)}`,spec.right);if(active&&frame.kind==='move')body+=`<path d="M${x+W-8} ${y+58} H${X(c+1)+8}" stroke="#193e3b" stroke-width="3" marker-end="url(#arrow)"/>`;}
   if(card&&r>0){const above=p.board[c][r-1];if(above)for(let i=0;i<4;i++)if(spec.top[i]&&spec.top[i]===E.def(above).bottom[i]){body+=rail(`M${x+ports[i]} ${Y(r-1)+H} V${y}`,spec.top[i]);if(active&&frame.kind==='produce')body+=`<path d="M${x+ports[i]} ${Y(r-1)+H} V${y-4}" stroke="#193e3b" stroke-width="2" marker-end="url(#arrow)"/>`;}}
  }
 }
 return {body,width,height};
}
const defs='<defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#193e3b"/></marker></defs>';
export function boardSVG(frame,combo){const {body,width,height}=boardMarkup(frame,combo);return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(combo.name)}：${esc(frame.title)}" viewBox="0 0 ${width} ${height}" style="width:${width}px;max-width:none" font-family="Microsoft YaHei,Segoe UI,sans-serif">${defs}${body}</svg>`;}
const wrap=(text,n=64)=>Array.from({length:Math.ceil(text.length/n)},(_,i)=>text.slice(i*n,(i+1)*n));
export function flowSVG(trace){
 const {combo,frames}=trace,first=boardMarkup(frames[0],combo),last=boardMarkup(frames.at(-1),combo),width=Math.max(1000,first.width+48);let y=40;
 let body=tx(24,y,`${combo.name} · 完整逃离流程`,24,'#172b35','font-weight="600"');y+=30;
 for(const line of wrap(`${combo.columns.flat().length}张预置牌，入口${combo.inlet}枚，不含公共奖励。${combo.idea}`,Math.floor(width/15))) {body+=tx(24,y,line,13);y+=23;}
 body+=`<g transform="translate(12 ${y})">${first.body}</g>`;y+=first.height+18;
 body+=tx(24,y,'顺序：从左到右、从上到下；每张牌依次生产 → 传递 → 兑现。',14);y+=28;
 for(let i=1;i<frames.length;i++){
  const f=frames[i],p=E.player(f.after),text=`${String(i).padStart(2,'0')}  [第${f.round}次] ${f.title} — ${f.detail}`;
  const lines=wrap(text,Math.floor((width-48)/13));const height=lines.length*21+29;
  body+=`<rect x="16" y="${y-17}" width="${width-32}" height="${height}" fill="${i%2?'#eef3ed':'#fff'}"/>`;
  for(const line of lines){body+=tx(24,y,line,12,f.quiet?'#66766c':'#233e3b');y+=21;}
  body+=tx(42,y,`列资源 [${p.board.map((_,c)=>E.count(p,c)).join(' / ')}]     理智 ${p.sanity}/10 · 副业 ${p.business}/10`,11,'#426554');y+=29;
 }
 body+=tx(24,y,'结算后的牌面',18);y+=18;body+=`<g transform="translate(12 ${y})">${last.body}</g>`;y+=last.height+20;
 for(const line of wrap(combo.tradeoff,Math.floor(width/14))){body+=tx(24,y,line,13);y+=24;}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y+20}" viewBox="0 0 ${width} ${y+20}" font-family="Microsoft YaHei,Segoe UI,sans-serif"><rect width="100%" height="100%" fill="#f8faf5"/>${defs}${body}</svg>`;
}
