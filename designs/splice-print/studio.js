const el=id=>document.getElementById(id);
let cards=structuredClone(printDeck), current=Math.max(0,cards.findIndex(c=>c.name==='活接支架'));
const fields=['name','faction','price','progress','top','bottom','effect','materials','fee','track','points'];
function options(id,items) {
  el(id).replaceChildren(...items.map(([v,t])=>new Option(t,v)));
}
options('faction',Object.keys(schools).map(v=>[v,v]));
for(const id of ['top','bottom']) options(id,[['','空边'],...Object.keys(markers).map(v=>[v,v])]);
options('progress',Array.from({length:10},(_,i)=>[i,i?i+' 格':'常驻']));
function validate(c) {
  const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const str=s=>typeof s==='string'&&s.trim().length>0;
  if(![1,2].includes(c.tier)||!Object.hasOwn(schools,c.faction)||!str(c.name)||!str(c.effect)||!num(c.price,0,99)) throw Error('请检查牌名、流派、买价和效果。');
  if([c.top,c.bottom].some(m=>m!==''&&!Object.hasOwn(markers,m))) throw Error('槽位类型无效。');
  if(c.tier===1&&!num(c.progress,0,9)) throw Error('归档进度无效。');
  if(c.tier===2&&(c.top!==''||!str(c.materials)||!num(c.fee,0,99)||!num(c.points,1,10)||!['星际信用','精神健康'].includes(c.track))) throw Error('请检查Ⅱ级交付字段。');
  return face(c);
}
function picks() {
  options('pick',cards.map((c,i)=>[i,(c.tier===1?'Ⅰ':'Ⅱ')+' · '+c.faction+'　'+c.name]));
  el('pick').value=current;
}
function status(msg,error=false) {
  el('notice').textContent=msg;el('notice').classList.toggle('error',error);
}
function select(i) {
  current=i;
  const c=cards[i],long=c.tier===2;
  for(const key of fields) el(key).value=c[key]??'';
  el('progressRow').hidden=long; el('axis').hidden=!long; el('top').disabled=long;
  el('preview').classList.toggle('long',long);el('preview').innerHTML=face(c);
}
function edit() {
  const c={...cards[current]};
  try {
    for(const key of fields.filter(k=>Object.hasOwn(c,k))) {
      if(!el(key).checkValidity()) throw Error('请检查当前字段。');
      c[key]=typeof c[key]==='number'?Number(el(key).value):el(key).value;
    }
    const drawing=validate(c);
    cards[current]=c;el('preview').innerHTML=drawing;picks();
    status('修改已应用。保存牌稿可供下次载入。');
    return true;
  } catch(e) {status(e.message,true);return false;}
}
function dimensions() {
  const option=el('size').selectedOptions[0];
  return {w:Number(option.value),h:Number(option.dataset.height)};
}
function sheets() {
  const {w,h}=dimensions(), gap=3;
  // Allow 6 mm at the sides for crop marks and 12 mm at the ends for the scale.
  const cols=Math.floor((210-12+gap)/(w+gap)), rows=Math.floor((297-24+gap)/(h+gap));
  const left=(210-cols*w-(cols-1)*gap)/2, top=(297-rows*h-(rows-1)*gap)/2;
  const short=cards.filter(c=>c.tier===1),long=cards.filter(c=>c.tier===2), pages=[];
  while(short.length||long.length) {
    const placements=[];
    for(let col=0; col<cols; col++) {
      let y=top, slots=rows;
      if(long.length) {
        placements.push([long.shift(),left+col*(w+gap),y,2*h]);
        slots-=2;y+=2*h+gap;
      }
      for(let n=0;n<slots&&short.length;n++,y+=h+gap) placements.push([short.shift(),left+col*(w+gap),y,h]);
    }
    pages.push(placements);
  }
  return pages.map((placements,i)=>{
    const parts=[`<svg xmlns="http://www.w3.org/2000/svg" class="sheet" viewBox="0 0 210 297">`];
    for(const [c,x,y,height] of placements) {
      parts.push(face(c).replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${height}" `));
      for(const [px,dx] of [[x,-1],[x+w,1]]) for(const [py,dy] of [[y,-1],[y+height,1]]) {
        parts.push(`<path d="M${px+dx*.25} ${py}h${dx*1.1}M${px} ${py+dy*.25}v${dy*1.1}" fill="none" stroke="#444" stroke-width=".13"/>`);
      }
    }
    parts.push(`<path d="M12 288v2m0-1h50m0-1v2" fill="none" stroke="#242726" stroke-width=".2"/>`);
    parts.push(`<text x="65" y="290" font-family="Arial" font-size="2.6">50 mm</text><text x="198" y="290" text-anchor="end" font-family="Arial" font-size="2.6">A4  /  100%  /  ${i+1}–${pages.length}</text></svg>`);
    return parts.join('');
  }).join('');
}
function download(blob,name) {
  const a=document.createElement('a'), url=URL.createObjectURL(blob);
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
const u32=(n,little=false)=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n,little);return b;};
const crcTable=Uint32Array.from({length:256},(_,i)=>{
  let n=i;for(let k=0;k<8;k++) n=(n>>>1)^((n&1)?0xedb88320:0);return n;
});
function crc(bytes) {
  let n=0xffffffff;for(const b of bytes)n=(n>>>8)^crcTable[(n^b)&255];return (n^0xffffffff)>>>0;
}
async function png(c) {
  const {w,h}=dimensions(), canvas=document.createElement('canvas');
  canvas.width=Math.round(w*300/25.4);canvas.height=Math.round(h*c.tier*300/25.4);
  const img=new Image(),url=URL.createObjectURL(new Blob([face(c).replace('<svg ',`<svg width="${canvas.width}" height="${canvas.height}" preserveAspectRatio="none" `)],{type:'image/svg+xml'}));
  try {img.src=url;await img.decode();canvas.getContext('2d').drawImage(img,0,0);} finally {URL.revokeObjectURL(url);}
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const phys=new Uint8Array([...new TextEncoder().encode('pHYs'),...u32(11811),...u32(11811),1]);
  const chunks=[bytes.slice(0,33),u32(9),phys,u32(crc(phys))];
  const view=new DataView(bytes.buffer);
  for(let i=33;i<bytes.length;) {
    const end=i+12+view.getUint32(i);
    if(String.fromCharCode(...bytes.slice(i+4,i+8))!=='pHYs') chunks.push(bytes.slice(i,end));
    i=end;
  }
  return new Blob(chunks,{type:'image/png'});
}
// Store PNGs unchanged. ZIP's UTF-8 flag keeps Chinese filenames portable.
async function zipDeck(deck,onProgress=()=>{}) {
  const local=[],central=[];let offset=0,dirLength=0;
  for(const [i,c] of deck.entries()) {
    const name=new TextEncoder().encode(String(i+1).padStart(2,'0')+'-'+c.name.replace(/[\\/:*?"<>|]/g,'_')+'.png');
    const data=new Uint8Array(await (await png(c)).arrayBuffer()),sum=crc(data);
    const record=(isDir)=>{
      const b=new Uint8Array(isDir?46:30),v=new DataView(b.buffer);
      v.setUint32(0,isDir?0x02014b50:0x04034b50,true);
      let p=isDir?6:4;
      if(isDir)v.setUint16(4,20,true);
      v.setUint16(p,20,true);v.setUint16(p+2,0x800,true);v.setUint16(p+8,0x21,true);
      v.setUint32(p+10,sum,true);v.setUint32(p+14,data.length,true);v.setUint32(p+18,data.length,true);v.setUint16(p+22,name.length,true);
      if(isDir)v.setUint32(42,offset,true);return b;
    };
    local.push(record(false),name,data);central.push(record(true),name);
    dirLength+=46+name.length;offset+=30+name.length+data.length;onProgress(i+1);
  }
  const end=new Uint8Array(22),v=new DataView(end.buffer);
  v.setUint32(0,0x06054b50,true);v.setUint16(8,deck.length,true);v.setUint16(10,deck.length,true);v.setUint32(12,dirLength,true);v.setUint32(16,offset,true);
  return new Blob([...local,...central,end],{type:'application/zip'});
}
picks();select(current);
for(const key of fields) el(key).addEventListener('input',edit);
el('pick').onchange=e=>select(Number(e.target.value));
el('save').onclick=()=>{if(edit())download(new Blob([JSON.stringify(cards,null,2)],{type:'application/json'}),'逃逸计划-拼接牌稿.json');};
el('load').onclick=()=>el('upload').click();
el('upload').onchange=async e=>{
  try {
    const uploaded=JSON.parse(await e.target.files[0].text());
    if(!Array.isArray(uploaded)||!uploaded.length)throw Error('牌稿应包含至少一张牌。');
    // Older editable decks stored the display names in their socket fields.
    for(const card of uploaded) {
      for(const field of ['top','bottom','effect','materials']) {
        if(typeof card?.[field]==='string') card[field]=card[field].replaceAll('支护','头盔').replace(/焊件|转接头/g,'零件');
      }
    }
    uploaded.forEach(validate);cards=uploaded;current=0;picks();select(0);status('已载入 '+cards.length+' 张牌。');
  } catch(err){status(err.message,true);} finally {e.target.value='';}
};
el('one').onclick=async()=>{if(edit())try{download(await png(cards[current]),cards[current].name+'.png');status('本牌 PNG 已导出。');}catch(e){status(e.message,true);}};
el('all').onclick=async()=>{
  if(!edit())return;
  document.querySelector('main').inert=true;
  try {download(await zipDeck(cards,n=>status('正在生成 '+n+' / '+cards.length)),'逃逸计划-卡面PNG.zip');status('整套 PNG 已导出。');}
  catch(e){status(e.message,true);}finally{document.querySelector('main').inert=false;}
};
window.addEventListener('beforeprint',()=>{el('printing').innerHTML=sheets();});
el('print').onclick=()=>{if(edit())window.print();};
