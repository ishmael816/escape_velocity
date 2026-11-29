const schools = globalThis.spliceDeliveryArt.schools;
// Each socket is drawn whole around the SAME trim coordinate, then clipped by
// the card viewport. A pair reconstructs the emblem, including in monochrome.
const markers = globalThis.spliceMarkerArt;
const markerPattern = Object.keys(markers).join('|');
const iconRuns = new RegExp('(' + '金币\\d+(?:\\.\\d+)?|(?:' + markerPattern + ')\\d*)','gu');
const countedMarkers = new RegExp('(\\d+)\\s*(?:个|枚|顶|张)?\\s*(' + markerPattern + '|箱)','gu');
const wrapTokens = new RegExp('(?:否则|改为|额外)?获得金币\\d+(?:\\.\\d+)?|(?:预付|少付|付)?金币\\d+(?:\\.\\d+)?|(?:' + markerPattern + ')\\d*|\\d+(?:\\.\\d+)?(?:张|格|枚|次)?|.','gu');
const ink = '#242726', paper = '#f5f1e9', cream = '#fff9ec';
const font = "Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif";
const measure = document.createElement('canvas').getContext('2d');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const rect = (x,y,w,h,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
function label(x,y,value,size,color=ink,weight=700,anchor='start') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${esc(value)}</text>`;
}
function width(value,size,weight=700) {
  measure.font = `${weight} ${size}px ${font}`;
  return measure.measureText(value).width;
}
function moneyText(value) {
  return value.replace(/(\d+(?:\.\d+)?)元/g,'金币$1')
    .replace(/多得(?=金币\d)/g,'额外获得')
    .replace(/改得(?=金币\d)/g,'改为获得')
    .replace(/(?<!获)得(?=金币\d)/g,'获得');
}
function coinWidth(amount,size) {
  return size*.82 + width(amount,size*.64) + size*.08;
}
function coin(x,baseline,amount,size,color,background) {
  const r=size*.44, cx=x+size*.48, cy=baseline-size*.39;
  const number=label(x+size*.82,baseline+size*.10,amount,size*.64,color);
  return `<g aria-label="金币${esc(amount)}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#e8b84e"/>`
    +rect(cx-r*.49,cy-r*.11,r*.98,r*.22,ink)
    +`<g stroke="${background}" stroke-width="${size*.065}" paint-order="stroke">${number}</g></g>`;
}
function markerGlyph(name,x,y,size) {
  const {color,path}=markers[name];
  return `<path aria-label="${name}" transform="translate(${x} ${y}) scale(${size/64})" d="${path}" fill="${color}" fill-rule="evenodd"/>`;
}
// Measuring and drawing use the same runs, including their quantity subscripts.
function inlineLine(value,size,weight,x=0,baseline=0,background=paper,draw=false) {
  let advance=0, svg='';
  for (const run of value.split(iconRuns)) {
    if (!run) continue;
    const amount=/^金币(\d+(?:\.\d+)?)$/.exec(run);
    const name=run.slice(0,2);
    if (amount) {
      if (draw) svg+=coin(x+advance,baseline,amount[1],size,ink,background);
      advance+=coinWidth(amount[1],size);
    } else if (Object.hasOwn(markers,name)) {
      const count=run.slice(2);
      if (draw) {
        svg+=markerGlyph(name,x+advance+size*.57,baseline-size*.38,size*1.16);
        if (count) svg+=label(x+advance+size*1.01,baseline+size*.10,count,size*.64);
      }
      advance+=size*1.15+(count?width(count,size*.64):0);
    } else {
      if (draw) svg+=label(x+advance,baseline,run,size,ink,weight);
      advance+=width(run,size,weight);
    }
  }
  return {advance,svg};
}
function wrap(value,size,limit,weight=700) {
  const text=moneyText(value).replace(countedMarkers,(_,n,mark)=>(mark==='箱'?'货箱':mark)+n).replaceAll('每箱','每货箱');
  return text.split('\n').flatMap(para => {
    const lines = [];
    let line = '';
    for (const token of para.match(wrapTokens) || []) {
      if (line && inlineLine(line+token,size,weight).advance > limit && !/^[，。、；：！？）]/.test(token)) {
        lines.push(line); line = '';
      }
      line += token;
    }
    if (line) lines.push(line);
    return lines;
  });
}
function paragraph(value,x,top,w,h,maxSize) {
  for (let size=maxSize; size>=25; size--) {
    const lines=wrap(value,size,w), step=Math.round(size*1.53);
    if (lines.some(s=>inlineLine(s,size,700).advance>w+4) || (lines.length-1)*step+size>h) continue;
    const baseline=top+(h-(lines.length-1)*step-size)/2+size*.87;
    return lines.map((s,i)=>inlineLine(s,size,700,x,baseline+i*step,paper,true).svg).join('');
  }
  throw Error('文字超出可印区域，请缩短牌文。');
}
// In 63 mm trim coordinates, each half occupies 20.8 × 12 mm at the right edge.
const socketFrame = {left:420, right:628, depth:120, iconSize:202};
function socket(mark,h,bottom) {
  if (!mark) return '';
  const {color}=markers[mark], y=bottom?h:0, sign=bottom?-1:1;
  const {left,right,depth,iconSize}=socketFrame;
  const end=y+sign*depth;
  return `<path d="M${left} ${y}V${end}H${right}V${y}" fill="${cream}" stroke="${color}" stroke-width="3"/>`
    + markerGlyph(mark,(left+right)/2,y,iconSize);
}
function printMaterial(line) {
  const archive=/^(?:再)?(?:结算|横置)?(矿工|歌者|炉匠|掮客|任意)归档$/.exec(line);
  if (archive) return {field:false, school:archive[1]};
  const field=/^(?:弃)?(任意在场|在场(?:矿工|歌者|炉匠|掮客|任意))[ⅠI]级牌$/.exec(line);
  if (field) return {field:true, school:field[1].replace('在场','')};
}
function deliveryCost(card,textX,y,w) {
  const materials=card.materials.trim().split(/\r?\n/).map(line=>printMaterial(line.trim()));
  if (materials.length===2 && materials.every(Boolean)) {
    return {svg:`<g transform="translate(${textX} ${y+69}) scale(1.85)">${globalThis.spliceDeliveryArt.cost(materials,card.fee)}</g>`, rewardY:y+264};
  }
  // Preserve free-form recipes imported from a custom studio deck.
  const cost=card.materials+'\n付金币'+card.fee;
  let size=37, rows=wrap(cost,size,w-48,600);
  const fits=()=>rows.length<=6 && rows.every(line=>inlineLine(line,size,600).advance<=w-45);
  while(size>25 && !fits()) {
    rows=wrap(cost,--size,w-48,600);
  }
  if(!fits()) throw Error('交付材料超出可印区域，请缩短文字。');
  const step=Math.round(size*1.42), first=y+109;
  return {svg:rows.map((line,i)=>inlineLine(line,size,600,textX,first+i*step,'#fffcf5',true).svg).join(''),rewardY:first+(rows.length-1)*step+70};
}
function delivery(card,y,color) {
  const x=61, w=508, textX=x+24;
  const {svg,rewardY}=deliveryCost(card,textX,y,w);
  const boxHeight=rewardY-y+29;
  let s=`<g aria-label="可选交付"><rect x="${x}" y="${y}" width="${w}" height="${boxHeight}" rx="6" fill="#fffcf5" stroke="${color}" stroke-width="3"/>`;
  s+=label(textX,y+46,'可交付',30,color);
  s+=svg;
  s+=`<path d="M${textX+6} ${rewardY-39}v23h38m-12-12 12 12-12 12" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="square"/>`;
  return s+label(textX+65,rewardY,card.track+' +'+card.points,43,color)+'</g>';
}
function face(card) {
  const long=card.tier===2, h=long?1760:880, { ink:color, icon }=schools[card.faction];
  const titleY=long?735:336, bodyY=titleY+111, foot=h-116;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 630 ${h}" font-family="${font}" overflow="hidden" role="img" aria-label="${esc(card.name)}">`;
  s+=`<rect width="630" height="${h}" rx="26" fill="${color}"/>`;
  const stripeTop=100, stripeHeight=titleY-stripeTop;
  s+=rect(39,31,552,foot-31,ink)+rect(39,stripeTop,552,stripeHeight,'#f8f7f2');
  // Manually clip the diagonal bands to the picture window so SVGs can be
  // repeated on the same printed sheet without duplicate clip/pattern IDs.
  s+=`<svg x="39" y="${stripeTop}" width="552" height="${stripeHeight}" overflow="hidden">`;
  for(let x=-titleY; x<560; x+=126) s+=`<path d="m${x} ${stripeHeight} ${stripeHeight} -${stripeHeight}h58l-${stripeHeight} ${stripeHeight}Z" fill="#b9bcb7"/>`;
  s+='</svg>';
  s+=`<path d="M67 29h106v122l-53 25-53-25Z" fill="${color}"/><path transform="translate(88 50) scale(2)" d="${icon}" fill-rule="evenodd" fill="${cream}"/>`;
  s+=rect(39,bodyY,552,foot-bodyY,paper)+rect(15,titleY,453,111,ink)+rect(468,titleY,123,111,color);
  let titleSize=68;
  while(width(card.name,titleSize)>423 && titleSize>29) titleSize--;
  if(width(card.name,titleSize)>423) throw Error('牌名超出标题栏。');
  s+=label(34,titleY+76,card.name,titleSize,cream);
  if (!long && card.progress) s+=label(536,titleY+78,card.progress,65,cream,700,'middle');
  if(long) {
    s+=paragraph(card.effect,70,bodyY+40,490,180,40);
    s+=delivery(card,bodyY+260,color);
  } else {
    s+=paragraph(card.effect,70,bodyY+23,490,foot-bodyY-46,card.effect.length<=9?48:39);
  }
  s+=rect(15,foot,600,100,ink)+coin(48,foot+68,card.price,58,cream,ink);
  return s+socket(card.top,h,false)+socket(card.bottom,h,true)+'</svg>';
}
